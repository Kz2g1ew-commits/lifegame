'use strict';
// The long road between 초아동 and 들녘마을: a national-road shoulder running beside the expressway embankment.
// Walking it costs game time (minPerPx). On the way: golf course, rest area, an army base, a nuclear power plant.

AREAS.highway = {
  id: 'highway', name: '국도 갓길', w: 144000, far: 'country', refl: 0.05, minPerPx: 0.0025, // ~10 real minutes and ~6 game hours end to end on foot
  exits: { left: { area: 'town', x: 57460 }, right: { area: 'farm', x: 240 } }, // town side: back out at the on-ramp
  segments: [
    { id: 'ramp', name: '고속도로 진입로 옆', x0: 0, x1: 12000, color: '#6a7a9a' },
    { id: 'golf', name: '푸른언덕 골프장', x0: 12000, x1: 40000, color: '#5a9a6a', back: 'golf' },
    { id: 'rest', name: '반달 휴게소', x0: 40000, x1: 60000, color: '#b8904a' },
    { id: 'base', name: '군부대 앞', x0: 60000, x1: 88000, color: '#6a7a4a', back: 'base' },
    { id: 'plant', name: '바람곶 원자력발전소', x0: 88000, x1: 120000, color: '#4a8a9a', back: 'plant', plantAt: 8800 },
    { id: 'country', name: '들녘 방면 국도', x0: 120000, x1: 144000, color: '#8a9a5a', back: 'fields', gh: 600, lift: 40 },
  ],
  barriers: [[0, 10400], [60800, 87200]], // sound barrier panels on the embankment
  buildings: [
    { id: 'club', kind: 'clubhouse', x: 24800, w: 520, name: '푸른언덕 CC', door: 25060, open: [6, 20] },
    { id: 'rest', kind: 'restarea', x: 48400, w: 760, name: '반달 휴게소', door: 48780 },
    { id: 'gate', kind: 'guardpost', x: 73200, w: 320, name: '위병소', door: 73370 },
    { id: 'plantgate', kind: 'plantgate', x: 99200, w: 560, name: '바람곶 원자력발전소 정문', door: 99480 },
    { id: 'beachroad', kind: 'beachroad', x: 108200, w: 320, name: '바람곶 해수욕장 입구', door: 108360 }, // down to the beach (beach.js)
    { id: 'pr', kind: 'prcenter', x: 101800, w: 400, name: '에너지 홍보관', door: 102000, open: [9, 18] },
  ],
  props: [
    { kind: 'roadsign', x: 420, lines: ['← 초아동', '들녘마을 36km →'] },
    { kind: 'roadsign', x: 36000, lines: ['반달 휴게소 3km →'] },
    { kind: 'roadsign', x: 64000, lines: ['군사시설 보호구역', '촬영 금지'], col: '#7a3a34' },
    { kind: 'roadsign', x: 82000, lines: ['← 초아동 20km', '들녘마을 16km →'] },
    { kind: 'roadsign', x: 106000, lines: ['바람곶 해수욕장 2km →'] },
    { kind: 'roadsign', x: 132000, lines: ['들녘마을 3km →'] },
    ...Array.from({ length: 73 }, (_, i) => ({ kind: 'hlamp', x: 1200 + i * 1950 })),
    { kind: 'bench', x: 47600 }, { kind: 'vending', x: 49400 },
    { kind: 'ftree', x: 47200 }, { kind: 'ftree', x: 49800 }, { kind: 'ftree', x: 136800 }, { kind: 'ftree', x: 140000 },
  ],
};
AREAS.highway.overlay = expressway;
AREAS.highway.ground = (c, cam, st, P) => { // curb along the embankment, lane edge line and dashed centre line in front
  R(c, 0, GY, W, 8, nk(P, '#8a8088', '#3a4258')); R(c, 0, GY + 8, W, 2, rgba('#000818', 0.25));
  R(c, 0, 664, W, 3, rgba(nk(P, '#f0e8e0', '#c8d0dc'), 0.55));
  for (let x = -((cam % 120) + 120) % 120; x < W; x += 120) R(c, x, 702, 60, 4, rgba(nk(P, '#e8c070', '#c8a860'), 0.55));
};

