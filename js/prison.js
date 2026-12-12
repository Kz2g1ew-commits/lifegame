'use strict';
// ================= 초아 교도소 (prison.js) =================
// Dedicated prison map ('prison') when arrested by Police / Mountain Rangers / Military Police.
// Real-time sentence (180s ~ 300s = 3~5 real minutes!) with interactive inmates (sea treasure lore,
// hidden maps lore, real-time fistfight brawl!), prison labor (-15s), and early bail!

AREAS.prison = {
  id: 'prison', name: '초아 교도소', w: 2240, under: true, noCar: true,
  minWalkX: 80, maxWalkX: 2150,
  segments: [
    { id: 'p_guard', name: '면회·출소 데스크', x0: 0, x1: 720, color: '#5c6e88' },
    { id: 'p_cells', name: '수감동 복도', x0: 720, x1: 2240, color: '#4c5668' },
  ],
  buildings: [],
  props: [
    { kind: 'pguard', x: 200 },
    { kind: 'plabor', x: 560 },
    { kind: 'inmate_sailor', x: 960 },
    { kind: 'inmate_thief', x: 1420 },
    { kind: 'inmate_brawler', x: 1880 },
  ],
  backdrop(c, cam) {
    // Cold slate concrete prison corridor + fluorescent ceiling bars + high barred clerestory windows
    R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#1e2430'], [0.55, '#2b3342'], [1, '#232a38']]));
    // Concrete block horizontal seams
    for (let y = 76; y < GY; y += 38) R(c, 0, y, W, 1.2, 'rgba(8,12,20,0.28)');
    // Ceiling & cool fluorescent strip lights
    R(c, 0, 0, W, 44, '#161b24');
    for (let u = 180; u < 2200; u += 360) {
      const sx = u - cam;
      if (sx < -160 || sx > W + 160) continue;
      RR(c, sx - 64, 42, 128, 7, 2, '#d8ecff');
      PG(c, [sx - 64, 49, sx + 64, 49, sx + 140, GY, sx - 140, GY],
        vg(c, 49, GY, [[0, 'rgba(180,220,255,0.09)'], [1, 'rgba(180,220,255,0)']]));
      // High barred prison window
      RR(c, sx - 46, 86, 92, 34, 3, '#3c4c68');
      for (let bx = -32; bx <= 32; bx += 16) R(c, sx + bx, 86, 3, 34, '#181e28');
    }
    // 4 Barred Prison Cells along the rear wall (x = 760..2080)
    for (let i = 0; i < 4; i++) {
      const cx = 860 + i * 330 - cam;
      if (cx < -200 || cx > W + 200) continue;
      RR(c, cx - 120, GY - 196, 240, 196, 3, '#181d28');
      // Cell cot silhouette inside
      RR(c, cx - 96, GY - 54, 108, 18, 3, '#3c4658');
      RR(c, cx - 92, GY - 60, 26, 8, 2, '#b8c0cc');
      // Vertical steel bars
      R(c, cx - 122, GY - 198, 244, 8, '#384254');
      for (let bx = -112; bx <= 112; bx += 22) R(c, cx + bx, GY - 192, 4.5, 192, '#4a5568');
      // Cell room plaque
      RR(c, cx - 28, GY - 224, 56, 20, 4, '#1a202c');
      T(c, `10${i + 1}호`, cx, GY - 213.5, 11, '#b8c4d8', 700);
    }
    // Guard desk wall sign on left
    const gx = 200 - cam;
    if (gx > -200 && gx < W + 200) {
      RR(c, gx - 110, GY - 216, 220, 32, 5, '#192234');
      T(c, '초아 교도소 · 관리 데스크', gx, GY - 199.5, 13, '#88bce8', 800);
    }
  },
  ground(c, cam) {
    // Polished cold prison concrete corridor floor + yellow safety walkway stripe
    R(c, 0, GY, W, H - GY, vg(c, GY, H, [[0, '#4a5260'], [0.45, '#3a414e'], [1, '#262b36']]));
    R(c, 0, GY + 16, W, 3, 'rgba(232,196,88,0.45)');
    for (let u = Math.floor(cam / 180) * 180; u < cam + W + 180; u += 180) {
      R(c, u - cam, GY, 1.5, H - GY, 'rgba(0,0,10,0.22)');
    }
  },
};

