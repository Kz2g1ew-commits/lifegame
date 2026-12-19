'use strict';
// ================= 들녘마을 귀농 · 밭 농사 시스템 (farming.js) =================
// Buy farmland at 들녘 부동산, buy seeds/fertilizer at 농자재 판매소, plant/water/fertilize/harvest at plot!
// Balanced daily watering cadence (1x/day growth) with fair capital ROI.

const FARM_LANDS = [
  { id: 'land_field', name: '길가 밭 300평', price: 2000000, plots: 4, sub: '농사 구획 4칸 해금 · 들녘마을 밭에서 바로 경작 가능' },
  { id: 'land_paddy', name: '저수지 옆 논 600평', price: 4000000, plots: 6, sub: '농사 구획 +6칸 확장 (최대 10구획 경작)' },
  { id: 'land_house', name: '들녘 빈 농가 매입', price: 10000000, plots: 0, sub: '빈 농가 무료 숙박(스트레스 -45) · 모든 작물 수확가 +15%' },
];

const CROPS = {
  seed_lettuce: { name: '상추',     days: 1, sell: 22000,  col: '#62b85a', seedPrice: 5000,   desc: '1일 만에 자라는 쌈 채소. 매일 물 주면 금방 수확한다.' },
  seed_straw:   { name: '딸기',     days: 2, sell: 78000,  col: '#e25668', seedPrice: 18000,  desc: '2일 성장. 달콤한 제철 딸기로 시세가 좋다.' },
  seed_melon:   { name: '멜론',     days: 3, sell: 195000, col: '#92cc64', seedPrice: 45000,  desc: '3일 성장. 묵직한 고급 과일 작물.' },
  seed_ginseng: { name: '재배 인삼', days: 5, sell: 640000, col: '#e2c884', seedPrice: 150000, desc: '5일 장기 재배. 손이 많이 가지만 고수익 특용작물.' },
};

for (const [id, cr] of Object.entries(CROPS)) {
  PLACE_ITEMS[id] = { cat: 'misc', icon: 'herb', name: `${cr.name} 씨앗`, price: cr.seedPrice, stackMax: 20, color: cr.col, desc: cr.desc };
}
PLACE_ITEMS.fertilizer = { cat: 'misc', icon: 'pack', name: '고급 복합비료', price: 20000, stackMax: 20, color: '#8a6c44', desc: '2일 이상 작물 1구획의 성장 기간을 1일 단축한다. (모종당 1회 한정)' };
PLACE_SHOPS.coop = { title: '들녘 농자재 판매소', items: ['seed_lettuce', 'seed_straw', 'seed_melon', 'seed_ginseng', 'fertilizer'] };

function ensureFarm() {
  G.farm ||= { lands: [], plots: [], soilWater: [] };
  G.farm.soilWater ||= [];
  const maxP = FARM_LANDS.filter(l => G.farm.lands.includes(l.id)).reduce((n, l) => n + l.plots, 0);
  while (G.farm.plots.length < maxP) G.farm.plots.push(null);
  while (G.farm.soilWater.length < maxP) G.farm.soilWater.push(0);
  return G.farm;
}

function isCropReady(pl) {
  return !!pl && pl.prog >= CROPS[pl.seed].days && G.day > (pl.plantDay || 0);
}

function farmCropStage(pl) {
  if (!pl) return null;
  const cr = CROPS[pl.seed];
  const need = cr.days;
  const ready = isCropReady(pl);
  return { cr, need, ready };
}

function farmSellMul() {
  const F = ensureFarm();
  return (F.lands.includes('land_house') ? 1.15 : 1)
    * (typeof hasTrait === 'function' && hasTrait('pk_farmer') ? 1.20 : 1)
    * (typeof hasTrait === 'function' && hasTrait('vow_analog') ? 1.12 : 1)
    * (typeof hasTrait === 'function' && hasTrait('pw_goldeye') ? 1.25 : 1);
}

