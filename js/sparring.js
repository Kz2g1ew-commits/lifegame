'use strict';
// ================= 초아 체육관 스파링 링 전용 아레나 =================
// Dedicated boxing ring area ('ringarena') entered from the Gym's ring.
// Pure unarmed + Dodge(V) combat against 5 distinct boxers with unique stats, patterns, and purses.

const SPARRING_ROSTER = [
  {
    id: 'boxer_1', name: '연습생 민서', title: '입문 스파링', prize: 60000,
    hp: 130, atk: 14, armor: 4, kbRes: 0.25, speed: 156, range: 88, windup: 0.34, attackDur: 0.26, cd: 1.00, lunge: 58,
    reqTxt: '권장: 근력 7+ · 가벼운 잽 위주',
  },
  {
    id: 'boxer_2', name: '동호인 태희', title: '아마추어 복서', prize: 150000,
    hp: 240, atk: 21, armor: 8, kbRes: 0.40, speed: 180, range: 92, windup: 0.29, attackDur: 0.25, cd: 0.82, lunge: 74,
    reqTxt: '권장: 근력 10 · 체질 9 · 빠른 스텝 연타',
  },
  {
    id: 'boxer_3', name: '킥복서 지윤', title: '전직 입식 타격가', prize: 350000,
    hp: 390, atk: 29, armor: 12, kbRes: 0.55, speed: 196, range: 116, windup: 0.30, attackDur: 0.30, cd: 0.78, lunge: 118,
    reqTxt: '권장: 근력 13 · 체질 11 · 긴 리치 돌진',
  },
  {
    id: 'boxer_4', name: '헤비급 강철', title: '프로 헤비급 도전자', prize: 750000,
    hp: 580, atk: 40, armor: 16, kbRes: 0.75, speed: 162, range: 108, windup: 0.42, attackDur: 0.34, cd: 1.00, lunge: 98, swipe: true,
    reqTxt: '권장: 근력 16 · 강타 회피 필수!',
  },
  {
    id: 'boxer_5', name: '체육관 관장', title: '초아 지역 챔피언', prize: 1800000, champ: true,
    hp: 820, atk: 52, armor: 20, kbRes: 0.88, speed: 202, range: 118, windup: 0.32, attackDur: 0.32, cd: 0.75, lunge: 114, swipe: true,
    reqTxt: '권장: 근력 19+ · 첫 우승 글러브!',
  },
];