PROP_ART.pguard = (c, x) => {
  // Counter and hands share one layer, so the desk stays fixed on the floor.
  Entities.drawSprite(c, 'npc_guard', x, GY, null, 1, { noBob: true, noShadow: true });
  RR(c, x - 44, GY - 178, 88, 20, 5, '#171e2c');
  T(c, '교도관 (출소)', x, GY - 167.5, 11, '#88c4f0', 700);
};
PROP_ART.plabor = (c, x) => {
  // Prison labor workbench: stool, folded paper bags w/ twine handles, tilted kraft paper stack & glue pot
  // Folding wooden stool beside bench
  RR(c, x - 74, GY - 30, 22, 5, 2, '#6a553e'); R(c, x - 70, GY - 25, 4, 25, '#4e3f2f'); R(c, x - 58, GY - 25, 4, 25, '#4e3f2f');
  // Workbench
  RR(c, x - 56, GY - 54, 112, 9, 3, '#7e664b'); R(c, x - 56, GY - 54, 112, 2.5, '#997e5e');
  R(c, x - 48, GY - 45, 8, 45, '#584735'); R(c, x + 40, GY - 45, 8, 45, '#584735');
  R(c, x - 40, GY - 16, 80, 4, '#4c3e2e'); // lower stretcher bar
  // Tilted kraft paper stack on left
  for (let i = 0; i < 4; i++) RR(c, x - 42 + i * 1.4, GY - 58 - i * 4, 30, 4, 1, i % 2 ? '#dccfb4' : '#cbbca0');
  // Glue pot & wooden applicator brush in center
  RR(c, x - 6, GY - 68, 12, 14, 2, '#e6ecf2'); R(c, x - 6, GY - 68, 12, 4, '#4e76a6');
  c.strokeStyle = '#9a7a54'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, GY - 68); c.lineTo(x + 7, GY - 78); c.stroke();
  // Finished folded shopping bags with crease lines & twine loop handles on right
  for (let i = 0; i < 2; i++) {
    const bx = x + 14 + i * 16;
    RR(c, bx, GY - 76, 20, 22, 1.5, i ? '#d2c2a2' : '#c4b292');
    R(c, bx + 2, GY - 60, 16, 1.2, 'rgba(60,44,28,0.28)'); // bottom fold crease
    c.strokeStyle = '#7a6246'; c.lineWidth = 1.4; c.beginPath(); c.arc(bx + 10, GY - 76, 4.5, Math.PI, 0); c.stroke();
  }
  RR(c, x - 54, GY - 106, 108, 22, 5, '#171e2c');
  T(c, '노역 (-15초)', x, GY - 94.5, 11, '#f0d078', 700);
};
PROP_ART.inmate_sailor = (c, x) => {
  Entities.drawSprite(c, 'npc_inmate_sailor', x, GY + 8, null, -1, { t: now, phase: 1 });
  RR(c, x - 48, GY - 178, 96, 20, 5, 'rgba(20,25,36,0.88)');
  T(c, '늙은 밀수 선원', x, GY - 167.5, 10.5, '#86d8e4', 700);
};
PROP_ART.inmate_thief = (c, x) => {
  Entities.drawSprite(c, 'npc_inmate_thief', x, GY + 8, null, -1, { t: now, phase: 2 });
  RR(c, x - 46, GY - 174, 92, 20, 5, 'rgba(20,25,36,0.88)');
  T(c, '전직 도둑 쥐발', x, GY - 163.5, 10.5, '#d4b4f0', 700);
};
PROP_ART.inmate_brawler = (c, x) => {
  if (G.prison && G.prison.brawling) return; // drawn by Combat actor during active brawl!
  Entities.drawSprite(c, 'npc_brawler', x, GY + 8, null, -1, { t: now, phase: 3 });
  RR(c, x - 50, GY - 194, 100, 20, 5, 'rgba(20,25,36,0.88)');
  T(c, '교도소 덩치 철수', x, GY - 183.5, 10.5, '#f08878', 700);
};
Object.assign(PROP_REACH, { pguard: 85, plabor: 80, inmate_sailor: 76, inmate_thief: 76, inmate_brawler: 80 });

