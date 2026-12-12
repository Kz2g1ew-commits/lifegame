'use strict';
// ================= 초아동 도감 & 컬렉션 (codex.js) =================
// Tracks discovered Fish/Deep-Sea Loot, Herbs/Crops, Wildlife/Boxers, and NPC Affinities,
// granting permanent milestone bonuses at 25% / 50% / 75% / 100% completion!

const CODEX_CATS = [
  {
    id: 'sea', name: '어종 · 심해',
    entries: [
      ['mackerel', '고등어'], ['hairtail', '갈치'], ['squid', '오징어'], ['yellowtail', '방어'],
      ['bigeye', '눈다랑어'], ['bluefin', '참다랑어'],
      ['sea_urchin', '자연산 성게'], ['abalone', '자연산 전복'], ['pearl_shell', '천연 진주조개'],
      ['wet_contrab', '방수 밀수 화물'], ['wreck_relic', '침몰선 골동품'], ['captain_box', '선장실 금고 유물'],
      ['glow_coral', '심해 발광 산호'], ['abyss_ore', '심해 열수 광물'],
    ],
  },
  {
    id: 'flora', name: '약초 · 농사',
    entries: [
      ['mugwort', '쑥'], ['bracken', '고사리'], ['bellflower', '도라지'], ['deodeok', '더덕'],
      ['reishi', '영지버섯'], ['ginseng', '산삼'],
      ['crop_lettuce', '유기농 상추'], ['crop_straw', '들녘 딸기'], ['crop_melon', '황금 참외'], ['crop_ginseng', '6년근 인삼'],
    ],
  },
  {
    id: 'hunt', name: '사냥 · 격투',
    entries: [
      ['pheasant', '꿩'], ['deer', '고라니'], ['badger', '오소리'], ['boar', '거대 멧돼지'],
      ['musk', '사향노루'], ['bear', '반달가슴곰'],
      ['boxer_1', '연습생 민서'], ['boxer_2', '동호인 태희'], ['boxer_3', '킥복서 지윤'],
      ['boxer_4', '헤비급 강철'], ['boxer_5', '체육관 관장'],
    ],
  },
  {
    id: 'npc', name: '인연 · 호감도',
    entries: [
      ['white', '백화점 오너'], ['bunny', '바니걸 딜러'], ['nurse', '연합병원 간호사'], ['rat', '하수구 쥐 수인'],
      ['clerk', '편의점 고양이'], ['cafe', '카페 토끼 직원'], ['diner', '식당 강아지 직원'],
      ['librarian', '도서관 여우 사서'], ['broker', '암시장 은여우'],
    ],
  },
];

function ensureCodex() {
  G.codex ||= {};
  // Sync from bag items, sparring wins, statsLog, and affinity >= 40
  if (G.bag && G.bag.slots) {
    for (const sl of G.bag.slots) if (sl && sl.id) G.codex[sl.id] = true;
  }
  if (G.sparringBest) for (let i = 1; i <= G.sparringBest; i++) G.codex['boxer_' + i] = true;
  if (G.statsLog) {
    if (G.statsLog.ginseng) G.codex.ginseng = true;
    if (G.statsLog.bluefin) G.codex.bluefin = true;
    if (G.statsLog.bear) G.codex.bear = true;
  }
  if (G.aff) {
    for (const [k, v] of Object.entries(G.aff)) if (v >= 40) G.codex[k] = true;
  }
  return G.codex;
}

function codexMark(id) {
  if (!id || typeof G === 'undefined') return;
  G.codex ||= {};
  if (!G.codex[id]) {
    G.codex[id] = true;
    const { pct } = codexStats();
    G.codexMil ||= {};
    if (pct >= 25 && !G.codexMil[25]) { G.codexMil[25] = true; G.staMax = (G.staMax || 100) + 10; say('📖 도감 25% 달성! 영구 보너스: 최대 스태미나 +10', 4.5); }
    if (pct >= 50 && !G.codexMil[50]) { G.codexMil[50] = true; say('📖 도감 50% 달성! 영구 보너스: 모든 직장·알바 수입 +8%', 4.5); }
    if (pct >= 75 && !G.codexMil[75]) { G.codexMil[75] = true; say('📖 도감 75% 달성! 영구 보너스: 공격력 +6 · 방어력 +4', 4.5); }
    if (pct >= 100 && !G.codexMil[100]) { G.codexMil[100] = true; say('🏆 초아동 도감 100% 완성!! 영구 보너스: 모든 수입 +15%!', 5.5); }
  }
}

