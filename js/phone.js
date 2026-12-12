'use strict';
// Phone (P / LT):
// - 4 Apps (2x2): 주식·코인 (high-volatility real-time stocks + 24/7 dopamine crypto!), 배달 주문, 라이더, 자격·취업!
// - Career & License matrix: 카페, 버거, 라이더, 공사장, 초아 백화점, 달빛게임즈, 바람곶 원자력발전소.
// - Luck & 재테크/황금안 hooks: live pump/dump signal hints, lucky delivery tips.

// ---------- requirements and shift work ----------
function unmet(req = {}) {
  const out = [];
  for (const [k, v] of Object.entries(req.stats || {})) {
    if (k === 'cha' && typeof hasTrait === 'function' && hasTrait('pw_aura')) continue;
    if (statOf(k) < v) out.push(`${STAT_NAME[k]} ${v} 이상 (지금 ${statOf(k)})`);
  }
  for (const [sk, v] of Object.entries(req.skills || {})) {
    const cur = Math.floor(typeof skillOf === 'function' ? skillOf(sk) : ((G.skill && G.skill[sk]) || 0));
    if (cur < v) out.push(`${SKILL_NAME[sk] || sk} ${v} 이상 (지금 ${cur})`);
  }
  if (req.study && (G.study || 0) < req.study) out.push(`도서관 공부 ${req.study}회 (지금 ${Math.floor((G.study || 0) * 10) / 10})`);
  if (req.cert && typeof hasCert === 'function' && !hasCert(req.cert)) {
    const cObj = typeof CERTS !== 'undefined' && CERTS.find(c => c.id === req.cert);
    out.push(`자격증 [${cObj ? cObj.name : req.cert}]`);
  }
  if (req.vehicle && !G.cars.includes(req.vehicle)) out.push(`${CARS[req.vehicle].name} 보유`);
  return out;
}

function unmetShort(req = {}) {
  const out = [];
  for (const [k, v] of Object.entries(req.stats || {})) {
    if (k === 'cha' && typeof hasTrait === 'function' && hasTrait('pw_aura')) continue;
    if (statOf(k) < v) out.push(`${STAT_NAME[k]} ${v}(${statOf(k)})`);
  }
  for (const [sk, v] of Object.entries(req.skills || {})) {
    const cur = Math.floor(typeof skillOf === 'function' ? skillOf(sk) : ((G.skill && G.skill[sk]) || 0));
    if (cur < v) out.push(`${SKILL_NAME[sk] || sk} ${v}(${cur})`);
  }
  if (req.study && (G.study || 0) < req.study) out.push(`공부 ${req.study}회(${Math.floor((G.study || 0) * 10) / 10})`);
  if (req.cert && typeof hasCert === 'function' && !hasCert(req.cert)) {
    const cObj = typeof CERTS !== 'undefined' && CERTS.find(c => c.id === req.cert);
    out.push(`자격[${cObj ? cObj.name : req.cert}]`);
  }
  if (req.vehicle && !G.cars.includes(req.vehicle)) out.push(`${CARS[req.vehicle].name}`);
  return out;
}
function fitLine(c, s, maxW, size, weight = 500) {
  c.font = `${weight} ${size}px ${FONT}`;
  if (c.measureText(s).width <= maxW) return s;
  let cut = s.length - 1;
  while (cut > 1 && c.measureText(s.slice(0, cut) + '…').width > maxW) cut--;
  return s.slice(0, cut) + '…';
}

const JOBS = {
  cafe:   { id: 'cafe',   place: '별무리 카페', role: '홀·음료 보조',     wage: 16000, stress: 4, game: 'cafe',   skill: 'serve',  stats: ['cha', 'dex'], boss: '점장', open: [9, 21],
    req: { stats: { cha: 8 } },
    hire: ['알바 지원이요? 어머, 마침 손이 모자랐는데 잘 오셨어요!', '주문 받고 음료 챙겨서 내어 주는 일이에요. 레시피는 금방 외워요.', '시급은 만 육천 원이고요, 괜찮으시면 오늘부터 바로 들어가실래요?'],
    refuse: '죄송해요... 저희가 단골 응대가 많은 편이라, 조금 더 깔끔하고 밝은 인상이면 좋겠어서요.' },
  burger: { id: 'burger', place: '한입버거',    role: '주방·카운터 크루', wage: 15000, stress: 5, game: 'burger', skill: 'cook',   stats: ['dex', 'con'], boss: '매니저', open: [10, 24],
    req: {},
    hire: ['크루 지원이요? 오, 환영해요! 손만 빠르면 누구나 할 수 있어요.', '그릴이랑 튀김기는 처음에 옆에서 보고 따라 하면 금방 감 잡힐 거예요.', '시급은 만 오천 원. 피크타임엔 주문 폭탄 쏟아지니까 마음 단단히 먹고요!'] },
  rider:  { id: 'rider',  place: '초아 배달',   role: '배달 라이더',      wage: 19000, stress: 4.5, skill: 'drive',  stats: ['dex', 'con'], req: { vehicle: 'scooter' } },
  site:   { id: 'site',   place: '재개발 공사장', role: '자재 나르기',    wage: 28000, skill: 'carry',  stats: ['str', 'con'], req: {} },
  dept:   { id: 'dept',   place: '초아 백화점', role: '명품관·안내 사원', wage: 28000, stress: 5, game: 'sales',  skill: 'sales',  stats: ['cha', 'int'], boss: '인사팀장', open: [10, 21],
    req: { stats: { cha: 11 }, skills: { serve: 28 }, cert: 'barista' },
    hire: ['초아 백화점 정직원 면접 합격하셨습니다! 인상도 좋고 서비스 경력도 깔끔하시네요.', '기본 시급 ₩28,000에 매력·지능·영업 숙련 배율이 붙습니다.', '영업시간(10~21시) 동안 안내 데스크에서 바로 출근하시면 돼요.'],
    refuse: '백화점 명품관 사원은 고객 응대 경력(접객 28)과 서비스 자격, 단정한 매력(11)이 모두 필요합니다.' },
  dev:    { id: 'dev',    place: '달빛게임즈',  role: '주니어 개발·QA',   wage: 40000, stress: 6, game: 'code',   skill: 'coding', stats: ['int', 'dex'], boss: '팀장', open: [9, 22],
    req: { stats: { int: 12 }, cert: 'office' },
    hire: ['달빛게임즈 입사를 환영합니다! 요즘 출시 직전이라 일손이 정말 귀했어요.', '기본 시급 ₩40,000이고, 정보처리기사를 따시면 시니어 수당(+30%)이 바로 붙어요!', '로비 데스크에서 언제든 근무 시작하시면 됩니다.'],
    refuse: '죄송하지만 개발·QA 직군은 기본 지능과 컴퓨터활용능력 1급 자격이 필수예요.' },
  plant:  { id: 'plant',  place: '바람곶 원전', role: '제어실 운전원',    wage: 65000, stress: 7, game: 'reactor', skill: 'coding',  stats: ['int', 'con'], boss: '발전소장', open: [8, 20],
    req: { stats: { int: 19, con: 15 }, cert: 'nuc' },
    hire: ['원전안전기사 합격자시군요! 바람곶 원자력발전소 정식 채용 확정입니다.', '기본 시급 ₩65,000의 고액 연봉 전문직입니다. 대신 집중력이 생명이에요.', '주간 교대(08~20시)에 정문이나 사무동에서 출근 보고하시면 됩니다.'],
    refuse: '원자력발전소 운전원은 높은 지능(19)·체질(15)과 함께 원전안전기사 자격증이 반드시 필요합니다.' },
  nurse:  { id: 'nurse',  place: '초아 연합병원', role: '병동 간호사',    wage: 45000, stress: 5, game: 'medical', skill: 'medical', stats: ['int', 'con'], boss: '수간호사', open: [0, 24],
    req: { stats: { int: 16, con: 13 }, cert: 'nurse_lic' },
    hire: ['간호사 면허 확인됐습니다! 초아 연합병원 병동 간호사로 채용되셨어요.', '기본 시급 ₩45,000에 24시간 교대 근무가 가능하고, 원내 진료·해독 치료비도 50% 할인됩니다.', '여기서 의학 숙련을 쌓고 의사 면허까지 따면 전문의로 승급할 수 있어요!'],
    refuse: '병동 간호사는 높은 지능(16)·체질(13)과 함께 간호사 면허가 필수입니다.' },
  doctor: { id: 'doctor', place: '초아 연합병원', role: '전문의 (최고직)', wage: 95000, stress: 7, game: 'medical', skill: 'medical', stats: ['int', 'con'], boss: '병원장',   open: [0, 24],
    req: { stats: { int: 22, con: 16 }, skills: { medical: 55 }, cert: 'doc_lic' },
    hire: ['훌륭합니다! 초아 연합병원 정식 전문의로 임용되셨습니다.', '기본 시급 ₩95,000 — 초아동에서 가장 높은 합법 전문직 대우입니다.', '24시간 언제든 접수대에서 진료 교대를 시작하실 수 있습니다.'],
    refuse: '전문의 임용에는 최상위 지능(22)·체질(16), 실무 의학 숙련(55), 그리고 의사 면허가 필요합니다.' },
};

