'use strict';
// ================= 원양어선 바람곶호 (ocean.js) =================
// Moored at the 바람곶 breakwater (beach.js pier, building 'fdock'). Boarding costs a fare and takes 1h30 out to the
// fishing grounds; the area is the ship's deck at sea: stern with A-frame truss gantry & net drum, work deck under
// catenary squid lamps, wheelhouse bridge, and forecastle bow with windlass. Fishing spots start an atmospheric
// timing minigame with auto-recast on pre-reel wait/bite misses.

// ---------- the dock at the beach ----------
AREAS.beach.buildings.push({ id: 'fdock', kind: 'fdock', x: 4960, w: 560, name: '어선 부두', door: 5120, open: [4, 17], closedLabel: '출항 시간 아님' });
const OCEAN_FARE = 30000, SAIL_MIN = 90;
PLACE_ACT.build.fdock = () => ['원양어선 타기', () => {
  const free = typeof hasSynergy === 'function' && hasSynergy('syn_fisher');
  const fare = free ? 0 : G.startLoc === 'st_beach' ? 15000 : OCEAN_FARE;
  choose('어선 부두 · 바람곶호', [
    { label: '바람곶호 타고 먼바다로', sub: `어장까지 약 1시간 30분 · 출항 4~17시${free ? ' · 바다 사나이 시너지 무료!' : G.startLoc === 'st_beach' ? ' · 해변 민박 50% 할인' : ''}`, price: fare,
      run: () => travel('ocean', 520, SAIL_MIN, '배가 먼바다 어장에 닿았다. 뱃전에서 낚시를 할 수 있다.') },
  ]);
}];

// Steel Korean deep-sea trawler moored behind the breakwater parapet with red anti-fouling boot-top, tire fenders & truss gangway
BUILD_ART.fdock = (c, b, st, x, cam, open) => {
  const P = { k: st.k };
  const hull = nk(P, '#26425c', '#142036'), hullD = nk(P, '#1b3146', '#0e1728'), hl = nk(P, '#3e6282', '#243452');
  const anti = nk(P, '#8f362e', '#421e24');
  const wh = nk(P, '#e4e2da', '#7c829a'), wd = nk(P, '#b0aea6', '#4c5268'), gl = nk(P, '#2c3d4e', '#141d2e');
  const rust = 'rgba(126,64,34,0.26)', on = P.k > 0.3;
  const top = GY - 116, x0 = x - 20, x1 = x + b.w + 30;

  // Main welded steel hull + flared bow + red anti-fouling waterline boot-top
  PG(c, [x0, top, x1 - 44, top, x1, top - 24, x1 - 12, GY - 38, x0 + 10, GY - 38], hull);
  PG(c, [x0 + 6, GY - 54, x1 - 8, GY - 54, x1 - 12, GY - 38, x0 + 10, GY - 38], anti);
  R(c, x0 + 4, GY - 56, x1 - x0 - 14, 2.5, wh); // white waterline boot stripe
  R(c, x0, top, x1 - 44 - x0, 6, wh); PG(c, [x1 - 44, top, x1, top - 24, x1, top - 18, x1 - 44, top + 6], wh);
  R(c, x0 + 6, top + 28, x1 - x0 - 52, 2.5, hl);
  // Subtle hull plate seams & rust streaks
  for (let sx = x0 + 54; sx < x1 - 48; sx += 58) R(c, sx, top + 8, 1.2, 46, 'rgba(0,0,16,0.16)');
  for (let k = 0; k < 7; k++) { const rx = x0 + 30 + k * 72 + hash01(k + 70) * 20; R(c, rx, top + 8, 2, 24 + hash01(k + 71) * 28, rust); }
  // Anchor hawsepipe pocket at bow & rubber tire fenders along hull side
  E(c, x1 - 36, top + 14, 9, 6, hullD); E(c, x1 - 36, top + 14, 5, 3.5, '#121824');
  for (const fx of [x0 + 96, x0 + 215, x0 + 340, x0 + 455]) {
    R(c, fx - 1, top + 6, 2, 16, wd);
    E(c, fx, top + 28, 7.5, 11, '#20242c'); E(c, fx, top + 28, 3.5, 5.5, '#343a46');
  }
  T(c, '바람곶호', x1 - 92, top + 30, 15, wh, 800); T(c, '제207호 · 바람곶', x0 + 78, top + 48, 9.5, wd, 700);

  // Superstructure: deckhouse, funnel stack with livery, angled bridge & lattice mast
  const dh = x + 146;
  // Funnel stack behind deckhouse
  PG(c, [dh + 22, top - 72, dh + 60, top - 72, dh + 54, top - 146, dh + 26, top - 146], nk(P, '#c85038', '#5a282e'));
  PG(c, [dh + 26, top - 146, dh + 54, top - 146, dh + 55, top - 134, dh + 25, top - 134], '#242a38');
  R(c, dh + 25, top - 118, 31, 6, wh); R(c, dh + 25, top - 108, 32, 4, '#243c5c');
  // Main deckhouse + recessed portholes with circular night glow
  R(c, dh, top - 72, 208, 72, vg(c, top - 72, top, [[0, wh], [1, wd]]));
  R(c, dh, top - 72, 208, 3, wd);
  for (let k = 0; k < 4; k++) {
    const px = dh + 32 + k * 46, py = top - 38;
    E(c, px, py, 8, 8, wd); E(c, px, py, 6, 6, on ? '#e8c488' : gl);
    if (on) Lights.glow(px, py, 13, '#ffe0a8', 0.42);
  }
  // Mounted orange lifebuoy on deckhouse
  E(c, dh + 186, top - 40, 8, 8, '#d45434'); E(c, dh + 186, top - 40, 4, 4, wh);
  // Bridge level + forward visor + raked windows
  R(c, dh + 24, top - 132, 152, 60, wh); R(c, dh + 16, top - 136, 168, 6, wd);
  PG(c, [dh + 18, top - 126, dh + 182, top - 126, dh + 186, top - 120, dh + 14, top - 120], wd);
  for (let k = 0; k < 5; k++) {
    const wx = dh + 32 + k * 28;
    PG(c, [wx, top - 118, wx + 22, top - 118, wx + 20, top - 96, wx + 2, top - 96], on ? '#5a5042' : gl);
    if (on) Lights.rect(wx + 2, top - 117, 18, 19, '#ffe2aa', 0.44);
  }
  // Lattice mast + radar dome + rigging stays
  const mx = dh + 100;
  c.strokeStyle = wd; c.lineWidth = 2;
  c.beginPath(); c.moveTo(mx - 8, top - 136); c.lineTo(mx - 2, top - 224); c.moveTo(mx + 8, top - 136); c.lineTo(mx + 2, top - 224); c.stroke();
  c.lineWidth = 1.2;
  c.beginPath(); for (let ry = top - 146; ry > top - 216; ry -= 18) { c.moveTo(mx - 6, ry); c.lineTo(mx + 5, ry - 14); c.moveTo(mx + 6, ry); c.lineTo(mx - 5, ry - 14); } c.stroke();
  R(c, mx - 32, top - 196, 64, 3.5, wd); R(c, mx - 20, top - 226, 40, 4, '#2a3040');
  E(c, mx, top - 202, 10, 6, wh); // radome
  R(c, x0 + 28, top - 44, 6, 44, nk(P, '#c2622a', '#5a3234')); R(c, x1 - 120, top - 62, 4, 62, wd);
  c.strokeStyle = wd; c.lineWidth = 1; c.beginPath(); c.moveTo(mx, top - 220); c.lineTo(x0 + 31, top - 44); c.moveTo(mx, top - 220); c.lineTo(x1 - 118, top - 62); c.stroke();
  for (let k = 0; k < 9; k++) {
    const lx = x0 + 58 + k * 50;
    R(c, lx, top - 26, 1, 9, wd);
    PG(c, [lx - 6, top - 17, lx + 7, top - 17, lx + 4, top - 21, lx - 3, top - 21], '#323a4a');
    E(c, lx + 0.5, top - 14, 3.5, 4.5, on ? '#fff2cf' : '#dde2e8');
  }
  if (on) Lights.glow(x0 + 260, top - 14, 145, '#ffecc6', 0.16 * P.k);

  // Steel truss gangway with side posts & netting from deck to pier
  const gx = x + (b.door - b.x);
  PG(c, [gx - 52, top + 2, gx - 38, top + 2, gx + 14, GY - 4, gx, GY - 4], nk(P, '#7a7e82', '#383e52'));
  c.strokeStyle = nk(P, '#c4c6be', '#666e86'); c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(gx - 52, top - 16); c.lineTo(gx, GY - 22); c.moveTo(gx - 52, top - 7); c.lineTo(gx, GY - 13); c.stroke();
  for (let k = 0; k <= 4; k++) {
    const f = k / 4, px = gx - 52 + 52 * f, py = top + 2 + (GY - 6 - top) * f;
    R(c, px - 1, py - 18, 2, 18, nk(P, '#a8aca8', '#525a70'));
  }
  sign(c, gx - 150, GY - 30, 130, 22, open ? '승선 · 출항 4~17시' : '출항 시간 아님', 'navy', 11);
};
PROP_REACH.fdock = 200;

