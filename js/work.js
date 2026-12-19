'use strict';
// Work (12-11): what you earn is base pay × stat multiplier × skill multiplier × how well the minigame went.
// - Stats: each job leans on two stats; their average moves pay 5% a point around 8 (5 → ×0.85, 20 → ×1.6).
// - Skills (접객·조리·운반·운전, 0~100) grow only by doing that job; 100 is ×1.8. A master earns ~3-4× a beginner.
// - Minigames are short timing games, one per shift: cafe fills cups to the line, the burger shop stacks a burger,
//   study catches 깨달음 rings to fill the study gauge sooner. '대충 하기' always works at ×0.6 (skill 100: ×1).
// - The construction site and delivery have no minigame: you walk the loads back and forth, and that pays more.
// - Stats also grow from practice (STAT_NEED hours of work per point). 행운 never does: it is set by the CYOA.
// - Rent: 20만 every 7 days at 9:00, with property income paid at the same time (초아 부동산 sells it).

const SKILLS = [['serve', '접객'], ['cook', '조리'], ['carry', '운반'], ['drive', '운전'], ['sales', '영업'], ['coding', '개발'], ['finance', '재테크'], ['medical', '의학']];
const SKILL_NAME = Object.fromEntries(SKILLS);
const CERTS = [
  { id: 'barista',   name: '서비스·바리스타 2급', fee: 80000,  req: { stats: { cha: 10, dex: 9 }, skills: { serve: 28 }, study: 6 },
    exam: { q: 6, pass: 65, diff: 1, sec: 28, subjects: ['추출이론', '고객응대', '위생관리', '원두배전', '서비스매너', '매장운영'] },
    desc: '카페 시급 +15% · 초아 백화점 지원 필수 자격 (합격 65점)' },
  { id: 'office',    name: '컴퓨터활용능력 1급',   fee: 120000, req: { stats: { int: 12 }, study: 16 },
    exam: { q: 7, pass: 68, diff: 2, sec: 30, subjects: ['스프레드시트', '데이터베이스', '함수실무', '매크로', '문서자동화', '시스템기초', '전산실무'] },
    desc: '달빛게임즈 · 사무직 취업 필수 자격 (합격 68점)' },
  { id: 'devcert',   name: '정보처리기사',         fee: 220000, req: { stats: { int: 17, dex: 11 }, study: 34, skills: { coding: 35 }, cert: 'office' },
    exam: { q: 8, pass: 72, diff: 3, sec: 34, subjects: ['자료구조', '운영체제', '네트워크', 'SQL최적화', '소프트웨어공학', '정보보안', '알고리즘', '시스템설계'] },
    desc: '달빛게임즈 시니어 승급 (시급 +30% · 합격 72점)' },
  { id: 'nurse_lic', name: '간호사 면허',          fee: 260000, req: { stats: { int: 16, con: 13 }, study: 34 },
    exam: { q: 8, pass: 72, diff: 3, sec: 34, subjects: ['성인간호학', '기본간호학', '응급처치', '약리학', '감염관리', '해부생리', '병동실무', '의료법규'] },
    desc: '초아 연합병원 간호사 취업 · 진료/해독 50% 할인 (합격 72점)' },
  { id: 'nuc',       name: '원전안전기사',         fee: 350000, req: { stats: { int: 19, con: 15 }, study: 48, skills: { coding: 30 }, cert: 'office' },
    exam: { q: 10, pass: 76, diff: 4, sec: 40, subjects: ['원자로이론', '방사선방호', '열수력학', '비상제어', '계측공학', '원자력법규', '냉각계통', '사고대응', '노심관리', '안전평가'] },
    desc: '바람곶 원자력발전소 제어실 취업 필수 자격 (합격 76점)' },
  { id: 'doc_lic',   name: '의사 면허 (전문의)',   fee: 750000, req: { stats: { int: 22, con: 16 }, study: 64, skills: { medical: 55 }, cert: 'nurse_lic' },
    exam: { q: 12, pass: 80, diff: 5, sec: 48, subjects: ['내과학', '외과학', '응급의학', '임상약리', '영상판독', '중환자의학', '신경학', '병리학', '감염내과', '심장내과', '수술실무', '의료윤리'] },
    desc: '초아 연합병원 전문의 (최고 시급 ₩95,000/h · 합격 80점)' },
];
const hasCert = id => !!(G.certs && G.certs.includes(id));
function certFeeOf(C) {
  return Math.round(C.fee * (typeof hasSynergy === 'function' && hasSynergy('syn_scholar') ? 0.6 : 1));
}
function takeCert(id) {
  const C = CERTS.find(c => c.id === id); if (!C) return;
  const tell = m => { if (G.ui && G.ui.kind === 'phone') flash(m); else say(m, 3.2); };
  if (hasCert(id)) return tell('이미 취득한 자격증이다.');
  if (G.inside !== 'library') return tell('자격증 시험은 초아 시립도서관 내 [자격증 시험장]에서 직접 응시해야 합니다! (09~22시)');
  const hr = (G.minutes / 60) % 24;
  if (hr < 9 || hr >= 22) return tell('시험장 운영 시간(09~22시)이 끝났다. 내일 다시 응시하자.');
  const miss = unmet(C.req);
  if (miss.length) return tell(`응시 자격 부족: ${miss.join(', ')}`);
  if (G.stress >= 90) return tell('스트레스가 극심해(90↑) 시험에 집중할 수 없다. 휴식 후 응시하자.');
  if (G.sta < 22) return tell('스태미나가 부족하다(22 이상 필요). 컨디션을 챙기고 응시하자.');
  const fee = certFeeOf(C);
  if (G.money < fee) return tell(`응시료 ${fmtMoney(fee)}이 모자라다.`);
  G.ui = null;
  startMini('exam', `자격 검정 시험장 · ${C.name}`, null, (_g, U) => {
    fade(() => {
      G.money = Math.max(0, G.money - fee);
      G.minutes += 90;
      G.sta = clamp(G.sta - 22, 0, staMaxOf());
      const score = Math.round((U.acc || 0) * 100);
      const passed = score >= C.exam.pass;
      if (passed) {
        G.certs = G.certs || [];
        if (!G.certs.includes(id)) G.certs.push(id);
        addStress(-8);
        dialog('자격 검정 시험 감독관', [
          `채점 완료! 최종 성적 ${score}점 (합격 기준 ${C.exam.pass}점) — 정식 합격입니다!`,
          `축하합니다. [${C.name}] 자격증이 발급되었습니다.`,
        ]);
        say(`🎉 [${C.name}] 합격! (${score}점 / 기준 ${C.exam.pass}점)`, 5);
      } else {
        addStress(12);
        G.study = Math.round(((G.study || 0) + 0.5) * 10) / 10;
        dialog('자격 검정 시험 감독관', [
          `채점 결과 ${score}점으로 합격 기준(${C.exam.pass}점)에 아쉽게 미달했습니다.`,
          `응시료(${fmtMoney(fee)})는 반환되지 않습니다. 실전 감각은 조금 익혔으니(공부 +0.5회) 더 준비해 재도전하세요.`,
        ]);
        say(`[${C.name}] 불합격 (${score}점 / 기준 ${C.exam.pass}점) · 공부 +0.5회`, 4.5);
      }
    });
  }, 1, { cert: C, fee });
}
function openExamHall() {
  const hr = (G.minutes / 60) % 24;
  if (hr < 9 || hr >= 22) return say('자격증 시험장 운영 시간(09~22시)이 끝났다. 내일 다시 오자.', 3);
  choose('국가·공인 자격증 시험장 · 응시 종목 선택', CERTS.map(C => {
    const own = hasCert(C.id);
    const miss = unmet(C.req);
    const fee = certFeeOf(C);
    return {
      label: own ? `✓ ${C.name} (취득 완료)` : `${C.name} · 합격 ${C.exam.pass}점 (${C.exam.q}문항)`,
      sub: own ? C.desc : (miss.length ? `조건 부족: ${miss.join(' · ')}` : `응시 가능! 응시료 ${fmtMoney(fee)} · 90분 · STA -22 · 실전 시험 미니게임`),
      price: 0,
      run: () => takeCert(C.id),
    };
  }));
}
const GRADES = { rough: ['숙련 자동', 0.55], C: ['C', 0.6], B: ['B', 0.85], A: ['A', 1], S: ['S', 1.2] };
const gradeLine = () => ['C', 'B', 'A', 'S'].map(g => `${g} ×${GRADES[g][1]}`).join(' · ');
const gradeOf = a => (a >= 0.9 ? 'S' : a >= 0.72 ? 'A' : a >= 0.45 ? 'B' : 'C');
const roughMulOf = skill => {
  if (!skill) return 0.55;
  const sk = Math.min(100, typeof skillOf === 'function' ? skillOf(skill) : ((G.skill && G.skill[skill]) || 0));
  return Math.round((0.55 + (sk / 100) * 0.45) * 100) / 100; // smooth 0.55 -> 1.00 mastery auto-play!
};
const gradeMul = (g, skill) => (g === 'rough' ? roughMulOf(skill) : GRADES[g][1]);
const statMul = ks => 1 + (ks.reduce((n, k) => n + statOf(k), 0) / ks.length - 8) * 0.05;
const skillMul = s => 1 + Math.min(100, typeof skillOf === 'function' ? skillOf(s) : (G.skill[s] || 0)) / 100 * 1.1;
// Career Promotion Tiers (사원 -> 주임 -> 팀장 -> 수석) so mastered jobs & part-time careers genuinely reach endgame assets without needing stocks!
const JOB_TIERS = [
  { rank: '사원', mul: 1.00, shifts: 0,  skill: 0  },
  { rank: '주임', mul: 1.30, shifts: 5,  skill: 40 },
  { rank: '팀장', mul: 1.70, shifts: 12, skill: 70 },
  { rank: '수석', mul: 2.25, shifts: 22, skill: 92 },
];
function jobTierOf(id) {
  const s = G.jobs && G.jobs[id], J = JOBS[id];
  if (!s || !J) return JOB_TIERS[0];
  const sk = typeof skillOf === 'function' ? skillOf(J.skill) : (G.skill[J.skill] || 0);
  if ((s.shifts || 0) >= 22 && sk >= 92) return JOB_TIERS[3];
  if ((s.shifts || 0) >= 12 && sk >= 70) return JOB_TIERS[2];
  if ((s.shifts || 0) >= 5 && sk >= 40) return JOB_TIERS[1];
  return JOB_TIERS[0];
}
const workMul = J => statMul(J.stats) * skillMul(J.skill)
  * jobTierOf(J.id).mul
  * (J.id === 'cafe' && hasCert('barista') ? 1.15 : 1)
  * (J.id === 'dev' && hasCert('devcert') ? 1.30 : 1)
  * (G.startLoc === 'st_shop' && ['cafe', 'burger', 'dept'].includes(J.id) ? 1.15 : 1)
  * (typeof hasAffPassive === 'function' && J.id === 'cafe' && hasAffPassive('cafe') ? 1.10 : 1)
  * (typeof codexIncomeMul === 'function' ? codexIncomeMul() : 1)
  * (typeof restedInfo === 'function' ? restedInfo().payMul : 1)
  * (typeof hasUp === 'function' && hasUp('brand') ? 1.15 : 1)
  * (typeof hasTrait === 'function' ? (hasTrait('pw_aura') ? 1.18 : 1) * (hasTrait('tie_grey') ? 1.10 : 1) * (hasTrait('vow_pacifist') ? 1.08 : 1) * (hasTrait('vow_analog') && (J.id === 'site' || J.id === 'rider') ? 1.10 : 1) : 1);
const round1000 = n => Math.max(1000, Math.round(n / 1000) * 1000), round500 = n => Math.max(500, Math.round(n / 500) * 500);
const mulText = m => `×${m.toFixed(2)}`;
// how much a meal calms you down: the dearer, the more (삼각김밥 4, 김치찌개 10, 파스타 15, 스테이크 24). Medicine doesn't.
const calmOf = it => (it.cat === 'use' && (it.hp || it.sta) && !it.med ? Math.min(26, Math.round(3 + (it.price || 0) / 1500)) : 0);

function gainSkill(s, v) {
  const restMul = typeof restedInfo === 'function' ? restedInfo().xpMul : 1;
  const clinicMul = typeof upLv === 'function' ? (1 + upLv('nootropic') * 0.20) : 1;
  const a = G.skill[s] || 0;
  G.skill[s] = Math.min(100, a + v * restMul * clinicMul);
  return Math.floor(G.skill[s]) - Math.floor(a);
}
const STAT_NEED = v => (v < 10 ? 4 : v < 15 ? 9 : v < 20 ? 18 : v < 25 ? 30 : 48); // smooth long-term progression up to STAT_MAX = 30!
function train(k, h) { // returns how many points went up
  if (k === 'luk') return 0;
  const restMul = typeof restedInfo === 'function' ? restedInfo().xpMul : 1;
  const clinicMul = typeof upLv === 'function' ? (1 + upLv('nootropic') * 0.20) : 1;
  G.xp[k] = (G.xp[k] || 0) + h * restMul * clinicMul; let up = 0;
  while (G.stats[k] < STAT_MAX && G.xp[k] >= STAT_NEED(G.stats[k])) { G.xp[k] -= STAT_NEED(G.stats[k]); G.stats[k]++; up++; }
  return up;
}
const upText = ups => ups.filter(([, n]) => n > 0).map(([k, n]) => ` · ${STAT_NAME[k] || SKILL_NAME[k]} +${n}`).join('');