function openFarmPlotMenu() {
  const F = ensureFarm();
  if (!F.plots.length) {
    return dialog('비어 있는 밭', ['아직 내 소유의 농지가 없다.', '들녘역 앞 "들녘 부동산"에서 밭이나 논을 매입하면 여기서 씨앗을 심고 수확할 수 있다.']);
  }
  const canWaterAt = i => {
    const p = F.plots[i];
    return !!p && p.prog < CROPS[p.seed].days && p.waterDay < G.day && (F.soilWater[i] || 0) < G.day;
  };
  const canFertPlot = p => !!p && !p.fert && CROPS[p.seed].days > 1 && p.prog < CROPS[p.seed].days;

  const emptyN = F.plots.filter(p => !p).length;
  const needWaterN = F.plots.filter((_, i) => canWaterAt(i)).length;
  const needFertN = F.plots.filter(p => canFertPlot(p)).length;
  const readyN = F.plots.filter(p => isCropReady(p)).length;
  const waitDayN = F.plots.filter(p => p && p.prog >= CROPS[p.seed].days && G.day <= (p.plantDay || 0)).length;
  const growingN = F.plots.length - emptyN - readyN;

  const opts = [];
  if (readyN > 0) {
    const est = Math.round(F.plots.reduce((n, p) => n + (isCropReady(p) ? CROPS[p.seed].sell : 0), 0) * farmSellMul() / 100) * 100;
    opts.push({
      label: `🧺 다 자란 작물 일괄 수확 & 출하 (${readyN}구획)`,
      sub: `예상 수확 대금 ${fmtMoney(est)} · 30분 소요`,
      price: 0,
      run: () => fade(() => {
        let sum = 0, cnt = 0;
        for (let i = 0; i < F.plots.length; i++) {
          const p = F.plots[i];
          if (isCropReady(p)) {
            sum += CROPS[p.seed].sell; cnt++;
            if (typeof codexMark === 'function') codexMark(p.seed.replace('seed_', 'crop_'));
            F.plots[i] = null;
          }
        }
        const earn = Math.round(sum * farmSellMul() / 100) * 100;
        G.money += earn; G.minutes += 30; G.sta = Math.max(0, G.sta - 8); addStress(5);
        const ups = [['con', train('con', 0.4)], ['carry', gainSkill('carry', 1.2)]];
        say(`작물 ${cnt}구획을 수확해 산지 출하했다! +${fmtMoney(earn)}${upText(ups)}`, 4);
      }),
    });
  }
  if (needWaterN > 0) {
    opts.push({
      label: `💧 전체 물 주기 (${needWaterN}구획 성장 진행)`,
      sub: '구획당 1일 1회 관수 → 작물 성장 +1일 진행 · 20분 · STA -6',
      price: 0,
      run: () => {
        if (G.sta < 6) return say('기운이 없어 물뿌리개를 들기 힘들다.', 2);
        fade(() => {
          const bonus = typeof hasTrait === 'function' && hasTrait('pk_farmer') ? 0.25 : 0;
          let cnt = 0;
          for (let i = 0; i < F.plots.length; i++) {
            if (canWaterAt(i)) {
              const p = F.plots[i];
              p.waterDay = G.day;
              F.soilWater[i] = G.day;
              p.prog += 1 + bonus;
              cnt++;
            }
          }
          G.minutes += 20; G.sta = Math.max(0, G.sta - 6); addStress(3.5);
          say(`밭 ${cnt}구획에 정성껏 물을 줬다! 작물이 쑥쑥 자란다.`, 3.5);
        });
      },
    });
  }
  if (emptyN > 0) {
    const ownedSeeds = Object.keys(CROPS).filter(id => countItem(id) > 0);
    opts.push({
      label: `🌱 빈 구획에 씨앗 심기 (빈 칸 ${emptyN}/${F.plots.length})`,
      sub: ownedSeeds.length ? '보유한 씨앗을 빈 밭에 일괄 파종 (최소 다음 날부터 수확 가능)' : '농자재 판매소에서 씨앗을 먼저 사 오자',
      price: 0,
      run: () => {
        if (!ownedSeeds.length) return say('가방에 씨앗이 없다. 들녘 농자재 판매소에서 씨앗을 구매하자.', 3);
        choose('어떤 씨앗을 심을까?', ownedSeeds.map(id => {
          const cnt = countItem(id), plantN = Math.min(cnt, emptyN);
          return {
            label: `${CROPS[id].name} 씨앗 심기 (보유 ${cnt}개 → ${plantN}구획 파종)`,
            sub: `성장 ${CROPS[id].days}일 · 수확 예상 ${fmtMoney(Math.round(CROPS[id].sell * farmSellMul() / 100) * 100)}/구획`,
            price: 0,
            run: () => {
              let left = plantN;
              for (let i = 0; i < F.plots.length && left > 0; i++) {
                if (!F.plots[i]) { F.plots[i] = { seed: id, prog: 0, waterDay: 0, plantDay: G.day, fert: false }; left--; }
              }
              takeItem(id, plantN);
              G.minutes += 15;
              const wateredAlready = F.plots.some((p, i) => p && p.plantDay === G.day && (F.soilWater[i] || 0) >= G.day);
              say(`${CROPS[id].name} 씨앗을 ${plantN}구획에 심었다! ${wateredAlready ? '오늘 이미 관수한 흙은 내일부터 물을 줄 수 있다.' : '오늘 물을 주면 성장이 시작된다.'}`, 3.8);
            },
          };
        }));
      },
    });
  }
  if (needFertN > 0 && countItem('fertilizer') > 0) {
    const haveF = countItem('fertilizer'), applyN = Math.min(haveF, needFertN);
    opts.push({
      label: `🧪 고급 복합비료 시비 (${applyN}구획 · 비료 ${applyN}포 소모)`,
      sub: `모종당 1회 한정 · 2일↑ 미시비 작물 성장 +1일 단축 (보유 ${haveF}포 / 대상 ${needFertN}구획)`,
      price: 0,
      run: () => {
        let used = 0;
        for (const p of F.plots) {
          if (used >= applyN) break;
          if (canFertPlot(p)) { p.fert = true; p.prog += 1; used++; }
        }
        if (!used) return say('비료를 줄 수 있는 미시비 작물이 없다. (모종당 1회 한정)', 2.8);
        takeItem('fertilizer', used);
        G.minutes += 10;
        say(`작물 ${used}구획에 복합비료를 뿌렸다! (성장 +1일 단축 · 모종당 1회 적용 완료)`, 3.5);
      },
    });
  }
  opts.push({
    label: '구획 현황 살펴보기',
    sub: `총 ${F.plots.length}구획 · 수확 가능 ${readyN}${waitDayN ? ` · 내일 수확 ${waitDayN}` : ''} · 성장 중 ${growingN - waitDayN} · 빈 땅 ${emptyN}`,
    price: 0,
    run: () => {
      const desc = F.plots.map((p, i) => {
        if (!p) return `${i + 1}번: 빈 땅`;
        const cr = CROPS[p.seed];
        const stTxt = isCropReady(p)
          ? ' ★수확가능'
          : p.prog >= cr.days
            ? ' · 내일수확'
            : (p.waterDay >= G.day || (F.soilWater[i] || 0) >= G.day) ? ' · 물줌' : ' · 물필요';
        return `${i + 1}번: ${cr.name} (${Math.min(cr.days, Math.floor(p.prog))}/${cr.days}일${p.fert ? '·비료✓' : ''}${stTxt})`;
      });
      dialog('내 농지 현황', [desc.slice(0, 5).join(' / '), ...(desc.length > 5 ? [desc.slice(5).join(' / ')] : [])]);
    },
  });
  choose(`내 농지 관리 (${F.plots.length}구획)`, opts);
}

