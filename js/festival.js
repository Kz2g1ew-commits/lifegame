'use strict';
// ================= 주말 야시장 & 축제 사격장 미니게임 (festival.js) =================
// Opens every 7th day (Day 7, 14, 21...) from 18:00 to 24:00 in 달빛 상점가 (x=30450..30990).
// Features warm lantern garlands, street-food stall, 5-shot Shooting Gallery minigame (3x/day cap),
// and a 20%-off Weekly Bargain Peddler (2x/item cap).

const isNightMarket = () => {
  if (typeof G === 'undefined') return false;
  if (G.forceFestival) return true;
  const h = (G.minutes / 60) % 24;
  return G.day % 7 === 0 && h >= 18 && h < 24;
};

// Festival street foods
PLACE_ITEMS.takoyaki = { cat: 'use', icon: 'plate', name: '야시장 타코야끼', price: 5000, hp: 22, sta: 16, color: '#c87e42', desc: '가쓰오부시가 춤추는 뜨끈한 야시장 명물.' };
PLACE_ITEMS.skewer   = { cat: 'use', icon: 'meat',  name: '숯불 닭꼬치',    price: 4000, hp: 20, sta: 12, color: '#c84a36', desc: '달콤 매콤한 양념을 듬뿍 바른 꼬치구이.' };
PLACE_ITEMS.cotton   = { cat: 'use', icon: 'cup',   name: '무지개 솜사탕',  price: 3500, hp: 6,  sta: 14, color: '#f0b8d8', desc: '입안에서 사르르 녹아 기분이 한결 풀린다.' };
PLACE_SHOPS.fest_food = { title: '🏮 주말 야시장 · 먹거리 포차', items: ['takoyaki', 'skewer', 'cotton', 'drink'], eat: true };

// Place 3 festival stalls along 달빛 상점가 (x = 30450, 30720, 30990)
AREAS.town.props.push(
  { kind: 'fest_food',  x: 30450 },
  { kind: 'fest_shoot', x: 30720 },
  { kind: 'fest_deal',  x: 30990 },
);