// ---------- far: hills and mountain ranges, no towers ----------
FAR_ART.country = (ca, cb, night, wA, wB) => {
  farClouds(ca, night, wA, 43);
  ridge(ca, wA, GY - 150, 70, 3, okStops(night ? [[0, '#34407e'], [1, '#4e5486']] : [[0, '#56487e'], [1, '#8a6c86']], 10));
  ridge(ca, wA, GY - 96, 46, 7, okStops(night ? [[0, '#2c3672'], [1, '#464c7e']] : [[0, '#5e4c7c'], [1, '#8c6a7c']], 10));
  farHaze(ca, night, wA, 40);
  // B: nearer wooded hills with a bumpy tree line, a few farm lights and pylons
  ridge(cb, wB, GY - 66, 30, 11, okStops(night ? [[0, '#1e2852'], [1, '#283260']] : [[0, '#4a4670'], [1, '#625a76']], 10), 5);
  const r = rng(29);
  for (let x = 120; x < wB - 260; x += 380 + r() * 520) {
    if (r() < 0.5) { const h = 150 + r() * 40; pylon(cb, x, GY - h, h, night ? '#3a4470' : '#6a6080', 0.8); }
    else for (let i = 0; i < 2 + r() * 3; i++) { const hx_ = x + i * 22, hy = GY - 12 - r() * 16; R(cb, hx_, hy, 16, 9, night ? '#1a224a' : '#56486a'); PG(cb, [hx_ - 2, hy, hx_ + 18, hy, hx_ + 8, hy - 6], night ? '#161e44' : '#4a3e60'); if (night && r() < 0.6) R(cb, hx_ + 5, hy + 3, 4, 3, rgba('#f0d0a0', 0.8)); }
  }
};
// lattice transmission tower
function pylon(c, x, top, h, col, lw = 1.2) {
  c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  const bw = h * 0.16, tw = h * 0.035, L = (t, s) => x + s * lerp(bw, tw, t);
  c.moveTo(L(0, -1), top + h); c.lineTo(L(1, -1), top); c.lineTo(L(1, 1), top); c.lineTo(L(0, 1), top + h);
  for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6, y0 = top + h * (1 - t0), y1 = top + h * (1 - t1); c.moveTo(L(t0, -1), y0); c.lineTo(L(t1, 1), y1); c.moveTo(L(t0, 1), y0); c.lineTo(L(t1, -1), y1); }
  for (const [ty, aw] of [[0.12, 0.2], [0.3, 0.17]]) { const y = top + h * ty; c.moveTo(x - h * aw, y); c.lineTo(x + h * aw, y); c.moveTo(x - h * aw, y); c.lineTo(x - h * aw, y + 8); c.moveTo(x + h * aw, y); c.lineTo(x + h * aw, y + 8); }
  c.stroke();
}