// ---------- the ship at sea ----------
AREAS.ocean = {
  id: 'ocean', name: '원양어선 바람곶호', w: 3200, far: 'open', refl: 0.05, noCar: true, workStress: 2,
  pal: {
    dusk: { ground: [[0, '#5a7866'], [0.25, '#486254'], [0.7, '#32463c'], [1, '#1d2b26']] },
    night: { ground: [[0, '#3e4e5c'], [0.25, '#303e4e'], [0.7, '#222d3c'], [1, '#131a26']] },
  },
  segments: [
    { id: 'stern', name: '선미 갑판', x0: 0, x1: 1100, color: '#4a7a6a', back: 'bulwark' },
    { id: 'wdeck', name: '작업 갑판', x0: 1100, x1: 2300, color: '#c8a040', back: 'lampdeck' },
    { id: 'bow', name: '선수', x0: 2300, x1: 3200, color: '#4a6aa0', back: 'bowrail' },
  ],
  buildings: [{ id: 'bridge', kind: 'bridge', x: 1200, w: 440, name: '조타실', door: 1520 }],
  props: [
    { kind: 'netdrum', x: 265 }, { kind: 'fspot', x: 450 }, { kind: 'fspot', x: 860 }, { kind: 'fishbox', x: 1015 },
    { kind: 'fspot', x: 1820 }, { kind: 'fishbox', x: 2120 }, { kind: 'fspot', x: 2480 }, { kind: 'fspot', x: 2840 }, { kind: 'windlass', x: 3045 },
  ],
};

// Textured painted marine-steel deck: plate seams, riveted inspection hatches, hazard trim & coiled hawser
AREAS.ocean.ground = (c, cam, st, P) => {
  const a = Math.max(0, -cam), b = Math.min(W, WORLD_W - cam); if (b <= a) return;
  R(c, a, GY, b - a, H - GY, vg(c, GY, H, [[0, nk(P, '#5d7b68', '#334252')], [0.55, nk(P, '#445c4e', '#24303e')], [1, nk(P, '#2d3f36', '#151d28')]]));
  // Subtle deck water-sheen strip near gunwale scuppers
  R(c, a, GY, b - a, 12, 'rgba(0,12,24,0.16)');
  // Transverse steel plate weld seams & bolted inspection hatches
  for (let u = Math.floor((a + cam) / 240) * 240; u < b + cam + 240; u += 240) {
    const x = u - cam;
    if (x >= a && x <= b) {
      R(c, x, GY, 1.5, H - GY, 'rgba(0,0,16,0.22)');
      R(c, x + 1.5, GY, 1, H - GY, 'rgba(255,255,255,0.05)');
    }
    if (u % 720 === 0 && x + 60 > a && x + 10 < b) {
      RR(c, x + 24, GY + 78, 56, 36, 3, nk(P, '#3e5447', '#202b38'));
      c.strokeStyle = 'rgba(0,0,14,0.28)'; c.lineWidth = 1; c.strokeRect(x + 24.5, GY + 78.5, 55, 35);
      for (const [bx, by] of [[30, 84], [74, 84], [30, 108], [74, 108]]) E(c, x + bx, GY + by, 1.6, 1.6, 'rgba(220,230,240,0.25)');
    }
  }
  R(c, a, GY + 58, b - a, 1.2, 'rgba(0,0,16,0.18)');
  R(c, a, GY + 124, b - a, 1, 'rgba(0,0,16,0.14)');
  // Anti-slip deck grit speckles (kept compact at 140)
  for (let k = 0; k < 140; k++) {
    const x = hash01(k + 1200) * WORLD_W - cam;
    if (x < a || x > b) continue;
    R(c, x, GY + 10 + hash01(k + 1210) * 145, 2.2, 1.4, 'rgba(255,255,255,0.055)');
  }
  // Yellow safety walkway border with crisp dark edge
  R(c, a, GY + 11, b - a, 3.5, nk(P, '#cca842', '#6c6240'));
  R(c, a, GY + 14.5, b - a, 1, 'rgba(0,0,12,0.25)');
  // Coiled mooring hawser ropes resting near stern & bow
  for (const rx of [620, 2660]) {
    const sx = rx - cam;
    if (sx < a - 40 || sx > b + 40) continue;
    const rc = nk(P, '#b8a47c', '#585652'), rd = nk(P, '#8a7856', '#3a3a3a');
    E(c, sx, GY + 24, 22, 7.5, 'rgba(0,6,14,0.28)');
    for (let ring = 3; ring >= 1; ring--) {
      c.strokeStyle = ring % 2 ? rc : rd; c.lineWidth = 3.2;
      c.beginPath(); c.ellipse(sx, GY + 21, ring * 5.8, ring * 2.1, 0, 0, Math.PI * 2); c.stroke();
    }
  }
};

// Far sea backdrop (cached dusk/night): atmospheric horizon haze, deep ocean band, distant trawlers & V-shaped gulls
FAR_ART.open = (ca, cb, night, wA, wB) => {
  farClouds(ca, night, wA, 53);
  const hz = GY - 102;
  // Soft atmospheric horizon mist above ocean
  R(ca, 0, hz - 22, wA, 24, vg(ca, hz - 22, hz + 2, night ? [[0, 'rgba(30,44,88,0)'], [1, 'rgba(42,60,112,0.28)']] : [[0, 'rgba(232,190,174,0)'], [1, 'rgba(232,192,168,0.26)']]));
  R(ca, 0, hz, wA, GY + 2 - hz, vg(ca, hz, GY + 2, night
    ? [[0, '#223266'], [0.45, '#18244e'], [1, '#101a3b']]
    : [[0, '#8d8ba8'], [0.32, '#5a7098'], [0.72, '#3d5882'], [1, '#2b446c']]));
  for (let k = 0; k < 160; k++) {
    const x = (hash01(k + 600) * wA) % wA, y = hz + 3 + hash01(k + 610) ** 1.5 * 94;
    R(ca, x, y, 10 + hash01(k + 620) * 42, 1, night ? rgba('#8a9ad0', 0.14) : rgba('#f0d4b8', 0.17));
  }
  // Distant merchant & fishing vessels crisp on the horizon (drawn on ca so not blurred!)
  for (let k = 0; k < 3; k++) {
    const x = (680 + k * 1450 + hash01(k + 630) * 420) % (wA - 120), y = hz - 1;
    const col = night ? '#182246' : '#3e4866';
    const len = k === 1 ? 82 : 56;
    PG(ca, [x, y - 6, x + len, y - 6, x + len - 5, y, x + 4, y], col);
    R(ca, x + len * 0.56, y - 16, 16, 10, col);
    R(ca, x + len * 0.64, y - 26, 1.5, 10, col);
    if (k === 1) R(ca, x + 10, y - 11, 28, 5, night ? '#222e56' : '#525b78'); // container stack
    if (night) {
      R(ca, x + len * 0.64, y - 27, 2, 2, '#ff7864');
      R(ca, x + len * 0.60, y - 13, 8, 2, 'rgba(255,224,160,0.55)');
    }
  }
  // Distant gliding V-shaped seagulls in the upper sky
  if (!night) {
    ca.strokeStyle = 'rgba(54,60,84,0.48)'; ca.lineWidth = 1.4; ca.lineCap = 'round';
    for (let g = 0; g < 9; g++) {
      const gx = (240 + g * 440 + hash01(g * 11 + 5) * 180) % (wA - 40);
      const gy = hz - 44 - hash01(g * 17 + 3) * 110;
      const sz = 5 + hash01(g * 23) * 4;
      ca.beginPath();
      ca.moveTo(gx - sz, gy + 1.5); ca.quadraticCurveTo(gx - sz * 0.45, gy - sz * 0.55, gx, gy);
      ca.quadraticCurveTo(gx + sz * 0.45, gy - sz * 0.55, gx + sz, gy + 1.5);
      ca.stroke();
    }
  }
};