function drawFestStall(c, x, kind, roofCol, title, sub, lanternCol) {
  if (!isNightMarket()) return;
  // 1. Raised glowing lantern garland cleanly ABOVE the awning with end caps & tassels!
  c.strokeStyle = '#2a2220'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 120, GY - 172); c.quadraticCurveTo(x, GY - 150, x + 120, GY - 172); c.stroke();
  for (let i = -3; i <= 3; i++) {
    const lx = x + i * 32, ly = GY - 158 + (3 - Math.abs(i)) * 2.5;
    R(c, lx - 4, ly - 9.5, 8, 2.5, '#2b221e'); // top lantern cap
    E(c, lx, ly, 7, 8.5, i % 2 === 0 ? '#f05a48' : '#f2c858');
    R(c, lx - 4, ly + 7, 8, 2, '#2b221e'); // bottom cap
    R(c, lx - 0.8, ly + 9, 1.6, 5.5, '#d84c3c'); // silk tassel
    Lights.glow(lx, ly, 36, i % 2 === 0 ? '#ff7c5c' : '#ffe088', 0.36);
  }
  // 2. Wooden stall frame + warm interior backdrop
  R(c, x - 78, GY - 110, 156, 62, 'rgba(26,20,18,0.62)');
  for (const px of [-80, 75]) { R(c, x + px, GY - 126, 5.5, 126, '#6e4e34'); R(c, x + px, GY - 126, 2, 126, '#8b6646'); }

  // 3. Unique stall interior: vendor upper body + thematic wares!
  const vX = kind === 'food' ? x + 28 : kind === 'shoot' ? x - 34 : x + 32;
  const vShirt = kind === 'food' ? '#d8e0e8' : kind === 'shoot' ? '#364d74' : '#5e4638';
  PG(c, [vX - 15, GY - 82, vX + 15, GY - 82, vX + 12, GY - 54, vX - 12, GY - 54], vShirt);
  E(c, vX, GY - 93, 9.5, 10.5, '#e8c4a8');
  c.fillStyle = kind === 'deal' ? '#686e7a' : '#26242c';
  c.beginPath(); c.arc(vX, GY - 96, 10.2, Math.PI * 0.94, Math.PI * 2.06); c.closePath(); c.fill();
  if (kind === 'food') {
    R(c, vX - 10, GY - 99, 20, 3, '#e84a3c'); // chef headband
    // Sizzling iron griddle + takoyaki / skewers + rising steam wisps
    RR(c, x - 64, GY - 64, 68, 8, 2, '#2d3038');
    for (let k = 0; k < 5; k++) E(c, x - 56 + k * 12, GY - 66, 4.2, 3.2, '#d88c44');
    for (let k = 0; k < 3; k++) {
      const sy = ((now * 16 + k * 9) % 24);
      E(c, x - 48 + k * 18 + Math.sin(now * 3 + k) * 3, GY - 72 - sy, 5, 3, rgba('#f4eee4', (1 - sy / 24) * 0.35));
    }
  } else if (kind === 'shoot') {
    // 2-tier plush prize shelves on rear wall + 2 cork rifles on counter
    for (const sy of [GY - 94, GY - 74]) {
      R(c, x - 8, sy, 74, 3, '#7a5c40');
      for (let k = 0; k < 4; k++) E(c, x + 2 + k * 17, sy - 7, 5.5, 7, ['#f0e8dc', '#b88254', '#e08a48', '#f0cc58'][k]);
    }
    for (let k = 0; k < 2; k++) { R(c, x - 60 + k * 28, GY - 61, 22, 3, '#8a5e3c'); R(c, x - 44 + k * 28, GY - 62, 12, 2, '#5c6472'); }
  } else {
    // Tied bargain cloth bundle (보따리) + wooden crates + red 20% discount tag
    E(c, x - 44, GY - 68, 19, 13, '#4c7858'); PG(c, [x - 52, GY - 79, x - 36, GY - 79, x - 44, GY - 87], '#5c8c68');
    RR(c, x - 18, GY - 74, 28, 18, 2, '#8c6844'); R(c, x - 18, GY - 66, 28, 2, '#64482e');
    RR(c, x - 68, GY - 96, 36, 16, 3, '#d43c32'); T(c, '20%↓', x - 50, GY - 88, 9, '#fff4e0', 800);
  }

  // 4. Symmetric striped awning + scalloped wavy hem + sign neatly on upper awning fascia!
  RR(c, x - 88, GY - 136, 176, 24, 4, roofCol);
  for (let i = 0; i < 8; i++) if (i % 2 === 1) R(c, x - 88 + i * 22, GY - 136, 22, 24, 'rgba(255,255,255,0.16)');
  for (let i = 0; i < 8; i++) E(c, x - 77 + i * 22, GY - 112, 11, 5, i % 2 === 1 ? okMix(roofCol, '#ffffff', 0.16) : roofCol);
  RR(c, x - 66, GY - 134, 132, 20, 4, '#1b1d28');
  T(c, title, x, GY - 123.5, 11, lanternCol || '#ffe098', 800);

  // 5. Timber counter apron & subtitle
  RR(c, x - 82, GY - 54, 164, 54, 4, '#4e3828');
  R(c, x - 86, GY - 58, 172, 6, '#8c6a4a'); R(c, x - 86, GY - 58, 172, 2, '#a8825e');
  T(c, sub, x, GY - 28, 10.5, '#e8dac4', 600);
  Lights.rect(x - 76, GY - 110, 152, 54, '#ffd488', 0.20);
}

PROP_ART.fest_food  = (c, x) => drawFestStall(c, x, 'food',  '#b84236', '🏮 야시장 포차', '타코야끼 · 닭꼬치 · 솜사탕', '#ffd890');
PROP_ART.fest_shoot = (c, x) => drawFestStall(c, x, 'shoot', '#2e5888', '🎯 축제 사격장', '5발 명중 도전 (최대 ₩18만)', '#88d4ff');
PROP_ART.fest_deal  = (c, x) => drawFestStall(c, x, 'deal',  '#3c6e4e', '🎁 특가 보따리상', '주말 한정 20% 할인!', '#98e8b0');
Object.assign(PROP_REACH, { fest_food: 140, fest_shoot: 140, fest_deal: 140 });