AREAS.ringarena = {
  id: 'ringarena', name: '초아 체육관 · 스파링 링', w: 1400, under: true, noCar: true,
  minWalkX: 250, maxWalkX: 1150,
  segments: [{ id: 'ring_main', name: '스파링 링', x0: 0, x1: 1400, color: '#c84a42' }],
  buildings: [],
  props: [{ kind: 'ringexit', x: 268 }],
  backdrop(c, cam) {
    // Dark arena rafters + volumetric boxing ring overhead spotlights + cheering crowd silhouettes
    R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#0d1018'], [0.6, '#151b28'], [1, '#1b2232']]));
    // Steel ceiling truss
    R(c, 0, 26, W, 12, '#0a0d14');
    for (let x = -((cam * 0.4) % 90); x < W + 90; x += 90) {
      c.strokeStyle = '#141926'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, 26); c.lineTo(x + 45, 58); c.lineTo(x + 90, 26); c.stroke();
    }
    // Overhead ring light rig + volumetric cones
    const rigX = 700 - cam;
    R(c, rigX - 320, 62, 640, 14, '#1c2332');
    for (const ox of [-230, 0, 230]) {
      const lx = rigX + ox;
      RR(c, lx - 28, 74, 56, 10, 3, '#fff4dc');
      PG(c, [lx - 26, 84, lx + 26, 84, lx + 170, GY + 18, lx - 170, GY + 18],
        vg(c, 84, GY + 18, [[0, 'rgba(255,244,218,0.18)'], [0.7, 'rgba(255,244,218,0.05)'], [1, 'rgba(255,244,218,0)']]));
    }
    // Gym banners on rear wall
    const drawBanner = (bx, col, t1, t2) => {
      const sx = bx - cam;
      if (sx < -160 || sx > W + 160) return;
      RR(c, sx - 64, 126, 128, 170, 4, col);
      RR(c, sx - 58, 132, 116, 158, 3, 'rgba(0,0,0,0.22)');
      T(c, t1, sx, 186, 14, '#eef2f8', 800);
      T(c, t2, sx, 212, 11, 'rgba(255,255,255,0.72)', 600);
    };
    drawBanner(360, '#2a3c58', 'CHOA GYM', 'BOXING CLUB');
    drawBanner(700, '#5a2428', 'SPARRING', 'OFFICIAL RING');
    drawBanner(1040, '#2a3c58', 'CHAMPION', 'LEAGUE');

    // Arena spectator silhouettes along lower rear stands
    for (let u = 80; u < 1340; u += 44) {
      const sx = u - cam;
      if (sx < -40 || sx > W + 40) continue;
      const h = 42 + (hash01(u) * 18);
      const col = u % 88 === 0 ? '#121724' : '#171d2c';
      E(c, sx, GY - h - 8, 11, 12, col);
      RR(c, sx - 15, GY - h + 4, 30, h, 8, col);
    }
  },
  ground(c, cam) {
    // Dark arena floor outside the ring apron
    R(c, 0, GY, W, H - GY, '#111520');
    const rx0 = 210 - cam, rx1 = 1190 - cam, rw = rx1 - rx0;
    // Elevated boxing ring canvas mat (crisp pale slate-blue)
    R(c, rx0, GY, rw, 152, vg(c, GY, GY + 152, [[0, '#cfd8e4'], [0.7, '#b8c4d4'], [1, '#98a6b8']]));
    // Ring apron border & red/blue corner pads
    R(c, rx0, GY + 148, rw, 22, '#202838');
    R(c, rx0, GY + 148, rw, 3, '#d84238');
    // Center ring emblem
    c.save();
    c.strokeStyle = 'rgba(42,64,96,0.25)'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(700 - cam, GY + 68, 110, 28, 0, 0, Math.PI * 2); c.stroke();
    T(c, 'CHOA GYM', 700 - cam, GY + 70, 20, 'rgba(42,64,96,0.28)', 900);
    c.restore();
    // Ring edge lines
    R(c, rx0 + 18, GY + 8, rw - 36, 2, 'rgba(42,64,96,0.22)');
    R(c, rx0 + 18, GY + 132, rw - 36, 2, 'rgba(42,64,96,0.22)');
  },
  fore(c, cam, _st, layer) {
    const rx0 = 210 - cam, rx1 = 1190 - cam, rw = rx1 - rx0;
    if (layer === 'back') {
      // Rear corner posts (Red left, Blue right) + 3 taut rear ropes
      for (const [px, col] of [[rx0, '#c83e36'], [rx1 - 14, '#3668b4']]) {
        RR(c, px, GY - 140, 14, 152, 3, col);
        RR(c, px - 2, GY - 144, 18, 8, 2, '#e8ecf4');
      }
      for (const [ry, col] of [[GY - 118, '#c83e36'], [GY - 80, '#e4e8f0'], [GY - 42, '#3668b4']]) {
        R(c, rx0 + 12, ry, rw - 24, 4, col);
        R(c, rx0 + 12, ry + 3, rw - 24, 1.5, 'rgba(0,0,0,0.3)');
      }
    } else if (layer === 'front') {
      // Foreground semi-transparent lower ropes so fighters feel truly inside the ring!
      c.save();
      c.globalAlpha = 0.52;
      for (const [ry, col] of [[GY + 28, '#c83e36'], [GY + 64, '#e4e8f0'], [GY + 100, '#3668b4']]) {
        R(c, rx0, ry, rw, 3.5, col);
      }
      c.restore();
    }
  },
};