// Ship bulwark wall: painted steel plating, navy sheer trim, structural knee-braces, teak gunwale cap & scupper drains
function bulwark(c, a, b, cam, P, rise = () => 0) {
  const wh = nk(P, '#dedcd4', '#687088'), wd = nk(P, '#a8a8a0', '#42485e');
  const trim = nk(P, '#2a4c6e', '#1a2a42'), cap = nk(P, '#8a5a3a', '#3c3040'), capHi = nk(P, '#b07a52', '#524256');
  for (let x = Math.floor(a / 8) * 8; x < b; x += 8) {
    const h = 60 + rise(x + cam);
    R(c, x, GY - h, 8.5, h, vg(c, GY - h, GY, [[0, wh], [0.85, wd], [1, nk(P, '#8c8c86', '#343a4c')]]));
    R(c, x, GY - h + 8, 8.5, 4, trim); // marine navy sheer stripe
    R(c, x, GY - h - 6, 8.5, 6, cap);
    R(c, x, GY - h - 6, 8.5, 1.8, capHi); // lit cap rail top edge
  }
  // Vertical stanchion ribs with angled triangular knee-braces & bottom drain scuppers
  for (let u = Math.floor((a + cam) / 96) * 96; u < b + cam; u += 96) {
    const x = u - cam, h = 60 + rise(u);
    R(c, x - 2, GY - h, 4, h, 'rgba(0,0,18,0.16)');
    PG(c, [x + 2, GY - h + 16, x + 13, GY, x + 2, GY], 'rgba(0,0,18,0.12)'); // knee brace shadow
    RR(c, x + 38, GY - 9, 18, 6, 2, 'rgba(0,4,14,0.42)'); // oval freeing-port scupper
  }
  for (let k = 0; k < 14; k++) {
    const u = hash01(k + 1300) * WORLD_W, x = u - cam;
    if (x < a - 10 || x > b) continue;
    R(c, x, GY - 54 - rise(u), 2, 22 + hash01(k + 1310) * 20, 'rgba(124,62,32,0.20)');
  }
}

const shipSea = (c, a, b, cam, st, P) => nearSea(c, a, b, st, P, GY - 114, { swell: 1, cam, foam: 1, shimmer: 1 });

// Stern section: reinforced steel A-frame trawl gantry with X-truss legs, dual sheaves & gently swaying crane hook!
SEG_BACK.bulwark = (c, s, cam, st, P) => {
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  shipSea(c, a, b, cam, st, P);
  const gx = X(40);
  if (gx > -100 && gx < W + 100) {
    const g = nk(P, '#c4622a', '#523438'), gd = nk(P, '#8e441c', '#362228'), gh = nk(P, '#dc7c44', '#6c464a');
    const metal = nk(P, '#3a404a', '#1a1e28');
    // Left & right twin-column steel truss legs
    for (const lx of [gx, gx + 126]) {
      R(c, lx, GY - 236, 12, 236, g); R(c, lx, GY - 236, 3, 236, gh); R(c, lx + 9, GY - 236, 3, 236, gd);
      c.strokeStyle = gd; c.lineWidth = 1.6;
      c.beginPath(); for (let ry = GY - 72; ry > GY - 226; ry -= 26) { c.moveTo(lx + 2, ry); c.lineTo(lx + 10, ry - 20); c.moveTo(lx + 10, ry); c.lineTo(lx + 2, ry - 20); } c.stroke();
    }
    // Corner gusset braces + heavy I-beam top crossbeam
    PG(c, [gx + 12, GY - 224, gx + 36, GY - 224, gx + 12, GY - 196], gd);
    PG(c, [gx + 126, GY - 224, gx + 102, GY - 224, gx + 126, GY - 196], gd);
    R(c, gx - 10, GY - 242, 158, 14, g); R(c, gx - 10, GY - 242, 158, 3, gh); R(c, gx - 10, GY - 231, 158, 3, gd);
    // Overhead deck floodlight on gantry top
    RR(c, gx + 58, GY - 252, 22, 10, 2, metal); R(c, gx + 62, GY - 246, 14, 4, P.k > 0.3 ? '#fff0cc' : '#cfd6de');
    if (P.k > 0.3) Lights.glow(gx + 69, GY - 236, 42, '#ffebc2', 0.20 * P.k);
    // Pulley sheave block + gently swaying steel cable & crane hook
    const sway = Math.sin((st.t || 0) * 1.4) * 5;
    RR(c, gx + 61, GY - 228, 16, 14, 3, metal); E(c, gx + 69, GY - 221, 5, 5, gh);
    c.strokeStyle = metal; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(gx + 69, GY - 214); c.lineTo(gx + 69 + sway, GY - 156); c.stroke();
    // Hook shackle + curved steel hook
    const hx = gx + 69 + sway, hy = GY - 154;
    RR(c, hx - 5, hy - 4, 10, 8, 2, gd);
    c.strokeStyle = metal; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(hx, hy + 10, 7, -Math.PI * 0.4, Math.PI * 1.15); c.stroke();
  }
  bulwark(c, a, b, cam, P);
};

// Work deck overhead squid-lamp rig: braced steel stanchions, catenary cable sag & conical enamel shades (갓등)
SEG_BACK.lampdeck = (c, s, cam, st, P) => {
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  shipSea(c, a, b, cam, st, P);
  bulwark(c, a, b, cam, P);
  const wire = nk(P, '#2e3440', '#121620'), post = nk(P, '#c26028', '#4a3034'), postD = nk(P, '#8a4018', '#301e24');
  const shade = nk(P, '#304456', '#1a2434'), on = P.k > 0.3, yTop = GY - 252;
  const spanW = s.x1 - s.x0;
  const sagAt = u => Math.sin(clamp(u / spanW, 0, 1) * Math.PI) * 18;
  // Catenary sagging support cable
  c.strokeStyle = wire; c.lineWidth = 1.8;
  c.beginPath();
  for (let u = 10; u <= spanW - 10; u += 40) {
    const sx = X(u), sy = yTop + sagAt(u);
    if (u === 10) c.moveTo(sx, sy); else c.lineTo(sx, sy);
  }
  c.stroke();
  // Hanging metal-halide squid lamps with conical enamel shades
  for (let u = 46; u < spanW - 30; u += 72) {
    const x = X(u); if (x < a - 24 || x > b + 24) continue;
    const cy = yTop + sagAt(u);
    R(c, x - 0.8, cy, 1.6, 12, wire);
    RR(c, x - 4, cy + 9, 8, 5, 1.5, wire); // ballast socket
    PG(c, [x - 13, cy + 20, x + 13, cy + 20, x + 6, cy + 13, x - 6, cy + 13], shade); // conical shade
    E(c, x, cy + 23, 6.5, 8.5, on ? '#fff6dc' : nk(P, '#dce2e8', '#828ca4'));
    if (on) Lights.glow(x, cy + 24, 30, '#ffefc8', 0.18 * P.k);
  }
  // Braced stanchion poles at both ends of lamp line
  for (const u of [10, spanW - 10]) {
    const x = X(u); if (x > a - 16 && x < b + 16) {
      R(c, x - 4, yTop - 8, 8, GY - 58 - yTop + 8, post);
      R(c, x + 1, yTop - 8, 3, GY - 58 - yTop + 8, postD);
      RR(c, x - 8, yTop - 10, 16, 5, 1.5, postD);
    }
  }
};

// Forecastle bow: sweeping bulwark shear + raised stem post + hawsepipe & twin mooring bollards
SEG_BACK.bowrail = (c, s, cam, st, P) => {
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  shipSea(c, a, b, cam, st, P);
  const rise = u => Math.max(0, (u - s.x0 - 280) / (s.x1 - s.x0 - 280)) ** 2 * 76;
  bulwark(c, a, b, cam, P, rise);
  // Twin deck mooring bollards on forecastle
  const bx = X(s.x1 - s.x0 - 260);
  if (bx > a - 30 && bx < b + 30) {
    const mb = nk(P, '#363e4a', '#181e2a'), mh = nk(P, '#5a6678', '#2a3244');
    RR(c, bx - 18, GY - 10, 36, 10, 2, mb);
    for (const dx of [-9, 9]) { R(c, bx + dx - 4, GY - 28, 8, 18, mb); RR(c, bx + dx - 6, GY - 31, 12, 4, 1.5, mh); }
  }
  // Recessed hawsepipe opening for anchor chain + heavy stem post
  const hx = X(s.x1 - s.x0 - 74);
  if (hx > a - 30 && hx < b + 30) {
    E(c, hx, GY - 36, 14, 11, nk(P, '#525864', '#242a38'));
    E(c, hx, GY - 36, 9, 7, '#121822');
  }
  const sx = X(s.x1 - s.x0 - 30);
  if (sx > -40 && sx < W + 40) {
    R(c, sx, GY - 156, 16, 156, nk(P, '#dedcd4', '#687088'));
    R(c, sx + 11, GY - 156, 5, 156, nk(P, '#a8a8a0', '#42485e'));
    RR(c, sx - 3, GY - 164, 22, 9, 2, nk(P, '#8a5a3a', '#3c3040'));
  }
};