function codexStats() {
  const cx = ensureCodex();
  let got = 0, total = 0;
  for (const cat of CODEX_CATS) {
    for (const [id] of cat.entries) { total++; if (cx[id]) got++; }
  }
  return { got, total, pct: total ? Math.round((got / total) * 100) : 0 };
}

function codexIncomeMul() {
  const { pct } = codexStats();
  return pct >= 100 ? 1.15 : pct >= 50 ? 1.08 : 1;
}
function codexCombatBonus() {
  const { pct } = codexStats();
  return pct >= 75 ? { atk: 6, def: 4 } : { atk: 0, def: 0 };
}

function drawCodexTab(c, G, U, x, y, w, h) {
  const cx = ensureCodex();
  const { got, total, pct } = codexStats();
  const catIdx = clamp(U.codexCat || 0, 0, CODEX_CATS.length - 1);
  const cat = CODEX_CATS[catIdx];

  // Top progress summary bar
  RR(c, x, y, w, 54, 8, UIC.surface);
  T(c, `초아동 도감  ${got} / ${total} (${pct}%)`, x + 16, y + 18, 14, UIC.accent, 800, 'left');
  T(c, '25%: STA+10  ·  50%: 수입+8%  ·  75%: 공+6/방+4  ·  100%: 수입+15%', x + w - 16, y + 18, 10.5, UIC.dim, 600, 'right');
  RR(c, x + 16, y + 34, w - 32, 8, 4, 'rgba(255,255,255,0.10)');
  if (pct > 0) RR(c, x + 16, y + 34, Math.max(8, (w - 32) * pct / 100), 8, 4, pct >= 100 ? '#f0cc68' : UIC.teal);

  // Category sub-tabs
  const ty = y + 64, tw = (w - 18) / 4;
  CODEX_CATS.forEach((ct, i) => {
    const bx = x + i * (tw + 6), on = i === catIdx;
    const cg = ct.entries.filter(([id]) => cx[id]).length;
    RR(c, bx, ty, tw, 30, 8, on ? 'rgba(134,197,255,0.24)' : 'rgba(255,255,255,0.06)');
    if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.2; c.beginPath(); c.roundRect(bx + 0.5, ty + 0.5, tw - 1, 29, 8); c.stroke(); }
    T(c, `${ct.name} (${cg}/${ct.entries.length})`, bx + tw / 2, ty + 15.5, 11.5, on ? '#ffffff' : UIC.dim, 700);
    uiHit(bx, ty, tw, 30, () => { U.codexCat = i; });
  });

  // Grid of entries (3 columns)
  const gy = ty + 40, cols = 3, gap = 8, cw = (w - gap * (cols - 1)) / cols, rh = 44;
  cat.entries.forEach(([id, label], idx) => {
    const col = idx % cols, row = (idx / cols) | 0;
    const ex = x + col * (cw + gap), ey = gy + row * (rh + 6);
    if (ey + rh > y + h + 8) return;
    const found = !!cx[id];
    RR(c, ex, ey, cw, rh, 7, found ? 'rgba(66,118,128,0.22)' : 'rgba(255,255,255,0.04)');
    c.strokeStyle = found ? 'rgba(120,210,200,0.36)' : 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(ex + 0.5, ey + 0.5, cw - 1, rh - 1, 7); c.stroke();
    if (cat.id === 'npc') {
      const af = typeof affOf === 'function' ? affOf(id) : 0;
      const info = typeof AFF_NPCS !== 'undefined' && AFF_NPCS[id];
      T(c, label, ex + 12, ey + 15, 12, af >= 40 ? '#a8f0d8' : UIC.text, 700, 'left');
      T(c, `호감 ${af}/100`, ex + cw - 12, ey + 15, 11, af >= 60 ? '#f0cc68' : af >= 40 ? UIC.good : UIC.dim, 700, 'right');
      RR(c, ex + 12, ey + 28, cw - 24, 5, 2.5, 'rgba(255,255,255,0.10)');
      if (af > 0) RR(c, ex + 12, ey + 28, Math.max(4, (cw - 24) * af / 100), 5, 2.5, af >= 60 ? '#f0cc68' : '#7ac8e8');
      if (info && af >= 40) T(c, '★ 패시브 활성', ex + cw - 12, ey + 34, 8.5, '#9de6c0', 600, 'right');
    } else {
      T(c, found ? `✓ ${label}` : `??? (${label.slice(0, 1)}…)`, ex + 12, ey + 16, 12.5, found ? '#eef6fa' : UIC.faint, 700, 'left');
      T(c, found ? '발견 / 달성 완료' : '미발견', ex + 12, ey + 33, 10, found ? '#8ce2c4' : '#586274', 600, 'left');
    }
  });
}
