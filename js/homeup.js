'use strict';
// ================= 내 집(햇살맨션 101호) 업그레이드 & 가구 시스템 (homeup.js) =================
// Endgame money sinks with balanced daily caps:
// - 프리미엄 침대 (₩180만): 집 취침 스트레스 -55 · 최대 STA +10
// - 홈트 파워랙 (₩250만): 1일 1회 집에서 근력+체질 집중 훈련
// - 하이엔드 PC (₩380만): 1일 1회 원격 공부(+1.2회) · 1일 1회 프리랜서 코딩 외주
// - 에스프레소 머신 (₩120만): 1일 1회 무료 각성 라떼 (STA +35 · 집중 버프 60초 · 중독 0)

const HOME_UPS = [
  { id: 'home_espresso', name: '럭셔리 에스프레소 머신', price: 1200000, sub: '1일 1회 무료 각성 라떼 (STA +35 · 60초 집중 버프 · 중독 없음)' },
  { id: 'home_bed',      name: '프리미엄 메모리폼 침대', price: 1800000, sub: '집 취침 스트레스 -55 해소 · 최대 스태미나 +10 영구 증가' },
  { id: 'home_rack',     name: '홈트레이닝 파워랙',      price: 2500000, sub: '1일 1회 집에서 무료 근력·체질 집중 훈련 (60분 · 연습 +1.8h)' },
  { id: 'home_pc',       name: '하이엔드 워크스테이션 PC', price: 3800000, sub: '1일 1회 재택 원격 공부(+1.2회) · 1일 1회 프리랜서 코딩 외주' },
];

const hasHomeUp = id => !!(typeof G !== 'undefined' && G.homeUps && G.homeUps.includes(id));

// Visually render purchased furniture right inside 햇살맨션 101호 & 달빛 상점가 옥탑방!
function drawHomeUpgradesWall(c, RM, st, p, vx, cfg) {
  if (typeof G === 'undefined' || !G.homeUps || !G.homeUps.length) return;
  // 1. Luxury Espresso Machine on the shoe cabinet
  if (hasHomeUp('home_espresso')) {
    const q = p(cfg.espX, RF + 12, cfg.espZ);
    RR(c, q[0] - 14, q[1] - 32, 28, 32, 4, '#2a303c');
    R(c, q[0] - 10, q[1] - 28, 20, 10, '#c8d0dc');
    E(c, q[0] - 4, q[1] - 23, 2.5, 2.5, '#5ad0a0');
    RR(c, q[0] - 5, q[1] - 10, 10, 9, 2, '#f2eee4');
  }
  // 2. Home Gym Power Rack + Barbell
  if (hasHomeUp('home_rack')) {
    const q = p(cfg.rackX, RF + 14, 0);
    R(c, q[0] - 34, q[1] - 156, 6, 156, '#282e3a');
    R(c, q[0] + 28, q[1] - 156, 6, 156, '#282e3a');
    R(c, q[0] - 34, q[1] - 156, 68, 6, '#282e3a');
    R(c, q[0] - 46, q[1] - 96, 92, 3.5, '#c4ccd6');
    RR(c, q[0] - 44, q[1] - 112, 8, 34, 2, '#3a4252');
    RR(c, q[0] + 36, q[1] - 112, 8, 34, 2, '#3a4252');
    R(c, q[0] - 26, q[1] - 22, 52, 8, '#384664');
  }
  // 3. Dual-Monitor High-End Workstation PC on the desk
  if (hasHomeUp('home_pc')) {
    const q = p(cfg.pcX, RF + 14, cfg.pcZ);
    RR(c, q[0] - 38, q[1] - 46, 44, 30, 3, '#161c26');
    R(c, q[0] - 35, q[1] - 43, 38, 24, '#244268');
    RR(c, q[0] + 9, q[1] - 44, 34, 28, 3, '#161c26');
    R(c, q[0] + 12, q[1] - 41, 28, 22, '#1f3854');
    R(c, q[0] - 18, q[1] - 16, 4, 16, '#262e3c');
    R(c, q[0] + 24, q[1] - 16, 4, 16, '#262e3c');
    R(c, q[0] - 18, q[1] - 4, 36, 3, '#58c8f0');
    Lights.glow(q[0], q[1] - 30, 90, '#78b8f8', 0.22);
  }
  // 4. Premium Bed Accent Plaque above headboard
  if (hasHomeUp('home_bed')) {
    RR(c, cfg.bedX - 86, cfg.bedY, 172, 16, 4, '#262030');
    T(c, '★ PREMIUM SUITE', cfg.bedX, cfg.bedY + 8.5, 9.5, '#f0cc68', 800);
  }
}
{
  const origHomeWall = ROOM_ART.home.wall;
  ROOM_ART.home.wall = (c, RM, st, p, vx) => {
    origHomeWall(c, RM, st, p, vx);
    drawHomeUpgradesWall(c, RM, st, p, vx, { espX: 392, espZ: 66, rackX: 736, pcX: 896, pcZ: 76, bedX: 1220, bedY: 212 });
  };
  if (ROOM_ART.rooftop) {
    const origRoofWall = ROOM_ART.rooftop.wall;
    ROOM_ART.rooftop.wall = (c, RM, st, p, vx) => {
      origRoofWall(c, RM, st, p, vx);
      drawHomeUpgradesWall(c, RM, st, p, vx, { espX: 382, espZ: 62, rackX: 702, pcX: 874, pcZ: 74, bedX: 1155, bedY: 210 });
    };
  }
}

