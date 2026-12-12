'use strict';
// ================= 빌드 & 진행도 공유용 카드 PNG 생성·다운로드 (sharecard.js) =================
// Renders a crisp 1200x675 matte summary card onto an offscreen canvas and downloads it safely as PNG.
// Uses a cohesive matte steel-blue editorial palette and rich real-playthrough chronicle data,
// with an automatic untainted Canvas portrait fallback for strict file:// browsers so export NEVER crashes!

function drawSafeVectorPortrait(c, cx, baseY, sp, cfg) {
  const hairCol = (cfg && cfg.hairColor) || '#2d3242';
  const topCol  = (cfg && cfg.topColor)  || '#3e526b';
  const botCol  = (cfg && cfg.botColor)  || '#232836';
  const skin    = '#f7e4d8', skinD = '#e2c5b4';
  const ear     = (sp && sp.ear) || 'none';
  const earCol  = ear === 'fox' ? '#c98856' : ear === 'rabbit' ? '#e8e4e0' : ear === 'dog' ? '#8c694d' : hairCol;
  const earIn   = '#ecc2c2';
  const s = 1.48;

  c.save();
  c.translate(cx, baseY);
  c.scale(s, s);

  // Tail behind body
  if (ear === 'cat' || ear === 'fox' || ear === 'dog') {
    c.strokeStyle = earCol; c.lineWidth = ear === 'fox' ? 8 : 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-10, -64); c.quadraticCurveTo(-30, -58, -32, -78); c.stroke();
  }
  // Back hair
  c.fillStyle = okMix(hairCol, '#0a0e18', 0.25);
  c.beginPath(); c.moveTo(-16, -138); c.quadraticCurveTo(-20, -114, -15, -100); c.lineTo(15, -100); c.quadraticCurveTo(20, -114, 16, -138); c.closePath(); c.fill();
  // Legs & sneakers
  PG(c, [-10, -64, -1, -64, -2, -8, -9, -8], botCol);
  PG(c, [1, -64, 10, -64, 9, -8, 2, -8], okMix(botCol, '#080a12', 0.2));
  RR(c, -11, -9, 12, 8.5, 3, '#2d3342'); R(c, -11, -2.5, 12, 2.5, '#dde2ec');
  RR(c, 0, -9, 12, 8.5, 3, '#222836');   R(c, 0, -2.5, 12, 2.5, '#cfd6e2');
  // Hoodie / jacket torso & sleeves
  c.strokeStyle = okMix(topCol, '#080c16', 0.2); c.lineWidth = 8.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(12, -108); c.lineTo(17, -74); c.stroke();
  c.strokeStyle = topCol;
  c.beginPath(); c.moveTo(-12, -108); c.lineTo(-17, -74); c.stroke();
  E(c, -17, -71, 3.8, 4, skin); E(c, 17, -71, 3.8, 4, skinD);
  PG(c, [-15, -114, 15, -114, 13, -62, -13, -62], topCol);
  PG(c, [4, -114, 15, -114, 13, -62, 4, -62], okMix(topCol, '#080c16', 0.22));
  PG(c, [-5, -114, 5, -114, 0, -102], '#e8eef5');
  // Neck & anime face
  RR(c, -3.5, -123, 7, 10, 2, skinD);
  c.fillStyle = skin;
  c.beginPath();
  c.moveTo(-13, -138); c.quadraticCurveTo(-13, -121, 0, -119); c.quadraticCurveTo(13, -121, 13, -138);
  c.quadraticCurveTo(13, -152, 0, -152); c.quadraticCurveTo(-13, -152, -13, -138); c.closePath(); c.fill();
  // Soft anime eyes
  E(c, -5.2, -132.5, 2.1, 2.8, '#242738'); E(c, -4.6, -133.5, 0.8, 0.8, '#ffffff');
  E(c, 5.2, -132.5, 2.1, 2.8, '#242738');  E(c, 5.8, -133.5, 0.8, 0.8, '#ffffff');
  R(c, -1.6, -125.5, 3.2, 1.1, 'rgba(130,78,76,0.55)');
  // Hair cap + bangs
  c.fillStyle = hairCol;
  c.beginPath();
  c.moveTo(-15, -136); c.quadraticCurveTo(-16, -154, 0, -156); c.quadraticCurveTo(16, -154, 15, -136);
  c.lineTo(12, -126); c.lineTo(9, -139); c.lineTo(5, -134); c.lineTo(1, -141);
  c.lineTo(-3, -134); c.lineTo(-8, -140); c.lineTo(-12, -126); c.closePath(); c.fill();
  // Kemonomimi ears
  if (ear === 'cat' || ear === 'fox') {
    const eh = ear === 'fox' ? 15 : 11;
    PG(c, [-11, -148, -13, -148 - eh, -2, -152], earCol); PG(c, [-10, -149, -11, -149 - eh * 0.6, -4.5, -151], earIn);
    PG(c, [2, -152, 13, -148 - eh, 11, -148], earCol);    PG(c, [4.5, -151, 11, -149 - eh * 0.6, 10, -149], earIn);
  } else if (ear === 'rabbit') {
    E(c, -5.5, -163, 3.8, 12.5, earCol); E(c, -5.5, -163, 1.8, 8, earIn);
    E(c, 5.5, -163, 3.8, 12.5, earCol);  E(c, 5.5, -163, 1.8, 8, earIn);
  } else if (ear === 'dog') {
    E(c, -13, -141, 4.2, 9.5, earCol); E(c, 13, -141, 4.2, 9.5, earCol);
  }
  c.restore();
}