// Detailed Korean deep-sea trawler Wheelhouse & Bridge (fixed dx porthole overlap + circular night glow + funnel + lifebuoy + ladder + lattice mast!)
BUILD_ART.bridge = (c, b, st, x, cam, open) => {
  const P = { k: st.k };
  const wh = nk(P, '#eae8e0', '#7e849c'), wd = nk(P, '#b4b2aa', '#4a5066'), wDark = nk(P, '#8e8e88', '#343a4e');
  const gl = nk(P, '#26384c', '#121c2c'), trim = nk(P, '#284868', '#182840');
  const on = P.k > 0.3;
  const top = GY - 174, bt = top - 114;
  const dx = b.door - (b.x - x); // exact local door x!

  // Subtle drop shadow + twin-stripe exhaust funnel behind wheelhouse roof
  R(c, x + 6, top + 6, b.w, GY - top, 'rgba(0,0,16,0.24)');
  PG(c, [x + 56, bt + 6, x + 116, bt + 6, x + 108, bt - 88, x + 64, bt - 88], nk(P, '#c24e36', '#56262c'));
  PG(c, [x + 64, bt - 88, x + 108, bt - 88, x + 109, bt - 74, x + 63, bt - 74], '#222836'); // black funnel cowl
  R(c, x + 62, bt - 56, 48, 8, wh); R(c, x + 61, bt - 44, 50, 5, trim); // livery bands
  R(c, x + 76, bt - 98, 6, 12, '#3a4250'); R(c, x + 90, bt - 96, 5, 10, '#3a4250'); // exhaust pipes

  // Main deckhouse body + steel deckhouse plinth & navy trim band
  R(c, x, top, b.w, GY - top, vg(c, top, GY, [[0, wh], [0.85, wd], [1, wDark]]));
  R(c, x, GY - 14, b.w, 14, wDark);
  R(c, x, top + 10, b.w, 6, trim);
  // Panel seam lines
  for (let px = x + 88; px < x + b.w - 40; px += 88) R(c, px, top + 18, 1, GY - top - 32, 'rgba(0,0,16,0.10)');

  // Brass-rimmed recessed portholes with CIRCULAR night glow (fixed dx overlap check!)
  for (let k = 0; k < 5; k++) {
    const px = x + 52 + k * 64;
    if (Math.abs(px - dx) < 52) continue;
    const py = top + 66;
    E(c, px, py, 14.5, 14.5, nk(P, '#9e8858', '#46423c')); // brass rim
    E(c, px, py, 11.5, 11.5, on ? '#e8c484' : gl);
    if (!on) {
      c.strokeStyle = 'rgba(210,232,248,0.22)'; c.lineWidth = 2;
      c.beginPath(); c.arc(px, py, 7.5, -Math.PI * 0.8, -Math.PI * 0.2); c.stroke();
    } else {
      Lights.glow(px, py, 18, '#ffe0a8', 0.44);
    }
  }

  // Mounted orange/white lifebuoy ring (구명환) beside deckhouse door
  const lbx = dx - 72, lby = GY - 76;
  E(c, lbx, lby, 15, 15, '#d65232');
  c.strokeStyle = wh; c.lineWidth = 4;
  for (const ang of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    c.beginPath(); c.arc(lbx, lby, 11, ang - 0.25, ang + 0.25); c.stroke();
  }
  E(c, lbx, lby, 7.5, 7.5, wd);

  // Heavy watertight marine bulkhead door with wheel-dog handle & perimeter dogs
  R(c, dx - 34, GY - 108, 68, 108, wDark);
  RR(c, dx - 29, GY - 103, 58, 101, 7, nk(P, '#5d6672', '#262d3c'));
  RR(c, dx - 25, GY - 99, 50, 93, 5, nk(P, '#6c7582', '#2e3648'));
  E(c, dx, GY - 74, 10, 10, wd); E(c, dx, GY - 74, 7.5, 7.5, on ? '#e4c286' : gl);
  // Watertight wheel handle + dog latches
  c.strokeStyle = '#cfd4dc'; c.lineWidth = 2;
  c.beginPath(); c.arc(dx + 14, GY - 48, 6.5, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(dx + 8, GY - 48); c.lineTo(dx + 20, GY - 48); c.moveTo(dx + 14, GY - 54); c.lineTo(dx + 14, GY - 42); c.stroke();
  for (const dy of [-92, -52, -18]) { R(c, dx - 28, GY + dy, 4, 7, '#343c4a'); R(c, dx + 24, GY + dy, 4, 7, '#343c4a'); }
  sign(c, dx - 44, GY - 138, 88, 24, '조타실', 'navy', 12);

  // Exterior steel companionway ladder up left side to bridge wing
  const ladX = x + 12;
  R(c, ladX, top - 16, 2.5, GY - top + 16, wDark); R(c, ladX + 20, top - 16, 2.5, GY - top + 16, wDark);
  for (let ly = GY - 16; ly > top - 10; ly -= 16) R(c, ladX, ly, 22, 2, wDark);

  // Upper bridge wing & sloped helm windows
  R(c, x + 36, bt, b.w - 66, top - bt, vg(c, bt, top, [[0, wh], [1, wd]]));
  R(c, x + 24, top - 8, b.w - 42, 8, wd); // bridge wing deck slab
  // Bridge wing safety handrail
  c.strokeStyle = wDark; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 26, top - 34); c.lineTo(x + 36, top - 34); c.moveTo(x + b.w - 30, top - 34); c.lineTo(x + b.w - 18, top - 34); c.stroke();
  R(c, x + 26, top - 34, 2, 26, wDark); R(c, x + b.w - 20, top - 34, 2, 26, wDark);

  // Sloped bridge windows with subtle interior helm silhouettes, wipers & angled sun visor
  for (let k = 0; k < 6; k++) {
    const wx = x + 52 + k * 54;
    PG(c, [wx, bt + 18, wx + 44, bt + 18, wx + 40, bt + 70, wx + 4, bt + 70], on ? '#5c5242' : gl);
    if (on) {
      Lights.rect(wx + 4, bt + 20, 36, 48, '#ffe6b8', 0.34);
    } else {
      PG(c, [wx + 6, bt + 22, wx + 18, bt + 22, wx + 12, bt + 66, wx + 5, bt + 66], 'rgba(210,232,248,0.12)');
    }
    // Wiper blade on center windows
    if (k >= 1 && k <= 4) {
      c.strokeStyle = '#18202c'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(wx + 22, bt + 18); c.lineTo(wx + 15, bt + 44); c.stroke();
    }
  }
  // Overhanging forward sun visor + Lights.cover so window light stays cleanly underneath!
  PG(c, [x + 26, bt - 8, x + b.w - 20, bt - 8, x + b.w - 14, bt + 8, x + 20, bt + 8], wd);
  R(c, x + 26, bt - 8, b.w - 46, 3, wh);
  Lights.cover(x + 20, bt - 8, b.w - 34, 18);
  T(c, '바람곶호 · 제207호', x + b.w / 2 + 4, bt + 90, 10.5, trim, 800);

  // Lattice steel radar mast, radome, navigation sidelights & whip VHF antennas
  const mx = x + b.w / 2 + 12;
  c.strokeStyle = wDark; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(mx - 12, bt - 8); c.lineTo(mx - 4, bt - 130); c.moveTo(mx + 12, bt - 8); c.lineTo(mx + 4, bt - 130); c.stroke();
  c.lineWidth = 1.4;
  c.beginPath();
  for (let ry = bt - 20; ry > bt - 124; ry -= 22) {
    c.moveTo(mx - 10, ry); c.lineTo(mx + 8, ry - 18);
    c.moveTo(mx + 10, ry); c.lineTo(mx - 8, ry - 18);
  }
  c.stroke();
  R(c, mx - 46, bt - 94, 92, 4.5, wDark); // yardarm
  // Port (red) & Starboard (green) navigation lamps
  E(c, mx - 44, bt - 96, 3.5, 3.5, '#e0483e'); E(c, mx + 44, bt - 96, 3.5, 3.5, '#3ec47a');
  if (on) { Lights.glow(mx - 44, bt - 96, 12, '#ff584c', 0.48); Lights.glow(mx + 44, bt - 96, 12, '#4ce890', 0.48); }
  // Satellite dome + open-array radar scanner bar + masthead light
  RR(c, mx - 16, bt - 108, 32, 12, 6, wh); R(c, mx - 16, bt - 100, 32, 3, wd);
  R(c, mx - 34, bt - 136, 68, 5, nk(P, '#2a303a', '#161a24')); R(c, mx - 6, bt - 132, 12, 8, wDark);
  for (const ax of [-68, 74]) R(c, mx + ax, bt - 88, 1.8, 80, wd);
  E(c, mx, bt - 140, 3, 3, '#e05040'); if (on) Lights.glow(mx, bt - 140, 14, '#ff6a50', 0.52);
};