function openHomeDeskMenu() {
  G.homeDaily ||= { day: 0, coffee: false, rack: false, study: false, code: false };
  if (G.homeDaily.day !== G.day) G.homeDaily = { day: G.day, coffee: false, rack: false, study: false, code: false };
  const D = G.homeDaily;

  const opts = [];
  if (hasHomeUp('home_pc')) {
    opts.push({
      label: D.study ? '💻 재택 원격 공부 (오늘 완료)' : '💻 재택 원격 공부 (1일 1회)',
      sub: '90분 · STA -22 · 스트레스 +14 · 공부 +1.2회 인정 + 지능 연습 ×1.15',
      price: 0,
      run: () => {
        if (D.study) return say('오늘 재택 원격 공부는 이미 마쳤다. 도서관에 가거나 내일 하자.', 2.5);
        if (G.stress >= 85) return say('스트레스가 너무 쌓여 강의가 머리에 들어오지 않는다. 먼저 쉬고 오자.', 2.5);
        if (G.sta < 22) return say('피곤해서 모니터가 눈에 안 들어온다.', 2);
        D.study = true;
        fade(() => {
          G.minutes += 90; G.sta = Math.max(0, G.sta - 22);
          const stGain = Math.round(14 * (hasTrait('bookworm') ? 0.75 : 1));
          addStress(stGain);
          G.study = Math.round(((G.study || 0) + 1.2) * 10) / 10;
          const xp = Math.round(3.6 * 1.15 * (hasTrait('bookworm') ? 1.3 : 1) * 10) / 10;
          const up = train('int', xp);
          say(`하이엔드 PC로 온라인 강의를 완강했다! 공부 +1.2회(누적 ${G.study}회) · 지능 +${xp}h · 스트레스 +${Math.round(stGain * stressMul())}${up ? ' · 지능 +' + up : ''}`, 4);
        });
      },
    });
    opts.push({
      label: D.code ? '💻 프리랜서 코딩 외주 (오늘 완료)' : '💻 프리랜서 코딩 외주 (1일 1회)',
      sub: '2시간 · STA -20 · 스트레스 +14 · 개발 숙련·지능 비례 ₩40,000 ~ ₩120,000',
      price: 0,
      run: () => {
        if (D.code) return say('오늘 외주 건은 이미 마감했다. 내일 새 의뢰가 들어온다.', 2.5);
        if (hasTrait('vow_analog')) return say('아날로그 인생 맹세 중이라 코딩 외주를 할 수 없다.', 2.5);
        if (G.sta < 20) return say('체력이 모자라 코딩에 집중할 수 없다.', 2);
        D.code = true;
        fade(() => {
          const cSk = typeof skillOf === 'function' ? skillOf('coding') : ((G.skill && G.skill.coding) || 0);
          const restPay = typeof restedInfo === 'function' ? restedInfo().payMul : 1;
          const pay = round1000((40000 + Math.min(80000, cSk * 750 + Math.max(0, statOf('int') - 7) * 3500)) * restPay);
          G.minutes += 120; G.sta = Math.max(0, G.sta - 20); addStress(14); G.money += pay;
          const ups = [['coding', gainSkill('coding', 2.2)], ['int', train('int', 0.8)]];
          say(`재택 외주 납품 완료! +${fmtMoney(pay)}${upText(ups)}`, 4);
        });
      },
    });
  }
  if (hasHomeUp('home_rack')) {
    opts.push({
      label: D.rack ? '🏋️ 홈트 파워랙 훈련 (오늘 완료)' : '🏋️ 홈트 파워랙 집중 훈련 (1일 1회)',
      sub: '60분 · STA -28 · 근력·체질 연습 +1.8h + 스트레스 -5',
      price: 0,
      run: () => {
        if (D.rack) return say('오늘은 충분히 근력 운동을 했다. 근육 회복을 위해 내일 하자.', 2.5);
        if (G.sta < 28) return say('스태미나가 부족해 바벨을 들 수 없다.', 2);
        D.rack = true;
        fade(() => {
          G.minutes += 60; G.sta = Math.max(0, G.sta - 28);
          const ups = [['str', train('str', 1.8)], ['con', train('con', 1.8)]];
          say(`파워랙에서 스쿼트와 벤치프레스를 조졌다!${calmMsg(relax(5))}${upText(ups)}`, 4);
        });
      },
    });
  }
  if (hasHomeUp('home_espresso')) {
    opts.push({
      label: D.coffee ? '☕ 무료 각성 라떼 추출 (오늘 완료)' : '☕ 무료 각성 라떼 한 잔 (1일 1회)',
      sub: '10분 · STA +35 · 60초 초집중 버프 (중독 없음!)',
      price: 0,
      run: () => {
        if (D.coffee) return say('오늘 원두 1잔 분량을 이미 내려 마셨다.', 2);
        D.coffee = true;
        G.minutes += 10; G.sta = Math.min(staMaxOf(), G.sta + 35);
        G.buffs = G.buffs || { atk: 0, speed: 0, focus: 0 };
        G.buffs.focus = Math.max(G.buffs.focus || 0, now + 60);
        say('향긋한 스페셜티 라떼 한 잔! 스태미나 +35 · 60초 집중 버프 (중독 없음)', 3.5);
      },
    });
  }
  const roomTitle = G.inside === 'rooftop' ? '달빛 상점가 옥탑방' : '햇살맨션 101호';
  opts.push({
    label: '🛋️ 홈 인테리어 · 가구 업그레이드 구매',
    sub: `보유 가구 ${(G.homeUps || []).length}/${HOME_UPS.length} · 침대·파워랙·하이엔드 PC·커피머신`,
    price: 0,
    run: () => {
      G.homeUps ||= [];
      choose(`${roomTitle} · 홈 업그레이드 카탈로그`, HOME_UPS.map(u => {
        const own = G.homeUps.includes(u.id);
        return {
          label: own ? `${u.name} · 설치 완료` : u.name,
          sub: u.sub,
          price: own ? 0 : u.price,
          run: () => {
            if (own) return say('이미 방에 설치되어 있다.', 2);
            G.homeUps.push(u.id);
            if (u.id === 'home_bed') { G.staMax = (G.staMax || 100) + 10; G.sta = Math.min(staMaxOf(), G.sta + 10); }
            say(`[${u.name}] 설치 완료! 방 분위기와 효율이 확 올라갔다!`, 4);
          },
        };
      }));
    },
  });
  opts.push({
    label: '가계부 확인하기',
    sub: `현재 보유 현금 ${fmtMoney(G.money)}`,
    price: 0,
    run: () => dialog('', ['책상 위 가계부를 슬쩍 훑어봤다.', `현재 수중에 ${fmtMoney(G.money)}. ${G.money >= rentDue() ? '일단 이번 주 방세 걱정은 덜었다.' : '방세 날 전까지 좀 더 벌어야겠다.'}`]),
  });
  choose(`${roomTitle} · 책상 & 홈 허브`, opts);
}