function workAt(id) {
  const J = JOBS[id];
  if (typeof hasTrait === 'function' && hasTrait('vow_analog') && (id === 'dev' || id === 'plant')) {
    return say('아날로그 인생 맹세 중이라 IT·원전 직종에는 종사할 수 없다.', 3);
  }
  if (!G.jobs[id]) {
    const miss = unmet(J.req);
    if (miss.length) return dialog(J.boss, [J.refuse || '지금은 조건이 안 맞아요.', `(필요: ${miss.join(', ')})`]);
    G.jobs[id] = { shifts: 0, earned: 0 }; return dialog(J.boss, J.hire);
  }
  if (G.stress >= 90) return say('스트레스가 너무 심하다. 오늘은 일할 상태가 아니다.', 3);
  const opts = shiftOptions(id);
  if (!opts.length) return say(`${J.place}: 영업시간(${J.open ? J.open.join('~') + '시' : '마감'})이 아니거나 마감 직전이다.`, 3);
  const rank = typeof jobTierOf === 'function' ? ` [${jobTierOf(id).rank}]` : '';
  choose(`${J.place}${rank} · 기본 시급 ${fmtMoney(J.wage)} · 내 배율 ${mulText(workMul(J))}`, opts);
}

// ---------- regulated stock market (regular hours 09:00~15:30, ±20% daily circuit breaker, 0.3% sell fee) ----------
const STOCKS = [
  { id: 'cbe',  name: '초아전자',       sector: '전자 · 우량주', p0: 72400, vol: 0.014 },
  { id: 'bge',  name: '바람곶에너지',   sector: '에너지 · 주식', p0: 31500, vol: 0.018 },
  { id: 'hfd',  name: '한입푸드',       sector: '외식 · 주식',   p0: 18350, vol: 0.020 },
  { id: 'dbio', name: '들녘바이오',     sector: '바이오 · 테마', p0: 52800, vol: 0.028 },
  { id: 'dgm',  name: '달빛게임즈',     sector: '게임 · 테마',   p0: 8920,  vol: 0.032 },
];
const MKT_OPEN = 9 * 60, MKT_CLOSE = 15 * 60 + 30, QTY = [1, 10, 50, 'ALL'], MKT_STEP = 3, LIMIT = 0.20, SELL_FEE = 0.003;
const absMin = () => (G.day - 1) * 1440 + G.minutes;
const mktOpen = () => G.minutes >= MKT_OPEN && G.minutes < MKT_CLOSE;
const tickSize = p => (p < 500 ? 1 : p < 2000 ? 5 : p < 10000 ? 10 : p < 50000 ? 50 : p < 200000 ? 100 : 500);
const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, 1 - Math.random()))) * Math.cos(2 * Math.PI * Math.random());

let _liveTickAcc = 0;

function stepStock(s) {
  const M = G.mkt, p = M.px[s.id] || s.p0, o = M.open[s.id] || p;
  if (!M.anchor[s.id]) M.anchor[s.id] = s.p0;
  if (M.mom[s.id] == null) M.mom[s.id] = 0;
  const meanRev = 0.022;
  let r = s.vol * gauss() + meanRev * Math.log(M.anchor[s.id] / Math.max(10, p));

  // Modest momentum trend without 10x lottery exploits
  M.mom[s.id] = M.mom[s.id] * 0.72 + (Math.random() < 0.03 ? (Math.random() - 0.5) * s.vol * 2.2 : 0);
  r += M.mom[s.id];

  // Occasional realistic market news move (±3% ~ ±7%)
  if (Math.random() < 0.008) {
    const luckBias = typeof statOf === 'function' ? (statOf('luk') - 5) * 0.008 : 0;
    const up = Math.random() < (0.50 + luckBias);
    const mag = 0.03 + Math.random() * 0.045;
    const j = up ? mag : -mag;
    r += j;
    M.mom[s.id] = up ? mag * 0.22 : -mag * 0.22;
    const pct = Math.round(Math.abs(j) * 100);
    M.news = up ? `▲ ${s.name} 호재 공시 (+${pct}%)` : `▼ ${s.name} 약세 소식 (-${pct}%)`;
    M.newsT = absMin();
    M.flashT = now;
  }

  const t = tickSize(p);
  const raw = p * Math.exp(clamp(r, -0.10, 0.10));
  const clamped = Math.min(o * (1 + LIMIT), Math.max(o * (1 - LIMIT), raw));
  const np = Math.max(t, Math.round(clamped / t) * t);
  M.px[s.id] = np;
  const h = M.hist[s.id] || (M.hist[s.id] = [s.p0]);
  h.push(np); if (h.length > 96) h.shift();
}

function openDay() {
  const M = G.mkt;
  for (const s of STOCKS) {
    M.open[s.id] = M.px[s.id] || s.p0;
    M.anchor[s.id] = Math.min(s.p0 * 1.45, Math.max(s.p0 * 0.60, (M.anchor[s.id] || s.p0) * Math.exp(0.05 * gauss())));
  }
}
function ensureMarketStocks() {
  if (!G.mkt) return initMarket();
  const M = G.mkt;
  for (const s of STOCKS) {
    if (M.px[s.id] == null) {
      M.px[s.id] = s.p0; M.open[s.id] = s.p0; M.anchor[s.id] = s.p0; M.mom[s.id] = 0; M.hist[s.id] = [s.p0];
      for (let i = 0; i < 64; i++) stepStock(s);
      M.open[s.id] = M.hist[s.id][0];
    }
  }
}
function initMarket() {
  const M = G.mkt = { t: Math.floor(absMin() / MKT_STEP), px: {}, open: {}, hist: {}, anchor: {}, mom: {}, news: '', newsT: -1e9, flashT: -9 };
  for (const s of STOCKS) { M.px[s.id] = s.p0; M.hist[s.id] = [s.p0]; M.anchor[s.id] = s.p0; M.mom[s.id] = 0; }
  openDay(); for (let i = 0; i < 80; i++) for (const s of STOCKS) stepStock(s);
  for (const s of STOCKS) { const h = M.hist[s.id]; M.open[s.id] = h[Math.max(0, h.length - 50)]; }
  M.news = ''; M.newsT = -1e9;
}
function marketTick(dt = 0) {
  ensureMarketStocks();
  const M = G.mkt, k = Math.floor(absMin() / MKT_STEP);
  for (let i = Math.max(M.t + 1, k - 2000); i <= k; i++) {
    const m = (i * MKT_STEP) % 1440;
    if (m === MKT_OPEN) openDay();
    for (const s of STOCKS) if (m >= MKT_OPEN && m < MKT_CLOSE) stepStock(s);
  }
  M.t = k;
  // Live tick while watching the stock chart advances real game time (3 min/tick) — no frozen-clock infinite daytrading!
  if (dt > 0 && G.ui && G.ui.kind === 'phone' && (G.ui.app === 'stock' || G.ui.app === 'stockD') && mktOpen()) {
    _liveTickAcc += dt;
    if (_liveTickAcc >= 2.8) {
      _liveTickAcc = 0;
      G.minutes += MKT_STEP;
      if (G.minutes >= 1440) { G.minutes -= 1440; G.day++; if (typeof onNewDay === 'function') onNewDay(); }
      const k2 = Math.floor(absMin() / MKT_STEP);
      M.t = k2;
      if (mktOpen()) for (const s of STOCKS) stepStock(s);
    }
  }
}
function trade(id, qSpec, buy) {
  if (typeof hasTrait === 'function' && hasTrait('vow_analog')) return flash('아날로그 인생 맹세 중이라 주식 매매를 할 수 없다.');
  const s = STOCKS.find(q => q.id === id);
  if (!mktOpen()) return flash('주식 정규장 시간(09:00~15:30)이 아니다.');
  const p = G.mkt.px[id], h = G.port[id] || (G.port[id] = { n: 0, cost: 0 });
  const q = qSpec === 'ALL' ? (buy ? Math.floor(G.money / p) : h.n) : qSpec;
  if (q <= 0) return flash(buy ? '살 수 있는 잔액이 모자라다.' : '보유 수량이 없다.');
  if (buy) {
    const amt = p * q; if (G.money < amt) return flash('잔액이 모자라다.');
    G.money -= amt; h.cost = (h.cost * h.n + amt) / (h.n + q); h.n += q;
    flash(`${q}주 매수 · ${fmtMoney(amt)}`);
  } else {
    if (h.n < q) return flash('보유 수량이 모자라다.');
    const gross = p * q, fee = Math.round(gross * SELL_FEE), rev = gross - fee, profit = rev - h.cost * q;
    G.money += rev; h.n -= q; if (!h.n) h.cost = 0;
    if (profit >= 5000 && typeof gainSkill === 'function') {
      const fd = G.finXpDay && G.finXpDay.day === G.day ? G.finXpDay : (G.finXpDay = { day: G.day, v: 0 });
      const room = Math.max(0, 8.0 - fd.v);
      const xp = Math.min(room, Math.min(2.5, profit / 60000));
      if (xp > 0.01) { fd.v += xp; gainSkill('finance', xp); }
    } else if (profit <= -10000 && typeof addStress === 'function') {
      addStress(Math.min(12, Math.abs(profit) / 35000));
    }
    const pTxt = profit >= 0 ? `+${fmtMoney(profit).slice(2)}` : `-${fmtMoney(Math.abs(profit)).slice(2)}`;
    flash(`매도 완료 · ${fmtMoney(rev)} (세금 ${fmtMoney(fee)} · ${pTxt})`);
  }
}
const portValue = () => STOCKS.reduce((v, s) => v + (G.port[s.id]?.n || 0) * (G.mkt?.px[s.id] || s.p0), 0);
const portCost = () => STOCKS.reduce((v, s) => v + (G.port[s.id]?.n || 0) * (G.port[s.id]?.cost || 0), 0);