// Detailed trawl net drum: riveted steel side frames, hydraulic motor gearbox, clipped diamond mesh & orange cork floats!
PROP_ART.netdrum = (c, x, p, st) => {
  const P = st.P, fr = nk(P, '#c2602a', '#523236'), frD = nk(P, '#8a4018', '#342024'), net = nk(P, '#366f54', '#1b3630'), netD = nk(P, '#224a38', '#122422');
  const hyd = nk(P, '#485664', '#222a36');
  // Base skid & contact shadow
  E(c, x, GY + 2, 84, 6, 'rgba(0,4,14,0.32)');
  RR(c, x - 78, GY - 9, 156, 9, 2, frD); R(c, x - 76, GY - 9, 152, 2.5, fr);
  // Rolled fishing net cylinder with clipped diamond mesh texture
  c.save();
  c.beginPath(); c.ellipse(x, GY - 64, 58, 42, 0, 0, Math.PI * 2); c.clip();
  R(c, x - 60, GY - 108, 120, 90, vg(c, GY - 108, GY - 18, [[0, net], [0.6, netD], [1, '#10201c']]));
  c.strokeStyle = 'rgba(210,235,220,0.16)'; c.lineWidth = 1.1;
  c.beginPath();
  for (let d = -90; d <= 90; d += 12) {
    c.moveTo(x + d - 45, GY - 108); c.lineTo(x + d + 45, GY - 18);
    c.moveTo(x + d + 45, GY - 108); c.lineTo(x + d - 45, GY - 18);
  }
  c.stroke();
  c.restore();
  // Tangled orange cork float buoys along net edge
  for (const [bx, by] of [[-46, -84], [-22, -98], [14, -96], [42, -80], [46, -48], [-38, -42]]) {
    E(c, x + bx, GY + by, 5, 3.8, nk(P, '#dc7838', '#6a3c28'));
  }
  // Steel end-flanges, vertical A-frame cheek plates & hydraulic drive motor box + hoses
  R(c, x - 68, GY - 114, 11, 106, fr); R(c, x - 68, GY - 114, 3, 106, nk(P, '#dc7a44', '#684246'));
  R(c, x + 57, GY - 114, 11, 106, fr); R(c, x + 65, GY - 114, 3, 106, frD);
  RR(c, x + 68, GY - 78, 22, 26, 3, hyd); // hydraulic motor
  c.strokeStyle = '#202630'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 79, GY - 52); c.quadraticCurveTo(x + 86, GY - 24, x + 70, GY - 9); c.stroke();
  E(c, x, GY - 64, 13, 13, frD); E(c, x, GY - 64, 7, 7, hyd);
};

// Ribbed commercial fish crates with crushed ice, silvery fish tails & wet puddle on deck
PROP_ART.fishbox = (c, x, p, st) => {
  const P = st.P, bl = nk(P, '#3674a8', '#1c3858'), blD = nk(P, '#24527a', '#13263e'), lt = nk(P, '#5a98c6', '#2c4e72');
  const ice = nk(P, '#dceaf2', '#7084a4');
  E(c, x + 4, GY + 2, 56, 7, 'rgba(10,28,44,0.28)'); // wet deck puddle
  for (const [dx, dy, hasFish] of [[-42, 0, false], [4, 0, true], [-20, 1, false], [26, 1, true], [-6, 2, true]]) {
    const bx = x + dx, by = GY - 24 - dy * 22;
    if (hasFish) {
      // Crushed ice mound + silvery fish tail peeking over crate rim
      E(c, bx + 16, by - 1, 12, 4, ice); E(c, bx + 28, by - 1, 9, 3.5, ice);
      PG(c, [bx + 26, by - 2, bx + 35, by - 9, bx + 38, by - 2], nk(P, '#9eb4c8', '#4c5c76'));
    }
    RR(c, bx, by, 42, 22, 2, bl);
    R(c, bx, by, 42, 3.5, lt);
    R(c, bx, by + 18, 42, 4, blD);
    for (const rx of [6, 34]) R(c, bx + rx, by + 4, 2, 14, blD); // reinforcement ribs
    RR(c, bx + 13, by + 7, 16, 4.5, 1.5, 'rgba(0,0,16,0.34)'); // hand-hold cutout
  }
};

// Cast-iron dual-gypsy electric anchor windlass + brake handwheel + interlocking steel anchor chain into bow hawsepipe
PROP_ART.windlass = (c, x, p, st) => {
  const P = st.P, m = nk(P, '#40504a', '#1a2430'), mD = nk(P, '#2a3634', '#101822'), mL = nk(P, '#687a74', '#303c4e');
  E(c, x, GY + 2, 54, 6, 'rgba(0,4,14,0.30)');
  RR(c, x - 50, GY - 10, 100, 10, 2, mD); // heavy bedplate
  RR(c, x - 44, GY - 44, 88, 36, 3, m);
  R(c, x - 44, GY - 44, 88, 3, mL);
  // Central gear housing + dual anchor chain gypsy drums
  RR(c, x - 16, GY - 54, 32, 46, 3, mD);
  for (const gx of [-30, 30]) {
    E(c, x + gx, GY - 42, 16, 17, m); E(c, x + gx, GY - 42, 11, 12, mD); E(c, x + gx, GY - 42, 5, 5, mL);
  }
  // Brake handwheel on top
  c.strokeStyle = nk(P, '#b84836', '#562a2c'); c.lineWidth = 2.2;
  c.beginPath(); c.arc(x, GY - 60, 7, 0, Math.PI * 2); c.stroke();
  R(c, x - 1, GY - 54, 2, 6, mL);
  // Interlocking steel anchor chain links running forward toward bow hawsepipe
  c.strokeStyle = nk(P, '#6e7276', '#2e3444'); c.lineWidth = 2.4;
  for (let k = 0; k < 8; k++) {
    const cx = x + 52 + k * 9.5, cy = GY - 12 - Math.min(22, k * 2.6);
    c.beginPath(); c.ellipse(cx, cy, 5.5, 3, k % 2 ? 0.25 : -0.25, 0, Math.PI * 2); c.stroke();
  }
};

// Stainless gunwale rod holder, tapered graphite rod with EVA handle/reel/guides, curved line & ripple bobber
PROP_ART.fspot = (c, x, p, st) => {
  const P = st.P, steel = nk(P, '#8e96a0', '#424a5e'), rod = nk(P, '#242a34', '#10141c');
  // Clamped stainless holder tube on rail
  RR(c, x - 5, GY - 76, 10, 22, 2, steel); R(c, x - 5, GY - 76, 3, 22, nk(P, '#b8c0ca', '#5c667c'));
  // EVA grip + spinning reel + tapered graphite rod blank
  c.strokeStyle = '#1d222c'; c.lineWidth = 4.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 2, GY - 66); c.lineTo(x + 8, GY - 88); c.stroke();
  E(c, x + 12, GY - 84, 5.5, 4.5, steel); // spinning reel body
  c.strokeStyle = rod; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x + 7, GY - 86); c.quadraticCurveTo(x + 28, GY - 134, x + 50, GY - 172); c.stroke();
  // Subtle guide rings along rod
  for (const [rx, ry] of [[22, -118], [35, -144], [46, -165]]) E(c, x + rx, GY + ry, 1.5, 1.5, steel);
  // Gently curved monofilament line down to tiny red/white float on water
  const bob = Math.sin((st.t || 0) * 2.6 + x * 0.03) * 2;
  c.strokeStyle = rgba(nk(P, '#eef2f0', '#96a2bc'), 0.55); c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(x + 50, GY - 172); c.quadraticCurveTo(x + 62, GY - 134, x + 72, GY - 96 + bob); c.stroke();
  E(c, x + 72, GY - 96 + bob, 3, 4, '#e6e4dc'); R(c, x + 69, GY - 100 + bob, 6, 3, '#d44838');
};
PROP_REACH.netdrum = 110; PROP_REACH.fspot = 90; PROP_REACH.windlass = 135;