// ---------- the expressway embankment behind the shoulder, with traffic ----------
const CAR_COLS = ['#c8c4bc', '#3a3e4e', '#8a2e2a', '#2a4a7a', '#e8e4dc', '#5a5e66'];
function expressway(c, cam, st, P) {
  const top = GY - 46;
  R(c, 0, top + 6, W, GY - top - 6, vg(c, top + 6, GY, [[0, nk(P, '#5e6650', '#1c2632')], [1, nk(P, '#4a5044', '#141c28')]]));
  for (let x = -((cam * 1) % 26 + 26) % 26; x < W; x += 26) R(c, x, top + 10, 1, GY - top - 12, rgba('#000818', 0.06)); // slope drainage lines
  R(c, 0, top, W, 6, nk(P, '#6e6a72', '#262a40'));
  // traffic: one lane each way, evenly spaced, constant speed
  const L = WORLD_W + 800;
  for (const [dir, yo, spd] of [[-1, -3, 760], [1, 0, 820]]) {
    const n = Math.floor(WORLD_W / 640);
    for (let i = 0; i < n; i++) {
      const seed = i * 31 + (dir > 0 ? 7 : 0), truck = hash01(seed) < 0.22;
      const wx = (((i + 0.6 * hash01(seed + 1)) * L / n + dir * spd * st.t) % L + L) % L - 400, x = wx - cam;
      if (x < -120 || x > W + 120) continue;
      const col = okMix(CAR_COLS[(hash01(seed + 2) * CAR_COLS.length) | 0], '#141828', P.k * 0.7), y = top + yo;
      const len = truck ? 82 : 48, front = dir > 0 ? x + len : x, back = dir > 0 ? x : x + len;
      c.save();
      c.translate(x + len / 2, y);
      c.scale(dir, 1);
      const hL = -len / 2;
      if (truck) {
        // Modern cab-over cargo truck with aerodynamic roof deflector, side skirt & dual rear axle
        RR(c, hL, -28, 60, 23, 2, okMix('#dfe4ec', '#22283a', P.k * 0.7));
        R(c, hL + 8, -5, 44, 3, '#222836'); // side underrun skirt
        PG(c, [hL + 60, -28, hL + 74, -20, hL + 60, -20], col); // aero deflector
        PG(c, [hL + 61, -20, hL + 79, -20, hL + 82, -11, hL + 82, -4, hL + 61, -4], col); // raked cab
        PG(c, [hL + 68, -18, hL + 78, -18, hL + 80, -11, hL + 68, -11], rgba('#0c1424', 0.75));
        for (const wx of [hL + 12, hL + 22, hL + 71]) { E(c, wx, -3.5, 4, 4, '#101218'); E(c, wx, -3.5, 2.2, 2.2, '#8a92a0'); }
        R(c, hL + 79, -9, 3, 2.2, '#eef8ff'); R(c, hL, -10, 2.5, 4, '#e8382e');
      } else {
        const kind = (hash01(seed + 3) * 3) | 0; // 0: fastback, 1: CUV, 2: hatch
        c.beginPath();
        if (kind === 0) {
          c.moveTo(hL, -5); c.lineTo(hL + 2, -11); c.quadraticCurveTo(hL + 14, -19, hL + 28, -18);
          c.quadraticCurveTo(hL + 36, -12, hL + 47, -10); c.lineTo(hL + 48, -4); c.lineTo(hL, -4);
        } else if (kind === 1) {
          c.moveTo(hL, -5); c.lineTo(hL + 2, -16); c.lineTo(hL + 30, -19);
          c.lineTo(hL + 38, -12); c.lineTo(hL + 48, -10); c.lineTo(hL + 48, -4); c.lineTo(hL, -4);
        } else {
          c.moveTo(hL, -5); c.lineTo(hL + 3, -17); c.lineTo(hL + 26, -18);
          c.lineTo(hL + 37, -11); c.lineTo(hL + 48, -9); c.lineTo(hL + 48, -4); c.lineTo(hL, -4);
        }
        c.closePath(); c.fillStyle = col; c.fill();
        PG(c, [hL + 10, -11, hL + 16, -16.5, hL + 28, -16.5, hL + 35, -11], rgba('#0c1424', 0.72));
        for (const wx of [hL + 10, hL + 38]) { E(c, wx, -3.5, 4, 4, '#101218'); E(c, wx, -3.5, 2.2, 2.2, '#9aa2b0'); }
        R(c, hL + 43, -9.5, 5, 1.8, '#eef8ff'); R(c, hL, -10.5, 3.5, 2, '#e8382e');
      }
      c.restore();
      if (P.k > 0.2) { Lights.glow(front + dir * 10, y - 8, 30, '#edf6ff', 0.35 * P.k); Lights.glow(back, y - 8, 12, '#ff3a2a', 0.4 * P.k); }
    }
  }
  // guardrail
  R(c, 0, top - 10, W, 4, nk(P, '#b4b4bc', '#4a5070')); R(c, 0, top - 6, W, 1, rgba('#000818', 0.3));
  for (let x = -((cam % 32) + 32) % 32; x < W; x += 32) R(c, x, top - 10, 2.5, 10, nk(P, '#8a8a94', '#363c58'));
  // sound barrier panels: faint glass with posts
  for (const [a, b] of AREA.barriers || []) {
    const x0 = Math.max(-10, a - cam), x1 = Math.min(W + 10, b - cam); if (x1 <= x0) continue;
    R(c, x0, top - 74, x1 - x0, 64, rgba(nk(P, '#b8c4cc', '#3a4868'), 0.32));
    R(c, x0, top - 74, x1 - x0, 3, nk(P, '#7a8290', '#2e3450'));
    for (let x = x0 - ((x0 + cam) % 48 + 48) % 48; x < x1; x += 48) R(c, x, top - 74, 3, 64, nk(P, '#6a7280', '#262c48'));
    for (const ex of [a - cam, b - cam]) if (ex > -10 && ex < W + 10) R(c, ex - 3, top - 78, 6, 68, nk(P, '#5a6270', '#222844')); // end posts
  }
}