PROP_ART.ringexit = () => {};
PROP_REACH.ringexit = 72;
PLACE_ACT.prop.ringexit = ['기권하고 링 내려가기', () => {
  choose('스파링을 중단할까?', [
    { label: '기권하고 체육관으로 돌아간다', sub: '상금은 받을 수 없지만 부상은 피한다', price: 0, run: () => finishSparring('forfeit') },
    { label: '계속 싸운다', sub: '링으로 복귀', price: 0, run: () => {} },
  ]);
}];

function startSparringMatch(tierIdx) {
  const opp = SPARRING_ROSTER[tierIdx];
  if (!opp) return;
  if (G.sta < 20) return say('스태미나가 20 이상 있어야 스파링에 나갈 수 있다.', 3);
  if (G.hp < 35) return say('체력이 너무 낮다. 회복하고 링에 오르자.', 3);
  const day = G.day || 1;
  G.sparsToday = (G.sparDay === day ? (G.sparsToday || 0) : 0) + 1;
  G.sparDay = day;
  const savedWpn = G.equip.weapon;
  if (savedWpn) G.equip.weapon = null; // Pure boxing rules: no weapons inside the ring!
  G.spar = { idx: tierIdx, oppId: opp.id, savedWpn, done: false, t0: now };
  fade(() => {
    goArea('ringarena', 430, 1);
    player.y = 602;
    if (typeof Combat !== 'undefined') {
      Combat.resetArea('ringarena', G.minutes, true);
      Combat.spawnActor({
        id: opp.id,
        x: 960, y: 602,
        minX: 270, maxX: 1130,
        face: -1,
        hp: opp.hp,
        bossAtk: opp.atk,
        aggro: true,
        noRespawn: true,
        customName: opp.name,
        customDraw: Entities.drawFighter,
        customSpec: {
          hp: opp.hp, atk: opp.atk, armor: opp.armor || 0,
          speed: opp.speed, aggro: 1200, range: opp.range,
          windup: opp.windup, attackDur: opp.attackDur, cd: opp.cd,
          lunge: opp.lunge, swipe: !!opp.swipe, kbRes: opp.kbRes || 0.25,
          hostile: true, boss: true, cause: 'melee',
        },
        onKill: () => finishSparring('win'),
      });
    }
    say(`🔔 땡!! [${opp.name}]과(와)의 스파링 시작! 공격(F)과 회피(V)로 승부하자!`, 4);
  });
}

function finishSparring(result) {
  if (!G.spar || G.spar.done) return;
  G.spar.done = true;
  const opp = SPARRING_ROSTER[G.spar.idx] || SPARRING_ROSTER[0];
  const savedWpn = G.spar.savedWpn;
  fade(() => {
    if (savedWpn && !G.equip.weapon) G.equip.weapon = savedWpn;
    G.minutes += 30;
    G.sta = clamp(G.sta - 18, 0, staMaxOf());
    const gymBld = AREAS.town.buildings.find(b => b.id === 'gym');
    goArea('town', gymBld.door);
    enterRoom(gymBld, 780);
    G.spar = null;

    if (result === 'win') {
      G.money += opp.prize;
      G.sparringBest = Math.max(G.sparringBest || 0, SPARRING_ROSTER.indexOf(opp) + 1);
      if (typeof codexMark === 'function') codexMark(opp.id);
      const ups = [
        ['str', train('str', 1.4 + SPARRING_ROSTER.indexOf(opp) * 0.5)],
        ['con', train('con', 1.0 + SPARRING_ROSTER.indexOf(opp) * 0.4)],
        ['dex', train('dex', 0.8 + SPARRING_ROSTER.indexOf(opp) * 0.3)],
      ];
      addStress(-8);
      let extra = '';
      if (opp.champ && !G.gotChampGlove) {
        G.gotChampGlove = true;
        addItem('champ_glove');
        extra = ' · 🏆 챔피언 글러브 획득!';
      }
      dialog('관장님', [
        `🔔 K.O.!! [${opp.name}]을(를) 꺾었어! 대단한데?!`,
        `약속한 대전 상금 ${fmtMoney(opp.prize)} 바로 챙겨 줘.${extra}`,
        `몸이 제대로 달아올랐네.${upText(ups) || ' 근력·체질·민첩 실전 경험이 쌓였다.'}`,
      ]);
    } else if (result === 'ko') {
      G.hp = Math.max(15, Math.round(hpMaxOf() * 0.25));
      addStress(10);
      const ups = [['con', train('con', 0.8)], ['str', train('str', 0.5)]];
      dialog('관장님', [
        `스톱! 여기까지! [${opp.name}]한테 제대로 한 방 먹었네.`,
        '링 안이라 바로 말렸으니까 치료비 걱정은 마. 체력 좀 챙기고 다시 도전해 봐.',
        `맞으면서도 배우는 게 있는 법이야.${upText(ups)}`,
      ]);
    } else {
      addStress(4);
      say('스파링을 기권하고 링에서 내려왔다.', 2.5);
    }
  });
}