function fmtSec(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
}

function sendToPrison(reason = '법령 위반', secs = 210, bail = 1500000) {
  if (AREA.id === 'prison') return;
  const cm = typeof hasTrait === 'function' && hasTrait('comp_cellmate');
  const effSecs = cm ? Math.round(secs * 0.65) : secs;
  const effBail = cm ? Math.round(bail * 0.60 / 10000) * 10000 : bail;
  // Confiscate stolen military contraband (rifle/bayonet/grenade/helmet/secret_doc) from bag & gear on arrest — and return confiscated military gear to the armory locker!
  for (const k in G.equip) {
    if (G.equip[k] && ITEMS[G.equip[k]]?.mil) {
      if (typeof restockBaseMil === 'function') restockBaseMil(G.equip[k], 1);
      G.equip[k] = null;
    }
  }
  const savedWpn = G.equip.weapon || null;
  if (G.equip.weapon) G.equip.weapon = null;
  if (G.bag && Array.isArray(G.bag.slots)) {
    for (let i = 0; i < G.bag.slots.length; i++) {
      const s = G.bag.slots[i];
      if (s && ITEMS[s.id]?.mil) {
        if (typeof restockBaseMil === 'function') restockBaseMil(s.id, s.n || 1);
        G.bag.slots[i] = null;
      }
    }
  }
  G.driving = false;
  G.prison = {
    reason,
    totalSec: effSecs,
    remSec: effSecs,
    bail: effBail,
    savedWpn,
    brawling: false,
    wonBrawl: false,
  };
  fade(() => {
    goArea('prison', 420, 1);
    player.y = 606;
    G.hp = Math.max(45, Math.round(hpMaxOf() * 0.65));
    G.sta = staMaxOf();
    addStress(12);
    if (typeof Combat !== 'undefined') Combat.resetArea('prison', G.minutes, true);
    dialog('경찰관', [
      `당신을 [${reason}] 혐의로 현행범 체포합니다.`,
      `초아 교도소에서 현실 시간 ${fmtSec(effSecs)} 동안 복역해야 출소할 수 있습니다.`,
      '노역으로 형기를 조금씩 줄이거나, 보석금을 내고 조기 석방될 수 있습니다. 안에서 사고 치지 마십시오.',
    ]);
  });
}

function releaseFromPrison(viaBail = false) {
  const P0 = G.prison;
  const savedWpn = P0 && P0.savedWpn;
  G.prison = null;
  fade(() => {
    if (savedWpn && !G.equip.weapon) G.equip.weapon = savedWpn;
    G.minutes += 180;
    goArea('town', 6010, 1);
    player.y = 612;
    if (typeof Combat !== 'undefined') Combat.resetArea('town', G.minutes, true);
    say(viaBail ? '보석금을 내고 초아 교도소에서 조기 석방됐다! 바깥 공기가 상쾌하다.' : '형기를 모두 채우고 초아 교도소에서 출소했다! 다시는 잡히지 말자.', 4.5);
  });
}

function prisonBrawlLeftToday() {
  const day = G.day || 1;
  const used = G.prisonBrawlDay === day ? (G.prisonBrawlsToday || 0) : 0;
  return Math.max(0, 2 - used);
}