// ---------- shifts at the cafe and the burger shop ----------
function shiftOptions(id) {
  const J = JOBS[id];
  const b = BUILDINGS.find(q => q.inside === id || q.id === id);
  const openRange = (b && b.open) ? b.open : (J.open || [0, 24]);
  const [openH, closeH] = openRange;
  const hr = (G.minutes / 60) % 24;
  const allDay = openH === 0 && closeH === 24;
  if (!allDay && !isOpen({ open: openRange }, hr)) return [];
  const left = allDay ? 24 : (openH <= closeH ? (closeH - hr) : (hr >= openH ? (24 - hr + closeH) : (closeH - hr)));
  const m = workMul(J);
  const opts = [2, 4, 6].filter(n => n <= left).map(n => {
    const rounds = MINI[J.game].timed ? 1 : (n <= 2 ? 1 : 2); // compressed shift rounds: 2h=1 round, 4h/6h=2 rounds (no 4-round repetition grind!)
    return {
      label: `${n}시간 근무`, price: 0,
      sub: `${clockStr(G.minutes + n * 60)}까지 · ${MINI[J.game].timed ? `제한 ${Math.min(28, n * MINI[J.game].SEC_PER_HOUR)}초` : `업무 ${rounds}판`} · STA -${n * 9} · 자동 ×${roughMulOf(J.skill).toFixed(2)} / 최고 ${fmtMoney(round1000(n * J.wage * m * GRADES.S[1]))}`,
      run: () => {
        if (G.sta < n * 9) return say('너무 지쳐서 일할 수 없다. 좀 쉬고 오자.', 3);
        const M = MINI[J.game];
        startMini(J.game, `${J.place} · ${n}시간`, J.skill, g => finishShift(id, n, g, false), rounds, M.timed ? { dur: Math.min(28, n * M.SEC_PER_HOUR), jobId: id } : { isDoctor: id === 'doctor', jobId: id });
      },
    };
  });
  // High-Risk Daily Extreme Rush Shift (1x/day across all jobs: 3x intense rounds / x1.50 speed / x0.52 window / no auto-skip -> S: x2.50 pay, x2.5 skill, x1.8 stat, +2 shift credit; C: x0.35 pay + 12 stress)
  const exH = left >= 6 ? 6 : (left >= 4 ? 4 : 0);
  if (exH > 0 && MINI[J.game]) {
    const exLeft = extremeShiftLeftToday();
    const exSta = Math.round(exH * 9.5);
    const M = MINI[J.game];
    const exMaxPay = round1000(exH * J.wage * m * 2.50);
    opts.push({
      label: exLeft > 0 ? `🔥 오늘의 극한 특근 · ${exH}시간 (일 1회 · 대박 보상)` : '🔥 극한 특근 · 오늘 도전 완료 (내일 재도전)',
      price: 0,
      sub: exLeft > 0
        ? `${clockStr(G.minutes + exH * 60)}까지 · 수동 · 속도×1.5 · STA -${exSta} · S급 ${fmtMoney(exMaxPay)} · C감봉`
        : '전 직장 통합 1일 1회 한정 고난도 특근 · 내일 재도전 가능',
      run: () => {
        if (extremeShiftLeftToday() <= 0) return say('오늘의 극한 특근은 이미 마쳤다. 내일 다시 도전하자!', 2.8);
        if (G.sta < exSta) return say(`극한 특근은 체력이 많이 든다. 스태미나 ${exSta} 이상 필요하다.`, 3);
        if (G.stress >= 80) return say('스트레스가 너무 높아 극한 특근을 버티기 어렵다(80↑).', 3);
        startMini(J.game, `🔥 ${J.place} · 극한 특근 ${exH}시간`, J.skill, g => finishShift(id, exH, g, true), M.timed ? 1 : 3, M.timed ? { dur: 26, jobId: id, extreme: true, noRough: true, startLabel: '🔥 극한 특근 시작 (수동 전용 · 일 1회)' } : { isDoctor: id === 'doctor', jobId: id, extreme: true, noRough: true, startLabel: '🔥 극한 특근 시작 (3연전 · 수동 전용 · 일 1회)' });
      },
    });
  }
  return opts;
}
function extremeShiftLeftToday() {
  const day = G.day || 1;
  const used = G.extremeShiftDay === day ? (G.extremeShiftsToday || 0) : 0;
  return Math.max(0, 1 - used);
}
function finishShift(id, n, g, extreme = false) {
  const J = JOBS[id];
  fade(() => {
    const prevRank = jobTierOf(id).rank;
    const s = G.jobs[id];
    if (extreme) {
      const day = G.day || 1;
      G.extremeShiftsToday = (G.extremeShiftDay === day ? (G.extremeShiftsToday || 0) : 0) + 1;
      G.extremeShiftDay = day;
    }
    const exPayMul = { C: 0.35, B: 1.20, A: 1.80, S: 2.50 }[g] ?? 0.35;
    const exSkillMul = { C: 0.50, B: 1.25, A: 1.90, S: 2.50 }[g] ?? 0.50;
    const exStatMul = { C: 0.55, B: 1.15, A: 1.50, S: 1.80 }[g] ?? 0.55;
    const exShiftCnt = { C: 1, B: 1, A: 2, S: 2 }[g] ?? 1;
    const pay = round1000(n * J.wage * workMul(J) * (extreme ? exPayMul : gradeMul(g, J.skill)));
    const gm = extreme ? exSkillMul : ({ rough: 0.5, C: 0.8, B: 1, A: 1.2, S: 1.5 }[g] || 1);
    const statM = extreme ? exStatMul : 1;
    const focusMul = typeof hasBuff === 'function' && hasBuff('focus') ? 1.30 : 1;
    const merchMul = (typeof hasSynergy === 'function' && hasSynergy('syn_merchant') && ['serve', 'cook', 'sales'].includes(J.skill)) ? 1.4 : 1;
    const staCost = extreme ? Math.round(n * 9.5) : n * 9;
    const stressCost = extreme ? (n * J.stress * 1.35 + (g === 'C' ? 12 : 0)) : n * J.stress;
    G.minutes += n * 60; G.sta = Math.max(0, G.sta - staCost); addStress(stressCost); G.money += pay;
    s.shifts += extreme ? exShiftCnt : 1; s.earned += pay;
    const ups = [[J.skill, gainSkill(J.skill, n * 1.2 * gm * focusMul * merchMul)], ...J.stats.map(k => [k, train(k, n * 0.5 * statM * focusMul)])];
    const newTier = jobTierOf(id);
    const promo = newTier.rank !== prevRank ? ` · 🎉 [${newTier.rank}] 승급 (시급 ×${newTier.mul})!` : '';
    const exTag = extreme ? (g === 'S' ? ' 🔥극한 완벽 클리어!' : g === 'A' ? ' 🔥극한 특근 성공!' : g === 'C' ? ' (극한 실수 감봉 · 스트레스 +12)' : ' (극한 특근)') : '';
    say(`${n}시간 ${extreme ? '극한 특근' : '근무'} 완료. ${GRADES[g][0]}${exTag} · ${fmtMoney(pay)}${upText(ups)}${promo}`, promo || extreme ? 5.5 : 4);
  });
}

// ---------- study (library desks: 1~4 batch sessions balanced by open hours, STA & exact burnout!) ----------
function studyAt() {
  const hr = (G.minutes / 60) % 24;
  if (hr >= 22 || hr < 9) return say('열람실 운영 시간(09~22시)이 끝났다. 내일 다시 오자.', 3);
  if (G.stress >= 85) return say('머리가 지끈거릴 정도로 스트레스가 쌓였다(85↑). 휴식·식사나 잠으로 머리를 식히고 오자.', 3.5);
  if (G.sta < 30) return say('너무 지쳐서 글자가 눈에 안 들어온다.');
  const leftHrs = 22 - hr;
  const batches = [
    { n: 1, sta: 30, eff: 1.00, rounds: 1, secMul: 1.00, label: '1회 공부 (2시간)' },
    { n: 2, sta: 54, eff: 0.96, rounds: 1, secMul: 1.25, label: '2회 연속 공부 (4시간)' },
    { n: 3, sta: 74, eff: 0.92, rounds: 2, secMul: 1.00, label: '3회 집중 공부 (6시간)' },
    { n: 4, sta: 88, eff: 0.88, rounds: 2, secMul: 1.00, label: '4회 몰아치기 (8시간)' },
  ].filter(b => b.n === 1 || b.n * 2 <= leftHrs + 0.05);

  const calcStudyStress = (n, pm, sdStart) => {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const baseSt = Math.max(11, Math.round(16 * pm / 120));
      const burnout = (sdStart + i) * 5; // exact same +5/session daily burnout ladder as single study!
      sum += Math.round((baseSt + burnout) * (hasTrait('bookworm') ? 0.75 : 1));
    }
    return sum;
  };

  const runBatch = b => {
    if (G.sta < b.sta) return say(`스태미나가 부족하다. (${b.n}회 공부에는 STA ${b.sta} 필요 · 현재 ${Math.round(G.sta)})`, 3);
    if (b.n >= 3 && G.stress >= 70) return say('스트레스가 높아(70↑) 3~4회 연속 몰아치기는 무리다. 1~2회씩 나누거나 쉬고 오자.', 3.2);
    startMini('study', `공부 · ${b.n}회 (${b.n * 2}시간 분량)`, null, (g, U) => {
      const durBase = STUDY_SEC * (b.secMul || 1);
      const avgEl = ((U._prevEl || 0) + (U.el || 0)) / Math.max(1, U.rounds || 1);
      const perMins = g === 'rough' ? 120 : clamp(Math.round(120 * (avgEl / durBase) / 5) * 5, 45, 120);
      const mins = Math.min(Math.max(45, Math.round((22 - ((G.minutes / 60) % 24)) * 60)), perMins * b.n);
      fade(() => {
        const creditRaw = (g === 'rough' ? 0.5 : g === 'S' ? 1.5 : 1) * b.n * b.eff;
        const credit = Math.round(creditRaw * 10) / 10;
        const sd = G.studyDay && G.studyDay.day === G.day ? G.studyDay : (G.studyDay = { day: G.day, n: 0 });
        const stSum = calcStudyStress(b.n, perMins, sd.n);
        sd.n += b.n;
        G.minutes += mins; G.study = Math.round(((G.study || 0) + credit) * 10) / 10;
        G.sta = clamp(G.sta - Math.round(b.sta * Math.max(0.75, perMins / 120)), 0, staMaxOf());
        addStress(stSum);
        const xp = Math.round(studyXp(g, U) * b.n * b.eff * 10) / 10, up = train('int', xp);
        say(`${b.n}회 공부 완료 (${mins}분 · +${credit}회 · 누적 ${G.study}회). 지능 +${xp.toFixed(1)}h · 스트레스 +${Math.round(stSum * stressMul())}${sd.n >= 3 ? ' (연속 공부 피로)' : ''}${up ? ' · 지능 +' + up : ` (다음까지 ${(STAT_NEED(G.stats.int) - G.xp.int).toFixed(1)}h)`}`, 4.5);
      });
    }, b.rounds, { batchN: b.n, batchEff: b.eff, secMul: b.secMul });
  };

  const sdNow = G.studyDay && G.studyDay.day === G.day ? G.studyDay.n : 0;
  choose(`도서관 열람실 · 공부 분량 (마감 22:00 · 현재 STA ${Math.round(G.sta)})`, batches.map(b => {
    const estSt = Math.round(calcStudyStress(b.n, 90, sdNow) * stressMul());
    return {
      label: b.label,
      sub: `STA -${b.sta} · 스트레스 약 +${estSt} · ${b.rounds}판 · 효율 ${Math.round(b.eff * 100)}%${b.n >= 3 ? ' · 스트레스 70 미만' : ''}`,
      price: 0,
      run: () => runBatch(b),
    };
  }));
}

// How much of a session sticks: hours of 지능 practice (train). Plain or half-hearted reading is 1.5; playing adds
// up to 2 by accuracy, 0.2 per 핵심 (gold) ring caught (up to 4) and 0.08 per ring of the best combo (up to 10).
// Poor play ~2.3, an S session ~4.5, flawless ~5.1 (the old flat values were 2 / A 2.5 / S 3).
const studyXp = (g, U) => Math.round((g === 'rough' ? 1.5 : 1.5 + 2 * U.acc + 0.2 * Math.min(U.gold || 0, 4) + 0.08 * Math.min(U.best || 0, 10))
  * (hasTrait('bookworm') ? 1.3 : 1) * (hasTrait('tie_grey_alter') ? 1.2 : 1)
  * (typeof hasAffPassive === 'function' && hasAffPassive('librarian') ? 1.15 : 1)
  * (G.species === 'sp_elf' ? 1.25 : G.species === 'sp_human' ? 1.10 : 1) * (G.origin === 'student' ? 1.10 : 1)
  * (typeof hasBuff === 'function' && hasBuff('focus') ? 1.30 : 1)
  * (typeof outfitStyleFx === 'function' ? outfitStyleFx().studyMul : 1)
  * (typeof hasSynergy === 'function' && hasSynergy('syn_scholar') ? 1.20 : 1) * 10) / 10;