function onSparringKO() {
  finishSparring('ko');
}

function sparringTick() {
  // Keep arena clean if exited unexpectedly
}

function drawSparringHUD(c) {
  if (AREA.id !== 'ringarena' || !G.spar || G.ui) return;
  const opp = SPARRING_ROSTER[G.spar.idx];
  const actor = typeof Combat !== 'undefined' && Combat.getActors().find(a => a.id === opp.id);
  const bw = 460, bh = 54, bx = (W - bw) / 2, by = 16;
  panel(c, bx, by, bw, bh, 0.92, 12);
  T(c, `${G.name || '나'}`, bx + 16, by + 18, 12.5, '#88d4ff', 700, 'left');
  T(c, `VS`, bx + bw / 2, by + 18, 13, '#f0be58', 900);
  T(c, `${opp.name}`, bx + bw - 16, by + 18, 12.5, '#ff8878', 700, 'right');

  // Player HP bar (left)
  const half = bw / 2 - 36;
  RR(c, bx + 16, by + 32, half, 10, 5, 'rgba(255,255,255,0.12)');
  RR(c, bx + 16, by + 32, Math.max(4, half * clamp(G.hp / Math.max(1, G.hpMax), 0, 1)), 10, 5, '#6ec898');

  // Opponent HP bar (right)
  const ohp = actor ? actor.hp : 0, omax = actor ? actor.maxHp : opp.hp;
  const rx = bx + bw / 2 + 20;
  RR(c, rx, by + 32, half, 10, 5, 'rgba(255,255,255,0.12)');
  const fw = Math.max(0, half * clamp(ohp / Math.max(1, omax), 0, 1));
  if (fw > 0) RR(c, rx + half - fw, by + 32, fw, 10, 5, '#e85a4a');
}

const MAX_SPARS_PER_DAY = 2;
function sparsLeftToday() {
  const day = G.day || 1;
  const used = G.sparDay === day ? (G.sparsToday || 0) : 0;
  return Math.max(0, MAX_SPARS_PER_DAY - used);
}
function openSparringMenu() {
  const best = G.sparringBest || 0;
  const left = sparsLeftToday();
  choose(`초아 체육관 스파링 매치 · 오늘 잔여 ${left}/${MAX_SPARS_PER_DAY}전 · ATK ${attackOf()} / HP ${hpMaxOf()}`, SPARRING_ROSTER.map((opp, i) => ({
    label: `${i + 1}단계 · ${opp.name} (${opp.title})${best > i ? ' ✓' : ''}`,
    sub: `HP ${opp.hp} · ATK ${opp.atk} · 우승 상금 ${fmtMoney(opp.prize)} · ${opp.reqTxt}`,
    price: 0,
    run: () => {
      if (sparsLeftToday() <= 0) return dialog('체육관 관장', ['오늘은 이미 두 번이나 링에 올랐잖아! 몸 상한다. 내일 다시 붙자고.']);
      startSparringMatch(i);
    },
  })));
}

// Wire into the Gym's boxing ring (merged into ROOM_ACT by main.js)!
PLACE_ACT.room.ring = () => openSparringMenu();