// Live signal hint unlocked by 시세 감각 / high 행운 / 재테크 skill (shows recent trend & fair-value bias, not deterministic future)
function stockSignal(s) {
  const fin = typeof skillOf === 'function' ? skillOf('finance') : ((G.skill && G.skill.finance) || 0);
  const insight = (typeof hasTrait === 'function' && hasTrait('pw_goldeye')) || (typeof hasUp === 'function' && hasUp('market')) || statOf('luk') >= 8 || fin >= 20;
  if (!insight || !G.mkt) return null;
  const p = G.mkt.px[s.id] || s.p0, anchor = G.mkt.anchor[s.id] || s.p0;
  const h = G.mkt.hist[s.id] || [p];
  const prev = h[Math.max(0, h.length - 4)] || p;
  const chg = (p - prev) / Math.max(1, prev);
  const valGap = (anchor - p) / Math.max(1, anchor);
  if (valGap > 0.14) return ['💎 저평가 구간', UP_COL];
  if (valGap < -0.14) return ['⚠ 과열 경계', DOWN_COL];
  if (chg > 0.025) return ['▲ 단기 강세', UP_COL];
  if (chg < -0.025) return ['▼ 단기 약세', DOWN_COL];
  return ['• 횡보 구간', UIC.dim];
}

// ---------- delivery orders (urban town residences only: 햇살맨션 101호 or 달빛 상점가 옥탑방) ----------
const DELIVERY_FEE = 3000;
const HOME_ADDRS = {
  home:    '햇살맨션 101호 (문 앞)',
  rooftop: '달빛 상점가 옥탑방 (문 앞)',
};
function urbanHomes() {
  const res = [];
  const ownHome = !!(G.estate && G.estate.includes('home'));
  const isApt = !G.startLoc || G.startLoc === 'st_apt';
  if (isApt || ownHome) res.push('home');
  if (G.startLoc === 'st_shop') res.push('rooftop');
  return res;
}
function deliveryTarget() {
  if (AREA.id !== 'town') {
    return { ok: false, reason: '시골·외곽·특수 구역은 배달 불가 지역입니다. (초아동 도심 전용)' };
  }
  const homes = urbanHomes();
  if (!homes.length) {
    return { ok: false, reason: '초아동 도심 내 배달 받을 집이 없습니다. (햇살맨션 매입 시 이용 가능)' };
  }
  let roomId = homes[0];
  if (G.inside && homes.includes(G.inside)) roomId = G.inside;
  else if (homes.length > 1) {
    roomId = wdist(player.x, 33470) <= wdist(player.x, 49100) ? 'rooftop' : 'home';
  }
  return { ok: true, roomId, addr: HOME_ADDRS[roomId] };
}
function hasArrivedOrderFor(roomId) {
  return G.orders.some(o => o.arrived && (o.dest ? o.dest === roomId : roomId === 'home'));
}
const DELIVER_FROM = [
  { id: 'burger', name: '한입버거', open: [10, 24], items: ['bset', 'cheese', 'fries', 'cola'] },
  { id: 'korean', name: '들마루 식당', open: [7, 22], items: ['kimchi', 'doenjang', 'jeyuk', 'sundubu'] },
  { id: 'snack', name: '골목분식', open: [9, 22], items: ['tteok', 'gimbap2', 'ramyeon', 'sundae'] },
  { id: 'western', name: '초아 키친', open: [11, 22], items: ['pasta', 'risotto', 'steak'] },
  { id: 'cafe', name: '별무리 카페', open: [9, 21], items: ['americano', 'latte', 'cake'] },
  { id: 'chicken', name: '초아치킨', open: [15, 2], items: ['chicken', 'cola'] },
  { id: 'china', name: '황금반점', open: [11, 21], items: ['jjajang', 'jjamppong'] },
];
const cartTotal = cart => Object.entries(cart).reduce((t, [id, n]) => t + ITEMS[id].price * n, 0);
function placeOrder(R0, cart) {
  const tgt = deliveryTarget();
  if (!tgt.ok) return flash(tgt.reason);
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  if (!n) return flash('메뉴를 먼저 담아야 한다.');
  const total = cartTotal(cart) + DELIVERY_FEE;
  if (G.money < total) return flash('잔액이 모자라다.');
  G.money -= total; const mins = 25 + Math.round(Math.random() * 20);
  G.orders.push({ from: R0.name, dest: tgt.roomId, addr: tgt.addr, list: Object.entries(cart).filter(([, k]) => k), eta: absMin() + mins, arrived: false });
  for (const k in cart) delete cart[k];
  flash(`주문 완료 · ${tgt.roomId === 'rooftop' ? '옥탑방' : '101호'} 약 ${mins}분 뒤 도착`);
}
function ordersTick() {
  for (const o of G.orders) if (!o.arrived && absMin() >= o.eta) {
    o.arrived = true;
    const addr = o.addr || HOME_ADDRS[o.dest || 'home'] || HOME_ADDRS.home;
    say(`배달 도착: ${o.from} · ${addr}에 두고 갔다.`, 4);
  }
}
function pickupOrders(roomId = (G.inside || 'home')) {
  let got = 0, left = 0;
  const match = o => o.arrived && (o.dest ? o.dest === roomId : roomId === 'home');
  for (const o of G.orders.filter(match)) {
    for (const it of o.list) while (it[1] > 0 && bagRoom(it[0])) { addItem(it[0]); it[1]--; got++; }
    o.list = o.list.filter(it => it[1] > 0); left += o.list.length;
  }
  G.orders = G.orders.filter(o => !match(o) || o.list.length);
  say(got ? `문 앞 배달 음식을 들여왔다. (${got}개)${left ? ' 가방이 꽉 차서 일부는 그대로 두었다.' : ''}` : '가방이 꽉 찼다.', 3);
}

// ---------- delivery rider ----------
const FILL_LABEL = { walkup: '빌라', office: '오피스텔', shopfront: '상가', alley: '주택' };
function newCall() {
  const T = AREAS.town, here = AREA.id === 'town' ? player.x : AREAS.town.stops[0].x;
  const shops = T.buildings.filter(b => DELIVER_FROM.some(r => r.id === b.id) && isOpen(b, G.minutes / 60));
  if (!shops.length) return null;
  const from = shops[(Math.random() * shops.length) | 0];
  const dist = (a, b) => { const d = Math.abs(a - b); return Math.min(d, T.w - d); };
  const homes = T.buildings.filter(b => b.kind === 'filler' && FILL_LABEL[b.type] && dist(b.x, from.door) > 2500 && dist(b.x, from.door) < 16000);
  const to = homes[(Math.random() * homes.length) | 0], tx = to.x + to.w / 2, seg = T.segments.find(s => tx >= s.x0 && tx < s.x1);
  const d = dist(here, from.door) + dist(from.door, tx);
  return { stage: 'pickup', from: from.id, fromName: from.name, fromX: from.door, toX: tx, to: `${seg.name} ${FILL_LABEL[to.type]} ${100 * (1 + ((Math.random() * 4) | 0)) + 1 + ((Math.random() * 4) | 0)}호`,
    fee: round500((18000 + Math.round(d / 2800) * 2500) * workMul(JOBS.rider) * (typeof hasTrait === 'function' && hasTrait('pet_pigeon') ? 1.15 : 1)), due: absMin() + 20 + Math.round(d / 500) };
}
function riderTick() {
  const Rd = G.rider;
  if (!Rd.on || Rd.task || AREA.id !== 'town' || absMin() < Rd.next) return;
  Rd.task = newCall(); Rd.next = absMin() + 3;
  if (Rd.task) say(`배달 호출: ${Rd.task.fromName} → ${Rd.task.to} · ${fmtMoney(Rd.task.fee)}`, 4);
}
function riderAction() {
  const t = G.rider.task; if (!t || G.inside || AREA.id !== 'town') return null;
  if (t.stage === 'pickup' && wdist(player.x, t.fromX) < 60) return [`배달 픽업 · ${t.fromName}`, () => { t.stage = 'drop'; say(`음식을 받았다. ${t.to}${josa(t.to, '으로', '로')} 가자.`, 3); }];
  if (t.stage === 'drop' && wdist(player.x, t.toX) < 70) return ['배달 완료', () => {
    const tip = absMin() <= t.due ? 5000 : 0;
    const luckTip = Math.random() < (0.06 + statOf('luk') * 0.03) ? 8000 : 0;
    const pay = t.fee + tip + luckTip;
    G.money += pay; G.rider.done++; G.rider.earned += pay; addStress(JOBS.rider.stress);
    const rj = G.jobs.rider || (G.jobs.rider = { shifts: 0, earned: 0 });
    rj.earned += pay;
    if (G.rider.done % 3 === 0) rj.shifts++;
    const ups = [['drive', gainSkill('drive', 1.5)], ['dex', train('dex', 0.3)]]; G.rider.task = null; G.rider.next = absMin() + 1 + Math.round(Math.random() * 4);
    say(`배달 완료. ${fmtMoney(pay)}${luckTip ? ' (행운의 후한 팁 +₩8,000!)' : tip ? ' (빠른 배달 팁 포함)' : ''}${upText(ups)}`, 3);
  }];
  return null;
}
const riderTarget = () => { const t = G.rider.task; return t ? (t.stage === 'pickup' ? t.fromX : t.toX) : null; };
function riderToggle() {
  const Rd = G.rider;
  if (!G.jobs.rider) { const miss = unmet(JOBS.rider.req); if (miss.length) return flash(`등록 조건: ${miss.join(', ')}`); G.jobs.rider = { shifts: 0, earned: 0 }; return flash('라이더 등록 완료. 이제 운행을 시작할 수 있다.'); }
  if (Rd.on) { if (Rd.task) flash('진행 중인 배달은 취소됐다.'); Rd.on = false; Rd.task = null; return; }
  Rd.on = true; Rd.next = absMin() + 2; flash(AREA.id === 'town' ? '운행 시작. 호출을 기다린다.' : '운행 시작. 초아동에 있어야 호출이 온다.');
}