// ---------- minigames ----------
// G.ui = { kind: 'mini', game, phase: 'intro' | 'play' | 'end', ... }. Intro: 직접 하기 / 대충 하기. Each game has
// init, step (dt, pressed) -> true when over, and draw. U.acc (0..1) is the result; the grade comes from it.
const STUDY_SEC = 30; // seconds of plain waiting for a full study gauge (= two hours); good play ends it in ~14 s
const MINI = {
  // shared: judgement tiers and a pop of text where it happened
  cafe: {
    // 음료 만들기: three cups. 아이스티 is one pour; 아메리카노 (shot → water) and 카페라테 (shot → milk) are two, each to its
    // own line. Judged in pixels from the line: PERFECT / GOOD / OK / 아쉬움; overflowing spoils the cup.
    title: '음료 만들기', how: '잔이 차오른다. 선에 맞춰 멈춘다. 아메리카노·라테는 샷 → 물·우유 두 번.', rough: '대충 하기 · ×0.5',
    DRINKS: [['아메리카노', [['샷', '#2e1c12'], ['물', '#5a3a26']]], ['카페라테', [['샷', '#2e1c12'], ['우유', '#c8a682']]], ['아이스티', [['홍차', '#a8502a']]]],
    GH: 140, // usable glass height in px
    tol: U => (3 + statOf('dex') * 0.25 + (typeof skillOf === 'function' ? skillOf('serve') : G.skill.serve) * 0.04) * judgeMul('cafe') * (U && U.extreme ? 0.52 : 1),
    init(U) {
      const o = Math.random() * 3 | 0;
      U.cups = [0, 1, 2].map(i => { const kind = (o + i) % 3, two = MINI.cafe.DRINKS[kind][1].length === 2;
        return { kind, lines: two ? [0.24 + Math.random() * 0.14, 0.72 + Math.random() * 0.14] : [0.6 + Math.random() * 0.26], parts: [], lv: 0, from: 0, j: 0, done: false, spoilt: false }; });
      U.i = 0; U.wait = 0.5; U.pts = []; U.el = 0; U.pop = null; U.acc = 0;
    },
    step(U, dt, hit) {
      U.el += dt; const cup = U.cups[U.i], GH = MINI.cafe.GH;
      if (U.wait > 0) { U.wait -= dt; if (U.wait <= 0 && cup.done) U.i++; return U.i >= 3; }
      cup.lv += dt * (0.3 + (cup.lv - cup.from) * 1.1 + cup.j * 0.08) * (U.extreme ? 1.50 : 1); // each pour starts slow and speeds up
      const L = cup.lines[cup.j];
      if (hit || cup.lv >= 1) {
        const px = Math.abs(Math.min(cup.lv, 1) - L) * GH, tol = MINI.cafe.tol(U);
        const overNext = cup.j + 1 < cup.lines.length && cup.lv >= cup.lines[cup.j + 1] - 0.03;
        let pts, txt, col;
        if (cup.lv >= 1) { pts = 0; txt = '넘쳤다'; col = UIC.bad; cup.spoilt = true; cup.lv = 1; }
        else if (overNext) { pts = 0.05; txt = '샷 과다!'; col = UIC.bad; cup.spoilt = true; }
        else if (px <= tol) { pts = 1; txt = 'PERFECT'; col = UIC.good; U.shakeT = now; }
        else if (px <= tol * 2.2) { pts = 0.7; txt = 'GOOD'; col = '#a8c8f0'; }
        else if (px <= (U.extreme ? 8 : 14)) { pts = 0.35; txt = 'OK'; col = UIC.accent; }
        else { pts = 0.1; txt = cup.lv < L ? '모자라다' : '많다'; col = UIC.bad; }
        U.pts.push(pts); cup.parts.push([cup.from, Math.min(cup.lv, 1)]); U.pop = { txt, col, t: U.el, x: U.i };
        if (cup.spoilt) for (let k = cup.j + 1; k < cup.lines.length; k++) U.pts.push(0);
        cup.j++; cup.from = Math.min(cup.lv, 1);
        if (cup.spoilt || cup.j >= cup.lines.length) { cup.done = true; U.wait = 0.6; } else U.wait = 0.3;
      }
      U.acc = U.pts.reduce((n, v) => n + v, 0) / U.cups.reduce((n, c) => n + c.lines.length, 0);
      return false;
    },
    draw(c, U, x, y, w, h) {
      const D = MINI.cafe.DRINKS, GH = MINI.cafe.GH;
      U.cups.forEach((cup, i) => {
        const gx = x + w / 2 - 60 + (i - 1) * 140, gw = 70, gy = y + h - 34, top = gy - GH - 10, cur = i === U.i && !cup.done, [nm, pours] = D[cup.kind];
        RR(c, gx - gw / 2 - 2, top - 2, gw + 4, GH + 14, 6, rgba(UIC.frame, cur ? 0.9 : 0.5));
        RR(c, gx - gw / 2, top, gw, GH + 10, 5, '#101a3a');
        const lvY = v => gy - 5 - v * GH;
        cup.parts.forEach(([a, b], k) => R(c, gx - gw / 2 + 4, lvY(Math.min(b, 1)), gw - 8, lvY(a) - lvY(Math.min(b, 1)), pours[k][1]));
        if (cur && cup.lv > cup.from) { const clv = Math.min(cup.lv, 1); R(c, gx - gw / 2 + 4, lvY(clv), gw - 8, lvY(cup.from) - lvY(clv), pours[cup.j][1]); }
        if (cur && U.wait <= 0) R(c, gx - 2, top - 10, 4, lvY(Math.min(cup.lv, 1)) - top + 10, rgba(pours[cup.j][1], 0.9)); // the stream
        const tol = MINI.cafe.tol(U);
        cup.lines.forEach((L, k) => { const ly = lvY(L), on = cur && k === cup.j;
          if (on) R(c, gx - gw / 2 - 8, ly - tol, gw + 16, tol * 2, rgba(UIC.accent, 0.18));
          R(c, gx - gw / 2 - 8, ly - 1, gw + 16, 2, rgba(UIC.accent, on ? 0.95 : k < cup.j ? 0.25 : 0.5));
          if (pours.length > 1) T(c, pours[k][0], gx + gw / 2 + 12, ly, 10, on ? UIC.text : UIC.dim, 600, 'left'); });
        R(c, gx - gw / 2 + 6, top + 8, 4, GH - 14, 'rgba(255,255,255,0.06)');
        T(c, nm, gx, gy + 18, 12, cur ? UIC.text : UIC.dim, 600);
        if (cup.spoilt) T(c, '버림', gx, top - 14, 12, UIC.bad, 700);
      });
      miniPop(c, U, x + w / 2 - 60 + (U.pop ? U.pop.x - 1 : 0) * 140, y + 22);
    },
  },
  burger: {
    // 버거 쌓기 (12-11 제한 시간): a timer of 8 real seconds per shift hour. Build burger after burger; each layer swings
    // over the stack and is judged against the layer under it, so a crooked layer moves the target for the next.
    // PERFECT snaps it straight; far off and it falls off. Score = average layer accuracy × (burgers made / target),
    // target = one burger per 3.8 s (no extra credit past it): hurrying gets more burgers but sloppier layers, so the two pull against each other.
    title: '버거 쌓기', how: '제한 시간 안에 버거를 최대한 많이, 정확하게. 재료를 아래 재료에 맞게(초록 표시) 내려놓는다.', rough: '대충 하기 · ×0.5',
    timed: true, SEC_PER_HOUR: 8, PACE: 3.8,
    LAYERS: [['아래 빵', '#c88a40', 22], ['패티', '#5a3424', 22], ['치즈', '#e8b830', 7], ['양상추', '#6aa840', 12], ['토마토', '#c8402a', 11], ['위 빵', '#d0924a', 36]],
    // windows in seconds of travel, so a faster layer isn't harder to judge than a slow one; 민첩·조리 widen them
    win: (sp, U) => { const f = (1 + (statOf('dex') - 7) * 0.03 + (typeof skillOf === 'function' ? skillOf('cook') : G.skill.cook) * 0.003) * judgeMul('burger') * (U && U.extreme ? 0.54 : 1); return [sp * 0.035 * f, sp * 0.075 * f, sp * 0.12 * f]; },
    speed: (k, U) => (300 + k * 55) * clamp(1 - (statOf('dex') - 7) * 0.012, 0.75, 1.1) * (U && U.extreme ? 1.42 : 1),
    info: U => `제한 시간 ${U.dur || 16}초 · 목표 ${Math.round((U.dur || 16) / (U.extreme ? 3.25 : MINI.burger.PACE))}개 · 등급 = 정확도 × 만든 개수 · ${U.extreme ? 'C ×0.35 · B ×1.20 · A ×1.80 · S ×2.50' : gradeLine()}`,
    fresh(U) { Object.assign(U, { k: 1, stack: [[0, 0]], x: -160, dir: 1, wait: U.extreme ? 0.14 : 0.25 }); },
    init(U) { U.dur = U.dur || 16; Object.assign(U, { left: U.dur, made: 0, pts: [], drop: null, slide: null, el: 0, landT: -9, acc: 0, pop: null }); MINI.burger.fresh(U); },
    score(U) { const a = U.pts.length ? U.pts.reduce((n, v) => n + v, 0) / U.pts.length : 0, tgt = U.dur / (U.extreme ? 3.25 : MINI.burger.PACE); U.layerAcc = a; U.target = tgt; return Math.min(1, a * Math.min(1, U.made / tgt)); },
    step(U, dt, hit) {
      U.el += dt; U.left = Math.max(0, U.left - dt);
      const D = U.drop; if (D) { D.vy += 1100 * dt; D.y += D.vy * dt; D.x += D.vx * dt; D.r += D.vr * dt; if (D.y > 220) U.drop = null; }
      const slideDur = U.extreme ? 0.24 : 0.35;
      if (U.slide) { U.slide.t += dt; if (U.slide.t >= slideDur) { U.slide = null; MINI.burger.fresh(U); } }
      U.acc = MINI.burger.score(U);
      if (U.left <= 0) { U.say = '시간 끝'; return true; }
      if (U.slide) return false;
      if (U.wait > 0) { U.wait -= dt; return false; }
      if (U.k >= 6) {
        const okBurger = U.stack.length >= 4;
        if (okBurger) U.made++;
        U.slide = { t: 0, stack: U.stack };
        U.pop = { txt: okBurger ? `${U.made}개째 완성` : '재료 부족 · 폐기', col: okBurger ? UIC.good : UIC.bad, t: U.el };
        U.acc = MINI.burger.score(U);
        return false;
      }
      const sp = MINI.burger.speed(U.k, U);
      U.x += U.dir * sp * dt; if (Math.abs(U.x) > 160) { U.x = Math.sign(U.x) * 160; U.dir *= -1; }
      if (hit) {
        const base = U.stack[U.stack.length - 1][1], d = U.x - base, ad = Math.abs(d), [wp, wg, wo] = MINI.burger.win(sp, U);
        let pts, txt, col, off = U.x, fell = false;
        if (ad > Math.max(75, wo + 12) || Math.abs(U.x) > 105) { pts = 0; txt = '떨어졌다'; col = UIC.bad; fell = true; U.drop = { i: U.k, x: U.x, y: 0, vx: (Math.sign(d) || Math.sign(U.x) || 1) * 140, vy: -120, r: 0, vr: (Math.sign(d) || 1) * 5 }; }
        else if (ad <= wp) { pts = 1; txt = 'PERFECT'; col = UIC.good; off = base; U.shakeT = now; }
        else if (ad <= wg) { pts = 0.7; txt = 'GOOD'; col = '#a8c8f0'; }
        else if (ad <= wo) { pts = 0.35; txt = 'OK'; col = UIC.accent; }
        else { pts = 0.1; txt = '삐뚤다'; col = UIC.bad; }
        if (!fell) { U.stack.push([U.k, off]); U.landT = U.el; }
        U.pts.push(pts); U.pop = { txt, col, t: U.el };
        U.k++; U.wait = U.extreme ? 0.14 : 0.22; U.x = U.k % 2 ? -160 : 160; U.dir = U.k % 2 ? 1 : -1;
        U.acc = MINI.burger.score(U);
      }
      return false;
    },
    draw(c, U, x, y, w, h) {
      const L = MINI.burger.LAYERS, cx = x + w / 2 - 70, base = y + h - 34;
      const sq = Math.max(0, 1 - (U.el - U.landT) / 0.15) * 0.06; // the stack squashes a little as a layer lands
      const layer = (i, lx, yy) => {
        const [, col, th0] = L[i], th = th0 * (1 - sq), lw = i === 5 ? 158 : i === 2 ? 166 : 150;
        if (i === 0) { RR(c, lx - lw / 2, yy - th, lw, th, 5, col); R(c, lx - lw / 2 + 4, yy - th + 2, lw - 8, 2, 'rgba(255,240,200,0.25)'); }
        else if (i === 5) { c.beginPath(); c.ellipse(lx, yy, lw / 2, th, 0, Math.PI, 0); c.fillStyle = col; c.fill(); for (let s = 0; s < 7; s++) E(c, lx - 42 + s * 14, yy - th + 10 + (s % 2) * 4, 2.6, 1.5, '#f4e8c8'); }
        else if (i === 3) { for (let s = 0; s < 8; s++) E(c, lx - lw / 2 + 8 + s * (lw - 16) / 7, yy - th / 2, 13, th / 2 + 1, s % 2 ? col : '#5a9a38'); }
        else if (i === 2) PG(c, [lx - lw / 2, yy - th, lx + lw / 2, yy - th, lx + lw / 2 - 6, yy + 3, lx - lw / 2 + 8, yy + 2], col);
        else RR(c, lx - lw / 2, yy - th, lw, th, i === 1 ? 6 : 3, col);
        return th;
      };
      const stackAt = (st, ox) => { let yy = base; for (const [i, o] of st) yy -= layer(i, ox + o, yy); return yy; };
      // finished burgers wait on the pass to the right, wrapped (a small row of them, the count beside)
      const px0 = x + w - 150; R(c, px0 - 10, base + 2, 150, 4, rgba(UIC.frame, 0.9));
      for (let i = 0; i < Math.min(U.made, 8); i++) { const bx = px0 + (i % 4) * 32, by = base - 2 - Math.floor(i / 4) * 26; RR(c, bx, by - 20, 26, 20, 4, '#d8c8a0'); R(c, bx, by - 13, 26, 5, '#b8402a'); }
      T(c, `완성 ${U.made}`, px0 + 60, base + 20, 13, UIC.text, 700);
      let yy = base;
      if (U.slide) { const k = Math.min(1, U.slide.t / (U.extreme ? 0.24 : 0.35)), ox = cx + k * k * 260; c.save(); c.globalAlpha = 1 - k; E(c, ox, base + 8, 150, 14, '#c8ccd8'); stackAt(U.slide.stack, ox); c.restore(); }
      else { E(c, cx, base + 8, 150, 14, '#c8ccd8'); E(c, cx, base + 4, 132, 9, '#e8eaf0'); yy = stackAt(U.stack, cx); } // plate and the burger on it
      if (!U.slide && U.k < 6) { const tol = MINI.burger.win(MINI.burger.speed(U.k, U), U)[0], top = U.stack[U.stack.length - 1][1]; R(c, cx + top - tol, yy - 4, tol * 2, 3, rgba(UIC.good, 0.6)); } // where PERFECT is
      if (U.drop) { const D = U.drop; c.save(); c.translate(cx + D.x, y + 46 + D.y); c.rotate(D.r); c.globalAlpha = 0.9; layer(D.i, 0, 0); c.restore(); }
      if (!U.slide && U.k < 6 && U.wait <= 0 && U.phase !== 'end') { const [nm, , th] = L[U.k], dy = y + 34;
        layer(U.k, cx + U.x, dy + th); T(c, nm, cx + U.x, dy - 12, 12, UIC.text, 600);
        R(c, cx + U.x - 1, dy + th + 6, 2, Math.max(0, yy - dy - th - 12), rgba(UIC.accent, 0.22)); }
      // timer along the top: drains left to right, last 5 s in red
      if (U.phase !== 'end') { const tw = w - 40, f = U.left / U.dur; RR(c, x + 20, y + 2, tw, 6, 3, 'rgba(255,255,255,0.16)'); RR(c, x + 20, y + 2, Math.max(6, tw * f), 6, 3, U.left < 5 ? UIC.bad : UIC.accent);
        T(c, `${Math.ceil(U.left)}초`, x + w - 20, y + 18, 12, U.left < 5 ? UIC.bad : UIC.dim, 700, 'right'); }
      miniPop(c, U, cx + 200, y + 84); // above the pass, clear of the finished burgers
    },
    end(c, U, x, y, w) {
      const g = U.grade, gx = x + w - 78;
      T(c, GRADES[g][0], gx, y + 118, 52, g === 'S' || g === 'A' ? UIC.good : g === 'B' ? UIC.accent : UIC.bad, 700);
      T(c, `버거 ${U.made}개 (목표 ${Math.round(U.target)})`, gx, y + 160, 12, UIC.text, 500);
      T(c, `재료 정확도 ${Math.round(U.layerAcc * 100)}%`, gx, y + 178, 12, UIC.text, 500);
      T(c, `점수 ${Math.round(U.acc * 100)}`, gx, y + 196, 12, UIC.dim, 500);
    },
  },
  study: {
    // 깨달음: the gauge creeps up on its own; rings close in on the target circle and a press on the line is a 깨달음.
    // PERFECT / GOOD by how close the ring is, a combo multiplies the gain (up to ×1.6), every 4th ring is a gold
    // '핵심' worth double but quicker. A wrong press stalls you a moment and breaks the combo; letting one go just breaks it.
    title: '깨달음', how: '게이지는 저절로 찬다. 원이 안쪽 원에 겹칠 때 누르면 확 오른다.', rough: '그냥 공부하기 · 두 시간',
    info: () => `지능 ${statOf('int')} · 판정 폭이 넓어짐  ·  연속으로 맞히면 콤보, 금색 원은 핵심(두 배)`,
    key: () => '깨달음',
    init(U) {
      const carry = U.accs && U.accs.length > 0;
      const prevEl = carry ? (U._prevEl || 0) + (U.el || 0) : 0;
      const prevGold = carry ? (U.gold || 0) : 0;
      const prevBest = carry ? (U.best || 0) : 0;
      const prevHits = carry ? (U.hits || 0) : 0;
      const prevPerf = carry ? (U.perf || 0) : 0;
      const prevTries = carry ? (U.tries || 0) : 0;
      const prevN = carry ? (U.n || 0) : 0;
      Object.assign(U, {
        p: 0, shown: 0, el: 0, ev: null, next: 0.9,
        n: prevN, hits: prevHits, perf: prevPerf, tries: prevTries,
        combo: 0, best: prevBest, stall: 0, fx: [], pop: null, marks: 0, gold: prevGold,
        _prevEl: prevEl,
      });
    },
    win: () => { const k = judgeMul('study'); return [(3 + statOf('int') * 0.15) * k, (6 + statOf('int') * 0.35) * k]; }, // [perfect, good] in px of ring radius
    step(U, dt, hit) {
      U.el += dt;
      const sDur = STUDY_SEC * (U.secMul || 1);
      if (U.stall > 0) U.stall -= dt; else U.p += dt / sDur * 100;
      U.shown += (U.p - U.shown) * Math.min(1, dt * 9); // the bar catches up, so a hit reads as a jump
      U.fx = U.fx.filter(f => U.el - f.t < 0.6);
      U.next -= dt;
      if (!U.ev && U.next <= 0 && U.p < 97) { U.n++; const gold = U.n % 4 === 0; U.ev = { t: 0, dur: gold ? 0.95 : Math.max(1.05, 1.35 - U.combo * 0.05), gold }; }
      const pop = (txt, col, big) => { U.pop = { txt, col, t: U.el, big }; };
      if (U.ev) {
        const E0 = U.ev; E0.t += dt; const r = 80 * (1 - E0.t / E0.dur), [wp, wg] = MINI.study.win(), d = Math.abs(r - 24);
        if (hit) {
          U.tries++;
          if (d <= wg) {
            const perf = d <= wp, mul = 1 + 0.15 * Math.min(U.combo, 4), gain = (perf ? 6 : 4) * mul * (E0.gold ? 2 : 1);
            U.p += gain; U.hits++; if (E0.gold) U.gold++; U.combo++; U.best = Math.max(U.best, U.combo); if (perf) U.perf++; U.marks++;
            pop(perf ? 'PERFECT' : 'GOOD', perf ? (E0.gold ? '#f0c860' : UIC.good) : '#a8c8f0', perf); U.shakeT = perf ? now : U.shakeT;
            U.fx.push({ t: U.el, r: 24, col: E0.gold ? '#f0c860' : perf ? UIC.good : '#a8c8f0', gain: Math.round(gain) });
            U.say = E0.gold ? '핵심을 꿰뚫었다!' : perf ? '머릿속이 환해진다.' : '아, 그런 거구나.';
          } else { U.stall = 0.7; U.combo = 0; pop('헷갈림', UIC.bad); U.say = '헷갈렸다. 잠깐 다시 읽는다.'; }
          U.ev = null; U.next = 0.55 + Math.random() * 0.45;
        } else if (r < 6) { U.tries++; U.ev = null; U.next = 0.5 + Math.random() * 0.4; U.combo = 0; pop('놓침', UIC.dim); U.say = '흘려 읽었다.'; }
      }
      U.acc = U.tries ? (U.perf * 2 + (U.hits - U.perf)) / (U.tries * 2) : 0.5;
      return U.p >= 100 && U.shown >= 99.5;
    },
    draw(c, U, x, y, w, h) {
      const cx = x + w / 2 + 40, cy = y + 88, ink = '#2a3050';
      // the notebook on the left: lines of text, a highlighter swipe for every 깨달음
      const nx = x + 14, ny = y + 8, nw = 170, nh = 150;
      RR(c, nx, ny, nw, nh, 4, '#e8e4d8'); R(c, nx, ny, 3, nh, '#c8bfa8'); R(c, nx + 22, ny, 1, nh, 'rgba(200,80,80,0.35)');
      for (let k = 0; k < 9; k++) { const ly = ny + 16 + k * 15, lw = 60 + hash01(k + 40) * 70, read = k < (U.shown / 100) * 9;
        if (k < U.marks) R(c, nx + 28, ly - 5, Math.min(lw + 6, nw - 36), 9, rgba(k % 3 ? '#f0d860' : '#a8d8a0', 0.55));
        R(c, nx + 30, ly - 1, lw, 2, read ? ink : 'rgba(42,48,80,0.35)'); }
      T(c, `${Math.min(100, Math.round(U.shown))}% 이해`, nx + nw / 2, ny + nh + 14, 12, UIC.dim, 600);
      // the target circle and the closing ring
      c.save();
      c.strokeStyle = rgba(UIC.accent, 0.85); c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, 24, 0, Math.PI * 2); c.stroke();
      const [wp, wg] = MINI.study.win(); c.strokeStyle = rgba(UIC.accent, 0.14); c.lineWidth = wg * 2; c.beginPath(); c.arc(cx, cy, 24, 0, Math.PI * 2); c.stroke();
      if (U.ev) { const r = Math.max(2, 80 * (1 - U.ev.t / U.ev.dur)), col = U.ev.gold ? '#f0c860' : '#a8c8f0';
        c.strokeStyle = rgba(col, 0.95); c.lineWidth = U.ev.gold ? 4.5 : 3; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
        if (U.ev.gold) T(c, '핵심', cx, cy - 92, 12, '#f0c860', 700); }
      const live = U.phase !== 'end'; // the result screen takes the right side
      for (const f of live ? U.fx : []) { const k = (U.el - f.t) / 0.6, R2 = 24 + k * 46; // a burst of short strokes, then gone
        c.strokeStyle = rgba(f.col, 0.8 * (1 - k)); c.lineWidth = 2.5 * (1 - k) + 0.5; c.beginPath();
        for (let a = 0; a < 10; a++) { const an = a / 10 * Math.PI * 2 + 0.3; c.moveTo(cx + Math.cos(an) * (R2 - 10), cy + Math.sin(an) * (R2 - 10)); c.lineTo(cx + Math.cos(an) * R2, cy + Math.sin(an) * R2); } c.stroke();
        T(c, `+${f.gain}%`, cx + 52, cy - 20 - k * 22, 14, rgba(f.col, 1 - k), 700, 'left'); }
      c.restore();
      const glow = U.fx.length && U.el - U.fx[U.fx.length - 1].t < 0.2;
      E(c, cx, cy, 20, 20, glow ? rgba(UIC.good, 0.2) : 'rgba(232,196,124,0.06)');
      T(c, U.stall > 0 ? '?' : U.ev ? '!' : '…', cx, cy + 1, 22, U.stall > 0 ? UIC.bad : UIC.accent, 700);
      if (U.pop && live) { const k = (U.el - U.pop.t) / 0.7; if (k >= 0 && k < 1) { const sc = 1 + Math.max(0, 0.5 - k * 2.5) * (U.pop.big ? 1 : 0.5);
        c.save(); c.globalAlpha = Math.min(1, (1 - k) * 2); T(c, U.pop.txt, cx, cy + 56, Math.round(20 * sc), U.pop.col, 800); c.restore(); } }
      // combo and time on the right
      const rx = x + w - 16;
      if (live && U.combo >= 2) T(c, `${U.combo} 콤보`, rx, y + 40, 22, U.combo >= 5 ? '#f0c860' : UIC.text, 800, 'right');
      if (live && U.combo >= 2) T(c, `깨달음 ×${(1 + 0.15 * Math.min(U.combo, 4)).toFixed(2)}`, rx, y + 64, 12, UIC.dim, 600, 'right');
      if (live) {
        const cumEl = (U._prevEl || 0) + U.el;
        const totDur = STUDY_SEC * (U.secMul || 1) * Math.max(1, U.rounds || 1);
        T(c, `${Math.round(120 * (U.batchN || 1) * cumEl / totDur)}분째`, rx, y + 120, 13, UIC.dim, 500, 'right');
      }
      // the gauge: the chunk just gained shows lighter until the bar catches up
      const gx = x + 14, gw = w - 28, gy = y + h - 30;
      RR(c, gx, gy, gw, 16, 8, 'rgba(255,255,255,0.14)');
      RR(c, gx, gy, Math.max(16, gw * clamp(U.p / 100, 0, 1)), 16, 8, rgba('#86c5ff', 0.35));
      RR(c, gx, gy, Math.max(16, gw * clamp(U.shown / 100, 0, 1)), 16, 8, U.stall > 0 ? '#a884c8' : '#74b8ff');
      for (let k = 1; k < 4; k++) R(c, gx + gw * k / 4, gy + 3, 1, 10, 'rgba(0,8,24,0.4)');
    },
    end(c, U, x, y, w) {
      const g = U.grade, gx = x + w - 78;
      T(c, GRADES[g][0], gx, y + 118, 52, g === 'S' || g === 'A' ? UIC.good : g === 'B' ? UIC.accent : UIC.bad, 700);
      T(c, `PERFECT ${U.perf} · GOOD ${U.hits - U.perf}`, gx, y + 160, 12, UIC.text, 500);
      T(c, `최대 콤보 ${U.best}`, gx, y + 178, 12, UIC.text, 500);
      const bN = U.batchN || 1, bEff = U.batchEff || 1;
      const avgEl = ((U._prevEl || 0) + (U.el || 0)) / Math.max(1, U.rounds || 1);
      T(c, `${clamp(Math.round(120 * avgEl / (STUDY_SEC * (U.secMul || 1)) / 5) * 5, 45, 120) * bN}분 만에 끝`, gx, y + 196, 12, UIC.dim, 500);
      T(c, `지능 연습 +${(studyXp(g, U) * bN * bEff).toFixed(1)}시간`, gx, y + 222, 13, UIC.good, 700);
      T(c, `핵심 원 ${U.gold} / ${Math.floor(U.n / 4)}`, gx, y + 240, 11, UIC.dim, 500);
    },
  },
  medical: {
    // 병동 처치 · 활력징후 체크 (간호사 / 전문의 전용 — 커피 샷 맞추기 제거!)
    title: '병동 진료 · 처치', roundLabel: '회진', how: '심전도 처치 커서가 녹색 정상 구간에 들어올 때 정확히 눌러 환자를 처치하세요.', rough: '대충 하기 · ×0.5',
    info: U => `지능 ${statOf('int')} · 의학 ${Math.floor(typeof skillOf === 'function' ? skillOf('medical') : (G.skill.medical || 0))}  ·  ${U.isDoctor ? '전문의 정밀 처치 모드' : '병동 활력징후 처치'} (${U.rounds}회진)`,
    key: () => '처치하기',
    CASES: [
      ['수액 점적 조절', 'HR 76', 'SpO₂ 99%', 'BP 118/76'],
      ['혈압·맥박 안정화', 'HR 94', 'SpO₂ 97%', 'BP 138/88'],
      ['정맥 투약 처치', 'HR 82', 'SpO₂ 98%', 'BP 122/80'],
      ['응급 심전도 판독', 'HR 108', 'SpO₂ 95%', 'BP 144/92'],
      ['수술 후 회복 체크', 'HR 70', 'SpO₂ 99%', 'BP 114/74'],
    ],
    TRAUMA_CASES: [
      ['총상 탄두 적출', 'HR 134', 'SpO₂ 89%', 'BP 86/52'],
      ['동맥 출혈 압박 지혈', 'HR 124', 'SpO₂ 91%', 'BP 92/58'],
      ['긴급 봉합 · 쇼크 안정화', 'HR 96', 'SpO₂ 96%', 'BP 110/70'],
    ],
    init(U) {
      const pool = U.trauma ? MINI.medical.TRAUMA_CASES : MINI.medical.CASES;
      const o = U.trauma ? 0 : Math.floor(Math.random() * pool.length);
      U.cases = [0, 1, 2].map(i => {
        const c0 = pool[(o + i) % pool.length];
        const tgt = 0.22 + Math.random() * 0.56;
        const baseSpd = ((U.trauma ? (U.isDoctor ? 1.04 : 0.94) : (U.isDoctor ? 0.88 : 0.72)) + i * 0.14) * (U.extreme ? 1.50 : 1);
        return { name: c0[0], hr: c0[1], spo2: c0[2], bp: c0[3], tgt, spd: baseSpd, pos: Math.random() < 0.5 ? 0.05 : 0.95, dir: 1, done: false, sc: 0 };
      });
      U.cases.forEach(cs => { cs.dir = cs.pos < 0.5 ? 1 : -1; });
      Object.assign(U, { i: 0, el: 0, wait: 0, pop: null, acc: 0 });
    },
    win(U) {
      const mSk = typeof skillOf === 'function' ? skillOf('medical') : (G.skill.medical || 0);
      const ex = !!(U && U.extreme);
      const k = judgeMul('medical') * (U.isDoctor ? 0.94 : 1.0) * (ex ? 0.52 : 1);
      const perf = clamp((0.042 + statOf('int') * 0.0014 + mSk * 0.0003) * k, ex ? 0.020 : 0.032, 0.085);
      const good = clamp(perf * 2.1, ex ? 0.048 : 0.075, 0.17);
      const ok = clamp(perf * 3.2, ex ? 0.078 : 0.12, 0.25);
      return [perf, good, ok];
    },
    step(U, dt, hit) {
      U.el += dt;
      if (U.wait > 0) { U.wait -= dt; return U.wait <= 0 && U.i >= U.cases.length; }
      const cs = U.cases[U.i];
      cs.pos += cs.dir * cs.spd * dt;
      if (cs.pos >= 1) { cs.pos = 1; cs.dir = -1; }
      else if (cs.pos <= 0) { cs.pos = 0; cs.dir = 1; }
      U.say = `환자 ${U.i + 1}/3 · ${cs.name} — 녹색 구간에서 누르기`;
      if (hit) {
        const d = Math.abs(cs.pos - cs.tgt), [wp, wg, wo] = MINI.medical.win(U);
        let sc, txt, col;
        if (d <= wp) { sc = 1; txt = 'PERFECT'; col = UIC.good; U.shakeT = now; }
        else if (d <= wg) { sc = 0.78; txt = 'GOOD'; col = '#86c5ff'; }
        else if (d <= wo) { sc = 0.45; txt = 'OK'; col = UIC.accent; }
        else { sc = 0.12; txt = '처치 지연'; col = UIC.bad; }
        cs.sc = sc; cs.done = true;
        U.pop = { txt, col, t: U.el };
        U.i++; U.wait = 0.36;
        U.acc = U.cases.reduce((n, q) => n + q.sc, 0) / U.cases.length;
      }
      return false;
    },
    draw(c, U, x, y, w, h) {
      const cur = U.cases[Math.min(U.i, U.cases.length - 1)];
      // Left: matte hospital vital-sign ECG monitor (urgent crimson mode during underground gunshot trauma!)
      const mx = x + 12, my = y + 18, mw = 230, mh = 148;
      const ecgCol = U.trauma ? '#e86e66' : '#62d49a';
      RR(c, mx, my, mw, mh, 6, U.trauma ? '#1c1518' : '#141c24');
      c.strokeStyle = U.trauma ? 'rgba(232,110,102,0.45)' : 'rgba(110,200,165,0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(mx + 0.5, my + 0.5, mw - 1, mh - 1, 6); c.stroke();
      T(c, U.trauma ? 'EMERGENCY TRAUMA · GSW' : U.isDoctor ? 'CLINICAL MONITOR · MD' : 'WARD MONITOR · RN', mx + 12, my + 16, 10, ecgCol, 700, 'left');
      T(c, `${Math.min(3, U.i + 1)} / 3`, mx + mw - 12, my + 16, 10.5, UIC.dim, 700, 'right');
      // Subtle grid + scrolling ECG trace
      for (let gx = mx + 20; gx < mx + mw - 10; gx += 24) R(c, gx, my + 28, 1, 66, U.trauma ? 'rgba(232,110,102,0.09)' : 'rgba(110,200,165,0.08)');
      for (let gy = my + 34; gy < my + 94; gy += 18) R(c, mx + 10, gy, mw - 20, 1, U.trauma ? 'rgba(232,110,102,0.09)' : 'rgba(110,200,165,0.08)');
      c.save(); c.strokeStyle = ecgCol; c.lineWidth = 1.8; c.beginPath();
      for (let px = 0; px <= mw - 24; px += 4) {
        const ph = ((px / 54) - U.el * 1.6) % 1;
        const p0 = ph < 0 ? ph + 1 : ph;
        let dy = 0;
        if (p0 > 0.44 && p0 < 0.48) dy = 6;
        else if (p0 >= 0.48 && p0 < 0.52) dy = -22;
        else if (p0 >= 0.52 && p0 < 0.56) dy = 10;
        else if (p0 >= 0.62 && p0 < 0.72) dy = -5 * Math.sin((p0 - 0.62) / 0.10 * Math.PI);
        const sx = mx + 12 + px, sy = my + 66 + dy;
        if (px === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.stroke(); c.restore();
      // Vital badges
      R(c, mx + 10, my + 102, mw - 20, 1, 'rgba(255,255,255,0.10)');
      T(c, cur.hr, mx + 14, my + 120, 11.5, '#78e0a8', 700, 'left');
      T(c, cur.spo2, mx + mw / 2, my + 120, 11.5, '#86c5ff', 700);
      T(c, cur.bp, mx + mw - 14, my + 120, 11, '#e8c268', 700, 'right');
      T(c, cur.name, mx + 14, my + 140, 11, UIC.text, 600, 'left');

      // Right: Patient treatment queue (hidden on end screen so grade panel sits cleanly on right)
      const rx = mx + mw + 20, rw = w - (rx - x) - 10;
      if (U.phase !== 'end') {
        U.cases.forEach((cs, idx) => {
          const cy = my + idx * 32;
          const act = idx === U.i;
          RR(c, rx, cy, rw, 26, 5, act ? 'rgba(110,200,165,0.18)' : 'rgba(255,255,255,0.05)');
          if (act) { c.strokeStyle = '#6ec8a0'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(rx + 0.5, cy + 0.5, rw - 1, 25, 5); c.stroke(); }
          T(c, `${idx + 1}. ${cs.name}`, rx + 10, cy + 13.5, 11.5, cs.done ? UIC.dim : act ? '#ffffff' : UIC.dim, 600, 'left');
          if (cs.done) T(c, `${Math.round(cs.sc * 100)}%`, rx + rw - 10, cy + 13.5, 11, cs.sc >= 0.75 ? UIC.good : UIC.accent, 700, 'right');
        });
      }

      // Calibration bar at bottom
      const bx = x + 16, bw = U.phase === 'end' ? mw : (w - 32), by = y + h - 40, bh = 24;
      RR(c, bx, by, bw, bh, 6, '#18202a');
      const [wp, wg] = MINI.medical.win(U);
      const gx0 = bx + clamp(cur.tgt - wg, 0, 1) * bw, gx1 = bx + clamp(cur.tgt + wg, 0, 1) * bw;
      const px0 = bx + clamp(cur.tgt - wp, 0, 1) * bw, px1 = bx + clamp(cur.tgt + wp, 0, 1) * bw;
      RR(c, gx0, by + 2, Math.max(4, gx1 - gx0), bh - 4, 3, 'rgba(98,212,154,0.28)');
      RR(c, px0, by + 2, Math.max(4, px1 - px0), bh - 4, 3, 'rgba(98,212,154,0.68)');
      const cx0 = bx + cur.pos * bw;
      RR(c, cx0 - 3, by - 4, 6, bh + 8, 2, '#f4f7fb');
      miniPop(c, U, rx + rw / 2, my + 132);
    },
  },
  sales: {
    // 초아 백화점 명품관 VIP 응대 · 상품 큐레이션 (커피 샷 맞추기 제거!)
    title: 'VIP 응대 · 큐레이션', roundLabel: '응대', how: '고객의 눈빛이 머무는 황금 타이밍 구간에 맞춰 명품 상품을 제안하세요.', rough: '대충 하기 · ×0.5',
    info: U => `매력 ${statOf('cha')} · 영업 ${Math.floor(typeof skillOf === 'function' ? skillOf('sales') : (G.skill.sales || 0))}  ·  VIP 고객 3명 응대 (${U.rounds}라운드)`,
    key: () => '상품 제안',
    ITEMS_VIP: [
      ['스위스 오토매틱 시계', 'VIP 기념일 선물'],
      ['시그니처 니치 향수', '트렌드 신상품 문의'],
      ['이탈리아 캐시미어 코트', '겨울 시즌 아우터'],
      ['수제 가죽 브리프케이스', '임원 승진 선물'],
      ['리미티드 실크 스카프', '포장·스타일링 요청'],
    ],
    init(U) {
      const pool = MINI.sales.ITEMS_VIP, o = Math.floor(Math.random() * pool.length);
      U.guests = [0, 1, 2].map(i => {
        const g0 = pool[(o + i) % pool.length];
        return { item: g0[0], need: g0[1], tgt: 0.22 + Math.random() * 0.56, spd: (0.70 + i * 0.15) * (U.extreme ? 1.50 : 1), pos: i % 2 ? 0.96 : 0.04, dir: i % 2 ? -1 : 1, done: false, sc: 0 };
      });
      Object.assign(U, { i: 0, el: 0, wait: 0, pop: null, acc: 0 });
    },
    win(U) {
      const sSk = typeof skillOf === 'function' ? skillOf('sales') : (G.skill.sales || 0);
      const ex = !!(U && U.extreme);
      const k = judgeMul('sales') * (ex ? 0.52 : 1);
      const perf = clamp((0.044 + statOf('cha') * 0.0014 + sSk * 0.0003) * k, ex ? 0.020 : 0.034, 0.088);
      return [perf, clamp(perf * 2.1, ex ? 0.048 : 0.08, 0.17), clamp(perf * 3.2, ex ? 0.078 : 0.12, 0.26)];
    },
    step(U, dt, hit) {
      U.el += dt;
      if (U.wait > 0) { U.wait -= dt; return U.wait <= 0 && U.i >= U.guests.length; }
      const g = U.guests[U.i];
      g.pos += g.dir * g.spd * dt;
      if (g.pos >= 1) { g.pos = 1; g.dir = -1; }
      else if (g.pos <= 0) { g.pos = 0; g.dir = 1; }
      U.say = `VIP 고객 ${U.i + 1}/3 · ${g.item} — 황금 구간에서 제안`;
      if (hit) {
        const d = Math.abs(g.pos - g.tgt), [wp, wg, wo] = MINI.sales.win(U);
        let sc, txt, col;
        if (d <= wp) { sc = 1; txt = 'PERFECT'; col = '#f0c868'; U.shakeT = now; }
        else if (d <= wg) { sc = 0.78; txt = 'GOOD'; col = '#86c5ff'; }
        else if (d <= wo) { sc = 0.45; txt = 'OK'; col = UIC.accent; }
        else { sc = 0.12; txt = '응대 미흡'; col = UIC.bad; }
        g.sc = sc; g.done = true;
        U.pop = { txt, col, t: U.el };
        U.i++; U.wait = 0.36;
        U.acc = U.guests.reduce((n, q) => n + q.sc, 0) / U.guests.length;
      }
      return false;
    },
    draw(c, U, x, y, w, h) {
      const cur = U.guests[Math.min(U.i, U.guests.length - 1)];
      const cx = x + 14, cy = y + 18, cw = U.phase === 'end' ? w - 180 : w - 28;
      // Boutique VIP request card
      RR(c, cx, cy, cw, 78, 7, '#1c202a');
      c.strokeStyle = 'rgba(232,196,124,0.34)'; c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(cx + 0.5, cy + 0.5, cw - 1, 77, 7); c.stroke();
      T(c, `VIP SALON · 고객 ${Math.min(3, U.i + 1)} / 3`, cx + 16, cy + 20, 10.5, '#e8c268', 700, 'left');
      T(c, cur.item, cx + 16, cy + 44, 16, '#ffffff', 700, 'left');
      T(c, cur.need, cx + 16, cy + 64, 11.5, UIC.dim, 500, 'left');
      // Score pills on top-right (active play only)
      if (U.phase !== 'end') U.guests.forEach((g, idx) => {
        const px = cx + cw - 16 - (2 - idx) * 56;
        RR(c, px - 46, cy + 18, 48, 42, 6, g.done ? 'rgba(232,196,124,0.16)' : idx === U.i ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)');
        T(c, `#${idx + 1}`, px - 22, cy + 31, 10, UIC.dim, 600);
        T(c, g.done ? `${Math.round(g.sc * 100)}` : idx === U.i ? '응대' : '대기', px - 22, cy + 49, 11.5, g.done ? (g.sc >= 0.75 ? UIC.good : UIC.accent) : '#ffffff', 700);
      });
      // Golden timing gauge
      const bx = x + 16, bw = U.phase === 'end' ? cw : (w - 32), by = y + h - 54, bh = 26;
      T(c, 'VIP 최적 제안 타이밍', bx, by - 14, 11, UIC.dim, 600, 'left');
      RR(c, bx, by, bw, bh, 6, '#181c26');
      const [wp, wg] = MINI.sales.win(U);
      const gx0 = bx + clamp(cur.tgt - wg, 0, 1) * bw, gx1 = bx + clamp(cur.tgt + wg, 0, 1) * bw;
      const px0 = bx + clamp(cur.tgt - wp, 0, 1) * bw, px1 = bx + clamp(cur.tgt + wp, 0, 1) * bw;
      RR(c, gx0, by + 2, Math.max(4, gx1 - gx0), bh - 4, 3, 'rgba(232,196,124,0.28)');
      RR(c, px0, by + 2, Math.max(4, px1 - px0), bh - 4, 3, 'rgba(240,204,104,0.75)');
      const cx0 = bx + cur.pos * bw;
      RR(c, cx0 - 3, by - 4, 6, bh + 8, 2, '#ffffff');
      miniPop(c, U, x + w / 2, y + 124);
    },
  },
  exam: {
    // 국가·공인 자격증 시험장 · OMR 실전 시험 (대충 하기 불가 · 실제 커트라인 합불!)
    title: '국가·공인 자격 시험', noRough: true,
    how: '제한 시간 안에 OMR 정답 구간을 정확히 마킹하세요. 커트라인 미달 시 불합격(응시료 미반환)!',
    info: U => `응시 종목: ${U.cert.name} · ${U.cert.exam.q}문항 · 합격 기준 ${U.cert.exam.pass}점 · 응시료 ${fmtMoney(U.fee)}`,
    key: () => 'OMR 마킹',
    init(U) {
      const E = U.cert.exam;
      const subs = E.subjects || ['전공필기'];
      U.qs = Array.from({ length: E.q }, (_, i) => ({
        sub: subs[i % subs.length],
        tgt: 0.18 + Math.random() * 0.64,
        spd: 0.62 + E.diff * 0.11 + (i / E.q) * 0.22,
        pos: i % 2 ? 0.96 : 0.04,
        dir: i % 2 ? -1 : 1,
        done: false, sc: 0, mark: '',
      }));
      Object.assign(U, { i: 0, el: 0, left: E.sec, dur: E.sec, wait: 0, pop: null, acc: 0 });
    },
    win(U) {
      const d = U.cert.exam.diff;
      const intBonus = Math.max(0, statOf('int') - 10) * 0.0014;
      const base = clamp(0.064 - d * 0.0045 + intBonus, 0.035, 0.082) * judgeMul('study');
      return [base, clamp(base * 2.0, 0.074, 0.165), clamp(base * 3.0, 0.11, 0.24)];
    },
    step(U, dt, hit) {
      U.el += dt;
      U.left = Math.max(0, U.left - dt);
      if (U.left <= 0) {
        U.acc = U.qs.reduce((n, q) => n + q.sc, 0) / U.qs.length;
        return true;
      }
      if (U.wait > 0) { U.wait -= dt; return U.wait <= 0 && U.i >= U.qs.length; }
      const q = U.qs[U.i];
      q.pos += q.dir * q.spd * dt;
      if (q.pos >= 1) { q.pos = 1; q.dir = -1; }
      else if (q.pos <= 0) { q.pos = 0; q.dir = 1; }
      U.say = `문항 ${U.i + 1}/${U.qs.length} [${q.sub}] · 합격 기준 ${U.cert.exam.pass}점`;
      if (hit) {
        const dist = Math.abs(q.pos - q.tgt), [wp, wg, wo] = MINI.exam.win(U);
        let sc, txt, col, mk;
        if (dist <= wp) { sc = 1; txt = '정확 마킹!'; col = UIC.good; mk = 'P'; U.shakeT = now; }
        else if (dist <= wg) { sc = 0.82; txt = '정답'; col = '#86c5ff'; mk = 'G'; }
        else if (dist <= wo) { sc = 0.52; txt = '부분점수'; col = UIC.accent; mk = 'O'; }
        else { sc = 0; txt = '오답'; col = UIC.bad; mk = 'X'; }
        q.sc = sc; q.done = true; q.mark = mk;
        U.pop = { txt, col, t: U.el };
        U.i++; U.wait = 0.24;
        U.acc = U.qs.reduce((n, item) => n + item.sc, 0) / U.qs.length;
      }
      return false;
    },
    draw(c, U, x, y, w, h) {
      const cur = U.qs[Math.min(U.i, U.qs.length - 1)];
      const ex = U.cert.exam;
      // Top timer bar
      const tw = w - 24, tf = clamp(U.left / U.dur, 0, 1);
      RR(c, x + 12, y + 2, tw, 6, 3, 'rgba(255,255,255,0.14)');
      RR(c, x + 12, y + 2, Math.max(4, tw * tf), 6, 3, U.left < 6 ? UIC.bad : '#86c5ff');
      T(c, `남은 시간 ${Math.ceil(U.left)}초`, x + w - 12, y + 18, 11.5, U.left < 6 ? UIC.bad : UIC.dim, 700, 'right');
      const liveScore = Math.round(U.acc * 100);
      T(c, `현재 환산 ${liveScore}점 / 합격 기준 ${ex.pass}점`, x + 12, y + 18, 11.5, liveScore >= ex.pass ? UIC.good : UIC.text, 700, 'left');

      // Left: Matte OMR Answer Sheet card
      const ox = x + 12, oy = y + 32, ow = 196, oh = 132;
      RR(c, ox, oy, ow, oh, 6, '#e6e2d8');
      R(c, ox, oy, ow, 20, '#2a3448');
      T(c, 'OMR 답안 카드', ox + ow / 2, oy + 10.5, 10, '#eef2f8', 700);
      const rows = Math.ceil(U.qs.length / 2);
      U.qs.forEach((q, idx) => {
        const col = idx < rows ? 0 : 1, row = idx < rows ? idx : idx - rows;
        const qx = ox + 10 + col * 92, qy = oy + 28 + row * 16;
        T(c, String(idx + 1).padStart(2, '0'), qx, qy + 5, 9.5, idx === U.i ? '#1a2438' : '#646874', 700, 'left');
        for (let b = 0; b < 4; b++) {
          const bx0 = qx + 22 + b * 14, by0 = qy + 5;
          const fill = q.done && b === (idx % 4)
            ? (q.mark === 'P' ? '#2e8a5e' : q.mark === 'G' ? '#3a72b8' : q.mark === 'O' ? '#c89430' : '#c44a44')
            : 'rgba(40,48,64,0.14)';
          E(c, bx0, by0, 4.5, 4.5, fill);
        }
      });

      // Right: Current Question Subject + Sweeping OMR Answer Bar (active play only; end screen owns right half!)
      const rx = ox + ow + 18, rw = w - (rx - x) - 12;
      if (U.phase !== 'end') {
        RR(c, rx, oy, rw, 70, 6, '#1a202c');
        c.strokeStyle = 'rgba(134,197,255,0.28)'; c.lineWidth = 1;
        c.beginPath(); c.roundRect(rx + 0.5, oy + 0.5, rw - 1, 69, 6); c.stroke();
        T(c, `제 ${Math.min(U.qs.length, U.i + 1)} 문항 / ${U.qs.length}`, rx + 14, oy + 18, 11, UIC.dim, 600, 'left');
        T(c, cur.sub, rx + 14, oy + 44, 18, '#ffffff', 800, 'left');
        T(c, `난이도 ${'★'.repeat(ex.diff)}`, rx + rw - 14, oy + 18, 10.5, '#e8c268', 700, 'right');

        const bx = rx, bw = rw, by = oy + 92, bh = 28;
        RR(c, bx, by, bw, bh, 6, '#141822');
        const [wp, wg] = MINI.exam.win(U);
        const gx0 = bx + clamp(cur.tgt - wg, 0, 1) * bw, gx1 = bx + clamp(cur.tgt + wg, 0, 1) * bw;
        const px0 = bx + clamp(cur.tgt - wp, 0, 1) * bw, px1 = bx + clamp(cur.tgt + wp, 0, 1) * bw;
        RR(c, gx0, by + 2, Math.max(4, gx1 - gx0), bh - 4, 3, 'rgba(134,197,255,0.30)');
        RR(c, px0, by + 2, Math.max(4, px1 - px0), bh - 4, 3, 'rgba(98,212,154,0.76)');
        const cx0 = bx + cur.pos * bw;
        RR(c, cx0 - 3, by - 4, 6, bh + 8, 2, '#ffffff');
        miniPop(c, U, rx + rw / 2, oy + 144);
      }
    },
    end(c, U, x, y, w) {
      const score = Math.round((U.acc || 0) * 100);
      const pass = score >= U.cert.exam.pass;
      const gx = x + w - 165;
      T(c, pass ? '합격 (PASS)' : '불합격 (FAIL)', gx, y + 132, 34, pass ? UIC.good : UIC.bad, 800);
      T(c, `최종 성적 ${score}점  /  합격 기준 ${U.cert.exam.pass}점`, gx, y + 174, 13.5, '#ffffff', 700);
      const perfN = U.qs.filter(q => q.mark === 'P').length;
      const okN = U.qs.filter(q => q.mark === 'G' || q.mark === 'O').length;
      T(c, `정확 마킹 ${perfN} · 정답 ${okN} / 총 ${U.qs.length}문항`, gx, y + 200, 12, UIC.dim, 600);
    },
  },
  code: {
    // 달빛게임즈 개발·QA 전용: 코드 디버깅 · 핫픽스 패치 (도서관 공부 노트 제거!)
    title: '코드 디버깅 · 패치', roundLabel: '스프린트',
    how: '디버거 브레이크포인트가 오류 라인의 패치 구간에 걸릴 때 눌러 버그를 수정하세요.', rough: '대충 하기 · ×0.5',
    info: U => `지능 ${statOf('int')} · 개발 ${Math.floor(typeof skillOf === 'function' ? skillOf('coding') : (G.skill.coding || 0))}  ·  릴리즈 전 크리티컬 버그 3건 수정 (${U.rounds}스프린트)`,
    key: () => '핫픽스 적용',
    BUGS: [
      ['NullRef 예외 수정', 'render.js:214', 'ERR_NULL_PTR'],
      ['메모리 누수 패치', 'cache.js:88', 'MEM_LEAK'],
      ['동시성 락 경합 해결', 'sync.js:142', 'RACE_COND'],
      ['SQL 쿼리 인덱스 최적화', 'db.js:309', 'SLOW_QUERY'],
      ['프레임 드랍 병목 제거', 'loop.js:64', 'FPS_SPIKE'],
      ['패킷 재전송 로직 보정', 'net.js:195', 'PKT_DROP'],
    ],
    init(U) {
      const pool = MINI.code.BUGS, o = Math.floor(Math.random() * pool.length);
      U.bugs = [0, 1, 2].map(i => {
        const b0 = pool[(o + i) % pool.length];
        return { name: b0[0], file: b0[1], tag: b0[2], tgt: 0.22 + Math.random() * 0.56, spd: (0.78 + i * 0.16) * (U.extreme ? 1.50 : 1), pos: i % 2 ? 0.96 : 0.04, dir: i % 2 ? -1 : 1, done: false, sc: 0, line: 2 + ((o + i * 2) % 5) };
      });
      Object.assign(U, { i: 0, el: 0, wait: 0, pop: null, acc: 0 });
    },
    win(U) {
      const cSk = typeof skillOf === 'function' ? skillOf('coding') : (G.skill.coding || 0);
      const ex = !!(U && U.extreme);
      const k = judgeMul('code') * (ex ? 0.52 : 1);
      const perf = clamp((0.042 + statOf('int') * 0.0014 + cSk * 0.0003) * k, ex ? 0.020 : 0.032, 0.085);
      return [perf, clamp(perf * 2.1, ex ? 0.048 : 0.078, 0.17), clamp(perf * 3.2, ex ? 0.078 : 0.12, 0.25)];
    },
    step(U, dt, hit) {
      U.el += dt;
      if (U.wait > 0) { U.wait -= dt; return U.wait <= 0 && U.i >= U.bugs.length; }
      const b = U.bugs[U.i];
      b.pos += b.dir * b.spd * dt;
      if (b.pos >= 1) { b.pos = 1; b.dir = -1; }
      else if (b.pos <= 0) { b.pos = 0; b.dir = 1; }
      U.say = `티켓 ${U.i + 1}/3 · ${b.name} (${b.file}) — 패치 구간에서 적용`;
      if (hit) {
        const d = Math.abs(b.pos - b.tgt), [wp, wg, wo] = MINI.code.win(U);
        let sc, txt, col;
        if (d <= wp) { sc = 1; txt = 'HOTFIX!'; col = UIC.good; U.shakeT = now; }
        else if (d <= wg) { sc = 0.78; txt = 'PATCHED'; col = '#86c5ff'; }
        else if (d <= wo) { sc = 0.45; txt = '임시우회'; col = UIC.accent; }
        else { sc = 0.12; txt = '빌드 실패'; col = UIC.bad; }
        b.sc = sc; b.done = true;
        U.pop = { txt, col, t: U.el };
        U.i++; U.wait = 0.34;
        U.acc = U.bugs.reduce((n, q) => n + q.sc, 0) / U.bugs.length;
      }
      return false;
    },
    draw(c, U, x, y, w, h) {
      const cur = U.bugs[Math.min(U.i, U.bugs.length - 1)];
      // Left: Matte IDE code editor window
      const ex = x + 12, ey = y + 18, ew = 242, eh = 148;
      RR(c, ex, ey, ew, eh, 6, '#141822');
      R(c, ex, ey, ew, 22, '#202636');
      T(c, `IDE · ${cur.file}`, ex + 10, ey + 11.5, 10, '#a8c8f0', 700, 'left');
      T(c, cur.tag, ex + ew - 10, ey + 11.5, 9.5, '#e87870', 700, 'right');
      for (let ln = 0; ln < 7; ln++) {
        const ly = ey + 34 + ln * 15;
        const isBug = ln === cur.line && U.phase !== 'end';
        if (isBug) R(c, ex + 2, ly - 6, ew - 4, 13, 'rgba(220,82,76,0.22)');
        T(c, String(ln + 1).padStart(2, '0'), ex + 10, ly, 9, isBug ? '#f09088' : '#586278', 600, 'left');
        const indent = ((ln * 3 + cur.line) % 3) * 10;
        const lw1 = 26 + hash01(ln * 17 + cur.line) * 44;
        const lw2 = 34 + hash01(ln * 31 + 5) * 64;
        R(c, ex + 28 + indent, ly - 2, lw1, 3, isBug ? '#f0867e' : '#7ea8e0');
        R(c, ex + 34 + indent + lw1, ly - 2, Math.min(lw2, ew - 42 - indent - lw1), 3, isBug ? '#f2d088' : '#8aa09a');
      }
      // Right: QA ticket queue (active play only)
      const rx = ex + ew + 16, rw = w - (rx - x) - 10;
      if (U.phase !== 'end') {
        U.bugs.forEach((b, idx) => {
          const cy = ey + idx * 34;
          const act = idx === U.i;
          RR(c, rx, cy, rw, 28, 5, act ? 'rgba(134,197,255,0.18)' : 'rgba(255,255,255,0.05)');
          if (act) { c.strokeStyle = '#86c5ff'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(rx + 0.5, cy + 0.5, rw - 1, 27, 5); c.stroke(); }
          T(c, `#${idx + 1} ${b.name}`, rx + 10, cy + 14.5, 11, b.done ? UIC.dim : act ? '#ffffff' : UIC.dim, 600, 'left');
          if (b.done) T(c, `${Math.round(b.sc * 100)}%`, rx + rw - 10, cy + 14.5, 11, b.sc >= 0.75 ? UIC.good : UIC.accent, 700, 'right');
        });
      }
      // Breakpoint patch bar
      const bx = x + 16, bw = U.phase === 'end' ? ew : (w - 32), by = y + h - 40, bh = 24;
      RR(c, bx, by, bw, bh, 6, '#141822');
      const [wp, wg] = MINI.code.win(U);
      const gx0 = bx + clamp(cur.tgt - wg, 0, 1) * bw, gx1 = bx + clamp(cur.tgt + wg, 0, 1) * bw;
      const px0 = bx + clamp(cur.tgt - wp, 0, 1) * bw, px1 = bx + clamp(cur.tgt + wp, 0, 1) * bw;
      RR(c, gx0, by + 2, Math.max(4, gx1 - gx0), bh - 4, 3, 'rgba(134,197,255,0.30)');
      RR(c, px0, by + 2, Math.max(4, px1 - px0), bh - 4, 3, 'rgba(98,212,154,0.74)');
      const cx0 = bx + cur.pos * bw;
      RR(c, cx0 - 3, by - 4, 6, bh + 8, 2, '#f4f7fb');
      miniPop(c, U, rx + rw / 2, ey + 132);
    },
  },
  reactor: {
    // 바람곶 원전 제어실 전용: 원자로 제어봉 · 출력 안정화 (도서관 공부 노트 제거!)
    title: '원자로 제어실 운전', roundLabel: '교대',
    how: '원자로 출력 지침이 안전 운전 구간(녹색/황금)에 들어올 때 제어봉을 고정해 출력을 안정시키세요.', rough: '대충 하기 · ×0.5',
    info: U => `지능 ${statOf('int')} · 체질 ${statOf('con')} · 개발 ${Math.floor(typeof skillOf === 'function' ? skillOf('coding') : (G.skill.coding || 0))}  ·  제어실 핵심 계통 3건 제어 (${U.rounds}교대)`,
    key: () => '제어봉 고정',
    STEPS: [
      ['제어봉 인출 보정', '1,000 MW', '312℃', '15.4 MPa'],
      ['1차 냉각수 유량 제어', '998 MW', '308℃', '15.5 MPa'],
      ['증기발생기 압력 안정', '1,004 MW', '315℃', '15.6 MPa'],
      ['터빈 발전기 동기화', '1,002 MW', '310℃', '15.5 MPa'],
      ['비상 냉각 계통 점검', '996 MW', '305℃', '15.3 MPa'],
    ],
    init(U) {
      const pool = MINI.reactor.STEPS, o = Math.floor(Math.random() * pool.length);
      U.ops = [0, 1, 2].map(i => {
        const s0 = pool[(o + i) % pool.length];
        return { name: s0[0], mw: s0[1], temp: s0[2], bar: s0[3], tgt: 0.24 + Math.random() * 0.52, spd: (0.86 + i * 0.17) * (U.extreme ? 1.50 : 1), pos: i % 2 ? 0.96 : 0.04, dir: i % 2 ? -1 : 1, done: false, sc: 0 };
      });
      Object.assign(U, { i: 0, el: 0, wait: 0, pop: null, acc: 0 });
    },
    win(U) {
      const cSk = typeof skillOf === 'function' ? skillOf('coding') : (G.skill.coding || 0);
      const ex = !!(U && U.extreme);
      const k = judgeMul('reactor') * (ex ? 0.52 : 1);
      const perf = clamp((0.038 + statOf('int') * 0.0012 + statOf('con') * 0.0008 + cSk * 0.00025) * k, ex ? 0.018 : 0.030, 0.080);
      return [perf, clamp(perf * 2.05, ex ? 0.045 : 0.072, 0.16), clamp(perf * 3.1, ex ? 0.074 : 0.11, 0.24)];
    },
    step(U, dt, hit) {
      U.el += dt;
      if (U.wait > 0) { U.wait -= dt; return U.wait <= 0 && U.i >= U.ops.length; }
      const op = U.ops[U.i];
      op.pos += op.dir * op.spd * dt;
      if (op.pos >= 1) { op.pos = 1; op.dir = -1; }
      else if (op.pos <= 0) { op.pos = 0; op.dir = 1; }
      U.say = `계통 ${U.i + 1}/3 · ${op.name} — 안전 출력 구간에서 고정`;
      if (hit) {
        const d = Math.abs(op.pos - op.tgt), [wp, wg, wo] = MINI.reactor.win(U);
        let sc, txt, col;
        if (d <= wp) { sc = 1; txt = 'NOMINAL!'; col = UIC.good; U.shakeT = now; }
        else if (d <= wg) { sc = 0.78; txt = 'STABLE'; col = '#e8c268'; }
        else if (d <= wo) { sc = 0.45; txt = '보정 완료'; col = UIC.accent; }
        else { sc = 0.12; txt = '출력 편차!'; col = UIC.bad; }
        op.sc = sc; op.done = true;
        U.pop = { txt, col, t: U.el };
        U.i++; U.wait = 0.36;
        U.acc = U.ops.reduce((n, q) => n + q.sc, 0) / U.ops.length;
      }
      return false;
    },
    draw(c, U, x, y, w, h) {
      const cur = U.ops[Math.min(U.i, U.ops.length - 1)];
      // Left: Matte Nuclear Control Room Console + Control Rods Schematic
      const cx = x + 12, cy = y + 18, cw = 236, ch = 148;
      RR(c, cx, cy, cw, ch, 6, '#15191e');
      c.strokeStyle = 'rgba(232,194,104,0.38)'; c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1, 6); c.stroke();
      T(c, 'UNIT-1 · CONTROL CONSOLE', cx + 12, cy + 16, 10, '#e8c268', 700, 'left');
      T(c, `${Math.min(3, U.i + 1)} / 3`, cx + cw - 12, cy + 16, 10.5, UIC.dim, 700, 'right');
      // 4 animated control rod columns
      for (let r = 0; r < 4; r++) {
        const rx0 = cx + 22 + r * 52, ry0 = cy + 30, rh = 62;
        RR(c, rx0, ry0, 32, rh, 3, '#1e2630');
        const rodFrac = clamp(0.28 + 0.45 * (r % 2 ? cur.pos : 1 - cur.pos), 0.15, 0.88);
        RR(c, rx0 + 8, ry0 + 4, 16, Math.round((rh - 8) * rodFrac), 2, Math.abs(cur.pos - cur.tgt) < 0.12 ? '#62d49a' : '#d8a848');
        T(c, `R${r + 1}`, rx0 + 16, ry0 + rh - 8, 8.5, UIC.dim, 700);
      }
      R(c, cx + 10, cy + 102, cw - 20, 1, 'rgba(255,255,255,0.10)');
      T(c, cur.mw, cx + 14, cy + 119, 11, '#78e0a8', 700, 'left');
      T(c, cur.temp, cx + cw / 2, cy + 119, 11, '#e8c268', 700);
      T(c, cur.bar, cx + cw - 14, cy + 119, 11, '#86c5ff', 700, 'right');
      T(c, cur.name, cx + 14, cy + 138, 11, UIC.text, 600, 'left');

      // Right: Control procedure checklist
      const rx = cx + cw + 18, rw = w - (rx - x) - 10;
      if (U.phase !== 'end') {
        U.ops.forEach((op, idx) => {
          const oy = cy + idx * 34;
          const act = idx === U.i;
          RR(c, rx, oy, rw, 28, 5, act ? 'rgba(232,194,104,0.18)' : 'rgba(255,255,255,0.05)');
          if (act) { c.strokeStyle = '#e8c268'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(rx + 0.5, oy + 0.5, rw - 1, 27, 5); c.stroke(); }
          T(c, `${idx + 1}. ${op.name}`, rx + 10, oy + 14.5, 11, op.done ? UIC.dim : act ? '#ffffff' : UIC.dim, 600, 'left');
          if (op.done) T(c, `${Math.round(op.sc * 100)}%`, rx + rw - 10, oy + 14.5, 11, op.sc >= 0.75 ? UIC.good : UIC.accent, 700, 'right');
        });
      }
      // Reactor balance gauge
      const bx = x + 16, bw = U.phase === 'end' ? cw : (w - 32), by = y + h - 40, bh = 24;
      RR(c, bx, by, bw, bh, 6, '#15191e');
      const [wp, wg] = MINI.reactor.win(U);
      const gx0 = bx + clamp(cur.tgt - wg, 0, 1) * bw, gx1 = bx + clamp(cur.tgt + wg, 0, 1) * bw;
      const px0 = bx + clamp(cur.tgt - wp, 0, 1) * bw, px1 = bx + clamp(cur.tgt + wp, 0, 1) * bw;
      RR(c, gx0, by + 2, Math.max(4, gx1 - gx0), bh - 4, 3, 'rgba(232,194,104,0.30)');
      RR(c, px0, by + 2, Math.max(4, px1 - px0), bh - 4, 3, 'rgba(98,212,154,0.76)');
      const cx0 = bx + cur.pos * bw;
      RR(c, cx0 - 3, by - 4, 6, bh + 8, 2, '#f4f7fb');
      miniPop(c, U, rx + rw / 2, cy + 132);
    },
  },
};
// a judgement word that jumps out and settles (PERFECT bigger), drawn by each game where it happened
function miniPop(c, U, x, y) {
  if (!U.pop || U.phase === 'end') return; const k = (U.el - U.pop.t) / 0.7; if (k < 0 || k >= 1) return;
  const big = U.pop.txt === 'PERFECT', sc = clamp(1 + Math.max(0, 0.5 - k * 2.5) * (big ? 1 : 0.5), 1, 1.6);
  c.save(); c.globalAlpha = Math.min(1, (1 - k) * 2); T(c, U.pop.txt, x, y - k * 10, Math.round(20 * sc), U.pop.col, 800); c.restore();
}
function startMini(game, title, skill, done, rounds = 1, opts = {}) { openUI('mini', { game, head: title, skill, phase: 'intro', done, last: now, say: '', rounds, accs: [], gap: 0, ...opts }); }
const WORK_UI = {
  mini(U, I) {
    const dt = Math.min(0.05, now - U.last); U.last = now; const M = MINI[U.game];
    if (U.phase === 'intro') {
      const noRough = !!(M.noRough || U.noRough);
      const nOpts = noRough ? 1 : 2;
      U.sel = noRough ? 0 : cycle(U.sel, nOpts, I);
      if (I.act) { if (U.sel === 0 || noRough) { U.phase = 'play'; M.init(U); U.t0 = now; } else { G.ui = null; U.done('rough', U); } }
      else if (I.cancel || I.menu) { G.ui = null; if (U.onCancel) U.onCancel(U); }
    } else if (U.phase === 'play') {
      if (I.cancel && M.canCancel && M.canCancel(U)) { G.ui = null; return; }
      if (U.gap > 0) { U.gap -= dt; if (U.gap <= 0) { const keep = U.accs; M.init(U); U.accs = keep; } } // next order
      else if (M.step(U, dt, I.act)) {
        U.accs.push(U.acc);
        if (U.accs.length < U.rounds) U.gap = 1.1;
        else { U.acc = U.accs.reduce((n, v) => n + v, 0) / U.accs.length; U.phase = 'end'; U.grade = gradeOf(U.acc); U.endT = now; }
      }
    } else if (now - U.endT > 0.5 && (I.act || I.cancel)) { G.ui = null; U.done(U.grade, U); }
  },
};
function drawMini(c, G, U, now) {
  const M = MINI[U.game], w = 600, h = 360, y = 150, sk = U.shakeT != null ? Math.max(0, 1 - (now - U.shakeT) / 0.16) : 0;
  const x = W / 2 - w / 2 + (sk ? Math.sin(now * 90) * 4 * sk : 0); // a short jolt on a PERFECT
  panel(c, x, y, w, h, 0.94, 8);
  T(c, U.head, x + 24, y + 30, 18, U.extreme ? '#f0a868' : UIC.accent, 700, 'left');
  T(c, U.extreme ? `🔥 극한 · ${M.title}` : M.title, x + w - 24, y + 30, 14, U.extreme ? '#e87870' : UIC.dim, 600, 'right');
  R(c, x + 20, y + 52, w - 40, 1, UIC.frame);
  const fy = y + h - 27;
  R(c, x + 20, fy - 20, w - 40, 1, UIC.frame);
  if (U.phase === 'intro') {
    T(c, M.how, x + w / 2, y + 96, 15, UIC.text, 500);
    const jk = U.jobId || (U.skill && Object.keys(JOBS).find(k => JOBS[k].skill === U.skill)), m = jk && JOBS[jk] ? workMul(JOBS[jk]) : null;
    if (M.info) T(c, M.info(U), x + w / 2, y + 126, 12, UIC.dim, 500);
    else if (m) T(c, `내 배율 ${mulText(m)} (능력치 · ${SKILL_NAME[U.skill]} ${Math.floor(G.skill[U.skill])})  ·  ${U.rounds > 1 ? `${U.rounds}판 평균 · ` : ''}${U.extreme ? 'C ×0.35 · B ×1.20 · A ×1.80 · S ×2.50' : gradeLine()}`, x + w / 2, y + 126, 12, UIC.dim, 500);
    const noRough = !!(M.noRough || U.noRough);
    const roughLbl = U.skill
      ? `숙련 자동 처리 · ×${roughMulOf(U.skill).toFixed(2)} (숙련 ${Math.floor(typeof skillOf === 'function' ? skillOf(U.skill) : (G.skill[U.skill] || 0))} 반영)`
      : (U.game === 'study' && (U.batchN || 1) > 1 ? `그냥 공부하기 · ${U.batchN * 2}시간` : M.rough);
    const introOpts = noRough ? [U.startLabel || '시험 시작 (실전 응시)'] : ['직접 하기', roughLbl];
    introOpts.forEach((s, i) => {
      const ry = y + 160 + i * 56, sel = i === U.sel;
      if (sel) { RR(c, x + 120, ry, w - 240, 44, 5, rgba(UIC.frame, 0.75)); R(c, x + 120, ry + 10, 3, 24, UIC.accent); }
      T(c, s, x + w / 2, ry + 22, 16, sel ? UIC.text : UIC.dim, 600);
      uiHit(x + 120, ry, w - 240, 44, I => { U.sel = i; I.act = true; });
    });
    hintRowHit(c, x + w - 20, fy, [[key('pick'), '고르기'], [key('act'), '확인'], [key('cancel'), '그만두기']], {
      '확인': I => { I.act = true; }, '그만두기': I => { I.cancel = true; },
    });
    return;
  }
  M.draw(c, U, x + 20, y + 60, w - 40, h - 140);
  if (U.phase === 'end') {
    const gx = x + w - 78; // the result sits to the right so the burger or the cups stay in view
    if (M.end) M.end(c, U, x, y, w); else {
    T(c, GRADES[U.grade][0], gx, y + 130, 56, U.grade === 'S' || U.grade === 'A' ? UIC.good : U.grade === 'B' ? UIC.accent : UIC.bad, 700);
    T(c, U.game === 'study' ? `깨달음 ${U.hits}/${U.tries}` : `정확도 ${Math.round(U.acc * 100)}%`, gx, y + 176, 13, UIC.text, 500);
    if (U.rounds > 1) T(c, U.accs.map(a => Math.round(a * 100)).join(' · '), gx, y + 198, 11, UIC.dim, 500); }
    uiHit(x, y, w, h, I => { I.act = true; });
    hintRowHit(c, x + w - 20, fy, [[key('act'), '계속']], { '계속': I => { I.act = true; } });
  } else {
    uiHit(x + 16, y + 56, w - 32, h - 108, I => { I.act = true; });
    const rLbl = M.roundLabel || '주문';
    const sayTxt = U.gap > 0 ? `${U.accs.length}판 끝 · 정확도 ${Math.round(U.accs[U.accs.length - 1] * 100)}% · 다음 ${rLbl}` : U.say || '';
    T(c, typeof fitLine === 'function' ? fitLine(c, sayTxt, w - 210, 13.5, 600) : sayTxt, x + 24, fy + 0.5, 13.5, UIC.text, 600, 'left');
    if (U.rounds > 1) T(c, `${rLbl} ${Math.min(U.rounds, U.accs.length + (U.gap > 0 ? 0 : 1))} / ${U.rounds}`, x + w - 24, y + 66, 11.5, UIC.dim, 600, 'right');
    const actLbl = M.key ? M.key(U) : U.game === 'study' ? '깨달음' : U.game === 'burger' ? '내려놓기' : '멈추기';
    const hints = [[key('act'), actLbl]];
    if (M.canCancel && M.canCancel(U)) hints.push([key('cancel'), '그만두기']);
    hintRowHit(c, x + w - 20, fy, hints, { [actLbl]: I => { I.act = true; }, '그만두기': I => { I.cancel = true; } });
  }
}