// ---------- segment backdrops ----------
const segX = (s, cam) => v => s.x0 + v - cam;
// rolling fairways, tree clumps, a pin flag and the tall net of the driving range
SEG_BACK.golf = (c, s, cam, st, P) => {
  const X = segX(s, cam), len = s.x1 - s.x0, x0 = Math.max(-20, X(0)), x1 = Math.min(W + 20, X(len));
  const hy = (base, amp, f, u) => base - amp * edgeK(s, u) * (0.6 + 0.4 * Math.sin(u * f) * Math.sin(u * f * 0.37 + 1)); // hill surface at world x u
  const hill = (base, amp, f, col) => { c.beginPath(); c.moveTo(x0, GY); for (let x = x0; x <= x1; x += 10) c.lineTo(x, hy(base, amp, f, x + cam)); c.lineTo(x1, GY); c.closePath(); c.fillStyle = col; c.fill(); };
  const front = sx => hy(GY - 40, 40, 0.0033, sx + cam); // things stand on the near fairway hill
  hill(GY - 40, 70, 0.0021, nk(P, '#6a7e58', '#1a2830'));
  for (let i = 0; i < len / 310; i++) { // tree clumps rooted on the back hill, drawn before the front hill covers their feet
    const tx = X(120 + i * 310 + hash01(i + 70) * 120); if (tx < -60 || tx > W + 60) continue;
    const gy = Math.min(hy(GY - 40, 70, 0.0021, tx + cam), front(tx)) + 6, leaf = nk(P, '#3e5240', '#121c22');
    for (let k = 0; k < 4; k++) { const kx = tx + k * 16 - 24, kh = 30 + hash01(i * 4 + k) * 16; R(c, kx - 1.5, gy - kh * 0.5, 3, kh * 0.5, nk(P, '#4a3e34', '#141a1e')); E(c, kx, gy - kh * 0.6, 12, kh * 0.45, leaf); }
  }
  hill(GY - 40, 40, 0.0033, nk(P, '#7e9662', '#1e2e30'));
  for (let f = 1400; f < len - 600; f += 3500) { // pin on a putting green sitting on the fairway
    const fx = X(f); if (fx < -20 || fx > W + 20) continue; const gy = front(fx);
    E(c, fx, gy + 1, 26, 4, nk(P, '#9ab872', '#26382e')); R(c, fx - 0.75, gy - 34, 1.5, 34, nk(P, '#e8e4dc', '#5a6078'));
    PG(c, [fx + 0.75, gy - 34, fx + 14, gy - 29, fx + 0.75, gy - 24], nk(P, '#c84a3a', '#5a2a34'));
  }
  for (const [na, nb] of [[4000, 5100], [14000, 15100]]) { const n0 = X(na), n1 = X(nb);
  if (n1 > 0 && n0 < W) {
    const pole = nk(P, '#7a7e86', '#2a3048'), a = Math.max(n0, -10), b = Math.min(n1, W + 10);
    R(c, a, GY - 330, b - a, 290, rgba(nk(P, '#3a4a3a', '#141c28'), 0.2));
    for (let x = n0; x < b; x += 12) if (x > a) R(c, x, GY - 330, 1, 290, rgba(nk(P, '#4a5a48', '#2a3450'), 0.28));
    for (let y = GY - 330; y < GY - 40; y += 12) R(c, a, y, b - a, 1, rgba(nk(P, '#4a5a48', '#2a3450'), 0.22));
    for (let x = n0; x <= n1; x += 220) R(c, x - 3, GY - 340, 6, 300, pole);
  } }
};
// the base behind its fence: wooded hill, low barracks, a watchtower, barbed wire
SEG_BACK.base = (c, s, cam, st, P) => {
  const X = segX(s, cam), len = s.x1 - s.x0, x0 = Math.max(-20, X(0)), x1 = Math.min(W + 20, X(len));
  c.beginPath(); c.moveTo(x0, GY); for (let x = x0; x <= x1; x += 12) { const u = x + cam; c.lineTo(x, GY - 44 - (76 + 30 * Math.sin(u * 0.0017) + 6 * Math.sin(u * 0.05)) * edgeK(s, u)); } c.lineTo(x1, GY); c.closePath(); c.fillStyle = nk(P, '#4a5a44', '#141e26'); c.fill();
  for (let i = 0; i < len / 420 - 1; i++) {
    const bx = X(260 + i * 420), by = GY - 96; if (bx > W + 20 || bx + 300 < -20) continue;
    R(c, bx, by, 300, 52, nk(P, '#b8b0a0', '#3a4058'));
    PG(c, [bx - 10, by, bx + 310, by, bx + 296, by - 18, bx + 4, by - 18], nk(P, '#4e6a4a', '#1e2a2a'));
    for (let w = 0; w < 10; w++) { const wx = bx + 14 + w * 28; R(c, wx, by + 14, 14, 12, '#1a2034'); if (LIT(i * 40 + w, P.k, 0.5) && P.k > 0.2) { R(c, wx, by + 14, 14, 12, rgba('#f0e0b8', 0.8 * P.k)); Lights.rect(wx, by + 14, 14, 12, '#f0e0b8', 0.12 * P.k); } }
  }
  for (let tv = 200; tv < len; tv += 3300) {
    const tx = X(tv); if (tx < -40 || tx > W + 40) continue;
    const leg = nk(P, '#5a5e5a', '#22283a');
    R(c, tx - 16, GY - 200, 3, 160, leg); R(c, tx + 13, GY - 200, 3, 160, leg);
    R(c, tx - 24, GY - 236, 48, 36, nk(P, '#6a7262', '#283040')); R(c, tx - 28, GY - 242, 56, 6, nk(P, '#3e4a3c', '#1a2230'));
    R(c, tx - 18, GY - 228, 36, 12, P.k > 0.3 ? rgba('#f0e0b0', 0.7) : '#1a2034'); if (P.k > 0.3) Lights.glow(tx, GY - 222, 40, '#f0e0b0', 0.25 * P.k);
  }
  // fence: posts with angled tops, mesh, coiled wire, warning boards
  const pc = nk(P, '#6a6e72', '#2a3048'), a = x0, b = x1;
  R(c, a, GY - 120, b - a, 74, rgba(nk(P, '#5a6060', '#1e2438'), 0.18));
  c.strokeStyle = rgba(nk(P, '#7a8080', '#3a4260'), 0.35); c.lineWidth = 1; c.beginPath();
  for (let x = a - ((a + cam) % 14 + 14) % 14; x < b; x += 14) { c.moveTo(x, GY - 120); c.lineTo(x + 37, GY - 46); c.moveTo(x + 37, GY - 120); c.lineTo(x, GY - 46); }
  c.stroke();
  for (let x = a - ((a + cam) % 90 + 90) % 90; x < b; x += 90) { R(c, x, GY - 128, 4, 82, pc); PG(c, [x, GY - 128, x + 4, GY - 128, x + 16, GY - 140, x + 12, GY - 142], pc); }
  c.strokeStyle = pc; c.lineWidth = 1; c.beginPath(); for (let x = a - ((a + cam) % 10 + 10) % 10; x < b; x += 10) { c.moveTo(x + 5 + 6, GY - 137); c.arc(x + 5, GY - 137, 6, 0, Math.PI * 2); } c.stroke();
  for (let i = 0; i < len / 760 - 1; i++) { const bx = X(500 + i * 760); if (bx < -80 || bx > W) continue; R(c, bx, GY - 104, 64, 30, nk(P, '#e8e4dc', '#6a7088')); T(c, '군사보호구역', bx + 32, GY - 94, 9, '#b8342c', 800); T(c, '접근 금지', bx + 32, GY - 82, 8, '#3a3a4a', 700); }
};
// coastal plant: sea strip, two containment domes, turbine hall, exhaust stack, pylons carrying the lines away
SEG_BACK.plant = (c, s, cam, st, P) => {
  const X0 = segX(s, cam), C = s.plantAt || 0, X = v => X0(v + (v > 0 ? C : 0)), len = s.x1 - s.x0, x0 = Math.max(-20, X0(0)), x1 = Math.min(W + 20, X0(len));
  bandFade(c, X0(0), X0(len), GY - 78, 34, vg(c, GY - 78, GY - 44, okStops([[0, P.sky[7][1]], [1, P.sky[5][1]]], 6)), 600);
  for (let i = 0; i < len / 120; i++) { const lx = X0(hash01(i + 500) * len); if (lx > x0 && lx < x1) R(c, lx, GY - 74 + hash01(i + 600) * 26, 10 + hash01(i + 700) * 26, 1, rgba('#f0d8b0', 0.18 + 0.12 * Math.sin(st.t + i))); }
  const con = nk(P, '#cfc6bc', '#505874'), conD = nk(P, '#a89e94', '#363c58'), conL = nk(P, '#e4dcd2', '#646c88');
  const hx_ = X(2420); if (hx_ < W + 20 && hx_ + 1260 > -20) {
    R(c, hx_, GY - 160, 1240, 116, conD); R(c, hx_, GY - 160, 1240, 4, conL);
    for (let i = 0; i < 30; i++) R(c, hx_ + 20 + i * 41, GY - 140, 24, 8, P.k > 0.3 && hash01(i + 40) < 0.5 ? rgba('#e8ecf0', 0.7) : rgba('#202a40', 0.6));
  }
  for (const d of [2680, 3360]) {
    const dx = X(d); if (dx < -120 || dx > W + 120) continue;
    R(c, dx - 86, GY - 250, 172, 206, lin(c, dx - 86, 0, dx + 86, 0, [[0, conL], [0.55, con], [1, conD]]));
    c.beginPath(); c.ellipse(dx, GY - 250, 86, 60, 0, Math.PI, 0); c.fillStyle = lin(c, dx - 86, 0, dx + 86, 0, [[0, conL], [0.55, con], [1, conD]]); c.fill();
    R(c, dx - 86, GY - 252, 172, 3, rgba('#000818', 0.12));
  }
  const sx = X(3030); if (sx > -40 && sx < W + 40) {
    R(c, sx - 10, GY - 400, 20, 356, lin(c, sx - 10, 0, sx + 10, 0, [[0, conL], [1, conD]]));
    for (const y of [GY - 400, GY - 376]) R(c, sx - 10, y, 20, 12, nk(P, '#b8463c', '#5a2a3a'));
    if (P.k > 0.25 && Math.sin(st.t * 2.6) > 0) { E(c, sx, GY - 404, 3, 3, '#ff5a46'); Lights.glow(sx, GY - 404, 18, '#ff5a46', 0.6); }
  }
  const pc = nk(P, '#8a8a96', '#3a4468');
  // Substation transformer gantry at right end (6520) so high-voltage lines anchor cleanly at BOTH ends (plant hall <-> substation)!
  const subX = X(6520);
  if (subX > -90 && subX < W + 90) {
    R(c, subX - 28, GY - 92, 56, 48, conD); R(c, subX - 24, GY - 98, 48, 6, conL);
    for (const bx of [-16, 0, 16]) R(c, subX + bx - 2, GY - 122, 4, 24, pc);
    R(c, subX - 20, GY - 120, 40, 3, pc);
  }
  for (const pv of [4000, 4550, 5100, 5650, 6200]) { const px = X(pv); if (px > -80 && px < W + 80) pylon(c, px, GY - 280, 236, pc, 1.3); }
  c.strokeStyle = rgba(pc, 0.72); c.lineWidth = 1; c.beginPath();
  for (const dy of [0.12, 0.3]) {
    const ya = GY - 280 + 236 * dy;
    // Leftmost span anchors directly into the turbine hall roof (X(3650), GY-158)
    const xHall = X(3650), xP0 = X(4000);
    if (xP0 >= -10 && xHall <= W + 10) { c.moveTo(xHall, GY - 158); c.quadraticCurveTo((xHall + xP0) / 2, (GY - 158 + ya) / 2 + 22, xP0, ya); }
    // Pylon-to-pylon spans
    for (const [a, b] of [[4000, 4550], [4550, 5100], [5100, 5650], [5650, 6200]]) {
      const xa = X(a), xb = X(b); if (xb < -10 || xa > W + 10) continue;
      c.moveTo(xa, ya); c.quadraticCurveTo((xa + xb) / 2, ya + 26, xb, ya);
    }
    // Rightmost span anchors cleanly down into the substation gantry (X(6520), GY-120)
    const xPL = X(6200), xSub = X(6520);
    if (xSub >= -10 && xPL <= W + 10) { c.moveTo(xPL, ya); c.quadraticCurveTo((xPL + xSub) / 2, (ya + GY - 120) / 2 + 20, xSub, GY - 120); }
  }
  c.stroke();
};
// farmland seen past the road: furrowed band, vinyl greenhouse tunnels, a few trees
SEG_BACK.fields = (c, s, cam, st, P) => {
  const X = segX(s, cam), len = s.x1 - s.x0, x0 = Math.max(-20, X(0)), x1 = Math.min(W + 20, X(len)), top = GY - 34 - (s.lift || 0);
  bandFade(c, X(0), X(len), top, GY - top, vg(c, top, GY, [[0, nk(P, '#8a8458', '#24302e')], [1, nk(P, '#6a6a48', '#1a2428')]]), 400);
  const r0 = Math.max(x0, X(400)), r1 = Math.min(x1, X(len - 400)); if (r1 > r0) for (let j = 0; j < 7; j++) R(c, r0, top + 3 + j * j * 0.62 + j * 0.8, r1 - r0, 1, rgba('#1a1a10', 0.16 + j * 0.02));
  const gap = s.gh || 520;
  for (let gx0 = 420; gx0 < len - 600; gx0 += gap) {
    const gx = X(gx0 + hash01(gx0) * 80), gw = 150 + hash01(gx0 + 1) * 90; if (gx > W + 10 || gx + gw < -10) continue;
    c.beginPath(); c.ellipse(gx + gw / 2, top + 6, gw / 2, 26, 0, Math.PI, 0); c.lineTo(gx + gw, top + 8); c.lineTo(gx, top + 8); c.closePath();
    c.fillStyle = rgba(nk(P, '#e4e6e0', '#5a6480'), 0.8); c.fill();
    for (let i = 1; i < 8; i++) { const rx = gx + gw * i / 8; R(c, rx, top + 6 - 26 * Math.sqrt(1 - Math.pow(2 * i / 8 - 1, 2)), 1, 26 * Math.sqrt(1 - Math.pow(2 * i / 8 - 1, 2)) + 2, rgba('#3a4050', 0.22)); }
  }
  for (let t = 300; t < len - 500; t += 410) { const tx = X(t + hash01(t + 3) * 200); if (tx < -40 || tx > W + 40) continue; R(c, tx - 1.5, top - 26, 3, 28, nk(P, '#3a2e26', '#141820')); E(c, tx, top - 34, 18, 20, nk(P, '#4a5a3e', '#141e24')); }
};