// Enhance plot building art to draw lush growing crops when you own land!
{
  const origPlotArt = BUILD_ART.plot;
  BUILD_ART.plot = (c, b, st, x, cam, open) => {
    if (origPlotArt) origPlotArt(c, b, st, x, cam, open);
    const F = typeof G !== 'undefined' && G.farm;
    if (!F || !F.plots || !F.plots.length) return;
    const n = Math.min(F.plots.length, 10);
    const step = Math.floor((b.w - 160) / 4.5);
    // Draw back row (5..9) first, centered & staggered horizontally so all 10 plots span the full field clearly!
    for (let row = 1; row >= 0; row--) {
      for (let col = 0; col < 5; col++) {
        const i = row * 5 + col;
        if (i >= n) continue;
        const p = F.plots[i];
        const px = x + (row ? 52 + Math.round(step * 0.5) : 52) + col * step;
        const py = GY - (row ? 26 : 12);
        if (!p) {
          // Subtle tilled soil mound for owned empty plot so 4 vs 10 plots is visually obvious
          E(c, px, py - 2, 11, 3.5, row ? '#5b4636' : '#68503e');
          continue;
        }
        const cr = CROPS[p.seed];
        const frac = clamp(p.prog / cr.days, 0.15, 1);
        const h = 10 + frac * 16;
        E(c, px, py - h * 0.4, 9 + frac * 6.5, h * 0.48, row ? '#3c7a36' : '#4a9042');
        if (frac >= 0.85) {
          E(c, px - 4.5, py - h * 0.58, 4.2, 4.2, cr.col);
          E(c, px + 5.2, py - h * 0.48, 4.2, 4.2, cr.col);
        }
      }
    }
    RR(c, x + b.w / 2 - 58, GY - 100, 116, 30, 5, '#1a2520');
    c.strokeStyle = 'rgba(140,228,156,0.45)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + b.w / 2 - 57.5, GY - 99.5, 115, 29, 5); c.stroke();
    T(c, `내 농지 (${F.plots.length}구획)`, x + b.w / 2, GY - 84.5, 11.5, '#8ce49c', 700);
  };
}