// ---------- construction site (its own map, csite.js): carry loads from the yard to the hoist at the frame ----------
// Start at the 현장 사무소 in town (5~9시), which walks you through the gate into the site. Two kinds of load:
// cement bags, and rebar bundles (heavier: slower, more stamina, more pay). Each drop at the hoist pays at once
// into the day's wage, paid out at 14시 or when you clock off with the foreman. No running and no cars under a load.
const SITE = { area: 'csite', from: 5, to: 9, end: 14 };
// Priced by real play time (user, 12-11): a trip is ~20 real seconds at first, about what a shift's minigames earn per
// second (burger 6h ≈ 32 s for 5.4만); 근력·체질·운반 make trips quicker and dearer, so hauling pulls ahead.
// Priced by REAL player effort & repetitive hauling time (~18-24 real sec/trip of slow manual walking!):
// cement pays strong early physical returns; rebar pulls ahead once STR/carry grow.
const LOADS = { cement: { name: '시멘트 포대', base: 28000, speed: 1, sta: 3 }, rebar: { name: '철근 묶음', base: 44000, speed: () => clamp(0.5 + (statOf('str') - 6) * 0.03, 0.5, 0.85), sta: 5 } };
// 철근 is the far pile and much slower for a weak back (0.5×, 근력 14 → 0.74×): 시멘트 pays better per second at first,
// 철근 pulls ahead once 근력 is up.
const sitePay = (m = 'cement') => round500(LOADS[m].base * workMul(JOBS.site));
const carryPace = () => clamp(0.8 + (statOf('str') - 6) * 0.04 + (statOf('con') - 6) * 0.02 + (typeof skillOf === 'function' ? skillOf('carry') : G.skill.carry) * 0.004, 0.75, 1.5); // 근력 12·체질 10·운반 50 → 1.32
const CARRY_HURRY = 1.4; // Shift under a load: a quick step, stamina 2/s
const carrySpeed = () => { const L = LOADS[G.site.carrying] || LOADS.cement; return carryPace() * (typeof L.speed === 'function' ? L.speed() : L.speed) * (hasTrait('back') ? 1.1 : 1); }; // 튼튼한 허리
function siteMenu(where) {
  const S = G.site, h = G.minutes / 60;
  if (S.on) return choose(where, [
    ...(AREA.id === SITE.area ? [] : [{ label: '현장으로 들어가기', sub: '자재 야적장으로', price: 0, run: () => travel(SITE.area, 420, 0, '현장에 들어왔다.') }]),
    { label: '오늘 일 마치기', sub: `나른 짐 ${S.trips}번 · 일당 ${fmtMoney(S.earned)} 받기`, price: 0, run: () => siteEnd('오늘 일을 마쳤다.') },
    { label: '계속 일하기', sub: `${SITE.end}시까지 · 시멘트 ${fmtMoney(sitePay('cement'))} · 철근 ${fmtMoney(sitePay('rebar'))}`, price: 0, run: () => {} },
  ]);
  if (h < SITE.from || h >= SITE.to) return dialog('현장 소장', ['일 찾으러 왔어? 새벽 5시에서 9시 사이에 와야지, 지금 오면 팀 다 찼어.', '자재 나르는 일이고, 나른 횟수대로 그날 바로 정산해 줘. 내일 일찍 와.']);
  if (!G.jobs.site) G.jobs.site = { shifts: 0, earned: 0 };
  choose(`${where} · 일용직`, [{ label: '현장 들어가기', sub: `${SITE.end}시까지 · 시멘트 포대 ${fmtMoney(sitePay('cement'))} · 철근 묶음 ${fmtMoney(sitePay('rebar'))} (${mulText(workMul(JOBS.site))})`, price: 0,
    run: () => { Object.assign(S, { on: true, carrying: false, trips: 0, earned: 0, day: G.day }); travel(SITE.area, 420, 0, '출입구 선반에서 안전모를 꼭 쓰자! 맨머리로 일하면 낙하물 부상 위험이 있다.'); } }]);
}
// the site's hard hat (csite.js) goes back on the rack: whatever was on the head before comes back
function hardhatOff() { if (G.equip.head !== 'hardhat') return false; G.equip.head = G.site.prevHead || null; G.site.prevHead = null; return true; }
function siteEnd(msg) {
  const S = G.site; S.on = false; S.carrying = false; if (hardhatOff()) msg += ' 안전모는 반납했다.';
  const J = G.jobs.site || (G.jobs.site = { shifts: 0, earned: 0 });
  G.money += S.earned;
  if (S.trips >= 1 && J.lastShiftDay !== G.day) { J.shifts++; J.lastShiftDay = G.day; }
  J.earned += S.earned;
  say(`${msg} 짐 ${S.trips}번 · 일당 ${fmtMoney(S.earned)}`, 5);
}
function siteTick() {
  const S = G.site; if (G.ui || G.fade) return;
  if (S.carrying && AREA.id !== SITE.area) S.carrying = false; // walked out with it: it stays on site
  if (AREA.id !== SITE.area && hardhatOff()) say('안전모는 현장 선반에 두고 나왔다.', 2.5);
  if (!S.on) return;
  if (G.minutes / 60 >= SITE.end || G.day !== S.day) siteEnd(`${SITE.end}시, 작업 끝.`);
  if (S.carrying && G.driving) { G.driving = false; say('짐을 들고는 탈 수 없다.', 2); }
}
PLACE_ACT.build.siteoffice = () => [G.site.on ? '현장 사무소' : '일용직 일하기', () => siteMenu('현장 사무소')];
PLACE_ACT.build.foreman = () => ['반장에게 말하기', () => G.site.on ? siteMenu('반장 컨테이너') : dialog('반장', ['오늘 일은 끝났어. 내일 새벽에 사무소로 와.'])];
PLACE_ACT.prop.matpile = p => (G.site.on && !G.site.carrying ? [`${LOADS[p.mat].name} 들기`, () => {
  if (G.sta < LOADS[p.mat].sta) return say('숨이 차서 들 수가 없다. 잠깐 쉬자.', 2);
  G.site.carrying = p.mat; say(`${LOADS[p.mat].name}${josa(LOADS[p.mat].name, '을', '를')} 어깨에 멨다. 오른쪽 끝 호이스트까지. (Shift 빠른 걸음 · 스태미나 소모)`, 3);
}] : null);
PLACE_ACT.prop.hoist = () => (G.site.on && G.site.carrying ? ['자재 내려놓기', () => {
  const S = G.site, m = S.carrying, pay = sitePay(m); S.carrying = false; S.trips++; S.earned += pay;
  G.sta = clamp(G.sta - LOADS[m].sta + (hasTrait('back') ? 1 : 0), 0, staMaxOf()); addStress(m === 'rebar' ? 3.5 : 2.5);
  const ups = [['carry', gainSkill('carry', m === 'rebar' ? 1.6 : 1.2)], ['str', train('str', m === 'rebar' ? 0.45 : 0.3)], ['con', train('con', 0.15)]];
  if (G.equip.head !== 'hardhat') {
    const risk = Math.max(0.035, 0.085 - statOf('luk') * 0.003); // ~7% at luk 5 without a hardhat!
    if (Math.random() < risk) {
      const J = G.jobs.site || (G.jobs.site = { shifts: 0, earned: 0 });
      G.money += S.earned; if (J.lastShiftDay !== G.day) { J.shifts++; J.lastShiftDay = G.day; } J.earned += S.earned;
      S.on = false; S.carrying = false;
      say(`💥 위층 비계에서 벽돌 파편이 떨어졌다! 안전모를 안 써서 머리를 정통으로 맞았다… (일당 ${fmtMoney(S.earned)} 정산)`, 4);
      return hospitalize('site_accident');
    }
  } else if (Math.random() < 0.08) {
    return say(`⛑️ 위에서 볼트가 떨어져 안전모에 튕겨 나갔다! 안전모 덕분에 무사했다. · +${fmtMoney(pay)}${upText(ups)}`, 3.5);
  }
  say(`${S.trips}번째 · ${LOADS[m].name} +${fmtMoney(pay)}${upText(ups)}`, 2.5);
}] : null);
function drawCarry(c, x, y, face) { // on the back shoulder (shoulder top is ~122px above the feet), drawn behind the player
  c.save(); c.translate(x - face * (G.site.carrying === 'rebar' ? 15 : 8), y - 130);
  if (G.site.carrying === 'rebar') { // a tight round bundle of ribbed bars, wire-tied in three places, across the shoulder
    c.rotate(face * 0.14);
    const L = 78, r = 9.5;
    for (const [bx, by] of [[L + 3, -3], [L + 5, 2.5], [-L - 4, 0], [-L - 2, 4]]) R(c, Math.min(bx, bx + 0) - (bx < 0 ? 0 : 0), by - 1, bx < 0 ? -3 : 3, 2.2, '#6a4636'); // a few bars stick out a little
    const body = c.createLinearGradient(0, -r, 0, r); body.addColorStop(0, '#86604c'); body.addColorStop(0.35, '#6a4634'); body.addColorStop(1, '#3e2820');
    RR(c, -L, -r, L * 2, r * 2, 4, body); // rounded like a bundle seen side-on
    for (const [ly, a] of [[-6, 0.35], [-2.5, 0.3], [1, 0.3], [4.5, 0.35], [7.5, 0.25]]) { R(c, -L + 2, ly, L * 2 - 4, 0.9, rgba('#20140e', a));
      for (let u = -L + 4 + (ly * 3 % 5); u < L - 3; u += 5) R(c, u, ly - 1.4, 1, 1.8, rgba('#20140e', a * 0.8)); } // seams between bars and their ribs
    R(c, -L + 2, -r + 1.5, L * 2 - 4, 1.5, 'rgba(255,230,210,0.10)');
    for (const ex of [-L, L]) { E(c, ex, 0, 3.5, r, '#3a261e'); // cut ends: packed bar faces
      for (const [dx, dy] of [[0, -6], [0, -2], [0, 2], [0, 6], [1.6, -4], [1.6, 0], [1.6, 4]]) E(c, ex + (ex < 0 ? -dx : dx) * 0.6, dy, 1.4, 1.6, '#8a6a58'); }
    for (const tx of [-50, 0, 50]) { c.strokeStyle = '#a8aaa4'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(tx, 0, 2.6, r + 0.6, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); // wire ties
      c.strokeStyle = 'rgba(30,30,30,0.4)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(tx - 0.6, 0, 2.6, r + 0.6, 0, -Math.PI / 2, Math.PI / 2); c.stroke();
      R(c, tx + 1, -r - 2.5, 3, 3, '#8a8c86'); } // twist knot on top
  } else { // a 40kg paper sack folded over the shoulder: both ends hang a little, a printed band, stitched seams
    c.rotate(face * 0.06);
    const body = new Path2D(); body.moveTo(-30, 4); body.quadraticCurveTo(-32, -10, -18, -12); body.quadraticCurveTo(0, -16, 18, -12);
    body.quadraticCurveTo(32, -10, 30, 4); body.quadraticCurveTo(31, 14, 24, 15); body.quadraticCurveTo(0, 7, -24, 15); body.quadraticCurveTo(-31, 14, -30, 4); body.closePath();
    c.fillStyle = '#c4baa4'; c.fill(body); c.save(); c.clip(body);
    R(c, -40, 6, 80, 12, 'rgba(60,50,30,0.16)'); // underside in shade
    R(c, -8, -16, 15, 32, '#5a6a8a'); R(c, -8, -16, 15, 2, 'rgba(255,255,255,0.14)'); T(c, '시멘트', -0.5, 0, 6.5, '#e8e4d8', 700); // band
    for (let k = -14; k <= 14; k += 4) { R(c, -29, k, 2, 1.4, 'rgba(70,60,40,0.4)'); R(c, 27, k, 2, 1.4, 'rgba(70,60,40,0.4)'); } // stitching
    c.restore();
    c.strokeStyle = 'rgba(70,60,40,0.45)'; c.lineWidth = 1; c.stroke(body);
    c.beginPath(); c.moveTo(-20, -4); c.quadraticCurveTo(-12, 2, -16, 8); c.moveTo(14, -6); c.quadraticCurveTo(20, 0, 16, 9); c.stroke(); // creases
  }
  c.restore();
}