// ---------- buildings ----------
BUILD_ART.clubhouse = (c, b, st, x, cam, open) => {
  const top = GY - 140, ex = b.door - cam;
  R(c, x + 10, top, b.w - 20, 140, vg(c, top, GY, okStops([[0, '#5a6050'], [1, '#3a4036']], 8)));
  R(c, x + 30, top + 26, b.w - 60, 104, '#141a2c');
  if (open) { R(c, x + 30, top + 26, b.w - 60, 104, vg(c, top + 26, GY - 10, [[0, '#c8b08a'], [1, '#8a6c50']])); Lights.rect(x + 30, top + 26, b.w - 60, 104, '#f0dcb0', 0.12); for (let i = 0; i < 5; i++) { const tx = x + 70 + i * 90; R(c, tx, GY - 44, 40, 4, '#3a2a20'); R(c, tx + 18, GY - 40, 4, 30, '#3a2a20'); } }
  for (let mx = x + 30; mx <= x + b.w - 30; mx += 92) R(c, mx - 1.5, top + 26, 3, 104, '#2a3028');
  R(c, x - 30, top - 8, b.w + 60, 12, '#2a302a'); R(c, x - 30, top + 4, b.w + 60, 2, rgba('#c8d0b8', 0.3));       // thin roof slab
  R(c, x + 10, GY - 10, b.w - 20, 10, '#6a6658');                                                                     // stone base
  door(c, ex - 26, GY - 104, 52, 104, open ? 0.5 : 0);
  sign(c, ex - 90, top - 44, 180, 28, b.name, 'green', 15);
};
BUILD_ART.restarea = (c, b, st, x, cam, open) => {
  const top = GY - 170, ex = b.door - cam;
  facadeBody(c, x, top, b.w, 170, '#4a5270', '#2e3450');
  R(c, x + 24, GY - 120, b.w - 48, 120, '#141a3c');
  R(c, x + 24, GY - 120, b.w - 48, 120, vg(c, GY - 120, GY, [[0, '#d0b890'], [1, '#90704e']])); Lights.rect(x + 24, GY - 120, b.w - 48, 120, '#f0dcb0', 0.14);
  for (let i = 0; i < 4; i++) { const lx = x + 110 + i * 170; Lights.glow(lx, GY - 100, 60, '#ffd8a0', 0.18); R(c, lx - 30, GY - 112, 60, 3, '#f4ead4'); }
  for (let i = 0; i < 6; i++) { const tx = x + 70 + i * 110; R(c, tx, GY - 38, 50, 4, '#3a2a24'); R(c, tx + 23, GY - 34, 4, 34, '#3a2a24'); }
  R(c, x + 24, GY - 120, b.w - 48, 120, rgba('#1a2a40', 0.16));
  for (let mx = x + 24; mx <= x + b.w - 24; mx += 89) R(c, mx - 1.5, GY - 120, 3, 120, '#2a3050');
  R(c, x - 40, GY - 150, b.w + 80, 22, '#283050'); R(c, x - 40, GY - 128, b.w + 80, 3, '#46507a');                    // canopy
  for (const px of [x - 30, x + b.w + 22]) R(c, px, GY - 128, 8, 128, '#283050');
  door(c, ex - 30, GY - 100, 60, 100, 0.6);
  sign(c, x + b.w / 2 - 130, top + 14, 260, 34, b.name, 'navy', 20);
  RR(c, x + b.w - 120, top + 18, 90, 26, 3, '#3a4a7a'); T(c, '화장실', x + b.w - 75, top + 31, 12, '#e8e6f0', 700);
};
BUILD_ART.guardpost = (c, b, st, x, cam, open) => {
  const ex = b.door - cam;
  for (const px of [x, x + b.w - 34]) { R(c, px, GY - 150, 34, 150, vg(c, GY - 150, GY, [[0, '#7a7668'], [1, '#5a564a']])); R(c, px - 4, GY - 156, 42, 8, '#4a4a40'); }
  sign(c, x + 6, GY - 140, 22, 96, '', 'navy'); for (const [i, ch] of [...'1203부대'].entries()) T(c, ch, x + 17, GY - 128 + i * 12, 10, '#f2f2ee', 700);
  R(c, x + 60, GY - 112, 96, 112, vg(c, GY - 112, GY, [[0, '#6a7060'], [1, '#4a5044']])); R(c, x + 54, GY - 120, 108, 10, '#3e4a3a');
  R(c, x + 72, GY - 96, 72, 34, '#141a2c'); R(c, x + 72, GY - 96, 72, 34, vg(c, GY - 96, GY - 62, [[0, '#d8d4b8'], [1, '#a8a088']])); Lights.rect(x + 72, GY - 96, 72, 34, '#f0e8c8', 0.18);
  T(c, '위병소', x + 108, GY - 46, 12, '#e8e4d8', 700);
  R(c, x + 170, GY - 46, 8, 46, '#3a3a40'); for (let i = 0; i < 6; i++) R(c, x + 178 + i * 18, GY - 44, 18, 6, i % 2 ? '#e8e4dc' : '#b8443a'); // barrier arm
  R(c, x + 34, GY - 8, b.w - 68, 8, '#4a4a48');
};
BUILD_ART.plantgate = (c, b, st, x, cam, open) => {
  const ex = b.door - cam;
  for (const px of [x + 60, x + b.w - 100]) { R(c, px, GY - 180, 40, 180, vg(c, GY - 180, GY, [[0, '#7a8494'], [1, '#56606e']])); R(c, px - 4, GY - 186, 48, 8, '#4a5464'); }
  sign(c, x + 100, GY - 168, b.w - 200, 30, '바람곶 원자력발전소', 'teal', 16);
  for (let gx = x + 104; gx < x + b.w - 104; gx += 14) R(c, gx, GY - 96, 3, 96, '#5a6474');                             // sliding gate bars
  R(c, x + 100, GY - 100, b.w - 200, 5, '#6a7484'); R(c, x + 100, GY - 50, b.w - 200, 3, '#6a7484');
  R(c, x - 10, GY - 104, 70, 104, vg(c, GY - 104, GY, [[0, '#6a7486'], [1, '#4a5466']])); R(c, x - 14, GY - 110, 78, 8, '#3a4456');  // security booth
  R(c, x, GY - 88, 50, 30, vg(c, GY - 88, GY - 58, [[0, '#dce4ec'], [1, '#a0acb8']])); Lights.rect(x, GY - 88, 50, 30, '#e8f0f8', 0.18);
  R(c, x + b.w - 50, GY - 80, 46, 64, '#e8e2d4'); T(c, '채용', x + b.w - 27, GY - 66, 10, '#2a3a6a', 800); for (let i = 0; i < 4; i++) R(c, x + b.w - 44, GY - 54 + i * 8, 34, 1.5, '#9a9488'); // job board
};
BUILD_ART.prcenter = (c, b, st, x, cam, open) => {
  const top = GY - 190, ex = b.door - cam;
  c.beginPath(); c.moveTo(x, GY); c.lineTo(x, top + 30); c.quadraticCurveTo(x + b.w / 2, top - 20, x + b.w, top + 30); c.lineTo(x + b.w, GY); c.closePath(); c.fillStyle = vg(c, top, GY, [[0, '#4a6a7a'], [1, '#2e4656']]); c.fill();
  R(c, x + 20, GY - 120, b.w - 40, 120, '#141a3c');
  if (open) { R(c, x + 20, GY - 120, b.w - 40, 120, vg(c, GY - 120, GY, [[0, '#b8d0d8'], [1, '#7a98a4']])); Lights.rect(x + 20, GY - 120, b.w - 40, 120, '#e0f0f8', 0.12); }
  for (let mx = x + 20; mx <= x + b.w - 20; mx += 72) R(c, mx - 1.5, GY - 120, 3, 120, '#2a4050');
  door(c, ex - 24, GY - 100, 48, 100, open ? 0.5 : 0);
  sign(c, ex - 90, top + 30, 180, 28, b.name, 'teal', 15);
};