function startPrisonBrawl() {
  if (!G.prison || G.prison.brawling) return;
  if (G.prison.remSec <= 0) return say('형기가 이미 끝났다! 교도관에게 출소 수속을 밟자.', 2.5);
  if (prisonBrawlLeftToday() <= 0) return dialog('교도소 덩치 철수', ['오늘은 벌써 두 판이나 붙었습니다, 형님! 교도관 눈치도 보이니 내일 다시 한 수 부탁드리겠습니다.']);
  if (G.hp < 30) return say('몸 상태가 안 좋다. 잠시 숨 돌리고 붙자.', 2);
  G.prison.brawling = true;
  if (typeof Combat !== 'undefined') {
    Combat.resetArea('prison', G.minutes, true);
    Combat.spawnActor({
      id: 'prison_brawler',
      x: 1880, y: 606, minX: 780, maxX: 2120, face: -1,
      hp: 460, bossAtk: 32, aggro: true, noRespawn: true,
      customName: '교도소 덩치 철수',
      customDraw: Entities.drawFighter,
      customSpec: { hp: 460, atk: 32, armor: 14, kbRes: 0.72, speed: 174, aggro: 1200, range: 98, windup: 0.32, attackDur: 0.30, cd: 0.86, lunge: 86, hostile: true, boss: true, cause: 'melee' },
      onKill: () => {
        if (!G.prison) return;
        G.prison.brawling = false;
        const firstEver = !G.prisonFirstWin;
        G.prisonFirstWin = true;
        G.prison.wonBrawl = true;
        G.prisonRep = true;
        const day = G.day || 1;
        G.prisonBrawlsToday = (G.prisonBrawlDay === day ? (G.prisonBrawlsToday || 0) : 0) + 1;
        G.prisonBrawlDay = day;
        const cutSec = firstEver ? 60 : 30;
        G.prison.remSec = Math.max(0, G.prison.remSec - cutSec);
        const cash = firstEver ? 120000 : 35000;
        G.money += cash;
        const ups = [['str', train('str', firstEver ? 5.0 : 3.0)], ['con', train('con', firstEver ? 4.0 : 2.5)]];
        if (firstEver) {
          addItem('bandage'); addItem('painkiller'); addItem('ramen'); addItem('drink');
        } else {
          addItem('drink');
        }
        const rewardTag = [
          `체감 형기 -${cutSec}초`,
          `영치금 +${fmtMoney(cash)}`,
          firstEver ? '구급키트·진통제·컵라면·음료 획득' : '이온음료 획득',
        ].join(' · ');
        dialog('교도소 덩치 철수', [
          '크윽… 주먹이 진짜 쇠망치 같으십니다! 103호 서열, 깔끔하게 인정합니다, 형님!',
          firstEver
            ? '제 비상 영치금 ₩12만 원에 교도관 몰래 챙겨 둔 응급 키트랑 진통제, 간식까지 싹 다 넘겨 드리겠습니다. 101호 영감이랑 102호 쥐발이도 이제 형님께 깍듯하게 모시며 진짜 알짜 정보를 다 풀어 놓을 겁니다.'
            : '역시 형님이랑 실전 스파링하는 게 시간이 제일 빨리 갑니다! 내기 영치금 ₩35,000이랑 이온음료 받아 가십시오!',
          `(${rewardTag}${upText(ups)})`,
        ]);
      },
    });
  }
  say('교도소 덩치 철수와 주먹질 시작! 공격(F)과 회피(V)로 제압하자!', 3.5);
}

function onPrisonKO() {
  if (!G.prison) return;
  G.prison.brawling = false;
  if (typeof Combat !== 'undefined') Combat.resetArea('prison', G.minutes, true);
  G.hp = 20;
  player.x = 760;
  dialog('교도관', ['거기, 복도에서 싸우지 마십시오! 둘 다 당장 떨어지세요!', '(얼굴이 욱신거린다. 체력이 20으로 떨어졌다.)']);
}

function prisonTick(dt) {
  if (AREA.id !== 'prison' || !G.prison) return;
  if (G.prison.remSec > 0) {
    G.prison.remSec = Math.max(0, G.prison.remSec - dt);
    if (G.prison.remSec === 0) {
      say('🎉 형기가 만료됐다! 왼쪽 교도관 데스크에서 출소 수속을 밟자!', 5);
    }
  }
}