function renderShareCardCanvas(mode = 'progress', cyoaC = null, safePortrait = false) {
  const CW = 1200, CH = 675;
  const cv = document.createElement('canvas');
  cv.width = CW; cv.height = CH;
  const c = cv.getContext('2d');

  const isCyoa = mode === 'cyoa' && cyoaC;
  const sp = isCyoa ? SPECIES[cyoaC.species] : (SPECIES.find(s => s.id === G.species) || SPECIES[0]);
  const orig = isCyoa ? ORIGINS[cyoaC.origin] : (ORIGINS.find(o => o.id === G.origin) || ORIGINS[0]);
  const loc = isCyoa ? START_LOCS[cyoaC.startLoc || 0] : (START_LOCS.find(s => s.id === G.startLoc) || START_LOCS[0]);
  const sc = isCyoa ? SCENARIOS[cyoaC.scenario] : (SCENARIOS.find(s => s.id === G.scenario) || SCENARIOS[0]);
  const stats = isCyoa ? cyFinal(cyoaC) : {
    str: statOf('str'), dex: statOf('dex'), con: statOf('con'),
    int: statOf('int'), cha: statOf('cha'), luk: statOf('luk'),
  };
  const name = isCyoa ? ((cyoaC.name || '').trim() || '나') : (G.name || '나');
  const syns = isCyoa
    ? activeSynergies(cyoaC)
    : CY_SYNERGIES.filter(sy => G.synergies && G.synergies.includes(sy.id));

  // Refined matte charcoal-slate backdrop
  R(c, 0, 0, CW, CH, '#0f131b');
  const bgG = c.createRadialGradient(200, 240, 20, 200, 240, 420);
  bgG.addColorStop(0, 'rgba(116,158,200,0.09)');
  bgG.addColorStop(1, 'rgba(15,19,27,0)');
  R(c, 0, 0, CW, CH, bgG);

  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(14, 14, CW - 28, CH - 28, 14); c.stroke();

  const cardBox = (x, y, w, h) => {
    RR(c, x, y, w, h, 11, '#161c27');
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 11); c.stroke();
  };

  // ---- LEFT PORTRAIT COLUMN ----
  const LX = 30, LY = 30, LW = 296, LH = CH - 60;
  cardBox(LX, LY, LW, LH);

  RR(c, LX + 14, LY + 14, LW - 28, 326, 9, '#111620');
  const spot = c.createRadialGradient(LX + LW / 2, LY + 145, 14, LX + LW / 2, LY + 180, 150);
  spot.addColorStop(0, 'rgba(130,176,220,0.14)'); spot.addColorStop(1, 'rgba(17,22,32,0)');
  RR(c, LX + 14, LY + 14, LW - 28, 326, 9, spot);
  E(c, LX + LW / 2, LY + 314, 68, 12, 'rgba(0,0,0,0.44)');

  const cfg = typeof CharRig !== 'undefined' ? CharRig.configFromGame(G) : null;
  if (cfg && isCyoa && sp) { cfg.kemoEars = sp.ear; cfg.kemoTail = sp.tail; cfg.humanEar = sp.ear === 'none'; }
  c.save();
  c.beginPath(); c.roundRect(LX + 14, LY + 14, LW - 28, 326, 9); c.clip();
  if (!safePortrait && typeof CharRig !== 'undefined' && cfg) {
    CharRig.drawInScene(c, cfg, 'idle', 0, LX + LW / 2, LY + 314, 254, 1, {}, {}, true);
  } else {
    drawSafeVectorPortrait(c, LX + LW / 2, LY + 314, sp, cfg);
  }
  c.restore();

  T(c, name, LX + LW / 2, LY + 368, 25, '#eef3fa', 800);
  RR(c, LX + 20, LY + 388, LW - 40, 26, 6, '#1f2736');
  T(c, `${sp.name} · ${orig.name}`, LX + LW / 2, LY + 401.5, 12, '#9ab8d8', 700);

  const wpnName = !isCyoa && G.equip?.weapon && ITEMS[G.equip.weapon] ? ITEMS[G.equip.weapon].name : '맨손';
  const carName = !isCyoa && G.car && CARS[G.car] ? CARS[G.car].name : '대중교통';
  const saObj = isCyoa
    ? { origin: SELF_ORIGINS[cyoaC.selfOrigin || 0]?.name, food: FOOD_QUIRKS.find(f => f.id === cyoaC.foodQuirk)?.name, style: STYLE_QUIRKS.find(s => s.id === cyoaC.styleQuirk)?.name }
    : { origin: SELF_ORIGINS.find(o => o.id === G.selfAlt?.origin)?.name, food: FOOD_QUIRKS.find(f => f.id === G.selfAlt?.food)?.name, style: STYLE_QUIRKS.find(s => s.id === G.selfAlt?.style)?.name };
  const saLine = [saObj.origin, saObj.food, saObj.style].filter(Boolean).join(' · ') || '일상 적응 중';
  const storyTitle = !isCyoa && G.story?.branch && typeof STORY_BRANCH_TITLES !== 'undefined' ? STORY_BRANCH_TITLES[G.story.branch] : null;
  const metaRows = isCyoa ? [
    ['시작 거점', loc.name],
    ['자기 개변', saLine],
    ['목표 루트', sc.name],
    ['도착 시간', START_TIMES[cyoaC.startTime ?? 1]?.label || '오후 17:00'],
  ] : [
    ['경과 시간', `${G.day}일차 ${clockStr(G.minutes)} · ${AREA.name}`],
    ['자기 개변', storyTitle ? `[${storyTitle}]` : saLine],
    ['목표 루트', sc.name],
    ['장비 · 이동', `${wpnName} · ${carName}`],
  ];
  metaRows.forEach(([k, v], i) => {
    const ry = LY + 438 + i * 34;
    T(c, k, LX + 20, ry, 11, '#7a879e', 600, 'left');
    T(c, v.length > 20 ? v.slice(0, 19) + '…' : v, LX + LW - 20, ry, 11.5, '#dde5f2', 700, 'right');
    if (i < metaRows.length - 1) R(c, LX + 20, ry + 16, LW - 40, 1, 'rgba(255,255,255,0.05)');
  });
  if (!isCyoa && G.goalsDone && G.goalsDone[sc.id]) {
    RR(c, LX + 20, LY + LH - 40, LW - 40, 28, 6, '#1c3028');
    T(c, `🏆 달성 칭호 · [${sc.title}]`, LX + LW / 2, LY + LH - 25.5, 11.5, '#8fd4b0', 800);
  }

  // ---- RIGHT HEADER BAR ----
  const RX = LX + LW + 18, RY = 30, RW = CW - RX - 30;
  cardBox(RX, RY, RW, 76);
  RR(c, RX + 14, RY + 18, 3.5, 40, 2, '#7da8d0');
  T(c, isCyoa ? 'LIFEGAME · CYOA BUILD CARD' : 'LIFEGAME · CHOA-DONG LIFE CHRONICLE', RX + 28, RY + 27, 11, '#7da8d0', 800, 'left');
  T(c, isCyoa ? '초아동 생활 빌드 설계 카드' : `${name}의 초아동 생활 결산 리포트`, RX + 28, RY + 51, 19, '#eef3fa', 800, 'left');

  const cash = isCyoa ? cyMoney(cyoaC) : G.money;
  const stockVal = isCyoa ? 0 : (typeof portValue === 'function' ? portValue() : 0);
  const estVal = isCyoa ? 0 : ESTATE.filter(e => (G.estate || []).includes(e.id)).reduce((n, e) => n + e.price, 0);
  const netWorth = cash + stockVal + estVal;
  const wkInc = isCyoa ? 0 : (typeof weeklyIncome === 'function' ? weeklyIncome() : 0);
  RR(c, RX + RW - 294, RY + 12, 280, 52, 8, '#1d2432');
  T(c, isCyoa ? '시작 자금' : `총 보유 자산${wkInc ? `  (주 임대 +${fmtMoney(wkInc)})` : ''}`, RX + RW - 154, RY + 26, 10, '#8896ad', 600);
  T(c, fmtMoney(netWorth), RX + RW - 154, RY + 48, 18.5, '#e2c985', 800);

  // ---- MIDDLE ROW: UNIFIED MATTE STATS (Left) + CAREER/CHRONICLE (Right) ----
  const MY = RY + 90, MH = isCyoa ? 250 : 284;
  const STW = 368, PRX = RX + STW + 16, PRW = RW - STW - 16;
  cardBox(RX, MY, STW, MH);
  T(c, '핵심 능력치', RX + 18, MY + 22, 13, '#e4ebf5', 700, 'left');
  T(c, `MAX ${STAT_MAX}`, RX + STW - 18, MY + 22, 10.5, '#68758b', 700, 'right');

  // Cohesive matte slate-steel stat bars (no cheap rainbow colors!)
  const statList = [['str', '근력'], ['dex', '민첩'], ['con', '체질'], ['int', '지능'], ['cha', '매력'], ['luk', '행운']];
  const barX = RX + 60, barW = 248;
  statList.forEach(([k, lbl], i) => {
    const sy = MY + 46 + i * 28;
    const v = stats[k] || 0;
    const fillCol = v >= 25 ? '#d4b878' : v >= 15 ? '#8ec0e8' : '#658eb6';
    const txtCol  = v >= 25 ? '#e6ce92' : v >= 15 ? '#b4d6f4' : '#c6d2e4';
    T(c, lbl, RX + 18, sy + 5.5, 12, '#aeb9cc', 700, 'left');
    RR(c, barX, sy, barW, 11, 5, 'rgba(255,255,255,0.07)');
    // Subtle 10 / 20 scale ticks
    R(c, barX + barW * (10 / STAT_MAX), sy + 1, 1, 9, 'rgba(255,255,255,0.08)');
    R(c, barX + barW * (20 / STAT_MAX), sy + 1, 1, 9, 'rgba(255,255,255,0.08)');
    if (v > 0) RR(c, barX, sy, Math.max(8, barW * clamp(v / STAT_MAX, 0, 1)), 11, 5, fillCol);
    T(c, String(v), RX + STW - 18, sy + 5.5, 13, txtCol, 800, 'right');
  });

  if (!isCyoa) {
    // Combat power & Top 3 Skills inside the bottom of the Stats card
    R(c, RX + 18, MY + 216, STW - 36, 1, 'rgba(255,255,255,0.06)');
    const atk = typeof attackOf === 'function' ? attackOf() : 0;
    const def = typeof defenceOf === 'function' ? defenceOf() : 0;
    T(c, `전투력  공격 ${atk} · 방어 ${def}`, RX + 18, MY + 234, 11.5, '#9ab0ca', 700, 'left');
    const topSk = SKILLS.map(([k, n]) => [n, Math.floor((G.skill && G.skill[k]) || 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const sw = (STW - 44) / 3;
    topSk.forEach(([sn, sv], i) => {
      const bx = RX + 18 + i * (sw + 4), by = MY + 248;
      RR(c, bx, by, sw, 24, 5, '#1d2433');
      T(c, `${sn} ${sv}`, bx + sw / 2, by + 12.5, 10.5, sv >= 70 ? '#a8d4f4' : '#c2cedf', 700);
    });
  }

  // 2) Career, Assets & Playthrough Milestones Card
  cardBox(PRX, MY, PRW, MH);
  T(c, isCyoa ? '빌드 포인트 & 초기 세팅' : '커리어 · 자산 · 실전 기록', PRX + 18, MY + 22, 13, '#e4ebf5', 700, 'left');

  const lines = isCyoa ? [
    ['남은 인생 P', `${cyLpLeft(cyoaC) >= 0 ? '+' : ''}${cyLpLeft(cyoaC)} P (약점 +${cyDrawLpCapped(cyoaC)}/10)`],
    ['초기 소지품', (cyoaC.starters || []).length ? cyoaC.starters.map(id => STARTERS.find(s => s.id === id)?.name).filter(Boolean).join(', ') : '기본 지급품만'],
    ['동네 지인', (cyoaC.ties || []).length ? cyoaC.ties.map(id => TIES.find(t => t.id === id)?.name.split(' ')[0]).filter(Boolean).join(', ') : '없음'],
    ['도착 시간', START_TIMES[cyoaC.startTime ?? 1]?.label || '오후 17:00'],
    ['클리어 목표', sc.fx[1] || sc.fx[0]],
  ] : (() => {
    const JOB_SHORT = { cafe: '카페', burger: '버거', rider: '라이더', site: '현장', dept: '백화점', dev: 'IT개발', plant: '원전', nurse: '간호사', doctor: '전문의' };
    const jobEntries = Object.entries(G.jobs || {});
    const totalShifts = jobEntries.reduce((n, [, v]) => n + (v.shifts || 0), 0);
    const jobStr = jobEntries.length
      ? jobEntries.slice(0, 2).map(([k]) => `${JOB_SHORT[k] || k}[${typeof jobTierOf === 'function' ? jobTierOf(k).rank : '사원'}]`).join(', ') + (totalShifts ? ` · ${totalShifts}회` : '')
      : '프리랜서 / 구직 중';
    const certN = (G.certs || []).length;
    const q = G.quests || {};
    const qDone = (q.q_rat === 'done' ? 1 : 0) + (q.q_plant === 'done' ? 1 : 0) + (q.q_intel === 'done' ? 1 : 0) + (q.q_vip_watch === 'done' ? 1 : 0);
    const farmN = (G.farm && G.farm.plots) ? G.farm.plots.length : 0;
    const cx = typeof codexStats === 'function' ? codexStats() : { got: 0, total: 44, pct: 0 };
    const log = G.statsLog || {};
    const rares = [log.ginseng ? `산삼×${log.ginseng}` : '', log.bluefin ? `참다랑어×${log.bluefin}` : '', log.bear ? `곰×${log.bear}` : ''].filter(Boolean).join(' · ') || '미기록';
    return [
      ['현금 / 주식 / 부동산', `${fmtMoney(cash)} / ${fmtMoney(stockVal)} / ${fmtMoney(estVal)}`],
      ['경력 · 승진', jobStr],
      ['면허·자격 · 의뢰', `자격증 ${certN}/${CERTS.length} · 주요 의뢰 ${qDone}/4`],
      ['부동산 · 귀농', `부동산 ${(G.estate || []).length}/${ESTATE.length}채 · 농지 ${farmN}구획`],
      ['도감 · 스파링', `도감 ${cx.got}/${cx.total} (${cx.pct}%) · 스파링 ${G.sparringBest || 0}/5단계`],
      ['전설 트로피', rares],
      ['목표 진행도', typeof goalProgressText === 'function' ? goalProgressText().replace(/^목표 · /, '') : sc.name],
    ];
  })();
  const rowStep = isCyoa ? 34 : 33;
  lines.forEach(([k, v], i) => {
    const ly = MY + 50 + i * rowStep;
    T(c, k, PRX + 18, ly, 11, '#7e8ba3', 600, 'left');
    T(c, v.length > 34 ? v.slice(0, 33) + '…' : v, PRX + PRW - 18, ly, 11.5, '#e2e9f4', 700, 'right');
    if (i < lines.length - 1) R(c, PRX + 18, ly + 16, PRW - 36, 1, 'rgba(255,255,255,0.045)');
  });

  // ---- BOTTOM ROW ----
  const BY = MY + MH + 16, BH = CH - BY - 30;
  if (!isCyoa) {
    // Split bottom row: LEFT = Top NPC Bonds (Real Playthrough), RIGHT = Compact Synergies & Build Traits
    const BLW = 418, BRX = RX + BLW + 16, BRW = RW - BLW - 16;
    cardBox(RX, BY, BLW, BH);
    T(c, '초아동 인연 · 호감도 TOP 4', RX + 18, BY + 22, 12.5, '#e4ebf5', 700, 'left');
    const affList = (typeof AFF_NPCS !== 'undefined' ? Object.entries(AFF_NPCS) : [])
      .map(([id, info]) => ({ id, name: info.name, val: typeof affOf === 'function' ? affOf(id) : 0 }))
      .sort((a, b) => b.val - a.val).slice(0, 4);
    affList.forEach((a, i) => {
      const ay = BY + 48 + i * 36;
      T(c, a.name, RX + 18, ay + 5, 11.5, a.val >= 40 ? '#dbeaf8' : '#8d99b0', 700, 'left');
      RR(c, RX + 144, ay, 186, 10, 5, 'rgba(255,255,255,0.07)');
      if (a.val > 0) RR(c, RX + 144, ay, Math.max(6, 186 * clamp(a.val / 100, 0, 1)), 10, 5, a.val >= 60 ? '#d4b878' : a.val >= 40 ? '#80b8dc' : '#58789a');
      T(c, `${a.val}/100${a.val >= 40 ? ' ★' : ''}`, RX + BLW - 18, ay + 5, 11, a.val >= 60 ? '#e6ce92' : a.val >= 40 ? '#9acae8' : '#748098', 700, 'right');
    });

    cardBox(BRX, BY, BRW, BH);
    T(c, '빌드 시너지 & 주요 특성', BRX + 18, BY + 22, 12.5, '#e4ebf5', 700, 'left');
    if (syns.length) {
      let sx = BRX + 18;
      for (const sy of syns.slice(0, 2)) {
        const txt = `★ ${sy.name}`;
        const tw = textW(c, txt, 11, 700) + 16;
        if (sx + tw > BRX + BRW - 16) break;
        RR(c, sx, BY + 40, tw, 24, 6, '#1d2d3a');
        T(c, txt, sx + tw / 2, BY + 52.5, 11, '#9acae8', 700);
        sx += tw + 6;
      }
    } else {
      T(c, '활성 시너지 없음', BRX + 18, BY + 52, 11, '#687488', 500, 'left');
    }
    const rawIds = G.traits || [];
    const lookup = [...POWERS, ...TRAITS, ...TIES];
    let cx0 = BRX + 18, cy0 = BY + 76;
    for (const id of rawIds) {
      const obj = lookup.find(o => o.id === id);
      if (!obj) continue;
      const tw = textW(c, obj.name, 10.5, 600) + 14;
      if (cx0 + tw > BRX + BRW - 16) { cx0 = BRX + 18; cy0 += 28; }
      if (cy0 + 22 > BY + BH - 26) break;
      RR(c, cx0, cy0, tw, 22, 5, '#1e2534');
      T(c, obj.name, cx0 + tw / 2, cy0 + 11.5, 10.5, '#bfcbe0', 600);
      cx0 += tw + 6;
    }
    if (!rawIds.length) T(c, '기본 특성으로 시작', BRX + 18, cy0 + 11, 11, '#687488', 500, 'left');
    T(c, 'LIFEGAME · 초아동 생활 결산 카드', BRX + BRW - 18, BY + BH - 14, 10, '#5d687c', 500, 'right');
  } else {
    // CYOA Build Card bottom section
    cardBox(RX, BY, RW, BH);
    T(c, '활성 빌드 시너지', RX + 18, BY + 22, 12.5, '#9acae8', 700, 'left');
    if (syns.length) {
      let sx = RX + 132;
      for (const sy of syns) {
        const txt = `★ ${sy.name} (${sy.fxTxt})`;
        const tw = textW(c, txt, 11, 700) + 16;
        if (sx + tw > RX + RW - 16) break;
        RR(c, sx, BY + 10, tw, 24, 6, '#1d2d3a');
        T(c, txt, sx + tw / 2, BY + 22.5, 11, '#9acae8', 700);
        sx += tw + 8;
      }
    } else {
      T(c, '없음 (특정 시작지·출신·지인 조합 시 자동 발동)', RX + 132, BY + 22, 11, '#687488', 500, 'left');
    }
    R(c, RX + 18, BY + 44, RW - 36, 1, 'rgba(255,255,255,0.06)');
    T(c, '재능 · 특성 · 맹세', RX + 18, BY + 64, 12, '#9aa6ba', 700, 'left');
    const rawIds = [...(cyoaC.powers || []), ...(cyoaC.traits || []), ...(cyoaC.ties || []), ...(cyoaC.pet ? [cyoaC.pet] : [])];
    const lookup = [...POWERS, ...TRAITS, ...TIES];
    let cx0 = RX + 18, cy0 = BY + 82;
    for (const id of rawIds) {
      const obj = lookup.find(o => o.id === id);
      if (!obj) continue;
      const tw = textW(c, obj.name, 11, 600) + 16;
      if (cx0 + tw > RX + RW - 18) { cx0 = RX + 18; cy0 += 30; }
      if (cy0 + 24 > BY + BH - 26) break;
      const isDraw = obj.cat === 'draw';
      RR(c, cx0, cy0, tw, 23, 5, isDraw ? '#2a2028' : '#1e2534');
      T(c, obj.name, cx0 + tw / 2, cy0 + 12, 11, isDraw ? '#d89a9e' : '#c6d2e4', 600);
      cx0 += tw + 7;
    }
    if (!rawIds.length) T(c, '선택된 특성 없음', RX + 18, cy0 + 12, 11.5, '#687488', 500, 'left');
    T(c, 'LIFEGAME · 초아동 빌드 공유 카드', RX + RW - 18, BY + BH - 14, 10, '#5d687c', 500, 'right');
  }

  return cv;
}

function triggerPngDownload(cv, filename, onDone) {
  try {
    if (typeof cv.toBlob === 'function') {
      cv.toBlob(blob => {
        if (!blob) return onDone(false);
        try {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.download = filename;
          a.href = url;
          a.style.display = 'none';
          document.body.appendChild(a);
          setTimeout(() => {
            try { a.click(); } catch (_) {}
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          }, 0);
          onDone(true);
        } catch (_) { onDone(false); }
      }, 'image/png');
      return;
    }
  } catch (_) {}
  try {
    const dataUrl = cv.toDataURL('image/png');
    const a = document.createElement('a');
    a.download = filename;
    a.href = dataUrl;
    a.style.display = 'none';
    document.body.appendChild(a);
    setTimeout(() => { try { a.click(); } catch (_) {} a.remove(); }, 0);
    onDone(true);
  } catch (_) { onDone(false); }
}

function exportShareCard(mode = 'progress', cyoaC = null) {
  const nm = ((mode === 'cyoa' && cyoaC ? cyoaC.name : G.name) || 'player').replace(/[^\w가-힣-]/g, '') || 'player';
  const filename = mode === 'cyoa' ? `lifegame_build_${nm}.png` : `lifegame_day${G.day}_${nm}.png`;
  const notify = msg => {
    if (typeof flashUI === 'function' && G.ui && G.ui.kind === 'cyoa') flashUI(msg);
    else if (typeof flash === 'function' && G.ui) flash(msg);
    else if (typeof say === 'function') say(msg, 3);
  };
  let cv;
  try {
    cv = renderShareCardCanvas(mode, cyoaC, false);
    // Probe whether canvas is untainted (strict file:// browsers taint canvases drawn with local PNGs!)
    cv.toDataURL('image/png');
  } catch (_) {
    // Fallback cleanly to 100% untainted Canvas portrait so file:// export NEVER crashes or freezes the page!
    try { cv = renderShareCardCanvas(mode, cyoaC, true); } catch (__) { return notify('카드 생성 중 오류가 발생했습니다.'); }
  }
  triggerPngDownload(cv, filename, ok => {
    notify(ok
      ? (mode === 'cyoa' ? '빌드 공유 카드 PNG를 다운로드했습니다!' : '진행도 결산 카드 PNG를 다운로드했습니다!')
      : '브라우저 보안 설정으로 PNG 저장이 차단되었습니다.');
  });
  return cv;
}