// ---------- rent and property ----------
// Every 7 days at 9:00: rent goes out, rent from what you own comes in. What you can't pay is owed and taken as soon as
// there is money; owing adds stress.
const RENT = 200000, WEEK = 7;
const ESTATE = [
  { id: 'home',     name: '햇살맨션 101호 (사는 방)', price: 6000000,   income: 0,        sub: '방세 면제 · 내 집에서 취침 시 스트레스 추가 해소(-45)' },
  { id: 'room',     name: '햇살맨션 원룸 한 칸',       price: 5000000,   income: 500000 },
  { id: 'shop',     name: '달빛 상점가 1층 상가',      price: 20000000,  income: 2200000 },
  { id: 'villa',    name: '햇살 주택가 빌라 한 동',     price: 60000000,  income: 7000000,  bld: 'villa' },
  { id: 'building', name: '초아 대로 중형 빌딩',       price: 180000000, income: 22000000 },
  { id: 'tower',    name: '초아 타워 펜트하우스 지분', price: 380000000, income: 48000000 },
];
const weeklyIncome = () => Math.round(ESTATE.filter(e => G.estate.includes(e.id)).reduce((n, e) => n + e.income, 0) * (typeof hasSynergy === 'function' && hasSynergy('syn_merchant') ? 1.10 : 1));
const rentDue = () => {
  const startRent = typeof START_LOCS !== 'undefined' ? (START_LOCS.find(s => s.id === G.startLoc)?.rent ?? RENT) : RENT;
  const base = (G.estate.includes('home') || startRent <= 0) ? 0 : Math.max(0, Math.round(startRent * (hasTrait('frugal') ? 0.8 : 1)) - (hasTrait('tie_white') ? 50000 : 0));
  return base + (hasTrait('debtor') ? DEBT_INTEREST : 0) + (hasTrait('lavish') ? 100000 : 0) + (G.scenario === 'sc_tycoon' ? 50000 : 0);
};
function estateMenu() {
  const hasSem = typeof hasUp === 'function' && hasUp('market');
  const opts = ESTATE.map(e => {
    const own = G.estate.includes(e.id);
    return { label: own ? `${e.name} · 보유 중` : e.name, price: own ? 0 : e.price,
      sub: e.sub || `${WEEK}일마다 임대 수입 ${fmtMoney(e.income)}`,
      run: () => {
        if (own) return say('이미 내 것이다.', 2);
        G.estate.push(e.id); markOwned();
        dialog('초아 부동산', [`${e.name}, 계약 끝났습니다. 축하드려요.`, e.income ? `세는 ${WEEK}일마다 방세 나가는 날에 같이 들어와요.` : '이제 방세 걱정은 없으시겠네요.']);
      } };
  });
  opts.push({
    label: hasSem ? '📈 자산운용 · 시세 분석 세미나 (수료 완료)' : '📈 자산운용 · 시세 분석 세미나 수료',
    sub: hasSem ? '적용 중: 주식 시그널 해금 · 약초·어획·사냥감 매입가 +18%' : '영구 효과: 주식 실시간 시그널 해금 + 약초·어획·사냥감 매입가 +18%',
    price: hasSem ? 0 : 3500000,
    run: () => {
      if (hasSem) return say('이미 시세 분석 세미나를 수료했다.', 2.5);
      G.upgrades = G.upgrades || {}; G.upgrades.market = 1;
      dialog('초아 부동산', ['자산운용 세미나 수료를 축하드립니다!', '이제 초아 증권 시세 시그널과 산·바다 거래처 시세 감각(+18%)이 영구 적용됩니다.']);
    },
  });
  choose('초아 부동산 · 매물 & 세미나', opts);
}
function markOwned() { for (const e of ESTATE) if (e.bld && G.estate.includes(e.id)) { const b = AREAS.town.buildings.find(q => q.id === e.bld); if (b && !b.name.includes('내 건물')) b.name += ' (내 건물)'; } }
PLACE_ACT.build.realty = () => ['매물 보기', estateMenu];
function weekTick() {
  const Wk = G.week;
  if (Wk.owed > 0 && G.money > 0) { const p = Math.min(G.money, Wk.owed); G.money -= p; Wk.owed -= p; if (!Wk.owed) say('밀린 방세를 다 냈다.', 3); }
  if (G.ui || G.fade || !(G.day > Wk.next || (G.day === Wk.next && G.minutes >= 9 * 60))) return;
  Wk.next += WEEK;
  const inc = weeklyIncome(), rent = rentDue(); G.money += inc;
  const paid = Math.min(G.money, rent); G.money -= paid; Wk.owed += rent - paid;
  if (rent - paid > 0) { addStress(10); dialog('집주인', [`이번 주 방세가 ${fmtMoney(rent - paid)} 모자라요.`, '돈 들어오는 대로 빠져나가게 해 둘게요. 자꾸 밀리면 곤란해요.']); }
  else say(`주간 정산 · ${rent ? `방세 -${fmtMoney(rent)}` : '방세 없음'}${inc ? ` · 세 수입 +${fmtMoney(inc)}` : ''}`, 5);
}