function drawPrisonHUD(c) {
  if (AREA.id !== 'prison' || !G.prison || G.ui) return;
  const P0 = G.prison;
  const frac = P0.totalSec > 0 ? clamp(1 - P0.remSec / P0.totalSec, 0, 1) : 1;
  const ready = P0.remSec <= 0;
  const bw = 420, bh = 52, bx = (W - bw) / 2, by = 16;
  panel(c, bx, by, bw, bh, 0.92, 12);
  T(c, ready ? '✓ 출소 가능! 왼쪽 교도관에게 이동' : `⛓ 초아 교도소 · 출소까지 ${fmtSec(P0.remSec)}`, bx + 16, by + 18, 12.5, ready ? '#6ec898' : '#f0be58', 800, 'left');
  T(c, P0.reason, bx + bw - 16, by + 18, 10.5, UIC.dim, 600, 'right');
  RR(c, bx + 16, by + 33, bw - 32, 9, 4.5, 'rgba(255,255,255,0.12)');
  RR(c, bx + 16, by + 33, Math.max(6, (bw - 32) * frac), 9, 4.5, ready ? '#6ec898' : '#7ab0e0');
}

PLACE_ACT.prop.pguard = ['교도관에게 말 걸기', () => {
  if (!G.prison) return releaseFromPrison(false);
  const P0 = G.prison;
  const opts = [];
  if (P0.remSec <= 0) {
    opts.push({ label: '출소 수속 밟고 나가기', sub: '형기 만료 · 초아역 앞으로 복귀', price: 0, run: () => releaseFromPrison(false) });
  } else {
    opts.push({ label: `남은 형기 확인 (${fmtSec(P0.remSec)})`, sub: '현실 시간이 흐르거나 노역 작업대에서 15초씩 단축 가능', price: 0, run: () => say(`출소까지 아직 ${fmtSec(P0.remSec)} 남았다. 노역을 하거나 수감자들과 얘기하며 버티자.`, 3.5) });
    opts.push({ label: '보석금 내고 즉시 조기 석방', sub: '거액의 보석금을 납부하고 바로 출소', price: P0.bail, run: () => releaseFromPrison(true) });
  }
  choose('초아 교도소 · 교도관', opts);
}];

PLACE_ACT.prop.plabor = ['종이봉투 접기 노역 (-15초)', () => {
  if (!G.prison) return;
  if (G.prison.remSec <= 0) return say('형기가 이미 끝났다! 왼쪽 교도관에게 출소 수속을 밟자.', 2.5);
  if (G.prison.brawling) return say('싸우는 중에는 작업할 수 없다!', 2);
  if (G.sta < 8) return say('팔이 너무 뻐근하다. 잠깐 쉬고 다시 접자.', 2);
  G.sta = Math.max(0, G.sta - 8);
  G.minutes += 15;
  G.money += 3000;
  addStress(2);
  G.prison.remSec = Math.max(0, G.prison.remSec - 15);
  say(`종이봉투를 열심히 접었다! 형기 -15초 단축 · 노역비 +₩3,000 (남은 시간 ${fmtSec(G.prison.remSec)})`, 3);
}];

const hasPrisonRep = () => !!(G.prisonRep || (G.prison && G.prison.wonBrawl));