// ---- MINI.shoot: 5-Shot Night Market Shooting Gallery ----
MINI.shoot = {
  title: '야시장 사격장',
  noRough: true,
  how: '3단 선반의 인형 과녁이 가운데 붉은 세로 조준선에 겹칠 때 사격! 총 5발.',
  key: () => '발사!',
  info: () => `민첩 ${statOf('dex')} · 행운 ${statOf('luk')} · 5발 모두 명중 시 ₩180,000!`,
  init(U) {
    U.el = 0; U.shots = 5; U.hits = 0; U.pop = null; U.acc = 0;
    U.targets = [
      { x: 0.15, dir: 1, spd: 0.52, y: 0.36, hit: false, name: '토끼', col: '#f0e8dc' },
      { x: 0.78, dir: -1, spd: 0.64, y: 0.36, hit: false, name: '곰',   col: '#b88254' },
      { x: 0.38, dir: 1, spd: 0.76, y: 0.68, hit: false, name: '여우', col: '#e08a48' },
      { x: 0.85, dir: -1, spd: 0.88, y: 0.68, hit: false, name: '고양이', col: '#9aa4b8' },
      { x: 0.55, dir: 1, spd: 1.02, y: 0.52, hit: false, name: '황금곰', col: '#f0cc58' },
    ];
    U.say = '가운데 세로 조준선에 인형이 겹칠 때 발사!';
  },
  step(U, dt, hit) {
    U.el += dt;
    for (const tg of U.targets) {
      if (tg.hit) continue;
      tg.x += tg.dir * tg.spd * dt;
      if (tg.x < 0.08 || tg.x > 0.92) { tg.x = clamp(tg.x, 0.08, 0.92); tg.dir *= -1; }
    }
    if (hit && U.shots > 0) {
      U.shots--;
      const tol = (0.068 + statOf('dex') * 0.0022) * judgeMul('shoot');
      let found = null, bestD = tol + 1;
      for (const tg of U.targets) {
        if (tg.hit) continue;
        const d = Math.abs(tg.x - 0.5);
        if (d <= tol && d < bestD) { bestD = d; found = tg; }
      }
      if (found) {
        found.hit = true; U.hits++;
        U.shakeT = now;
        U.pop = { txt: `${found.name} 명중!`, col: UIC.good, t: U.el };
        U.say = `명중! (${U.hits}개 쓰러뜨림 · 남은 탄 ${U.shots}발)`;
      } else {
        U.pop = { txt: '빗나감!', col: UIC.bad, t: U.el };
        U.say = `아깝다! 남은 탄 ${U.shots}발`;
      }
      U.acc = U.hits / 5;
      if (U.shots <= 0 || U.hits >= 5) return true;
    }
    return false;
  },
  draw(c, U, x, y, w, h) {
    // Warm wooden festival shooting booth backdrop
    R(c, x, y, w, h, vg(c, y, y + h, [[0, '#2a2220'], [1, '#1a1518']]));
    // 3 target shelves
    for (const fy of [0.36, 0.52, 0.68]) {
      R(c, x + 16, y + h * fy + 16, w - 32, 6, '#6e4e34');
    }
    // Moving plush targets
    for (const tg of U.targets) {
      const tx = x + 20 + tg.x * (w - 40), ty = y + h * tg.y;
      if (tg.hit) {
        RR(c, tx - 14, ty + 8, 28, 8, 3, 'rgba(255,255,255,0.12)');
        continue;
      }
      E(c, tx, ty - 2, 15, 16, tg.col);
      E(c, tx - 8, ty - 16, 5, 7, tg.col);
      E(c, tx + 8, ty - 16, 5, 7, tg.col);
      E(c, tx - 4, ty - 4, 2, 2, '#1c1816');
      E(c, tx + 4, ty - 4, 2, 2, '#1c1816');
    }
    // Center vertical red sight line + reticle markers on ALL 3 shelves so all rows clearly read as targetable
    const cx = x + w / 2;
    R(c, cx - 1.5, y + 26, 3, h - 46, 'rgba(240,92,84,0.45)');
    c.strokeStyle = '#ff685c'; c.lineWidth = 1.8;
    for (const fy of [0.36, 0.52, 0.68]) {
      c.beginPath(); c.arc(cx, y + h * fy - 2, 19, 0, Math.PI * 2); c.stroke();
    }
    T(c, `남은 탄: ${'●'.repeat(U.shots)}${'○'.repeat(5 - U.shots)} · 명중 ${U.hits}/5`, x + w / 2, y + 16, 12.5, '#ffe898', 700);
    miniPop(c, U, cx, y + h - 24);
  },
  end(c, U, x, y, w) {
    const prizes = [0, 10000, 30000, 65000, 120000, 180000];
    const shopMul = G.startLoc === 'st_shop' ? 1.15 : 1;
    const p = Math.round(prizes[clamp(U.hits || 0, 0, 5)] * shopMul / 500) * 500;
    T(c, `${U.hits || 0}/5 명중`, x + w - 82, y + 122, 34, U.hits >= 4 ? UIC.good : UIC.accent, 800);
    T(c, p ? fmtMoney(p) : '아쉬운 빈손', x + w - 82, y + 164, 14, p ? '#f0cc68' : UIC.dim, 700);
  },
};