// ---------- the catch ----------
const FISH = {
  mackerel:   { name: '고등어',   price: 18000,   w: 44,   wn: 22,   reel: 2, zone: 0.22, sp: 1.0,  feel: '가볍게 퍼덕인다.' },
  hairtail:   { name: '갈치',     price: 48000,   w: 27,   wn: 30,   reel: 3, zone: 0.19, sp: 1.15, feel: '은빛이 번쩍인다.' },
  squid:      { name: '오징어',   price: 38000,   w: 0,    wn: 32,   reel: 2, zone: 0.20, sp: 1.1,  feel: '먹물을 뿜으며 버틴다.' },
  yellowtail: { name: '방어',     price: 95000,   w: 14,   wn: 16,   reel: 3, zone: 0.15, sp: 1.35, feel: '묵직하게 끌고 간다.' },
  bigeye:     { name: '눈다랑어', price: 380000,  w: 2.6,  wn: 3.8,  reel: 4, zone: 0.11, sp: 1.55, feel: '줄이 쭉쭉 풀려 나간다!' },
  bluefin:    { name: '참다랑어', price: 1350000, w: 0.45, wn: 0.72, reel: 5, zone: 0.08, sp: 1.75, feel: '배가 기울 만큼 당긴다!' },
};
const FISH_DESC = {
  mackerel: '등이 푸르게 번들거린다.', hairtail: '칼처럼 길고 은빛이다.', squid: '집어등 아래에서 올라왔다.',
  yellowtail: '살이 오른 겨울 방어.', bigeye: '눈이 크고 몸이 통통한 다랑어.', bluefin: '먼바다의 큰손. 한 마리에 값이 꽤 나간다.',
};
for (const [id, F] of Object.entries(FISH)) PLACE_ITEMS[id] = {
  cat: 'misc', icon: id === 'squid' ? 'squid' : 'fish', name: F.name, price: F.price,
  color: { mackerel: '#4a6a8a', hairtail: '#b8c0c8', squid: '#d8b8a8', yellowtail: '#6a8aa8', bigeye: '#3a4a6a', bluefin: '#2a3a5a' }[id], desc: FISH_DESC[id],
};
const nightSea = () => { const h = G.minutes / 60; return h >= 19 || h < 5; };
function rollFish() {
  const fSk = typeof skillOf === 'function' ? skillOf('fish') : G.skill.fish;
  const rare = (1 + (statOf('luk') - 5) * 0.15) * (1 + fSk / 100);
  const rareMul = (typeof hasTrait === 'function' && hasTrait('pw_wildsense') ? 1.4 : 1) * (typeof hasSynergy === 'function' && hasSynergy('syn_fisher') ? 1.2 : 1);
  const ws = Object.entries(FISH).map(([id, F]) => [id, (nightSea() && F.wn != null ? F.wn : F.w) * (F.price >= 100000 ? Math.max(0.2, rare * rareMul) : 1)]);
  let r = Math.random() * ws.reduce((n, [, w]) => n + w, 0);
  for (const [id, w] of ws) if ((r -= w) <= 0) return id;
  return 'mackerel';
}
SKILLS.push(['fish', '낚시']); SKILL_NAME.fish = '낚시';

// Helper: draw species-accurate underwater silhouette for all 6 ocean species!
function drawFishSilhouette(c, id, fx, fy, t, dir = -1) {
  c.save();
  c.translate(fx, fy);
  c.scale(dir, 1);
  const wag = Math.sin(t * 14) * 5;
  const bodyCol = id === 'hairtail' ? 'rgba(182,206,228,0.52)' : id === 'squid' ? 'rgba(204,174,172,0.52)' : 'rgba(16,32,58,0.64)';
  const finCol  = id === 'hairtail' ? 'rgba(148,176,204,0.45)' : 'rgba(12,24,46,0.52)';
  c.fillStyle = bodyCol;
  if (id === 'squid') {
    // Mantle + triangular fins + trailing tentacles
    PG(c, [-26, 0, -12, -13, -8, -5, -8, 5, -12, 13], finCol);
    E(c, -2, 0, 22, 8.5, bodyCol);
    c.strokeStyle = bodyCol; c.lineWidth = 2.2; c.lineCap = 'round';
    for (let k = -2; k <= 2; k++) {
      c.beginPath(); c.moveTo(17, k * 2.5);
      c.quadraticCurveTo(28, k * 3.5 + wag * 0.4, 38, k * 4.5 + wag); c.stroke();
    }
  } else if (id === 'hairtail') {
    // Long ribbon-like silver scabbard body
    c.beginPath();
    c.moveTo(-42, 0);
    c.quadraticCurveTo(-18, -8, 12, -5 + wag * 0.25);
    c.quadraticCurveTo(32, -2 + wag * 0.6, 52, wag);
    c.quadraticCurveTo(30, 5 + wag * 0.6, 10, 6 + wag * 0.25);
    c.quadraticCurveTo(-18, 8, -42, 0);
    c.closePath(); c.fill();
  } else {
    // Streamlined marine fish scaled by tier (mackerel < yellowtail < bigeye < bluefin)
    const sc = id === 'bluefin' ? 1.55 : id === 'bigeye' ? 1.32 : id === 'yellowtail' ? 1.15 : 0.92;
    c.scale(sc, sc);
    // Dorsal & ventral fins
    PG(c, [-6, -8, 4, -18, 12, -7], finCol);
    PG(c, [0, 8, 8, 15, 13, 6], finCol);
    // Fusiform torso
    c.beginPath();
    c.moveTo(-28, 0); c.quadraticCurveTo(-8, -13, 20, -4);
    c.lineTo(25, 0); c.lineTo(20, 4); c.quadraticCurveTo(-8, 13, -28, 0);
    c.closePath(); c.fill();
    // Crescent forked tail wagging
    PG(c, [21, 0, 35, -12 + wag * 0.45, 30, wag * 0.25, 35, 12 + wag * 0.45], finCol);
  }
  c.restore();
}

function resetFishCast(U, msg = '찌를 지켜본다…') {
  U.st = 'wait'; U.t = 0; U.wt = 1.8 + Math.random() * 2.6; U.say = msg; U.F = null; U.fish = null;
  U.nibs = Array.from({ length: Math.random() * 3 | 0 }, () => 0.55 + Math.random() * Math.max(0.4, U.wt - 1.1));
}