// ---------- props ----------
PROP_ART.roadsign = (c, x, p) => {
  const w = p.w || 176, h = 16 + p.lines.length * 22, y = GY - 150 - h;
  for (const dx of [-w / 2 + 18, w / 2 - 22]) R(c, x + dx, y + h, 4, GY - y - h, '#3a4258');
  RR(c, x - w / 2 - 3, y - 3, w + 6, h + 6, 4, '#e8eee8'); RR(c, x - w / 2, y, w, h, 3, p.col || '#1e6a4a');
  p.lines.forEach((l, i) => T(c, l, x, y + 19 + i * 22, 14, '#f2f4ee', 700));
};
// country tree: no planter, rounded crown
PROP_ART.ftree = (c, x, p) => {
  const k = hash01(p.x) * 0.4 + 0.8;
  R(c, x - 3, GY - 70 * k, 6, 72 * k, '#2a2018'); E(c, x, GY + 2, 30, 4, 'rgba(0,4,16,0.3)');
  for (const [dx, dy, r] of [[-18, -84, 26], [16, -88, 28], [0, -110, 30], [-6, -76, 22], [12, -70, 20]]) E(c, x + dx * k, GY + dy * k, r * k, r * k * 0.9, '#22402e');
  for (const [dx, dy, r] of [[-10, -112, 16], [14, -98, 14]]) E(c, x + dx * k, GY + dy * k, r * k, r * k * 0.8, '#2e5038');
};
PROP_ART.hlamp = (c, x) => {
  const h = 230; R(c, x - 3, GY - h, 6, h, '#2a3248'); R(c, x - 3, GY - h, 50, 4, '#2a3248');
  PG(c, [x + 30, GY - h + 2, x + 56, GY - h + 2, x + 52, GY - h + 9, x + 34, GY - h + 9], '#f2d8a0');
  Lights.glow(x + 43, GY - h + 10, 60, '#ffc878', 0.3); Lights.pool(x + 43, GY + 14, 110, 14, '#ffc878', 0.14);
};