PLACE_ACT.prop.inmate_sailor = ['늙은 밀수 선원과 대화', () => {
  const rep = hasPrisonRep();
  if (!rep) {
    return choose('늙은 밀수 선원 (101호)', [
      { label: '바다 밑 보물 이야기 좀 들려주세요', sub: '신입 경계 중 · 103호 철수 제압 시 핵심 정보 개방', price: 0, run: () => dialog('늙은 밀수 선원', [
        '흥, 어제 막 들어온 신입한테 30년 바다 밥 먹고 캐낸 노다지를 공짜로 풀어 줄 것 같냐?',
        '바람곶 앞바다 밑에 값나가는 게 잠들어 있다는 소문 정도야 항구 사람들도 다 알지. 진짜 좌표랑 요령이 듣고 싶으면 저쪽 103호 덩치 철수 코부터 납작하게 눌러 놓고 와 봐.',
      ]) },
      { label: '어쩌다 여기 들어오셨어요?', sub: '잡담', price: 0, run: () => dialog('늙은 밀수 선원', ['신입이 꼬치꼬치 캐묻긴… 바다에서 좀 건지다 해경이랑 마주쳤을 뿐이야. 가서 종이봉투나 접어.']) },
    ]);
  }
  return choose('늙은 밀수 선원 (101호 · 서열 인정)', [
    { label: '바다 밑 보물 이야기 좀 들려주세요', sub: `★ 심해 탐사 & 침몰선 핵심 정보${!G.prisonSailorGift ? ' + 낚시 숙련 +3 전수' : ''}`, price: 0, run: () => {
      const lines = [
        '어이구, 103호 철수를 맨주먹으로 눕힌 형님이시네요! 형님 같은 분께는 30년 바다 노다지 비밀을 아낌없이 다 알려 드려야죠.',
        '바람곶 해수욕장 방파제에서 원양어선 바람곶호를 타고 나가서, 낚시 숙련 55·체질 12를 넘기고 조타실에서 개인 심해 잠수장비(₩45만)를 맞춰 보세요. 그러면 선장이 심해 잠수 밧줄을 내려 주거든요.',
        '수심 45m 침몰 화물선 선장실 금고엔 ₩58만짜리 유물이 잠들어 있고, 더 깊은 120m 열수구엔 개당 ₩78만짜리 희귀 광물이 반짝거려요.',
        '대신 물속에선 총이 먹통이니까 선장한테 수중 작살을 꼭 챙기시고, 상어랑 대왕오징어 공격은 회피(V)로 피하면서 산소(O₂)가 바닥나기 전에 올라오셔야 해요!',
      ];
      if (!G.prisonSailorGift) {
        G.prisonSailorGift = true;
        G.skill.fish = Math.min(100, (G.skill.fish || 0) + 3);
        lines.push('덤으로 제가 30년 뱃일하면서 터득한 입질 감각이랑 릴링 요령도 싹 적어 드릴게요. 바다 나가시면 분명 써먹으실 거예요! (낚시 숙련 +3)');
      }
      dialog('늙은 밀수 선원', lines);
    } },
    { label: '어쩌다 여기 들어오셨어요?', sub: '잡담', price: 0, run: () => dialog('늙은 밀수 선원', ['침몰선에서 건진 방수 화물을 해경 순시선 코앞에서 꺼내다 딱 걸렸죠 뭐. 형님 출소하시면 바람곶 앞바다에서 꼭 한탕 크게 건지세요!']) },
  ]);
}];