// Wire into 들녘 부동산, 농자재 판매소, 밭, 빈 농가!
PLACE_ACT.build.frealty = () => ['들녘 부동산 매물 보기', () => {
  const F = ensureFarm();
  choose('들녘 부동산 · 귀농 매물', FARM_LANDS.map(l => {
    const own = F.lands.includes(l.id);
    return {
      label: own ? `${l.name} · 보유 중` : l.name,
      sub: l.sub,
      price: own ? 0 : l.price,
      run: () => {
        if (own) return say('이미 등기 완료된 내 땅이다.', 2);
        F.lands.push(l.id);
        ensureFarm();
        dialog('들녘 부동산', [`${l.name} 계약 도장 꽉 찍었습니다!`, l.plots ? `이제 마을 밭에 가서 씨앗을 심고 물을 주면 수확할 수 있어요. 농자재 판매소에서 씨앗부터 사 가세요!` : '이제 빈 농가에서 편하게 묵으실 수 있고, 농사 출하 단가도 15% 더 쳐 드립니다!']);
      },
    };
  }));
}];
PLACE_ACT.build.coop = () => ['농자재·씨앗 사기', () => openShop('coop')];
PLACE_ACT.build.plot = () => ['내 밭 돌보기', openFarmPlotMenu];
PLACE_ACT.build.farmhouse = b => {
  const F = ensureFarm();
  if (F.lands.includes('land_house') || G.startLoc === 'st_farm') {
    return ['들녘 농가 들어가기', () => fade(() => { enterRoom({ inside: 'farmhouse', door: b ? b.door : 18190 }); say('들녘 시골 농가에 들어왔다.', 2); })];
  }
  return ['대문 두드리기', () => say('빈집이다. 들녘 부동산에서 매입하면 내 농가로 쓸 수 있다.', 3)];
};
PLACE_ACT.build.rclinic = () => ['보건지소 진료 받기', () => {
  const opts = [];
  if (G.hp < G.hpMax || G.sta < staMaxOf() - 5) {
    opts.push({ label: '응급 처치 · 링거 맞기', sub: '약 1시간 · 체력·스태미나 회복 + 스트레스 완화', price: 22000, run: () => fade(() => {
      G.minutes += 60; G.hp = G.hpMax; G.sta = staMaxOf();
      say('시골 보건지소에서 링거를 맞고 한숨 돌렸다.' + calmMsg(relax(6)), 3);
    }) });
  }
  if ((G.addict || 0) > 0) {
    opts.push({ label: `간이 해독 처치 (중독 ${Math.round(G.addict)}%)`, sub: '약 90분 · 중독도 -50% 완화', price: 45000, run: () => fade(() => {
      G.minutes += 90; G.addict = Math.max(0, (G.addict || 0) - 50); G.hpMax = hpMaxOf(); G.hp = Math.min(G.hpMax, G.hp + 30);
      say('보건지소에서 간이 해독 주사를 맞았다. 완전 해독은 도심 연합병원이 낫다.', 3.5);
    }) });
  }
  opts.push({ label: '공중보건의와 이야기하기', sub: '들녘 보건지소', price: 0, run: () => dialog('공중보건의', [
    '여긴 들녘마을 보건지소입니다. 산이나 바다에서 다쳐 실려 오는 분들이 꽤 많아요.',
    '응급 링거나 간단한 소독은 여기서 해 드리지만, 큰 수술이나 스팀팩 완전 해독은 도심 연합병원에 가셔야 합니다.',
    '외곽에서 쓰러지시면 구조 이송비가 꽤 세게 나오니까 무리하지 말고 구급약 꼭 챙겨 다니세요!',
  ]) });
  choose('들녘 보건지소 (시골 의원)', opts);
}];