function startFestShoot() {
  G.festShootDay ||= { day: 0, n: 0 };
  if (G.festShootDay.day !== G.day) G.festShootDay = { day: G.day, n: 0 };
  if (G.festShootDay.n >= 3) {
    G.money += 15000;
    return say('야시장 사격장은 하루 최대 3판까지만 도전할 수 있다!', 3);
  }
  G.festShootDay.n++;
  startMini('shoot', `🎯 야시장 사격장 (${G.festShootDay.n}/3회)`, null, (g, U) => {
    const prizes = [0, 10000, 30000, 65000, 120000, 180000];
    const hits = g === 'rough' ? 0 : clamp(U.hits || 0, 0, 5);
    const shopMul = G.startLoc === 'st_shop' ? 1.15 : 1;
    const prize = Math.round(prizes[hits] * shopMul / 500) * 500;
    fade(() => {
      G.minutes += 20;
      if (prize > 0) G.money += prize;
      const cm = relax(hits >= 4 ? 10 : 5);
      const ups = [['dex', train('dex', 0.35)]];
      say(`사격장 ${hits}/5 명중! ${prize ? `상금 ${fmtMoney(prize)} 획득!` : '아쉽지만 다음 기회에!'}${calmMsg(cm)}${upText(ups)}`, 4);
    });
  }, 1, {
    startLabel: '사격 시작 (5발 도전)',
    onCancel: () => {
      G.money += 15000;
      if (G.festShootDay && G.festShootDay.n > 0) G.festShootDay.n--;
      say('사격장 도전을 취소했다. 참가비 ₩15,000 환불.', 2.5);
    },
  });
}

function openFestDeal() {
  G.festDealDay ||= { day: 0, bought: {} };
  if (G.festDealDay.day !== G.day) G.festDealDay = { day: G.day, bought: {} };
  const deals = [
    { id: 'stim_atk',   price: 28000, sub: '정가 ₩35,000 → 20% 주말 특가! (주 2개 한정)' },
    { id: 'fertilizer', price: 16000, sub: '정가 ₩20,000 → 20% 주말 특가! (주 2개 한정)' },
    { id: 'bandage',    price: 4800,  sub: '정가 ₩6,000 → 20% 주말 특가! (주 2개 한정)' },
    { id: 'skincare',   price: 160000, sub: '정가 ₩200,000 → 20% 주말 특가! (주 2개 한정)' },
  ];
  choose('🎁 주말 야시장 · 특가 보따리상 (20% 할인)', deals.map(d => {
    const b = G.festDealDay.bought[d.id] || 0;
    const it = ITEMS[d.id];
    return {
      label: `${it ? it.name : d.id} (${b}/2 구매)`,
      sub: d.sub,
      price: b >= 2 ? 0 : d.price,
      run: () => {
        if (b >= 2) return say('이번 주말 특가 구매 한도(2개)를 다 채웠다!', 2.5);
        if (!bagRoom(d.id)) { G.money += d.price; return say('가방이 꽉 찼다.', 2); }
        G.festDealDay.bought[d.id] = b + 1;
        addItem(d.id);
        say(`야시장 특가로 ${it.name}을(를) 챙겼다! (${b + 1}/2)`, 3);
      },
    };
  }));
}

function festivalTick() {
  if (isNightMarket() && G.lastFestNoticeDay !== G.day && !G.ui && !G.fade) {
    G.lastFestNoticeDay = G.day;
    say('🏮 주말 야시장 개장! 오늘 밤(18~24시) 달빛 상점가에서 먹거리·사격장·20% 특가 상점이 열립니다!', 5);
  }
}

PLACE_ACT.prop.fest_food  = () => (isNightMarket() ? ['야시장 먹거리 포차', () => openShop('fest_food')] : null);
PLACE_ACT.prop.fest_shoot = () => (isNightMarket() ? ['🎯 야시장 사격장 도전 (₩15,000)', () => choose('축제 사격장', [
  { label: '5발 사격 도전하기', sub: '1일 3회 제한 · 5/5 명중 시 상금 ₩180,000!', price: 15000, run: startFestShoot },
  { label: '구경만 한다', sub: '돌아가기', price: 0, run: () => {} },
])] : null);
PLACE_ACT.prop.fest_deal  = () => (isNightMarket() ? ['🎁 야시장 특가 상인 보기', openFestDeal] : null);