// ---------- phone UI ----------
const APPS = [
  ['stock',  '초아 증권',  '#b8463a'],
  ['order',  '배달 주문',  '#2e8a7a'],
  ['rider',  '라이더',     '#c88a30'],
  ['career', '자격·취업',  '#4c62a8'],
  ['taxi',   '콜택시',     '#c49a38'],
  ['guide',  '생활 가이드', '#3c7a7c'],
];
const CALL_TAXI_SURCHARGE = 3000;
function callTaxiDests() {
  if (G.inside || !['town', 'farm', 'mount', 'beach', 'highway'].includes(AREA.id)) return { ok: false, reason: '실내·지하·특수 구역에서는 콜택시를 호출할 수 없다.' };
  const list = [];
  if (AREA.id === 'town') {
    for (const st of AREAS.town.stops || []) {
      const dist = wdist(player.x, st.x);
      if (dist < 400) continue;
      const fare = Math.max(4000, Math.round(dist / 3500) * 1000) + CALL_TAXI_SURCHARGE;
      const mins = Math.max(4, Math.round(dist / 2800));
      list.push({ name: `초아동 · ${st.name}`, area: 'town', x: st.x, fare, mins, intercity: false });
    }
  } else {
    list.push({ name: '초아동 · 초아역 앞', area: 'town', x: 5520, fare: 24000 + CALL_TAXI_SURCHARGE, mins: 20, intercity: true });
    list.push({ name: '초아동 · 달빛 상점가', area: 'town', x: 29400, fare: 24000 + CALL_TAXI_SURCHARGE, mins: 20, intercity: true });
    list.push({ name: '초아동 · 햇살 주택가', area: 'town', x: 48500, fare: 24000 + CALL_TAXI_SURCHARGE, mins: 20, intercity: true });
  }
  if (typeof HIGHWAY_DESTS !== 'undefined') {
    for (const d of HIGHWAY_DESTS) {
      if (d.area === AREA.id && Math.abs(player.x - d.x) < 1200) continue;
      list.push({ name: d.name, area: d.area, x: d.x, fare: d.taxiFare + CALL_TAXI_SURCHARGE, mins: d.taxiMin, intercity: true });
    }
  }
  return { ok: true, list };
}
const GUIDE_PAGES = [
  { title: '초반 추천 루트', rows: [
    ['1. 초반 자금 마련', '달빛 상점가 카페·버거 알바, 새벽(05~09시) 재개발 공사장 자재 운반, 들녘 축사 소여물 알바로 종잣돈을 모으세요.'],
    ['2. 자격증 · 승급', '도서관 공부로 지능을 올리고 [도서관 끝 자격증 시험장]에서 시험에 합격하면 백화점·IT·병원·원전 고소득 전문직이 열립니다.'],
    ['3. 숙면 & 식사 루프', '집에서 자면 12시간 [숙면 버프](XP+25~35% · 급여+10~15% · 스트레스 -20~30%)! 스트레스는 식당·카페 식사로 효율적으로 풉니다.'],
  ] },
  { title: '이동 & 지름길', rows: [
    ['콜택시 & 정류장', '지상 야외 어디서든 휴대폰 [콜택시]로 도심·산·바다·원전·들녘까지 바로 이동할 수 있습니다. (정류장 버스·택시는 호출비 없음)'],
    ['이동 컷신 스킵', '버스·지하철·택시 탑승 후 1.2초가 지나면 [E] 키나 탭으로 즉시 도착할 수 있습니다.'],
    ['암시장 지름길', '하수구를 통해 지하 암시장에 한 번이라도 들어가면, 달빛 상점가 뒷골목 맨홀 지름길이 영구 해금됩니다.'],
  ] },
  { title: '성장 · 미니게임', rows: [
    ['숙련 자동 처리', '직업 숙련이 오를수록 [대충 하기] 배율이 0.55 → 1.00까지 선형 상승합니다. 숙달된 직업은 편하게 돌릴 수 있습니다.'],
    ['능력치 올리는 법', '근력: 공사장·샌드백·스파링 / 체질: 달리기·축사·농사 / 민첩: 카페·버거·낚시·배달 / 지능: 도서관·PC 공부·개발 / 매력: 카페·백화점·스킨케어.'],
    ['지도 길찾기', '[Tab → 지도]에서 구역별 전체 건물 목록과 도로 위 핀 위치를 확인하고, 건물 선택 시 방향(←/→)과 거리(m)를 바로 볼 수 있습니다.'],
  ] },
  { title: '후반 만회 · 확률', rows: [
    ['CYOA 격차 만회', '초반 CYOA 선택은 영구 천장이 아닙니다! 후반 자금으로 [연합병원 전문 시술]·[백화점 VIP 컨설팅]·[부동산 시세 세미나]에서 영구 배율을 추가로 습득할 수 있습니다.'],
    ['행운(LUK) 올리기', '도서관·병원 [초아동 자선 기부]를 통해 행운을 영구적으로 최대 +5까지 올릴 수 있습니다. (장신구 별도)'],
    ['카지노 · 복권 참고', '카지노·복권 메뉴에 현재 행운 기준 실제 승률(%)이 표시됩니다. 행운이 낮을 때는 고배당 도박보다 직업·부동산이 안정적입니다.'],
  ] },
];
const openPhone = (app = 'home') => openUI('phone', { app, sel: 0, i: 0, j: 0, row: 1, qty: 10, cart: {}, ctab: 0, gtab: 0, tscroll: 0 });
function phoneInput(U, I) {
  if (I.menu || I.phone) { G.ui = null; return; }
  const back = I.cancel;
  if (U.app === 'home') {
    const n = APPS.length;
    if (I.left) U.sel = (U.sel + n - 1) % n;
    if (I.right) U.sel = (U.sel + 1) % n;
    if (I.up) U.sel = (U.sel + n - 3) % n;
    if (I.down) U.sel = (U.sel + 3) % n;
    if (I.act) { U.app = APPS[U.sel][0]; U.i = 0; U.tscroll = 0; } else if (back) G.ui = null;
  } else if (U.app === 'stock') {
    U.i = cycle(U.i, STOCKS.length, I); if (I.act) { U.app = 'stockD'; U.row = 1; } else if (back) U.app = 'home';
  } else if (U.app === 'stockD') {
    U.row = clamp(U.row + (I.down ? 1 : 0) - (I.up ? 1 : 0), 0, 2);
    if (U.row === 0 && (I.left || I.right)) U.qty = QTY[(QTY.indexOf(U.qty) + (I.right ? 1 : -1) + QTY.length) % QTY.length];
    if (I.act && U.row) trade(STOCKS[U.i].id, U.qty, U.row === 1); else if (back) U.app = 'stock';
  } else if (U.app === 'career') {
    if (I.left || I.right) { U.ctab = 1 - (U.ctab || 0); U.i = 0; }
    const list = U.ctab ? Object.values(JOBS) : CERTS;
    U.i = cycle(U.i, list.length, I);
    if (I.act && !U.ctab) takeCert(CERTS[U.i].id);
    if (back) U.app = 'home';
  } else if (U.app === 'order') {
    U.i = cycle(U.i, DELIVER_FROM.length, I);
    if (I.act) {
      const tgt = deliveryTarget();
      if (!tgt.ok) return flash(tgt.reason);
      const R0 = DELIVER_FROM[U.i];
      if (isOpen(R0, G.minutes / 60)) { U.app = 'menuD'; U.j = 0; U.cart = {}; }
      else flash(`${R0.name}: 지금은 영업 시간이 아니다.`);
    } else if (back) U.app = 'home';
  } else if (U.app === 'menuD') {
    const R0 = DELIVER_FROM[U.i], n = R0.items.length + 1; U.j = cycle(U.j, n, I);
    const id = R0.items[U.j];
    if (id && (I.right || I.act)) U.cart[id] = Math.min(9, (U.cart[id] || 0) + 1);
    if (id && I.left) U.cart[id] = Math.max(0, (U.cart[id] || 0) - 1);
    if (!id && I.act) placeOrder(R0, U.cart);
    if (back) U.app = 'order';
  } else if (U.app === 'rider') {
    if (I.act) riderToggle(); else if (back) U.app = 'home';
  } else if (U.app === 'taxi') {
    const td = callTaxiDests();
    if (td.ok && td.list.length) {
      U.i = cycle(clamp(U.i, 0, td.list.length - 1), td.list.length, I);
      if (I.act) {
        const d = td.list[U.i];
        if (G.money < d.fare) return flash(`요금 ${fmtMoney(d.fare)}이 모자라다.`);
        G.money -= d.fare;
        G.ui = null;
        startTransit({ kind: 'taxi', intercity: d.intercity, fromName: AREA.name, toName: d.name, destArea: d.area, destX: d.x, destFace: 1, mins: d.mins, fare: d.fare, arriveMsg: `콜택시로 ${d.name}에 도착했다.` });
      }
    }
    if (back) U.app = 'home';
  } else if (U.app === 'guide') {
    if (I.left || I.right) U.gtab = ((U.gtab || 0) + (I.right ? 1 : -1) + GUIDE_PAGES.length) % GUIDE_PAGES.length;
    if (back) U.app = 'home';
  }
}