MINI.fish = {
  title: '낚시',
  how: '톡톡 건드리는 건 참고, 찌가 쑥 들어갈 때 챈다. 그다음 표시가 초록 칸에 올 때 감는다.',
  rough: '대충 하기 · 잔챙이만, 반쯤 놓침',
  key: U => (U.st === 'reel' ? '감기' : U.st === 'recast' ? '재투척 중' : '챔질'),
  canCancel: U => U.st === 'wait' || U.st === 'recast',
  info: () => `낚시 ${Math.floor(typeof skillOf === 'function' ? skillOf('fish') : G.skill.fish)} · 행운 ${statOf('luk')} · 민첩 ${statOf('dex')}${nightSea() ? ' · 밤: 오징어·대어 활성 ↑' : ''}`,
  init(U) {
    U.el = 0; U.pop = null; U.acc = 0; U.caught = null; U.recasts = 0; U.splashT = -9;
    resetFishCast(U, '찌를 지켜본다…');
  },
  step(U, dt, hit) {
    U.t += dt; U.el += dt;
    const end = (ok, s) => { U.st = 'over'; U.t = 0; U.say = s; U.acc = ok ? 1 : 0; if (ok) U.caught = U.fish; };
    // Seamless auto-recast on pre-reel wait/bite failure so player isn't kicked back to the deck!
    const retryCast = (popTxt, msg) => {
      U.recasts = (U.recasts || 0) + 1;
      G.minutes += 5; G.sta = Math.max(0, G.sta - 1);
      while (G.minutes >= 1440) { G.minutes -= 1440; G.day++; if (typeof onNewDay === 'function') onNewDay(); }
      U.pop = { txt: popTxt, col: UIC.bad, t: U.el };
      if (G.sta < 1) return end(false, '기운이 다 빠져 낚싯대를 거두었다.');
      U.st = 'recast'; U.t = 0; U.say = msg;
    };
    if (U.st === 'over') return U.t > 0.6;
    if (U.st === 'recast') {
      if (U.t >= 0.65) resetFishCast(U, '다시 찌를 띄웠다. 입질을 기다리자…');
      return false;
    }
    if (U.st === 'wait') {
      if (hit) retryCast('성급함!', '너무 일찍 챘다… 미끼를 다시 던진다.');
      else if (U.t >= U.wt) { U.st = 'bite'; U.t = 0; U.splashT = U.el; U.say = '입질!! 지금 채자!'; }
    } else if (U.st === 'bite') {
      const fSk = typeof skillOf === 'function' ? skillOf('fish') : G.skill.fish;
      const win = (0.36 + statOf('dex') * 0.012 + fSk * 0.0015) * judgeMul('fish');
      if (hit) {
        const F = FISH[U.fish = rollFish()];
        U.splashT = U.el;
        Object.assign(U, {
          st: 'reel', t: 0, got: 0, slip: 0, m: 0, dir: 1, F,
          zw: Math.min(0.42, (F.zone + statOf('dex') * 0.003 + fSk * 0.0006) * judgeMul('fish')),
          say: `걸렸다! ${F.feel}`,
        });
      } else if (U.t > win) {
        retryCast('놓침!', '입질을 놓쳤다… 미끼를 다시 던진다.');
      }
    } else if (U.st === 'reel') {
      const F = U.F;
      U.m += U.dir * F.sp * dt;
      if (U.m > 1 || U.m < 0) { U.m = clamp(U.m, 0, 1); U.dir *= -1; }
      U.zc = 0.5 + 0.32 * Math.sin(U.t * F.sp * 1.3);
      if (hit) {
        const dd = Math.abs(U.m - U.zc);
        if (dd <= U.zw / 2) {
          U.got++; U.splashT = U.el;
          U.pop = dd <= U.zw / 6 ? { txt: 'PERFECT', col: UIC.good, t: U.el } : { txt: 'GOOD', col: '#a8c8f0', t: U.el };
          if (dd <= U.zw / 6) U.shakeT = now;
          U.say = U.got >= F.reel ? '' : '감았다!';
          if (U.got >= F.reel) end(true, `${F.name}${josa(F.name, '을', '를')} 낚았다!`);
        } else {
          U.slip++;
          U.pop = { txt: '팽팽!', col: UIC.bad, t: U.el };
          U.say = '줄이 팽팽하다…';
          if (U.slip >= 2) end(false, '툭. 줄이 끊어졌다.');
        }
      }
    }
    return false;
  },
  draw(c, U, x, y, w, h) {
    const P = palAt(G.minutes / 60), night = P.k > 0.45, wy = y + 66;
    const bx = x + w * 0.56; // centered-left so right edge stays clear for result card!

    // Clip strictly inside the 560x220 inner viewport so waves/rays never spill out of the panel!
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, 7); c.clip();

    // 1) Sky-to-sea split backdrop matching current time of day
    R(c, x, y, w, wy - y, vg(c, y, wy, night
      ? [[0, '#101830'], [0.65, '#1a2748'], [1, '#263962']]
      : [[0, '#2a3860'], [0.58, '#6a5b7c'], [1, '#c8927c']]));
    // Subtle sun/moon glow + night stars
    if (night) {
      for (let k = 0; k < 16; k++) {
        const sx = x + hash01(k * 17 + 3) * w, sy = y + 6 + hash01(k * 23 + 1) * (wy - y - 16);
        E(c, sx, sy, 1.1, 1.1, rgba('#e6efff', 0.35 + 0.25 * Math.sin(now * 2 + k)));
      }
      E(c, x + w * 0.78, y + 24, 9, 9, '#eef2d8');
    } else {
      E(c, x + w * 0.76, wy - 12, 16, 16, 'rgba(248,204,142,0.55)');
      E(c, x + w * 0.76, wy - 12, 9, 9, '#fae0b2');
    }

    // 2) Deep ocean cross-section + underwater light shafts + scrolling surface waves
    R(c, x, wy, w, y + h - wy, vg(c, wy, y + h, night
      ? [[0, '#1e345c'], [0.45, '#142444'], [1, '#0b1428']]
      : [[0, '#3e6c94'], [0.45, '#26496e'], [1, '#142942']]));
    // Soft underwater caustic light rays
    for (let r = 0; r < 4; r++) {
      const rx = x + 90 + r * 118 + Math.sin(now * 0.6 + r) * 14;
      PG(c, [rx, wy, rx + 26, wy, rx - 18, y + h, rx - 52, y + h], rgba(night ? '#84b4e8' : '#b8e2f8', night ? 0.045 : 0.065));
    }
    // Scrolling perspective surface ripples
    for (let r = 0; r < 5; r++) {
      const frac = r / 5, yy = wy + 6 + frac * 74, period = 62 + r * 18;
      const off = (now * (14 + r * 6)) % period;
      c.strokeStyle = rgba(night ? '#9ab6e4' : '#d8ecf6', 0.14 - frac * 0.04);
      c.lineWidth = 1.2 + frac * 0.5;
      c.beginPath();
      for (let xx = x - period + off; xx < x + w + period; xx += period) {
        c.moveTo(xx, yy); c.quadraticCurveTo(xx + period * 0.35, yy - 2.5, xx + period * 0.7, yy);
      }
      c.stroke();
    }
    R(c, x, wy - 1, w, 2, rgba(night ? '#8aa8d8' : '#e4eef4', 0.28)); // crisp waterline

    // 3) Flexing graphite fishing rod tip on left edge!
    const nib = U.st === 'wait' && (U.nibs || []).some(n => U.t > n && U.t < n + 0.22);
    const flex = U.st === 'reel' ? 18 + Math.sin(U.t * 16) * 4 : U.st === 'bite' ? 12 + Math.sin(U.t * 28) * 3 : nib ? 4 : 0;
    const tipX = x + 116, tipY = y + 18 + flex;
    c.strokeStyle = '#222834'; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 6, y + 60); c.quadraticCurveTo(x + 56, y + 26 + flex * 0.4, tipX, tipY); c.stroke();
    c.strokeStyle = '#5c6b82'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x + 2, y + 56); c.quadraticCurveTo(x + 58, y + 25 + flex * 0.4, tipX, tipY); c.stroke();

    // 4) Fishing line, weighted float bobber, concentric ripples & splash droplets
    if (U.st === 'recast') {
      const f = clamp(U.t / 0.65, 0, 1);
      const cx = tipX + (bx - tipX) * f, cy = tipY + (wy - tipY) * f - Math.sin(f * Math.PI) * 38;
      c.strokeStyle = rgba('#e8f0f4', 0.65); c.lineWidth = 1;
      c.beginPath(); c.moveTo(tipX, tipY); c.quadraticCurveTo((tipX + cx) / 2, cy - 10, cx, cy); c.stroke();
      E(c, cx, cy, 4.5, 7, '#eceae2'); R(c, cx - 4.5, cy - 6, 9, 4.5, '#d84838');
    } else {
      const dip = U.st === 'bite' ? 13 + Math.sin(U.t * 32) * 3 : U.st === 'reel' ? 18 : nib ? 3.5 + Math.sin(U.t * 54) * 2 : Math.sin(now * 2.6) * 2;
      const lineEndX = U.st === 'reel' ? bx + Math.sin(U.t * 3.2) * 28 : bx;
      const lineEndY = U.st === 'reel' ? wy + 52 + Math.cos(U.t * 2.4) * 8 : wy - 4 + dip;
      c.strokeStyle = rgba('#e8eef2', U.st === 'reel' ? 0.78 : 0.60); c.lineWidth = U.st === 'reel' ? 1.4 : 1.0;
      c.beginPath();
      c.moveTo(tipX, tipY);
      if (U.st === 'reel') c.lineTo(lineEndX, lineEndY); // taut line under tension!
      else c.quadraticCurveTo((tipX + bx) * 0.5, y + 34 + dip * 0.5, bx, wy - 6 + dip);
      c.stroke();

      // Concentric water ripple rings around float
      if (U.st !== 'reel') {
        const ripR = nib ? 14 + ((U.el * 36) % 24) : U.st === 'bite' ? 16 + ((U.el * 56) % 34) : 10 + ((now * 10) % 16);
        c.strokeStyle = rgba('#e6f2fa', U.st === 'bite' ? 0.55 : nib ? 0.42 : 0.20);
        c.lineWidth = U.st === 'bite' ? 1.8 : 1.1;
        c.beginPath(); c.ellipse(bx, wy + 2, ripR, ripR * 0.28, 0, 0, Math.PI * 2); c.stroke();
        // Weighted red-and-white float bobber
        E(c, bx, wy - 3 + dip, 5.5, 8.5, '#eae8e0');
        R(c, bx - 5.5, wy - 10 + dip, 11, 6, '#d84a3a');
        R(c, bx - 1, wy - 16 + dip, 2, 7, '#f2cc68'); // visible hi-viz antenna tip
        if (U.st === 'bite') T(c, '!', bx, wy - 32, 26, '#f2cc68', 900);
      }

      // Splash droplets on bite / hook / reel hit
      const spAge = U.el - (U.splashT ?? -9);
      if (spAge >= 0 && spAge < 0.42) {
        const k = spAge / 0.42;
        for (let d = -2; d <= 2; d++) {
          const dx = bx + d * (10 + k * 14), dy = wy - Math.sin(k * Math.PI) * (16 + Math.abs(d) * 4);
          E(c, dx, dy, 2.2 * (1 - k * 0.5), 2.2 * (1 - k * 0.5), rgba('#e8f4fc', (1 - k) * 0.78));
        }
      }

      // 5) Species-shaped fish silhouette & bubbles during reel!
      if (U.st === 'reel' && U.F) {
        const dir = Math.cos(U.t * 3.2) >= 0 ? -1 : 1;
        drawFishSilhouette(c, U.fish, lineEndX, lineEndY, U.t, dir);
        // Rising underwater bubbles
        for (let b = 0; b < 5; b++) {
          const bOff = ((U.t * 28 + b * 17) % 52);
          E(c, lineEndX + (b - 2) * 8, lineEndY - bOff, 2, 2, rgba('#c8e8fa', Math.max(0, 0.45 - bOff / 110)));
        }
      }
    }

    // 6) Matte Reel Timing Gauge + Catch Progress & Line Integrity HUD
    if (U.st === 'reel' || (U.st === 'over' && U.F)) {
      const F = U.F;
      const gx = x + 36, gw = w - 72, gy = y + h - 32;
      // Subtle matte footer backing behind gauge
      RR(c, gx - 10, gy - 26, gw + 20, 50, 7, 'rgba(12,18,30,0.72)');
      RR(c, gx, gy, gw, 16, 7, 'rgba(8,12,22,0.88)');
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1;
      c.beginPath(); c.roundRect(gx + 0.5, gy + 0.5, gw - 1, 15, 7); c.stroke();
      if (U.st === 'reel') {
        const zL = clamp(U.zc - U.zw / 2, 0, 1), zR = clamp(U.zc + U.zw / 2, 0, 1);
        const pL = clamp(U.zc - U.zw / 6, 0, 1), pR = clamp(U.zc + U.zw / 6, 0, 1);
        RR(c, gx + gw * zL, gy + 1, Math.max(4, gw * (zR - zL)), 14, 4, 'rgba(98,196,144,0.48)');
        RR(c, gx + gw * pL, gy + 1, Math.max(4, gw * (pR - pL)), 14, 3, 'rgba(138,232,178,0.75)'); // PERFECT center band
        RR(c, gx + gw * U.m - 2.5, gy - 4, 5, 24, 2, '#f2d480'); // crisp timing needle
      }
      // Left: Catch progress pips | Right: Line integrity pips
      T(c, '감기', gx, gy - 12, 10, '#96a8c0', 700, 'left');
      for (let k = 0; k < F.reel; k++) E(c, gx + 34 + k * 16, gy - 12, 4.8, 4.8, k < U.got ? '#78d4a4' : 'rgba(255,255,255,0.16)');
      T(c, '줄 내구도', gx + gw - 42, gy - 12, 10, '#96a8c0', 700, 'right');
      for (let k = 0; k < 2; k++) E(c, gx + gw - 26 + k * 16, gy - 12, 4.8, 4.8, k < (2 - U.slip) ? '#84b4e0' : '#d85a54');
    }

    // Recast counter chip if player missed a pre-reel cast
    if ((U.recasts || 0) > 0 && U.st !== 'over') {
      RR(c, x + w - 98, y + 8, 90, 22, 5, 'rgba(14,20,34,0.68)');
      T(c, `재투척 ${U.recasts}회`, x + w - 53, y + 19.5, 10.5, '#b6c6dc', 700);
    }

    if (U.st === 'reel' || U.st === 'over' || U.st === 'recast') miniPop(c, U, x + w / 2, y + h - 68);
    if (nib) T(c, '톡', bx + 16, wy - 20, 13, '#d0dce8', 700, 'left');

    c.restore();
    // Crisp matte border around fishing viewport
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 7); c.stroke();
  },
  end(c, U, x, y, w) {
    const F = U.caught && FISH[U.caught];
    T(c, F ? F.name : '빈손', x + w - 78, y + 130, F ? 34 : 30, F ? UIC.good : UIC.bad, 700);
    T(c, F ? fmtMoney(F.price) : '다시 던지자', x + w - 78, y + 170, 13, UIC.text, 500);
  },
};