PLACE_ACT.prop.inmate_thief = ['전직 도둑 쥐발과 대화', () => {
  const rep = hasPrisonRep();
  if (!rep) {
    return choose('전직 도둑 쥐발 (102호)', [
      { label: '초아동에 숨겨진 구역이나 돈 되는 루트 있나요?', sub: '신입 경계 중 · 103호 철수 제압 시 핵심 정보 개방', price: 0, run: () => dialog('전직 도둑 쥐발', [
        '쉿, 목소리 낮춰. 내가 너를 뭘 믿고 초아동 뒷구멍 루트를 다 불어?',
        '이 방에서 입 열게 하려면 최소한 103호 덩치 철수 정도는 제압해서 실력 증명부터 하고 와. 괜히 어설픈 애한테 털어놨다가 교도관 귀에 들어가면 나만 피곤해지거든.',
      ]) },
      { label: '합법적으로 크게 버는 길은 없나요?', sub: '가벼운 팁', price: 0, run: () => dialog('전직 도둑 쥐발', ['합법? 뭐 도서관에서 공부해서 병원이나 발전소 쪽 노리면 된다더라. 더 굵직한 얘긴 103호에서 인정받고 나서 하자고.']) },
    ]);
  }
  return choose('전직 도둑 쥐발 (102호 · 서열 인정)', [
    { label: '초아동에 숨겨진 구역이나 돈 되는 루트 있나요?', sub: `★ 숨겨진 맵 & 뒷세계 기밀${!G.prisonThiefGift ? ' + ₩5만·민첩 훈련' : ''}`, price: 0, run: () => {
      const lines = [
        '형님! 방금 철수 형님이 바닥에 뻗는 걸 똑똑히 봤습니다. 형님 같은 실력자분께는 제가 아는 초아동 기밀을 싹 다 말씀드리겠습니다!',
        '초아역 지하철 승강장 맨 오른쪽 끝에 "관계자 외 출입금지" 문이 있습니다. 자물쇠가 늘 헐거우니 거기로 들어가 선로를 따라 쭉 걷다 점검구로 내려가시면 하수구가 나옵니다. 거기 사는 쥐 수인 의뢰를 해결하시면 총포상 영구 15% 할인에 ₩320만까지 챙겨 줍니다.',
        '그리고 매봉산 등산로에서 계곡 쪽 이끼 오솔길은 안전한 "약초 골짜기"이고, 깊은 숲 출입금지 너머는 고라니·멧돼지·반달가슴곰이 나오는 "깊은 사냥터"입니다.',
        '아, 고속도로 제7사단 군부대는 새벽 0시~5시 사이에 위병이 졸고 있습니다. 그때 몰래 들어가시거나 암시장 정보상 의뢰를 받고 정면 돌파하시면 크게 챙기실 수 있습니다.',
      ];
      if (!G.prisonThiefGift) {
        G.prisonThiefGift = true;
        G.money += 50000;
        const ups = [['dex', train('dex', 4.0)]];
        lines.push(`그리고 이건 출소하실 때 쓰시라고 변기 뒤편에 숨겨 둔 비상 쌈짓돈 ₩50,000이랑 제 발소리 죽이는 몸놀림 요령입니다! (₩50,000 획득 · 민첩 실전 훈련 +4.0${upText(ups)})`);
      }
      dialog('전직 도둑 쥐발', lines);
    } },
    { label: '합법적으로 크게 버는 길은 없나요?', sub: '★ 고수익 합법 루트 상세 팁', price: 0, run: () => dialog('전직 도둑 쥐발', ['감방이 싫으시면 도서관에서 공부를 빡세게 하셔서 초아 연합병원 전문의(시급 ₩95,000)나 바람곶 원전 운전원(₩65,000)을 노려 보십시오. 아니면 푸른언덕 CC 프로 골프 우승 상금 ₩180만도 꽤 쏠쏠합니다, 형님!']) },
  ]);
}];

PLACE_ACT.prop.inmate_brawler = () => {
  if (G.prison && G.prison.brawling) return null;
  const rep = hasPrisonRep();
  return ['교도소 덩치 철수와 대화 / 주먹질', () => choose(rep ? '교도소 덩치 철수 (103호 · 서열 2위)' : '교도소 덩치 철수 (103호)', [
    { label: `👊 주먹질 한 판 붙는다! (실시간 · 오늘 잔여 ${prisonBrawlLeftToday()}/2회)`, sub: G.prisonFirstWin ? 'HP 460 · ATK 32 · 승리 시 ₩3.5만 + 형기 -30초 + 근력·체질 훈련' : 'HP 460 · ATK 32 · 초회 ₩12만+구급품+-60초 + 서열 인정!', price: 0, run: () => startPrisonBrawl() },
    { label: '그냥 지나간다', sub: '잡담', price: 0, run: () => dialog('교도소 덩치 철수', [
      rep ? '형님, 몸 근질거리시면 언제든 불러 주십시오! 스파링 상대는 제가 확실히 해 드리겠습니다.' : '신입이냐? 심심해 죽겠구만… 몸 근질거리면 언제든 말 걸어. 주먹 한번 섞으면 시간이 훅 가거든.',
    ]) },
  ])];
};