function drawTaxiAppIcon(c, x, y) {
  c.save(); c.translate(x, y);
  const ink = '#283141', ivory = '#fff5da';
  for (const side of [10, 35]) RR(c, side, 33, 7, 10, 2.5, ink);
  RR(c, 17, 7, 18, 10, 3, ink);
  RR(c, 18, 8, 16, 8, 2, '#fff1ad');
  T(c, 'TAXI', 26, 12, 5.8, ink, 900);
  RR(c, 6, 22, 40, 4, 2, ink);
  c.beginPath();
  c.moveTo(8, 34); c.quadraticCurveTo(7, 28, 12, 24);
  c.bezierCurveTo(15, 14, 15, 15, 26, 15);
  c.bezierCurveTo(37, 15, 37, 14, 40, 24);
  c.quadraticCurveTo(45, 28, 44, 34); c.quadraticCurveTo(44, 39, 39, 39);
  c.lineTo(13, 39); c.quadraticCurveTo(8, 39, 8, 34);
  c.fillStyle = ivory; c.fill();
  c.beginPath(); c.moveTo(15, 24); c.lineTo(17, 19);
  c.quadraticCurveTo(17.5, 17.5, 20, 17.5); c.lineTo(32, 17.5);
  c.quadraticCurveTo(34.5, 17.5, 35, 19); c.lineTo(37, 24);
  c.fillStyle = ink; c.fill();
  PG(c, [21, 18, 25, 18, 21, 24, 17, 24], '#536274');
  RR(c, 9, 27, 34, 10, 4, '#f4bb50');
  RR(c, 19, 30, 14, 5, 2.5, ink);
  RR(c, 21, 31, 10, 1, 0.5, '#9ca4aa');
  for (const lamp of [11, 34]) RR(c, lamp, 29, 7, 4.5, 2.2, '#fffef2');
  c.restore();
}