// Wire into ROOM_ACT.desk and enhance ROOM_ACT.bed + residence room actions!
PLACE_ACT.room.desk = openHomeDeskMenu;
PLACE_ACT.room.bed = () => {
  const premBed = hasHomeUp('home_bed');
  if (G.inside === 'rooftop') {
    const drop = premBed ? 55 : 36;
    return sleepAt(premBed ? '옥탑방 메모리폼 침대에서 구름 위처럼 푹 잤다! 피로가 싹 사라졌다.' : '상점가 네온 불빛 너머로 야경을 보며 옥탑방에서 푹 잤다.', drop, premBed ? 2 : 1);
  }
  if (G.inside === 'farmhouse') {
    const owned = !!(G.farm && G.farm.lands && G.farm.lands.includes('land_house'));
    return sleepAt(owned ? '내 시골 농가 방에서 맑은 공기를 마시며 푹 잤다.' : '시골 빈집 방바닥에 이불을 펴고 풀벌레 소리를 들으며 푹 잤다.', owned ? 45 : 34, owned ? 2 : 1);
  }
  if (G.inside === 'minbak') {
    return sleepAt('파도 소리를 자장가 삼아 바닷가 민박방에서 푹 잤다.', 35, 1);
  }
  const ownHome = G.estate && G.estate.includes('home');
  const drop = premBed ? 55 : ownHome ? 45 : 30;
  sleepAt(premBed ? '프리미엄 메모리폼 침대에서 구름 위처럼 푹 잤다! 피로가 싹 사라졌다.' : ownHome ? '내 집에서 마음 편히 푹 잤다. 피로와 스트레스가 싹 풀렸다.' : '기절하듯 푹 잤다. 몸이 한결 가볍다.', drop, (premBed || ownHome) ? 2 : 1);
};
PLACE_ACT.room.terrace = () => fade(() => {
  G.minutes += 20;
  say('옥탑방 창문을 열고 달빛 상점가 바람을 쐬며 숨을 돌렸다.' + calmMsg(relax(5)), 3);
});
PLACE_ACT.room.farmtea = () => fade(() => {
  const r = restRecover(16, 4, 'farmtea', 2);
  if (!r.ok) return say('주전자에 끓여 둔 보리차를 오늘 몫(2잔) 다 마셨다. 내일 새로 끓이자.', 2.8);
  G.minutes += 15;
  say(`앉은뱅이 상 앞에서 구수한 보리차를 한 잔 마셨다. (스태미나 +${r.sta} · 오늘 잔여 ${r.left}잔)` + calmMsg(r.calm), 3);
});
PLACE_ACT.room.washfeet = () => fade(() => {
  G.minutes += 10;
  say('민박방 수돗가에서 모래 묻은 발을 시원하게 씻었다.' + calmMsg(relax(2)), 2.5);
});
PLACE_ACT.prop.rooftop_door = () => G.startLoc === 'st_shop'
  ? ['상점가 옥탑방 들어가기', () => fade(() => { enterRoom({ inside: 'rooftop', door: 33470 }); say('달빛 상점가 옥탑방에 들어왔다.', 2); })]
  : null;