function fishAt() {
  if (G.sta < 8) return say('팔이 무거워서 낚싯대를 못 들겠다. 좀 쉬자.', 2);
  startMini('fish', '뱃전 낚시', null, (g, U) => {
    let id = U.caught || null;
    if (g === 'rough') id = Math.random() < 0.5 ? (nightSea() ? 'squid' : Math.random() < 0.7 ? 'mackerel' : 'hairtail') : null;
    fade(() => {
      G.minutes += 40; G.sta = clamp(G.sta - 8, 0, staMaxOf()); addStress(4);
      const ups = [['fish', gainSkill('fish', id ? 1.5 : 0.5)], ['dex', train('dex', 0.3)]];
      if (!id) return say(`한참 기다렸지만 빈손이다.${upText(ups)}`, 3);
      if (!bagRoom(id)) return say(`${FISH[id].name}${josa(FISH[id].name, '을', '를')} 낚았지만 가방이 꽉 차서 놓아줬다.`, 3);
      addItem(id);
      if (id === 'bluefin' && G.statsLog) G.statsLog.bluefin = (G.statsLog.bluefin || 0) + 1;
      say(`${FISH[id].name}${josa(FISH[id].name, '을', '를')} 낚았다. (${fmtMoney(FISH[id].price)})${upText(ups)}`, 3);
    });
  });
}
PLACE_ACT.prop.fspot = ['낚싯대 드리우기', fishAt];
PLACE_ACT.build.bridge = () => ['조타실 들어가기', () => {
  const fMul = (typeof hasTrait === 'function' && hasTrait('pw_goldeye') ? 1.25 : 1) * (typeof hasUp === 'function' && hasUp('market') ? 1.18 : 1) * (G.species === 'sp_fox' ? 1.10 : 1) * (typeof hasTrait === 'function' && hasTrait('vow_analog') ? 1.12 : 1);
  const deepKeys = typeof DEEP_LOOT !== 'undefined' ? Object.keys(DEEP_LOOT) : [];
  const allKeys = [...Object.keys(FISH), ...deepKeys];
  const ids = allKeys.filter(id => countItem(id));
  const priceOf = id => (FISH[id] ? FISH[id].price : DEEP_LOOT[id].price);
  const nameOf = id => (FISH[id] ? FISH[id].name : DEEP_LOOT[id].name);
  const total = Math.round(ids.reduce((n, id) => n + priceOf(id) * countItem(id), 0) * fMul / 100) * 100;
  const fSk = Math.floor(typeof skillOf === 'function' ? skillOf('fish') : ((G.skill && G.skill.fish) || 0));
  const conNow = typeof statOf === 'function' ? statOf('con') : G.stats.con;
  const diveReady = fSk >= 55 && conNow >= 12 && !!G.diveSuit;
  const opts = [
    { label: '잡은 고기 · 심해 채집물 넘기기', sub: ids.length ? ids.map(id => `${nameOf(id)} ${countItem(id)}`).join(' · ') + ` → ${fmtMoney(total)}` : '넘길 어획물·보물이 없다', price: 0,
      run: () => { if (!ids.length) return say('넘길 물건이 없다.', 2); for (const id of ids) takeItem(id, countItem(id)); G.money += total; dialog('선장', [`${fmtMoney(total)}. 위판장 시세 그대로 쳐 줬어.`, total >= 500000 ? '오늘 대박 터졌구먼!' : '바다는 매일 달라. 내일은 또 몰라.']); } },
    { label: '🌊 심해 탐사 잠수하기 (고위험 · 고수익)',
      sub: diveReady
        ? `산호초·침몰선·열수구 산소(O₂) 탈출 탐사 · 선공 포식자 9마리 주의 · 오늘 잔여 ${typeof divesLeftToday === 'function' ? divesLeftToday() : 2}/2회`
        : `해금 조건: 낚시 숙련 55 (${fSk}/55) · 체질 12 (${conNow}/12) · 개인 잠수장비 ${G.diveSuit ? '보유 ✓' : '미보유'}`,
      price: 0,
      run: () => { if (typeof startDeepDive === 'function') startDeepDive(); } },
  ];
  if (!G.diveSuit) {
    opts.push({ label: '🤿 개인 심해 잠수장비 구입 (심해 탐사 필수)', sub: '심해 수압 방호·입장 자격 해금 + 산소 소모 -15%', price: 450000,
      run: () => { G.diveSuit = true; dialog('선장', ['이 정도 장비면 먼바다 심해 수압까지 든든하지. 낚시 숙련 55랑 체질 12만 맞추면 바로 잠수할 수 있어!']); } });
  }
  if (G.equip.weapon !== 'harpoon' && countItem('harpoon') <= 0) {
    opts.push({ label: '🔱 수중 작살 구입 (심해 전투 특화)', sub: '공격 +36 · 민첩 +1 · 해양 포식자 대상 피해 +40%', price: 95000,
      run: () => { if (!addItem('harpoon')) { G.money += 95000; return say('가방에 자리가 없다.', 2.5); } dialog('선장', ['물속에선 총이 먹통이니까 이 수중 작살이 제일 든든해. 상어랑 오징어 만나면 주저 말고 찔러!']); } });
  }
  opts.push({ label: '바람곶으로 돌아가기', sub: '약 1시간 30분 · 배삯 없음', price: 0, run: () => travel('beach', 5120, SAIL_MIN, '배가 바람곶 방파제에 닿았다.') });
  choose('바람곶호 조타실 · 선장', opts);
}];