const UP_COL = '#ff8a80', DOWN_COL = '#7ec4ff';
function drawPhone(c, G, U, now) {
  ensureMarketStocks();
  const w = 316, h = 504, x = W - 24 - w, y = 140, sx = x + 10, sy = y + 10, sw = w - 20, sh = h - 20;
  // Clean matte dark-slate smartphone frame unified with HUD & CYOA
  RR(c, x, y, w, h, 24, '#11151e');
  c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1;
  c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 24); c.stroke();
  RR(c, sx, sy, sw, sh, 16, '#171c27');
  c.save();
  c.beginPath(); c.roundRect(sx, sy, sw, sh, 16); c.clip();
  // Subtle top speaker pill
  RR(c, sx + sw / 2 - 28, sy + 8, 56, 12, 6, '#10141c');
  T(c, clockStr(G.minutes), sx + 18, sy + 16, 11.5, UIC.text, 700, 'left');
  RR(c, sx + sw - 38, sy + 11, 22, 10, 3, 'rgba(255,255,255,0.38)'); RR(c, sx + sw - 36, sy + 13, 15, 6, 1.5, UIC.good); R(c, sx + sw - 16, sy + 14, 2, 4, 'rgba(255,255,255,0.45)');
  const L = sx + 14, Rr = sx + sw - 14, top = sy + 36;
  const head = (t, sub) => { T(c, t, L, top + 8, 17, '#ffffff', 700, 'left'); if (sub) T(c, sub, Rr, top + 9, 10.5, UIC.accent, 600, 'right'); R(c, L, top + 24, Rr - L, 1, 'rgba(255,255,255,0.16)'); };
  const row = (ry, rh, sel, fn) => {
    RR(c, sx + 8, ry, sw - 16, rh, 11, sel ? 'rgba(134,197,255,0.20)' : 'rgba(255,255,255,0.06)');
    if (sel) {
      c.strokeStyle = 'rgba(155,215,255,0.65)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(sx + 8.5, ry + 0.5, sw - 17, rh - 1, 11); c.stroke();
    }
    if (fn) uiHit(sx + 8, ry, sw - 16, rh, fn);
  };
  const chg = (p, o) => { const d = (p - o) / Math.max(1, o) * 100; return [`${d >= 0 ? '+' : ''}${d.toFixed(1)}%`, d > 0 ? UP_COL : d < 0 ? DOWN_COL : UIC.dim]; };
  let foot = [[key('act'), '선택'], [key('cancel'), '뒤로']];

  if (U.app === 'home') {
    T(c, clockStr(G.minutes), sx + sw / 2, top + 24, 34, UIC.text, 300); T(c, `${G.day}일차 · ${phaseName(G.minutes / 60)}`, sx + sw / 2, top + 51, 11.5, UIC.dim, 500);
    APPS.forEach(([id, name, col], i) => {
      const colI = i % 3, rowI = Math.floor(i / 3);
      const ax = sx + 28 + colI * 92, ay = top + 72 + rowI * 80, sel = i === U.sel;
      if (sel) RR(c, ax - 3, ay - 3, 58, 58, 14, rgba(UIC.accent, 0.9));
      RR(c, ax, ay, 52, 52, 12, col);
      uiHit(ax - 6, ay - 4, 64, 72, () => { U.sel = i; U.app = id; U.i = 0; U.tscroll = 0; });
      c.strokeStyle = '#f2f2ee'; c.lineWidth = 2.4; c.beginPath();
      if (id === 'stock') { c.moveTo(ax + 10, ay + 36); c.lineTo(ax + 21, ay + 25); c.lineTo(ax + 29, ay + 31); c.lineTo(ax + 42, ay + 15); }
      else if (id === 'order') { c.moveTo(ax + 12, ay + 23); c.lineTo(ax + 40, ay + 23); c.lineTo(ax + 37, ay + 39); c.lineTo(ax + 15, ay + 39); c.closePath(); c.moveTo(ax + 19, ay + 23); c.arc(ax + 26, ay + 21, 6, Math.PI, 0); }
      else if (id === 'rider') { c.arc(ax + 15, ay + 35, 5, 0, Math.PI * 2); c.moveTo(ax + 41, ay + 35); c.arc(ax + 36, ay + 35, 5, 0, Math.PI * 2); c.moveTo(ax + 15, ay + 35); c.lineTo(ax + 27, ay + 23); c.lineTo(ax + 36, ay + 35); }
      else if (id === 'career') { c.rect(ax + 13, ay + 14, 26, 24); c.moveTo(ax + 18, ay + 22); c.lineTo(ax + 34, ay + 22); c.moveTo(ax + 18, ay + 29); c.lineTo(ax + 30, ay + 29); }
      else if (id === 'taxi') drawTaxiAppIcon(c, ax, ay);
      else { c.arc(ax + 26, ay + 26, 12, 0, Math.PI * 2); c.moveTo(ax + 26, ay + 24); c.lineTo(ax + 26, ay + 32); c.moveTo(ax + 26, ay + 19); c.lineTo(ax + 26, ay + 20); }
      if (id !== 'taxi') c.stroke();
      T(c, name, ax + 26, ay + 64, 10.5, sel ? UIC.accent : UIC.text, 700);
    });
    const notes = [];
    notes.push(mktOpen() ? '초아 증권 정규장 중 (09:00~15:30)' : '초아 증권 장 마감 · 09:00 개장');
    if (G.mkt.news && absMin() - G.mkt.newsT < 180) notes.push(G.mkt.news);
    notes.push(`보유 자격증 ${(G.certs || []).length}개 · 취업 ${Object.keys(G.jobs).length}곳`);
    for (const o of G.orders) {
      const tag = o.dest === 'rooftop' ? '옥탑방' : '101호';
      notes.push(o.arrived ? `배달 도착: ${o.from} (${tag} 문 앞)` : `배달 중: ${o.from} 약 ${Math.max(1, Math.round(o.eta - absMin()))}분`);
    }
    if (G.rider.on) notes.push(G.rider.task ? `라이더 · ${G.rider.task.stage === 'pickup' ? '픽업 ' + G.rider.task.fromName : '전달 ' + G.rider.task.to}` : '라이더 · 호출 대기 중');
    notes.slice(0, 4).forEach((s, i) => { RR(c, L, top + 242 + i * 39, Rr - L, 33, 10, 'rgba(255,255,255,0.08)'); T(c, fitLine(c, s, Rr - L - 18, 10.5, 500), L + 10, top + 258.5 + i * 39, 10.5, UIC.text, 500, 'left'); });
    foot = [[key('act'), '열기'], [key('phone'), '닫기']];
  } else if (U.app === 'stock') {
    head('초아 증권', mktOpen() ? '정규장 중' : '장 마감');
    const v = portValue(), pl = v - portCost(), pct = portCost() > 0 ? (pl / portCost() * 100) : 0;
    T(c, '평가액 ' + fmtMoney(v), L, top + 40, 11.5, UIC.text, 700, 'left');
    T(c, `${pl >= 0 ? '+' : '-'}${fmtMoney(Math.abs(pl)).slice(2)} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)`, Rr, top + 40, 11, pl > 0 ? UP_COL : pl < 0 ? DOWN_COL : UIC.dim, 700, 'right');
    STOCKS.forEach((s, i) => {
      const ry = top + 52 + i * 48, p = G.mkt.px[s.id], [ct, cc] = chg(p, G.mkt.open[s.id]), n = G.port[s.id]?.n || 0;
      row(ry, 44, i === U.i, () => { U.i = i; U.app = 'stockD'; U.row = 1; });
      T(c, s.name, L + 6, ry + 15, 13, UIC.text, 700, 'left');
      T(c, n ? `${n}주 보유` : s.sector, L + 6, ry + 32, 10, UIC.dim, 500, 'left');
      T(c, p.toLocaleString('ko-KR'), Rr - 4, ry + 15, 13, UIC.text, 700, 'right');
      T(c, ct, Rr - 4, ry + 32, 10.5, cc, 700, 'right');
    });
    T(c, '※ 정규장 09:00~15:30 · 상하한가 ±20% · 매도세 0.3%', L, top + 314, 9.8, UIC.faint, 500, 'left');
    if (G.mkt.news && absMin() - G.mkt.newsT < 240) {
      RR(c, L, top + 332, Rr - L, 26, 8, 'rgba(134,197,255,0.14)');
      T(c, G.mkt.news, L + 8, top + 345, 10.5, UIC.accent, 700, 'left');
    }
  } else if (U.app === 'stockD') {
    const s = STOCKS[U.i], p = G.mkt.px[s.id], [ct, cc] = chg(p, G.mkt.open[s.id]), hs = G.mkt.hist[s.id], h0 = G.port[s.id] || { n: 0, cost: 0 };
    head(s.name, mktOpen() ? '정규장 중' : '장 마감');
    T(c, p.toLocaleString('ko-KR') + '원', L, top + 46, 22, '#ffffff', 700, 'left');
    T(c, ct, Rr, top + 46, 14, cc, 700, 'right');
    const sig = stockSignal(s);
    if (sig) T(c, `시그널: ${sig[0]}`, Rr, top + 64, 10.5, sig[1], 700, 'right');

    const gx = L, gy = top + 74, gw = Rr - L, gh = 114, lo = Math.min(...hs), hi = Math.max(...hs);
    RR(c, gx, gy, gw, gh, 12, 'rgba(6,10,18,0.48)');
    c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1; c.beginPath(); c.roundRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1, 12); c.stroke();
    c.beginPath(); hs.forEach((v, i) => { const px = gx + 6 + i * (gw - 12) / Math.max(1, hs.length - 1), py = gy + gh - 8 - (v - lo) / Math.max(1, hi - lo) * (gh - 16); i ? c.lineTo(px, py) : c.moveTo(px, py); });
    c.strokeStyle = cc === UIC.dim ? UIC.text : cc; c.lineWidth = 2.2; c.stroke();
    T(c, '고 ' + hi.toLocaleString('ko-KR'), gx + gw - 6, gy + 11, 9, UP_COL, 600, 'right');
    T(c, '저 ' + lo.toLocaleString('ko-KR'), gx + gw - 6, gy + gh - 8, 9, DOWN_COL, 600, 'right');

    const pl = h0.n ? (p - h0.cost) * h0.n : 0;
    const plPct = h0.n && h0.cost > 0 ? ((p - h0.cost) / h0.cost * 100) : 0;
    T(c, `보유 ${h0.n}${s.crypto ? '개' : '주'}${h0.n ? ` · 평단 ${Math.round(h0.cost).toLocaleString('ko-KR')}` : ''}`, L, top + 206, 11.5, UIC.text, 600, 'left');
    if (h0.n) T(c, `${pl >= 0 ? '+' : '-'}${Math.round(Math.abs(pl)).toLocaleString('ko-KR')} (${plPct >= 0 ? '+' : ''}${plPct.toFixed(1)}%)`, Rr, top + 206, 11, pl > 0 ? UP_COL : pl < 0 ? DOWN_COL : UIC.dim, 700, 'right');

    const buyN = U.qty === 'ALL' ? Math.floor(G.money / p) : U.qty;
    const sellN = U.qty === 'ALL' ? h0.n : U.qty;
    const rows = [
      [`수량  ◀ ${U.qty === 'ALL' ? '전량(ALL)' : U.qty + (s.crypto ? '개' : '주')} ▶`, '클릭 전환', () => { U.row = 0; U.qty = QTY[(QTY.indexOf(U.qty) + 1) % QTY.length]; }],
      ['매수 (BUY)', buyN > 0 ? fmtMoney(p * buyN) : '잔액 부족', () => { U.row = 1; trade(s.id, U.qty, true); }],
      ['매도 (SELL)', sellN > 0 ? fmtMoney(p * sellN) : '미보유', () => { U.row = 2; trade(s.id, U.qty, false); }],
    ];
    rows.forEach(([a, b2, fn], i) => {
      const ry = top + 224 + i * 46;
      row(ry, 40, U.row === i, fn);
      T(c, a, L + 6, ry + 20, 13.5, i === 1 ? UP_COL : i === 2 ? DOWN_COL : UIC.text, 700, 'left');
      T(c, b2, Rr - 4, ry + 20, 12, UIC.text, 600, 'right');
    });
    if (!mktOpen()) T(c, '장 마감 · 정규장 09:00~15:30 거래 가능', L, top + 372, 11, UIC.faint, 500, 'left');
    foot = [[key('pick'), '고르기'], [key('act'), '거래'], [key('cancel'), '뒤로']];
  } else if (U.app === 'career') {
    head('자격증 · 취업', U.ctab ? '직업 루트' : '자격 시험');
    // Sub-tabs
    const tw = (Rr - L - 6) / 2;
    [['자격 시험', 0], [`취업 루트 (${Object.keys(JOBS).length})`, 1]].forEach(([lb, idx]) => {
      const bx = L + idx * (tw + 6), on = (U.ctab || 0) === idx;
      RR(c, bx, top + 34, tw, 26, 9, on ? 'rgba(134,197,255,0.28)' : 'rgba(255,255,255,0.08)');
      T(c, lb, bx + tw / 2, top + 47.5, 11.5, on ? '#ffffff' : UIC.dim, 700);
      uiHit(bx, top + 34, tw, 26, () => { U.ctab = idx; U.i = 0; U.cscroll = 0; });
    });
    if (!U.ctab) {
      const MAX_C = 4, cn = CERTS.length;
      if (U.cscroll == null) U.cscroll = 0;
      if (U.i < U.cscroll) U.cscroll = U.i;
      if (U.i >= U.cscroll + MAX_C) U.cscroll = U.i - MAX_C + 1;
      U.cscroll = clamp(U.cscroll, 0, Math.max(0, cn - MAX_C));
      const rowW = sw - 24;
      for (let k = 0; k < MAX_C && U.cscroll + k < cn; k++) {
        const i = U.cscroll + k, ct = CERTS[i];
        const ry = top + 68 + k * 79, owned = hasCert(ct.id), miss = unmetShort(ct.req);
        const effFee = Math.round(ct.fee * (typeof hasSynergy === 'function' && hasSynergy('syn_scholar') ? 0.6 : 1));
        RR(c, sx + 8, ry, rowW, 73, 10, i === U.i ? 'rgba(134,197,255,0.20)' : 'rgba(255,255,255,0.06)');
        if (i === U.i) { c.strokeStyle = 'rgba(155,215,255,0.65)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(sx + 8.5, ry + 0.5, rowW - 1, 72, 10); c.stroke(); }
        uiHit(sx + 8, ry, rowW, 73, () => { U.i = i; takeCert(ct.id); });
        const rEdge = sx + 8 + rowW - 8;
        T(c, fitLine(c, ct.name, rowW - 76, 12, 700), L + 4, ry + 13, 12, owned ? UIC.good : UIC.text, 700, 'left');
        T(c, owned ? '취득 완료' : fmtMoney(effFee), rEdge, ry + 13, 10.5, owned ? UIC.good : UIC.accent, 700, 'right');
        T(c, fitLine(c, ct.desc, rowW - 10, 9.5, 500), L + 4, ry + 30, 9.5, UIC.dim, 500, 'left');
        const stTxt = owned ? '보너스 적용 중' : (miss.length ? '부족: ' + miss.join(' · ') : (G.inside === 'library' ? '✓ 시험장 응시 가능 (클릭/E)' : '✓ 자격 충족 · 도서관 시험장 방문'));
        wrapText(c, stTxt, L + 4, ry + 47, rowW - 10, 9.5, 13, owned ? UIC.good : miss.length ? UIC.bad : UIC.good, 600);
      }
      if (cn > MAX_C) {
        const trackY = top + 68, trackH = MAX_C * 79 - 6;
        const barH = Math.max(28, trackH * (MAX_C / cn));
        const barY = trackY + (trackH - barH) * (U.cscroll / (cn - MAX_C));
        RR(c, sx + sw - 12, trackY, 4, trackH, 2, 'rgba(255,255,255,0.08)');
        RR(c, sx + sw - 12, barY, 4, barH, 2, UIC.accent);
      }
      foot = [[key('act'), '응시'], ['←→', '탭'], [key('cancel'), '뒤로']];
    } else {
      const jobs = Object.values(JOBS), MAX_VIS = 5, n = jobs.length;
      if (U.cscroll == null) U.cscroll = 0;
      if (U.i < U.cscroll) U.cscroll = U.i;
      if (U.i >= U.cscroll + MAX_VIS) U.cscroll = U.i - MAX_VIS + 1;
      U.cscroll = clamp(U.cscroll, 0, Math.max(0, n - MAX_VIS));
      const rowW = sw - 24;
      for (let k = 0; k < MAX_VIS && U.cscroll + k < n; k++) {
        const idx = U.cscroll + k, J = jobs[idx];
        const ry = top + 66 + k * 39, hired = !!G.jobs[J.id], miss = unmetShort(J.req), sel = idx === U.i;
        RR(c, sx + 8, ry, rowW, 35, 9, sel ? 'rgba(134,197,255,0.20)' : 'rgba(255,255,255,0.06)');
        if (sel) {
          c.strokeStyle = 'rgba(155,215,255,0.65)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(sx + 8.5, ry + 0.5, rowW - 1, 34, 9); c.stroke();
        }
        uiHit(sx + 8, ry, rowW, 35, () => { U.i = idx; });
        const rightEdge = sx + 8 + rowW - 8;
        T(c, fitLine(c, `${J.place} · ${J.role}`, rowW - 68, 11, 700), L + 4, ry + 12, 11, hired ? UIC.accent : UIC.text, 700, 'left');
        T(c, `₩${(J.wage / 1000).toFixed(0)}k/h`, rightEdge, ry + 12, 10.5, UIC.accent, 700, 'right');
        const badge = hired ? '✓ 재직 중' : (miss.length ? `조건 ${miss.length}개 미충족` : '✓ 지원 가능 (현장 방문)');
        T(c, badge, L + 4, ry + 26, 9.5, hired ? UIC.good : miss.length ? UIC.bad : UIC.good, 500, 'left');
      }
      if (n > MAX_VIS) {
        const trackY = top + 66, trackH = MAX_VIS * 39 - 4;
        const barH = Math.max(26, trackH * (MAX_VIS / n));
        const barY = trackY + (trackH - barH) * (U.cscroll / (n - MAX_VIS));
        RR(c, sx + sw - 12, trackY, 4, trackH, 2, 'rgba(255,255,255,0.08)');
        RR(c, sx + sw - 12, barY, 4, barH, 2, UIC.accent);
      }
      // Selected job full requirement detail card (wrapped cleanly inside phone frame!)
      const selJ = jobs[clamp(U.i, 0, n - 1)];
      if (selJ) {
        const dy = top + 266, dh = 114, hired = !!G.jobs[selJ.id], miss = unmetShort(selJ.req);
        RR(c, sx + 8, dy, sw - 16, dh, 11, 'rgba(255,255,255,0.05)');
        c.strokeStyle = 'rgba(134,197,255,0.28)'; c.lineWidth = 1; c.beginPath(); c.roundRect(sx + 8.5, dy + 0.5, sw - 17, dh - 1, 11); c.stroke();
        T(c, fitLine(c, `${selJ.place} · ${selJ.role}`, sw - 108, 11.5, 700), L + 4, dy + 16, 11.5, '#ffffff', 700, 'left');
        T(c, `₩${selJ.wage.toLocaleString('ko-KR')}/h`, Rr - 4, dy + 16, 10.5, UIC.accent, 700, 'right');
        const hrTxt = selJ.open ? `근무 ${selJ.open[0]}~${selJ.open[1] % 24 || 24}시` : '자유 근무';
        const skTxt = (typeof SKILL_NAME !== 'undefined' && SKILL_NAME[selJ.skill]) || selJ.skill;
        T(c, `${hrTxt} · 숙련: ${skTxt}`, L + 4, dy + 34, 10, UIC.dim, 500, 'left');
        R(c, L + 4, dy + 44, Rr - L - 8, 1, 'rgba(255,255,255,0.10)');
        const reqTxt = hired
          ? '✓ 현재 재직 중입니다. 영업시간에 현장을 방문해 근무하세요.'
          : (miss.length ? '필요: ' + miss.join(' · ') : '✓ 모든 조건 충족! 현장을 방문해 지원하세요.');
        wrapText(c, reqTxt, L + 4, dy + 59, Rr - L - 8, 10.5, 16, hired ? UIC.good : miss.length ? UIC.bad : UIC.good, 600);
      }
      foot = [[key('pick'), '선택'], ['←→', '탭'], [key('cancel'), '뒤로']];
    }
  } else if (U.app === 'order') {
    const tgt = deliveryTarget();
    head('배달 주문', tgt.ok ? '초아동 도심' : '배달 불가');
    if (tgt.ok) {
      T(c, '받는 곳: ' + tgt.addr, L, top + 40, 11, UIC.dim, 500, 'left');
      DELIVER_FROM.forEach((R0, i) => {
        const ry = top + 54 + i * 44, on = isOpen(R0, G.minutes / 60);
        row(ry, 40, i === U.i, () => { U.i = i; if (on) { U.app = 'menuD'; U.j = 0; U.cart = {}; } else flash(`${R0.name}: 지금은 영업 시간이 아니다.`); });
        T(c, R0.name, L + 6, ry + 20, 13.5, on ? UIC.text : UIC.faint, 600, 'left');
        T(c, on ? '주문 가능' : `${R0.open[0]}시~${R0.open[1] % 24}시`, Rr - 4, ry + 20, 11, on ? UIC.good : UIC.faint, 600, 'right');
      });
    } else {
      RR(c, sx + 8, top + 38, sw - 16, 62, 10, 'rgba(180,68,60,0.18)');
      c.strokeStyle = 'rgba(232,118,108,0.45)'; c.lineWidth = 1; c.beginPath(); c.roundRect(sx + 8.5, top + 38.5, sw - 17, 61, 10); c.stroke();
      T(c, '배달 불가 구역', L + 4, top + 53, 12, '#f09088', 700, 'left');
      wrapText(c, tgt.reason, L + 4, top + 71, Rr - L - 8, 10.5, 14, UIC.text, 500);
      DELIVER_FROM.forEach((R0, i) => {
        const ry = top + 110 + i * 38;
        row(ry, 34, false, () => flash(tgt.reason));
        T(c, R0.name, L + 6, ry + 17, 12.5, UIC.faint, 600, 'left');
        T(c, '배달 불가', Rr - 4, ry + 17, 10.5, UIC.bad, 600, 'right');
      });
    }
  } else if (U.app === 'menuD') {
    const R0 = DELIVER_FROM[U.i], tgt = deliveryTarget();
    head(R0.name, `배달비 ${DELIVERY_FEE.toLocaleString('ko-KR')}원`);
    T(c, tgt.ok ? `받는 곳: ${tgt.addr}` : '배달 불가 지역', L, top + 37, 10, tgt.ok ? UIC.dim : UIC.bad, 600, 'left');
    R0.items.forEach((id, i) => {
      const ry = top + 50 + i * 46, n = U.cart[id] || 0;
      row(ry, 40, i === U.j, () => { U.j = i; U.cart[id] = Math.min(9, (U.cart[id] || 0) + 1); });
      RR(c, L + 2, ry + 5, 30, 30, 8, 'rgba(255,255,255,0.10)'); itemIcon(c, id, L + 17, ry + 20, 26);
      T(c, ITEMS[id].name, L + 42, ry + 14, 13, UIC.text, 600, 'left'); T(c, ITEMS[id].price.toLocaleString('ko-KR') + '원', L + 42, ry + 30, 11, UIC.dim, 500, 'left');
      T(c, n ? `× ${n}` : '', Rr - 4, ry + 20, 14, UIC.accent, 700, 'right');
    });
    const oy = top + 50 + R0.items.length * 46 + 6, tot = cartTotal(U.cart);
    row(oy, 42, U.j === R0.items.length, () => placeOrder(R0, U.cart)); T(c, '주문하기', L + 6, oy + 21, 15, tgt.ok ? UIC.accent : UIC.faint, 700, 'left'); T(c, tot ? fmtMoney(tot + DELIVERY_FEE) : '', Rr - 4, oy + 21, 14, G.money >= tot + DELIVERY_FEE ? UIC.text : UIC.bad, 700, 'right');
    foot = [['← →', '수량'], [key('act'), '담기'], [key('cancel'), '뒤로']];
  } else if (U.app === 'rider') {
    head('라이더', G.jobs.rider ? (G.rider.on ? '운행 중' : '쉬는 중') : '미등록');
    if (!G.jobs.rider) {
      wrapText(c, '초아동 안에서 호출을 받아 식당에서 음식을 받고 손님 집까지 전달한다. 거리에 따라 건당 배달비, 제때 도착하면 팁.', L, top + 46, Rr - L, 12, 20, UIC.dim);
      T(c, '등록 조건', L, top + 126, 12, UIC.text, 700, 'left');
      const miss = unmet(JOBS.rider.req); T(c, `${CARS.scooter.name} 보유 · 초아 모터스`, L, top + 148, 12, miss.length ? UIC.bad : UIC.good, 600, 'left');
      row(top + 174, 44, true, riderToggle); T(c, '라이더 등록하기', L + 6, top + 196, 15, UIC.accent, 700, 'left');
    } else {
      const Rd = G.rider, t = Rd.task;
      row(top + 38, 44, true, riderToggle); T(c, Rd.on ? '운행 종료하기' : '운행 시작하기', L + 6, top + 60, 15, UIC.accent, 700, 'left');
      T(c, `오늘까지 ${Rd.done}건 · ${fmtMoney(Rd.earned)}`, L, top + 100, 12, UIC.dim, 600, 'left');
      if (t) {
        RR(c, L, top + 118, Rr - L, 110, 12, 'rgba(255,255,255,0.08)');
        T(c, t.stage === 'pickup' ? '① 픽업하러 가는 중' : '② 전달하러 가는 중', L + 12, top + 136, 12, UIC.accent, 700, 'left');
        T(c, `픽업 · ${t.fromName}`, L + 12, top + 160, 12, t.stage === 'pickup' ? UIC.text : UIC.faint, 600, 'left');
        T(c, `전달 · ${t.to}`, L + 12, top + 180, 12, UIC.text, 600, 'left');
        T(c, `${fmtMoney(t.fee)} · ${clockStr(t.due % 1440)}까지 도착하면 팁`, L + 12, top + 204, 11, UIC.dim, 500, 'left');
      } else if (Rd.on) T(c, AREA.id === 'town' ? '호출을 기다리는 중…' : '초아동으로 가야 호출이 온다.', L, top + 136, 12, UIC.text, 500, 'left');
    }
    foot = [[key('act'), G.jobs.rider ? '전환' : '등록'], [key('cancel'), '뒤로']];
  } else if (U.app === 'taxi') {
    const td = callTaxiDests();
    head('초아 콜택시', td.ok ? `호출비 +${fmtMoney(CALL_TAXI_SURCHARGE)}` : '호출 불가');
    if (!td.ok) {
      RR(c, sx + 8, top + 40, sw - 16, 70, 10, 'rgba(180,68,60,0.18)');
      T(c, '택시 호출 불가 구역', L + 4, top + 56, 12, '#f09088', 700, 'left');
      wrapText(c, td.reason, L + 4, top + 76, Rr - L - 8, 10.5, 15, UIC.text, 500);
      foot = [[key('cancel'), '뒤로']];
    } else {
      const list = td.list, MAX_T = 7, tn = list.length;
      if (U.tscroll == null) U.tscroll = 0;
      U.i = clamp(U.i, 0, Math.max(0, tn - 1));
      if (U.i < U.tscroll) U.tscroll = U.i;
      if (U.i >= U.tscroll + MAX_T) U.tscroll = U.i - MAX_T + 1;
      U.tscroll = clamp(U.tscroll, 0, Math.max(0, tn - MAX_T));
      const rowW = sw - 24;
      for (let k = 0; k < MAX_T && U.tscroll + k < tn; k++) {
        const idx = U.tscroll + k, d = list[idx], ry = top + 36 + k * 48, sel = idx === U.i;
        RR(c, sx + 8, ry, rowW, 42, 9, sel ? 'rgba(232,194,104,0.22)' : 'rgba(255,255,255,0.06)');
        if (sel) { c.strokeStyle = 'rgba(232,194,104,0.72)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(sx + 8.5, ry + 0.5, rowW - 1, 41, 9); c.stroke(); }
        uiHit(sx + 8, ry, rowW, 42, I => { if (U.i === idx) I.act = true; else U.i = idx; });
        const re = sx + 8 + rowW - 8;
        T(c, fitLine(c, d.name, rowW - 76, 11.5, 700), L + 4, ry + 14, 11.5, sel ? '#ffffff' : UIC.text, 700, 'left');
        T(c, fmtMoney(d.fare), re, ry + 14, 11, G.money >= d.fare ? UIC.accent : UIC.bad, 700, 'right');
        T(c, `약 ${d.mins}분 · ${d.intercity ? '시외 직행' : '시내 호출'} (탑승 후 E 스킵)`, L + 4, ry + 30, 9.5, UIC.dim, 500, 'left');
      }
      if (tn > MAX_T) {
        const trackY = top + 36, trackH = MAX_T * 48 - 6;
        const barH = Math.max(26, trackH * (MAX_T / tn)), barY = trackY + (trackH - barH) * (U.tscroll / (tn - MAX_T));
        RR(c, sx + sw - 12, trackY, 4, trackH, 2, 'rgba(255,255,255,0.08)');
        RR(c, sx + sw - 12, barY, 4, barH, 2, UIC.accent);
      }
      foot = [[key('act'), '호출'], [key('cancel'), '뒤로']];
    }
  } else if (U.app === 'guide') {
    const gt = clamp(U.gtab || 0, 0, GUIDE_PAGES.length - 1), pg = GUIDE_PAGES[gt];
    head('생활 가이드', `${gt + 1} / ${GUIDE_PAGES.length}`);
    const tabs = ['초반', '이동', '성장', '만회'];
    const tw = (Rr - L - 12) / tabs.length;
    tabs.forEach((lb, idx) => {
      const bx = L + idx * (tw + 4), on = idx === gt;
      RR(c, bx, top + 34, tw, 24, 7, on ? 'rgba(134,197,255,0.28)' : 'rgba(255,255,255,0.07)');
      T(c, lb, bx + tw / 2, top + 46.5, 10.5, on ? '#ffffff' : UIC.dim, 700);
      uiHit(bx, top + 34, tw, 24, () => { U.gtab = idx; });
    });
    T(c, pg.title, L, top + 76, 13, UIC.accent, 700, 'left');
    let gy = top + 92;
    for (const [hd, body] of pg.rows) {
      RR(c, sx + 8, gy, sw - 16, 94, 10, 'rgba(255,255,255,0.06)');
      T(c, hd, L + 4, gy + 15, 11.5, '#ffffff', 700, 'left');
      wrapText(c, body, L + 4, gy + 34, sw - 36, 10, 14.5, UIC.dim, 500);
      gy += 102;
    }
    foot = [['←→', '페이지'], [key('cancel'), '뒤로']];
  }
  const fy = sy + sh - 22;
  R(c, L, fy - 18, Rr - L, 1, UIC.frame);
  if (now - U.flashT < 2.2) T(c, fitLine(c, U.flash, Rr - L, 11, 700), L, fy - 30, 11, UIC.accent, 700, 'left');
  hintRowHit(c, Rr, fy, foot, {
    '뒤로': I => { I.cancel = true; },
    '닫기': I => { I.cancel = true; },
  });
  c.restore();
}
