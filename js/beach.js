'use strict';
// ================= 바람곶 해수욕장 =================
// Off the national road at the cape (highway.js lists the turn-off 'beachroad'): an entrance with a pine windbreak,
// the sands (shop, showers, lifeguard tower, a clam-grill tent at night), a breakwater with tetrapods and a red
// lighthouse, and a lookout at the tip of the cape with the power plant's domes across the bay.
AREAS.beach = {
  id: 'beach', name: '바람곶 해수욕장', w: 7600, far: 'sea', refl: 0.07,
  exits: { left: { area: 'highway', x: 108360 } },
  pal: {
    dusk: { ground: [[0, '#dcb892'], [0.25, '#c09c7c'], [0.7, '#7e6258'], [1, '#3c3032']] },
    night: { ground: [[0, '#8e9aac'], [0.25, '#72809a'], [0.7, '#4a5470'], [1, '#283044']] },
  },
  segments: [
    { id: 'bentry', name: '해변 입구', x0: 0, x1: 1500, color: '#6a8a5a', back: 'bpines' },
    { id: 'sands', name: '바람곶 해수욕장', x0: 1500, x1: 4600, color: '#d8b070', back: 'surf' },
    { id: 'pier', name: '방파제', x0: 4600, x1: 6400, color: '#5a8ab0', back: 'pier' },
    { id: 'capeend', name: '곶 끝 전망대', x0: 6400, x1: 7600, color: '#8a7ab0', back: 'cliff' },
  ],
  buildings: [
    { id: 'bshop', kind: 'bshop', x: 620, w: 320, name: '바닷가 매점', door: 800, open: [8, 22] },
    { id: 'shower', kind: 'shower', x: 1080, w: 260, name: '샤워 · 탈의장', door: 1210, open: [9, 19] },
    { id: 'lguard', kind: 'lguard', x: 2760, w: 150, name: '안전요원 망루', door: 2835 },
    { id: 'hut', kind: 'hut', x: 3800, w: 380, name: '조개구이 포차', door: 3990, open: [17, 2] },
  ],
  props: [
    { kind: 'busstop', x: 140 }, { kind: 'barch', x: 380 }, { kind: 'vending', x: 1440 },
    ...[1760, 2160, 2480, 3160, 3480].map((x, i) => ({ kind: 'parasol', x, col: ['#3a6aa8', '#d86a3a', '#3a8a6a', '#c84a5a', '#d8a040'][i] })),
    { kind: 'lguardflag', x: 2835 }, // dynamic live-time swimming flag on lifeguard tower
    { kind: 'buoy', x: 4900 }, { kind: 'buoy', x: 5700 }, { kind: 'sbench', x: 6700 }, { kind: 'scope', x: 7150 },
    { kind: 'white_alter', x: 2440 }, // Quest NPC: 하얀 치어 (원전 사보타주 의뢰)
  ],
};
// the ground changes under your feet: pavers at the entrance, sand, concrete on the breakwater, a timber deck at the lookout
AREAS.beach.ground = (c, cam, st, P) => {
  for (const s of SEGMENTS) {
    const a = Math.max(0, s.x0 - cam), b = Math.min(W, s.x1 - cam); if (b <= a) continue;
    c.save(); c.beginPath(); c.rect(a, GY, b - a, H - GY); c.clip();
    if (s.id === 'bentry') { // coastal interlocking pavers + smooth timber boardwalk ramp into the sand!
      R(c, a, GY, b - a, H - GY, vg(c, GY, H, [[0, nk(P, '#a8a098', '#5a6278')], [1, nk(P, '#6a645e', '#2a3040')]]));
      for (let y = GY + 6, r = 0; y < H; y += 14 + r * 2, r++) {
        R(c, a, y, b - a, 1.2, 'rgba(0,0,16,0.16)');
        const off = r * 13;
        for (let u = Math.floor((a + cam - off) / 28) * 28 + off; u < b + cam + 28; u += 28) {
          const x = u - cam;
          if (x >= a && x <= b) R(c, x, y - 12 - r * 2, 1.2, 12 + r * 2, 'rgba(0,0,16,0.12)');
        }
      }
      R(c, a, GY, b - a, 6, nk(P, '#c8c0b4', '#6a7288'));
      // Natural wooden boardwalk ramp transitioning smoothly into the beach sands (x = 1320..1500)
      const bw0 = Math.max(a, 1320 - cam), bw1 = Math.min(b, 1500 - cam);
      if (bw1 > bw0) {
        R(c, bw0, GY, bw1 - bw0, H - GY, vg(c, GY, H, [[0, nk(P, '#a8845e', '#4c5266')], [1, nk(P, '#6c543c', '#262b38')]]));
        for (let u = 1320; u < 1500; u += 18) { const x = u - cam; if (x >= bw0 && x < bw1) R(c, x, GY, 1.6, H - GY, 'rgba(20,10,0,0.28)'); }
      }
    } else if (s.id === 'sands') { // footprints, shells, gentle sea-oats edge along boardwalk
      for (let k = 0; k < 70; k++) { const x = s.x0 + hash01(k + 900) * (s.x1 - s.x0) - cam; if (x < a - 10 || x > b + 10) continue; const y = GY + 12 + hash01(k + 910) * 150;
        if (k % 3) { E(c, x, y, 3, 1.6, 'rgba(60,40,30,0.16)'); E(c, x + 8, y + 6, 3, 1.6, 'rgba(60,40,30,0.16)'); } else E(c, x, y, 2.5, 1.5, nk(P, '#f2e8dc', '#a8b0c0')); }
    } else if (s.id === 'pier') { // world-anchored concrete slabs (ZERO treadmill scroll!)
      R(c, a, GY, b - a, H - GY, vg(c, GY, H, [[0, nk(P, '#b8b6ae', '#6a7286')], [1, nk(P, '#7a7870', '#343a4c')]]));
      for (let u = Math.floor((a + cam) / 160) * 160; u < b + cam + 160; u += 160) {
        const x = u - cam;
        if (x >= a && x <= b) R(c, x, GY, 1.5, H - GY, 'rgba(0,0,16,0.2)');
      }
      R(c, a, GY + 70, b - a, 1.2, 'rgba(0,0,16,0.14)');
    } else { // timber deck
      R(c, a, GY, b - a, H - GY, vg(c, GY, H, [[0, nk(P, '#9a7a5a', '#4e5468')], [1, nk(P, '#5e4a38', '#262a38')]]));
      for (let y = GY + 8; y < H; y += 16) { R(c, a, y, b - a, 1.5, 'rgba(20,10,0,0.25)'); R(c, a, y + 1.5, b - a, 1, rgba('#ffffff', 0.05)); }
    }
    c.restore();
  }
};
// far: open sea under the sky, islands on the horizon, a fishing boat or two (layer B is blurred)
FAR_ART.sea = (ca, cb, night, wA, wB) => {
  farClouds(ca, night, wA, 47);
  const hz = GY - 96;
  for (let k = 0; k < 9; k++) { const x = hash01(k + 300) * wA, w = 80 + hash01(k + 310) * 260, h = 10 + hash01(k + 320) * 26; ca.beginPath(); ca.moveTo(x, hz + 1); ca.quadraticCurveTo(x + w * 0.35, hz - h, x + w * 0.6, hz - h * 0.7); ca.quadraticCurveTo(x + w * 0.85, hz - h * 0.4, x + w, hz + 1); ca.fillStyle = night ? '#2a3466' : '#6a5a86'; ca.fill(); } // islands
  R(ca, 0, hz, wA, GY + 2 - hz, vg(ca, hz, GY + 2, night ? [[0, '#2a3a6e'], [0.5, '#1e2a58'], [1, '#142048']] : [[0, '#a88aa0'], [0.4, '#7a7aa0'], [1, '#4a5a8a']]));
  for (let k = 0; k < 140; k++) { const x = hash01(k + 400) * wA, y = hz + 4 + hash01(k + 410) ** 1.6 * 90; R(ca, x, y, 12 + hash01(k + 420) * 40, 1, night ? rgba('#8a9ad0', 0.18) : rgba('#f0d0b0', 0.22)); } // glints
  for (let k = 0; k < 3; k++) { const x = 600 + k * 2600 + hash01(k + 500) * 900, y = GY - 70 + k * 6, col = night ? '#1a2244' : '#4a4a66'; R(cb, x, y - 8, 38, 8, col); R(cb, x + 24, y - 18, 10, 10, col); R(cb, x + 28, y - 30, 1.5, 12, col); if (night) R(cb, x + 26, y - 16, 3, 3, '#f0d890'); } // fishing boats
};
// nearer water: a band of sea with wave crests rolling along
function nearSea(c, a, b, st, P, y0 = GY - 64, opt = null) {
  const h = GY - y0;
  if (h <= 0 || b <= a) return;
  const cam = (opt && opt.cam) || 0;
  const t = st.t || 0;
  const isSwell = !!(opt && opt.swell);
  // Rich deep-to-coastal multi-stop marine gradient
  R(c, a, y0, b - a, h, vg(c, y0, GY, [
    [0, nk(P, isSwell ? '#365678' : '#4a6c94', '#141f42')],
    [0.35, nk(P, isSwell ? '#426a8a' : '#5880a4', '#1b2b52')],
    [0.72, nk(P, isSwell ? '#38627e' : '#6492a6', '#21355c')],
    [1, nk(P, isSwell ? '#2b4c66' : '#6a9aa8', '#192946')],
  ]));
  c.save();
  c.beginPath(); c.rect(a, y0, b - a, h); c.clip();
  // Subtle atmospheric horizon band & distant sun/moon reflection column (restrained matte alpha)
  R(c, a, y0, b - a, 4, rgba(nk(P, '#d8e4ec', '#566c9e'), 0.22));
  if (opt && opt.shimmer) {
    const sx = W * 0.24;
    const shimCol = P.k > 0.45 ? '#9cb6e8' : '#f2cda0';
    for (let k = 0; k < 18; k++) {
      const frac = (k + 0.5) / 18;
      const sy = y0 + 5 + frac * (h - 10);
      const spread = 32 + frac * 115;
      const pulse = 0.08 + 0.08 * Math.sin(t * 2.1 + k * 1.7);
      const ox = Math.sin(t * 0.9 + k * 2.3) * (8 + frac * 14);
      const sw = 18 + (1 - frac) * 16 + hash01(k * 13 + 7) * 24;
      R(c, sx + ox - sw / 2 + (hash01(k * 7) - 0.5) * spread, sy, sw, 1.3 + frac * 0.9, rgba(shimCol, pulse));
    }
  }
  // Layered perspective swells anchored in world space (x + cam) so waves never slide with the camera!
  const rows = isSwell ? 6 : 4;
  for (let r = 0; r < rows; r++) {
    const frac = (r + 0.45) / rows;
    const y = y0 + 5 + Math.pow(frac, 1.18) * (h - 12);
    const period = 74 + r * 26;
    const amp = 1.6 + frac * (isSwell ? 3.8 : 2.2);
    const spd = (10 + r * 7) * (r % 2 ? -0.75 : 1);
    const phaseShift = ((cam * (0.28 + frac * 0.32) - t * spd) % period + period) % period;
    // Darker trough underside
    c.strokeStyle = rgba(nk(P, '#1c364e', '#0a1228'), 0.16 + frac * 0.14);
    c.lineWidth = 1.6 + frac * 1.6;
    c.beginPath();
    for (let x = a - period - phaseShift; x < b + period; x += period) {
      c.moveTo(x, y + 2);
      c.quadraticCurveTo(x + period * 0.35, y - amp + 2, x + period * 0.72, y + 2.5);
    }
    c.stroke();
    // Soft lit wave crest
    c.strokeStyle = rgba(nk(P, '#dceaf0', '#7e94c2'), 0.14 + frac * 0.14);
    c.lineWidth = 1.0 + frac * 0.9;
    c.beginPath();
    for (let x = a - period - phaseShift; x < b + period; x += period) {
      c.moveTo(x + 4, y);
      c.quadraticCurveTo(x + period * 0.35, y - amp, x + period * 0.66, y);
    }
    c.stroke();
  }
  // Delicate occasional whitecap foam flecks on open ocean
  if (opt && opt.foam) {
    for (let k = 0; k < 14; k++) {
      const worldU = hash01(k * 29 + 3) * 3200;
      const fx = ((worldU - cam * 0.55) % (W + 180) + (W + 180)) % (W + 180) - 90;
      if (fx < a - 20 || fx > b + 20) continue;
      const frac = 0.25 + hash01(k * 31 + 1) * 0.7;
      const fy = y0 + frac * (h - 10);
      const vis = Math.max(0, Math.sin(t * 1.3 + k * 2.1));
      if (vis < 0.25) continue;
      E(c, fx, fy, 7 + frac * 10, 1.4 + frac * 0.8, rgba(nk(P, '#eef5f8', '#90a6d0'), 0.24 * vis));
    }
  }
  c.restore();
}
const segSpan = (s, cam) => { const X = segX(s, cam); return [X, Math.max(-20, X(0)), Math.min(W + 20, X(s.x1 - s.x0))]; };
SEG_BACK.surf = (c, s, cam, st, P) => {
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  nearSea(c, a, b, st, P);
  c.strokeStyle = rgba('#e8a040', 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(a, GY - 44); c.lineTo(b, GY - 44); c.stroke(); for (let u = 40; u < s.x1 - s.x0; u += 120) { const x = X(u); if (x > a && x < b) E(c, x, GY - 44, 3, 2.5, '#e8a040'); } // buoy line
  for (const fx of [600, 1800, 2700]) { const x = X(fx); if (x < -40 || x > W + 40) continue; R(c, x, GY - 70, 2, 54, nk(P, '#e8e4dc', '#8a90a8')); PG(c, [x + 2, GY - 70, x + 24, GY - 64, x + 2, GY - 58], '#d8b040'); } // swim-zone markers
  const sw = Math.sin(st.t * 0.7) * 4; // the swash runs up and back
  R(c, a, GY - 16 + sw, b - a, 16 - sw, nk(P, '#b89a7c', '#4a5470')); // wet sand
  c.strokeStyle = rgba(nk(P, '#f4f4f0', '#a8b4d8'), 0.6); c.lineWidth = 2; c.beginPath(); for (let x = a; x <= b; x += 12) { const y = GY - 16 + sw + Math.sin((x + cam) * 0.05 + st.t) * 1.5; x === a ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); // foam
  R(c, a, GY - 6, b - a, 6, nk(P, '#d8b892', '#6a7690')); // dry sand berm
};
SEG_BACK.bpines = (c, s, cam, st, P) => { // black pine windbreak with the sea glimpsed through the trunks, a low fence
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  nearSea(c, a, b, st, P, GY - 50);
  const tr = nk(P, '#4a3a30', '#1a1c28'), cn = nk(P, '#34483a', '#121a24'), cl = nk(P, '#46604a', '#1a2430');
  for (let u = 20; u < s.x1 - s.x0; u += 90) { const x = X(u + hash01(u) * 40); if (x < a - 90 || x > b + 90) continue; const h = 130 + hash01(u + 1) * 60, lean = 14 + hash01(u + 2) * 20, tx = x + lean, ty = GY - h;
    c.strokeStyle = tr; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, GY); c.bezierCurveTo(x + lean * 0.8, GY - h * 0.3, x - lean * 0.2, GY - h * 0.6, tx, ty); c.stroke(); // crooked trunk
    c.lineWidth = 4; c.beginPath(); for (const [bx, by] of [[-40, 18], [44, 30], [-30, 52]]) { c.moveTo(tx - lean * 0.2, ty + by * 0.8); c.lineTo(tx + bx, ty + by); } c.stroke(); c.lineCap = 'butt'; // branches
    for (const [ox, oy, rw] of [[0, -6, 44], [-40, 14, 30], [44, 26, 32], [-30, 48, 24], [12, 10, 36]]) { E(c, tx + ox, ty + oy, rw, rw * 0.36, cn); E(c, tx + ox - 4, ty + oy - 4, rw * 0.7, rw * 0.2, cl); } } // layered flat crowns
  R(c, a, GY - 22, b - a, 2, nk(P, '#8a7a64', '#3a4058')); for (let u = 0; u < s.x1 - s.x0; u += 40) { const x = X(u); if (x > a && x < b) R(c, x, GY - 26, 3, 26, nk(P, '#7a6a54', '#343a50')); } // post-and-rail fence
};
SEG_BACK.pier = (c, s, cam, st, P) => { // tetrapods over a parapet, a red lighthouse at the end
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  nearSea(c, a, b, st, P);
  const tc = nk(P, '#b4b0a6', '#4e566e'), td = nk(P, '#8a8680', '#363c52');
  c.lineCap = 'round';
  for (const [row, yb, k] of [[0, GY - 66, 1.25], [1, GY - 52, 1.6]]) for (let u = row * 26; u < s.x1 - s.x0 - 260; u += 52) { const x = X(u + hash01(u + row) * 16), y = yb + hash01(u + 5 + row) * 8, rot = hash01(u + 9) * 0.8 - 0.4; if (x < a - 40 || x > b + 40) continue;
    const L = [[-15, 11], [15, 11], [0, -18], [5, 3]].map(([dx, dy]) => [x + (dx * Math.cos(rot) - dy * Math.sin(rot)) * k, y + (dx * Math.sin(rot) + dy * Math.cos(rot)) * k]);
    c.lineWidth = 11 * k; c.strokeStyle = td; c.beginPath(); for (const [ex, ey] of L) { c.moveTo(x, y); c.lineTo(ex, ey); } c.stroke();
    c.lineWidth = 7 * k; c.strokeStyle = tc; c.beginPath(); for (const [ex, ey] of L.slice(0, 3)) { c.moveTo(x - 1, y - 2); c.lineTo(ex - 1, ey - 2); } c.stroke(); E(c, x, y, 6 * k, 6 * k, tc); } // tetrapods: four legs, the lit side lighter
  c.lineCap = 'butt';
  R(c, a, GY - 40, b - a, 40, vg(c, GY - 40, GY, [[0, nk(P, '#c8c4ba', '#5a6278')], [1, nk(P, '#9a968c', '#3a4256')]])); R(c, a, GY - 40, b - a, 2, rgba('#ffffff', 0.25));
  for (let u = 0; u < s.x1 - s.x0; u += 160) { const x = X(u); if (x > a && x < b) R(c, x, GY - 40, 1.5, 40, 'rgba(0,0,16,0.2)'); } // parapet
  const lx = X(s.x1 - s.x0 - 150); if (lx > -80 && lx < W + 80) { // lighthouse
    const red = nk(P, '#b83a2e', '#5a2a3a'), rl = nk(P, '#d05a4a', '#6a3646'), dk = nk(P, '#3a3a40', '#1a1c28');
    PG(c, [lx - 26, GY - 40, lx + 26, GY - 40, lx + 18, GY - 230, lx - 18, GY - 230], lin(c, lx - 26, 0, lx + 26, 0, [[0, rl], [0.5, red], [1, okMix(red, '#000010', 0.3)]]));
    R(c, lx - 22, GY - 150, 44, 10, nk(P, '#e8e4dc', '#8a90a8')); R(c, lx - 4, GY - 120, 8, 14, dk);
    R(c, lx - 28, GY - 236, 56, 6, dk); for (let k = -24; k <= 24; k += 6) R(c, lx + k, GY - 248, 1.2, 12, dk); R(c, lx - 26, GY - 248, 52, 1.5, dk); // gallery
    R(c, lx - 12, GY - 266, 24, 30, nk(P, '#c8d8e0', '#3a4668')); PG(c, [lx - 16, GY - 266, lx + 16, GY - 266, lx, GY - 282], red);
    if (P.k > 0.3 && Math.sin(st.t * 2.2) > 0.3) { Lights.glow(lx, GY - 252, 60, '#ffe0a0', 0.6 * P.k); R(c, lx - 8, GY - 260, 16, 16, '#fff0c0'); }
  }
};
SEG_BACK.cliff = (c, s, cam, st, P) => { // rocks down to the sea, the plant's domes across the bay, a timber railing
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  nearSea(c, a, b, st, P, GY - 70);
  const dx = X(560); if (dx > -160 && dx < W + 160) { const hc = nk(P, '#a89cb0', '#3a4270'), hd = nk(P, '#8a80a0', '#2e3660'); // the plant across the bay
    PG(c, [dx - 150, GY - 70, dx - 120, GY - 86, dx + 140, GY - 86, dx + 170, GY - 70], hd); R(c, dx - 100, GY - 104, 150, 18, hc);
    for (const d of [-56, 4]) { R(c, dx + d - 22, GY - 122, 44, 18, hc); c.beginPath(); c.ellipse(dx + d, GY - 122, 22, 18, 0, Math.PI, 0); c.fillStyle = hc; c.fill(); }
    R(c, dx + 70, GY - 150, 7, 64, hc); R(c, dx + 70, GY - 150, 7, 4, '#c8504a'); if (P.k > 0.3) { for (let k = 0; k < 8; k++) R(c, dx - 92 + k * 18, GY - 96, 2, 2, '#f0d890'); R(c, dx + 71, GY - 152, 5, 3, '#ff6a5a'); } }
  const rk = nk(P, '#6a5e58', '#262a3a'), rl = nk(P, '#8a7c72', '#363c52');
  c.beginPath(); c.moveTo(a, GY); for (let x = a; x <= b; x += 14) { const u = x + cam; c.lineTo(x, GY - 26 - 16 * Math.abs(Math.sin(u * 0.013)) - 8 * hash01((u / 14) | 0)); } c.lineTo(b, GY); c.closePath(); c.fillStyle = rk; c.fill();
  for (let x = a - ((a + cam) % 50 + 50) % 50; x < b; x += 50) PG(c, [x, GY - 20, x + 18, GY - 34, x + 30, GY - 22], rl); // lit faces
  const rail = nk(P, '#8a6a4a', '#3a3a4e'); R(c, a, GY - 46, b - a, 4, rail); R(c, a, GY - 26, b - a, 3, rail); R(c, a, GY - 46, b - a, 1, rgba('#ffffff', 0.2));
  for (let u = 0; u < s.x1 - s.x0; u += 80) { const x = X(u); if (x > a - 4 && x < b) R(c, x, GY - 50, 6, 50, rail); }
};
// ---- buildings ----
BUILD_ART.bshop = (c, b, st, x, cam, open) => { // beach shop: striped floats on cords, crimped snack bags, split-lid ice cream freezer
  const top = GY - 150;
  R(c, x + 4, top + 4, b.w, GY - top, 'rgba(0,0,16,0.25)'); R(c, x, top, b.w, GY - top, vg(c, top, GY, [[0, '#ece8e0'], [1, '#c8c2b6']]));
  PG(c, [x - 12, top, x + b.w + 12, top, x + b.w + 4, top - 24, x - 4, top - 24], '#5a7a9a'); for (let k = 0; k < 18; k++) R(c, x - 6 + k * (b.w + 12) / 18, top - 22, 1.5, 22, 'rgba(0,0,16,0.2)');
  R(c, x, top, b.w, 30, '#1e2a3c'); R(c, x, top, b.w, 1.5, rgba('#ffffff', 0.2)); R(c, x, top + 30, b.w, 3, 'rgba(0,0,16,0.3)'); T(c, b.name, x + b.w / 2, top + 16, 16, '#f2f2ee', 800);
  const g0 = x + 16, g1 = x + b.w - 16, gy = top + 44;
  if (open) {
    R(c, g0, gy, g1 - g0, GY - gy, vg(c, gy, GY, [[0, '#4a4844'], [1, '#2a2826']]));
    // Swim tubes hanging from overhead cord with white stripe bands
    R(c, g0 + 6, gy + 4, g1 - g0 - 12, 1.5, '#8a8680');
    const rCols = ['#d85a5a', '#e0b840', '#4aa0d0', '#4ca678'];
    for (let k = 0; k < 4; k++) {
      const rx = g0 + 36 + k * 64, ry = gy + 26;
      R(c, rx - 0.8, gy + 5, 1.6, 10, '#a8a49c'); // hanging cord
      c.lineWidth = 8.5; c.strokeStyle = rCols[k]; c.beginPath(); c.ellipse(rx, ry, 19, 13, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#f4f2ec'; c.lineWidth = 8.5;
      for (const a of [0.2, 2.2, 4.1]) { c.beginPath(); c.ellipse(rx, ry, 19, 13, 0, a, a + 0.42); c.stroke(); }
    }
    // Crimped snack bags on shelf
    for (let k = 0; k < 8; k++) {
      const sx = g0 + 13 + k * 30, sy = gy + 57, col = ['#c83832', '#3a7ac8', '#e2b840', '#589e58'][k % 4];
      RR(c, sx, sy, 18, 26, 2, col);
      R(c, sx, sy, 18, 3, 'rgba(255,255,255,0.28)'); R(c, sx, sy + 23, 18, 3, 'rgba(0,0,0,0.22)'); // top/bottom crimp
      R(c, sx + 2, sy + 9, 14, 7, 'rgba(255,250,235,0.55)'); // graphic label
    }
    R(c, g0 + 8, gy + 83, g1 - g0 - 16, 4.5, '#8c8e94');
    // Ice-cream chest freezer with split sliding glass lid & handles
    RR(c, g1 - 94, GY - 45, 86, 45, 2, '#eaeeef');
    R(c, g1 - 94, GY - 45, 86, 4, '#b8c0c8');
    R(c, g1 - 90, GY - 41, 78, 12, rgba('#a2d4ee', 0.72));
    R(c, g1 - 51, GY - 41, 2, 12, '#6c7c8c'); // sliding lid divider
    R(c, g1 - 60, GY - 37, 6, 2, '#5a6a7a'); R(c, g1 - 46, GY - 37, 6, 2, '#5a6a7a');
    T(c, '아이스크림', g1 - 51, GY - 20, 9, '#2a4a7a', 800);
    Lights.rect(g0, gy, g1 - g0, GY - gy, '#fff0d0', 0.12);
  } else shutter(c, g0, gy, g1 - g0, GY - gy);
  R(c, g0 - 4, gy - 4, g1 - g0 + 8, 4, '#2e5a8a');
};
BUILD_ART.shower = (c, b, st, x) => { // concrete block shower house: mortar joints, louvered vents, door handles, curved gooseneck foot shower & grated drain
  const top = GY - 130;
  R(c, x + 4, top + 4, b.w, GY - top, 'rgba(0,0,16,0.25)'); R(c, x, top, b.w, GY - top, vg(c, top, GY, [[0, '#cecec9'], [1, '#a0a09b']]));
  // Subtle concrete block mortar joints
  for (let y = top + 20; y < GY; y += 22) R(c, x + 2, y, b.w - 4, 1, 'rgba(40,42,48,0.10)');
  for (let r = 0; r < 5; r++) for (let cx = x + 26 + (r % 2) * 20; cx < x + b.w - 10; cx += 44) R(c, cx, top + 20 + r * 22, 1, 22, 'rgba(40,42,48,0.08)');
  R(c, x - 6, top - 8, b.w + 12, 10, '#787d86'); R(c, x - 6, top - 8, b.w + 12, 1.5, rgba('#ffffff', 0.28));
  sign(c, x + 30, top + 10, b.w - 60, 22, b.name, 'navy', 12);
  for (const [k, col, ic] of [[0, '#3a6ac8', '남'], [1, '#c84a5a', '여']]) {
    const dx = x + 22 + k * 110;
    // Louvered vent grille above each door
    R(c, dx + 14, GY - 98, 42, 10, '#5a606c');
    for (let l = 0; l < 3; l++) R(c, dx + 16, GY - 96 + l * 3, 38, 1.2, '#3a404a');
    // Recessed door frame, door leaf, kickplate & lever handle
    R(c, dx, GY - 84, 70, 84, '#464e5c'); R(c, dx + 4, GY - 80, 62, 80, vg(c, GY - 80, GY, [[0, '#6a7280'], [1, '#4c5462']]));
    R(c, dx + 4, GY - 12, 62, 12, '#3e4552'); // kickplate
    RR(c, dx + 54, GY - 42, 8, 3, 1, '#c8ced6'); // door handle
    E(c, dx + 35, GY - 62, 10, 10, col); T(c, ic, dx + 35, GY - 62, 10, '#f2f2ee', 800);
  }
  // Curved gooseneck outdoor foot shower + angled showerhead + grated concrete catch basin
  const sx = x + b.w + 22;
  R(c, sx - 2, GY - 102, 4.5, 98, '#9ea4ae'); R(c, sx - 2, GY - 102, 1.5, 98, '#c2c8d2');
  c.strokeStyle = '#9ea4ae'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(sx, GY - 102); c.quadraticCurveTo(sx, GY - 118, sx - 16, GY - 110); c.stroke();
  PG(c, [sx - 21, GY - 106, sx - 11, GY - 111, sx - 14, GY - 114, sx - 20, GY - 111], '#6f7580'); // nozzle head
  RR(c, sx - 30, GY - 7, 42, 7, 2, '#7d838c'); R(c, sx - 26, GY - 6, 34, 3, '#4a505a'); // grated catch drain
  for (let g = sx - 22; g <= sx + 4; g += 5) R(c, g, GY - 6, 1.5, 3, '#989ea8');
};
BUILD_ART.lguard = (c, b, st, x) => { // white lifeguard tower: perimeter wooden deck + railing + roof + mast (dynamic flag drawn via lguardflag prop)
  const cx = x + b.w / 2, top = GY - 200;
  for (const dx of [-46, 40]) { c.strokeStyle = '#e8e4dc'; c.lineWidth = 6; c.beginPath(); c.moveTo(cx + dx, GY); c.lineTo(cx + dx * 0.72, top + 72); c.stroke(); }
  c.strokeStyle = '#c8c4bc'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 40, GY - 30); c.lineTo(cx + 34, GY - 90); c.moveTo(cx + 36, GY - 30); c.lineTo(cx - 38, GY - 90); c.stroke();
  // 6px perimeter deck & white safety railing
  R(c, cx - 54, top + 70, 108, 6, '#c4beb2'); R(c, cx - 54, top + 68, 108, 2.5, '#eae6de');
  R(c, cx - 52, top + 48, 104, 2.5, '#e6e2da'); R(c, cx - 52, top + 59, 104, 2, '#d4d0c6');
  for (const rx of [-52, -34, 34, 52]) R(c, cx + rx - 1.5, top + 48, 3, 22, '#dcd8ce');
  // Cabin & red cross + roof + flag mast (flag itself is rendered uncached by PROP_ART.lguardflag so it updates live at 9:00 & 18:00!)
  R(c, cx - 40, top + 28, 80, 42, vg(c, top + 28, top + 70, [[0, '#f2f0ea'], [1, '#d0ccc4']]));
  R(c, cx - 30, top + 34, 60, 19, '#344658'); R(c, cx - 30, top + 34, 60, 3, 'rgba(0,0,16,0.25)');
  R(c, cx - 4, top + 55, 8, 13, '#c83a2e'); R(c, cx - 10, top + 59, 20, 5.5, '#c83a2e');
  PG(c, [cx - 52, top + 28, cx + 52, top + 28, cx + 40, top + 10, cx - 40, top + 10], '#c83a2e');
  PG(c, [cx - 52, top + 28, cx, top + 28, cx, top + 10, cx - 40, top + 10], '#da4a3c');
  R(c, cx - 1.2, top - 32, 2.4, 44, '#8a8e96'); E(c, cx, top - 33, 2.5, 2.5, '#b8bcc4');
  // Anchored white side ladder leaning cleanly onto the deck
  c.strokeStyle = '#e8e4dc'; c.lineWidth = 3.5; c.beginPath();
  c.moveTo(cx + 48, GY); c.lineTo(cx + 34, top + 72);
  c.moveTo(cx + 64, GY); c.lineTo(cx + 48, top + 72); c.stroke();
  for (let k = 0; k < 6; k++) { const t = (k + 0.7) / 6.5, rx = cx + 48 - t * 14, ry = GY - t * (GY - (top + 72)); R(c, rx, ry, 15, 3, '#d4d0c6'); }
  RR(c, cx - 36, GY - 30, 72, 16, 2, '#1c222a'); T(c, '인명구조', cx, GY - 22, 9, '#f2f2ee', 800);
};
BUILD_ART.hut = (c, b, st, x, cam, open) => { // orange pocha tent: scalloped valance, wired string lights, clam tank tucked inside BPAD=40!
  const top = GY - 150, x1 = x + b.w;
  PG(c, [x - 10, top + 40, x1 + 10, top + 40, x1 - 20, top, x + 20, top], '#c8622a');
  PG(c, [x - 10, top + 40, x + b.w * 0.5, top + 40, x + b.w * 0.5, top, x + 20, top], '#d97136'); // sunlit left slope
  for (let k = 1; k < 6; k++) R(c, x + k * b.w / 6, top + 2, 2, 38, 'rgba(0,0,16,0.16)');
  // Scalloped draped orange tent valance along eave
  R(c, x - 10, top + 40, b.w + 20, 4, '#a84a1a');
  for (let sx = x - 8; sx < x1 + 8; sx += 16) E(c, sx + 8, top + 44, 8, 4.5, '#b6521e');
  for (const px of [x, x1 - 6]) R(c, px, top + 44, 6, GY - top - 44, '#8a8e96');
  R(c, x + 6, top + 44, b.w - 12, GY - top - 44, open ? rgba('#d86a2a', 0.28) : rgba('#2a2e3a', 0.6));
  RR(c, x + b.w / 2 - 70, top + 10, 140, 22, 3, '#1c222a'); T(c, b.name, x + b.w / 2, top + 21, 13, '#f2f2ee', 800);
  if (open) {
    // Hanging electrical festoon wire connecting all 10 warm bulbs
    c.strokeStyle = '#38302a'; c.lineWidth = 1.4; c.beginPath();
    for (let k = 0; k < 10; k++) {
      const lx = x + 12 + k * (b.w - 24) / 9, ly = top + 53 + Math.sin(k * 0.9) * 4;
      if (k === 0) c.moveTo(lx, ly - 3); else c.lineTo(lx, ly - 3);
    } c.stroke();
    for (let k = 0; k < 10; k++) {
      const lx = x + 12 + k * (b.w - 24) / 9, ly = top + 53 + Math.sin(k * 0.9) * 4;
      R(c, lx - 1.2, ly - 4, 2.4, 2.5, '#2a2624');
      E(c, lx, ly, 3.2, 3.4, '#ffe2a4'); Lights.glow(lx, ly, 18, '#ffd090', 0.4);
    }
    for (let k = 0; k < 2; k++) {
      const tx = x + 76 + k * 150, col = ['#3a7ac8', '#c83a2e'][k];
      R(c, tx - 38, GY - 46, 76, 6, '#e8e4dc'); R(c, tx - 3, GY - 40, 6, 40, '#c8c4bc'); E(c, tx, GY - 50, 14, 4, '#3a3a40');
      for (const sx of [-54, 38]) { R(c, sx + tx, GY - 26, 18, 4, col); R(c, sx + tx + 2, GY - 22, 3, 22, col); R(c, sx + tx + 13, GY - 22, 3, 22, col); }
      c.strokeStyle = rgba('#e8e4dc', 0.28); c.lineWidth = 3; c.beginPath(); c.moveTo(tx, GY - 54); c.quadraticCurveTo(tx + 8, GY - 80, tx - 4, GY - 100); c.stroke();
    }
    Lights.rect(x + 6, top + 44, b.w - 12, GY - top - 44, '#ffb060', 0.14);
  }
  // Clam tank tucked cleanly inside BPAD=40 (x1 - 24 .. x1 + 32, zero clipping!)
  const tkx = x1 - 24;
  RR(c, tkx, GY - 54, 56, 54, 2, '#24406a'); R(c, tkx + 3, GY - 50, 50, 32, '#2e5c8e');
  R(c, tkx + 3, GY - 50, 50, 7, rgba('#b4e2f6', 0.55));
  for (let k = 0; k < 4; k++) E(c, tkx + 11 + k * 11, GY - 25 + (k % 2) * 2, 5, 3, '#e8d8b8');
  R(c, tkx + 2, GY - 16, 52, 14, '#1b3152'); // stand & aerator base
};
// the turn-off on the national road: seamless coastal exit ramp embedded into the highway embankment (no floating blue wall!)
BUILD_ART.beachroad = (c, b, st, x) => {
  const P = { k: st.k }, cx = x + b.w / 2;
  const embY = GY - 44; // matches exact highway embankment & guardrail elevation!
  // Continuous grassy highway embankment cut smoothly on both sides of the exit ramp
  PG(c, [x - 16, GY, x + 16, embY, x + 90, embY, x + 64, GY], nk(P, '#5a7248', '#1d2b30'));
  PG(c, [x + b.w - 64, GY, x + b.w - 90, embY, x + b.w - 16, embY, x + b.w + 16, GY], nk(P, '#5a7248', '#1d2b30'));
  // Asphalt coastal exit lane sloping cleanly away from the highway shoulder down toward the sea
  PG(c, [x + 28, GY, x + b.w - 28, GY, x + b.w - 86, embY, x + 86, embY], vg(c, embY, GY, [[0, nk(P, '#585e68', '#242b3a')], [1, nk(P, '#444852', '#1a202c')]]));
  // Crisp tapered white concrete curbs + dashed yellow centerline
  PG(c, [x + 24, GY, x + 33, GY, x + 89, embY, x + 83, embY], nk(P, '#c8c4bc', '#565e72'));
  PG(c, [x + b.w - 33, GY, x + b.w - 24, GY, x + b.w - 83, embY, x + b.w - 89, embY], nk(P, '#c8c4bc', '#565e72'));
  for (let k = 0; k < 3; k++) R(c, cx - 1.5, GY - 11 - k * 13, 3, 7, rgba('#f0c858', 0.72));
  // Curved highway guardrail end-terminals tying cleanly into the highway's existing guardrail height!
  const gr = nk(P, '#c8ccd4', '#5c6478'), grD = nk(P, '#7a8090', '#343a4e');
  for (const [gx0, gx1] of [[x - 14, x + 76], [x + b.w - 76, x + b.w + 14]]) {
    R(c, gx0, embY - 12, gx1 - gx0, 6, gr);
    R(c, gx0, embY - 6, gx1 - gx0, 2, grD);
    for (let u = gx0 + 6; u < gx1 - 4; u += 22) R(c, u, embY - 14, 3, 16, grD);
  }
  // Low coastal timber guide bollards descending along both shoulders
  for (let k = 0; k < 3; k++) {
    const t = (k + 0.3) / 3.2, ly = GY - 6 - t * 34;
    R(c, x + 28 + t * 52, ly - 13, 4, 13, nk(P, '#8a6846', '#383648'));
    R(c, x + b.w - 32 - t * 52, ly - 13, 4, 13, nk(P, '#8a6846', '#383648'));
  }
  // Grounded Korean national-road green/teal exit signpost tucked cleanly on the LEFT shoulder (clear of highway streetlamps!)
  const sx = x + 16;
  R(c, sx - 2, GY - 156, 4, 156, nk(P, '#5a6272', '#262e40'));
  R(c, sx + 2, GY - 154, 148, 4, nk(P, '#5a6272', '#262e40'));
  RR(c, sx + 10, GY - 150, 182, 44, 4, '#f0f4f2');
  RR(c, sx + 13, GY - 147, 176, 38, 3, '#1e6e68');
  T(c, '바람곶 해수욕장', sx + 101, GY - 134, 12.5, '#f2f6f4', 800);
  T(c, '어선부두 · 해변 진입로 ↓', sx + 101, GY - 118, 9.5, '#cdeae4', 700);
};
// ---- props ----
PROP_ART.barch = (c, x, _p, st) => {
  const P = st?.P || { k: 0 };
  // Warm natural timber coastal welcome arch with stone base piers & wave crest trim
  const wood = nk(P, '#8c6642', '#3a3444'), woodHi = nk(P, '#aa8056', '#4c4658'), stone = nk(P, '#98948c', '#42485a');
  for (const dx of [-124, 114]) {
    RR(c, x + dx - 4, GY - 36, 18, 36, 3, stone);
    R(c, x + dx, GY - 156, 10, 122, wood);
    R(c, x + dx + 1, GY - 156, 3, 122, woodHi);
  }
  // Crossbeam + curved timber eaves
  RR(c, x - 136, GY - 166, 272, 12, 4, wood);
  R(c, x - 132, GY - 166, 264, 3, woodHi);
  sign(c, x - 112, GY - 154, 224, 30, '바람곶 해수욕장', 'teal', 16);
  RR(c, x - 72, GY - 118, 144, 18, 4, '#1b2330');
  T(c, '바닷가 산책로 · 방파제 →', x, GY - 109, 9.5, '#d6e8f2', 700);
};
PROP_ART.lguardflag = (c, x, _p, st) => { // live uncached swimming flag atop lifeguard tower (green 09-18, red otherwise)
  const h = (st && st.hour != null) ? st.hour : (G.minutes / 60);
  const t = (st && st.t) || 0, top = GY - 200;
  const col = h >= 9 && h < 18 ? '#4ea458' : '#cf3b30';
  const wv = Math.sin(t * 3.8) * 3.2;
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x + 1, top - 31); c.quadraticCurveTo(x + 14, top - 30 + wv, x + 28, top - 24 + wv * 0.7);
  c.quadraticCurveTo(x + 14, top - 21 + wv * 0.6, x + 1, top - 18); c.closePath(); c.fill();
};
PROP_ART.parasol = (c, x, p) => { // domed curved-rib beach parasol with 3-tone shading, scalloped hem, underside concave shadow & planted sand mound
  E(c, x + 10, GY + 4, 58, 6.5, 'rgba(0,0,16,0.20)');
  PG(c, [x - 42, GY + 2, x + 52, GY + 2, x + 58, GY - 8, x - 36, GY - 8], rgba(p.col, 0.56)); // beach mat
  E(c, x, GY + 1, 9, 3, '#c8a87e'); // planted sand mound around pole
  R(c, x - 2, GY - 114, 4, 114, '#dcd8ce'); R(c, x - 2, GY - 114, 1.5, 114, '#f2eee6');
  // Curved concave canopy underside shadow ellipse
  E(c, x, GY - 101, 68, 8, 'rgba(14,18,32,0.26)');
  // 6 domed convex panels with left->right 3-tone okMix shading & 5px scalloped hem
  const apexY = GY - 132, rimY = GY - 103;
  for (let k = 0; k < 6; k++) {
    const u0 = -70 + k * (140 / 6), u1 = u0 + 140 / 6, um = (u0 + u1) * 0.5;
    const baseCol = k % 2 ? '#f3f1eb' : p.col;
    const shade = k < 2 ? okMix(baseCol, '#ffffff', 0.14) : k < 4 ? baseCol : okMix(baseCol, '#141828', 0.22);
    const y0 = rimY + Math.abs(u0) * 0.06, y1 = rimY + Math.abs(u1) * 0.06;
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(x, apexY);
    c.quadraticCurveTo(x + u0 * 0.58, apexY + 8, x + u0, y0);
    c.quadraticCurveTo(x + um, Math.max(y0, y1) + 5.5, x + u1, y1); // scalloped 5px hem
    c.quadraticCurveTo(x + u1 * 0.58, apexY + 8, x, apexY);
    c.closePath(); c.fill();
  }
  E(c, x, apexY - 2, 3.5, 3, '#dcd8ce'); // top wooden finial knob
};
PROP_ART.buoy = (c, x) => { // lifesaving ring on square mounting cabinet with beveled shading & coiled rescue rope
  E(c, x + 3, GY + 2, 22, 4, 'rgba(0,4,16,0.22)');
  R(c, x - 3, GY - 94, 6, 94, '#7d838d'); R(c, x - 3, GY - 94, 2, 94, '#a6acb6');
  // Square mounting backboard cabinet
  RR(c, x - 23, GY - 94, 46, 46, 4, '#243044'); RR(c, x - 20, GY - 91, 40, 40, 3, '#e6eaf0');
  // Draped rescue rope hanging below ring
  c.strokeStyle = '#d4c298'; c.lineWidth = 2.4; c.beginPath();
  c.moveTo(x - 14, GY - 66); c.bezierCurveTo(x - 18, GY - 48, x + 18, GY - 48, x + 14, GY - 66); c.stroke();
  // Shaded lifebuoy ring (outer rim + core + 4 reflective white bands)
  c.lineWidth = 8.5; c.strokeStyle = '#bf421c'; c.beginPath(); c.arc(x, GY - 71, 15, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 6.5; c.strokeStyle = '#ec6130'; c.beginPath(); c.arc(x - 0.5, GY - 71.5, 15, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#f6f6f2'; c.lineWidth = 7;
  for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x, GY - 71, 15, k * Math.PI / 2 - 0.18, k * Math.PI / 2 + 0.24); c.stroke(); }
  RR(c, x - 26, GY - 42, 52, 16, 2, '#1c222a'); T(c, '구명환', x, GY - 34, 9, '#f2f2ee', 700);
};
PROP_ART.scope = (c, x) => { // coin-operated coastal binoculars: circular base, tapered pedestal, U-yoke & 10-deg tilted cylindrical optical barrel
  E(c, x + 3, GY + 2, 20, 4, 'rgba(0,4,16,0.22)');
  // Circular bolted floor plate & tapered steel pedestal
  E(c, x, GY - 2, 16, 4, '#363e52'); E(c, x, GY - 3.5, 14, 3, '#4c566e');
  PG(c, [x - 5.5, GY - 4, x + 5.5, GY - 4, x + 3.2, GY - 68, x - 3.2, GY - 68], '#3b445a');
  PG(c, [x - 5.5, GY - 4, x - 1.5, GY - 4, x - 0.8, GY - 68, x - 3.2, GY - 68], '#54607c');
  // Small coin box on side of column
  RR(c, x + 3, GY - 54, 10, 16, 2, '#2d3548'); R(c, x + 6, GY - 50, 4, 2, '#96a0b4');
  // U-shaped swivel yoke
  c.strokeStyle = '#2d3548'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 10, GY - 82); c.lineTo(x - 10, GY - 70); c.quadraticCurveTo(x, GY - 65, x + 10, GY - 70); c.lineTo(x + 10, GY - 82); c.stroke();
  // 10-deg tilted cylindrical binocular optical head with recessed objective lens & eyepiece
  c.save(); c.translate(x, GY - 86); c.rotate(-0.17);
  RR(c, -22, -10, 42, 19, 8, '#386a9c');
  R(c, -18, -9, 34, 5, '#548ac0'); // sunlit upper cylinder plane
  R(c, -18, 4, 34, 4, '#244b74'); // underside cylinder shadow
  // Left eyepiece cup + right objective lens hood with recessed dark glass ellipse
  RR(c, -27, -6, 6, 11, 2, '#252a36');
  E(c, 20, -0.5, 4.5, 9, '#252a36'); E(c, 21, -0.5, 3, 7, '#6fa4c8'); E(c, 20.5, -3, 1.4, 2.2, '#d8eefc');
  c.restore();
};
PROP_ART.white_alter = () => {};
Object.assign(PROP_REACH, { barch: 160, parasol: 90, white_alter: 95 });
PROP_ART.sbench = (c, x, p, st) => PROP_ART.bench(c, x, p, st);
PLACE_ACT.prop.sbench = ['앉아서 쉬기', () => fade(() => { G.minutes += 30; G.sta = G.staMax; say('바닷바람을 쐬며 30분 쉬었다.' + calmMsg(relax(3))); })];
// ---- actions, items, shops (merged into main.js tables) ----
PLACE_ACT.build.beachroad = () => ['해수욕장으로 내려가기', () => fade(() => { goArea('beach', 240); say('솔숲 사이 길을 내려오니 바다 냄새가 확 풍긴다.', 3); })];
PLACE_ACT.build.bshop = () => ['매점 들르기', () => openShop('beachshop')];
PLACE_ACT.build.shower = () => G.startLoc === 'st_beach'
  ? ['바닷가 민박 · 샤워장', () => choose('바람곶 해변 민박', [
      { label: '민박방에서 잠자기', sub: '무료 숙박 · 파도 소리 들으며 취침', price: 0, run: () => sleepAt('파도 소리를 자장가 삼아 민박방에서 푹 잤다.', 35) },
      { label: '발 씻기', sub: '10분 · 모래 털어내기', price: 0, run: () => fade(() => { G.minutes += 10; say('수돗가에서 모래 묻은 발을 씻었다.' + calmMsg(relax(1)), 2); }) },
    ])]
  : ['발 씻기', () => fade(() => { G.minutes += 10; say('수돗가에서 모래 묻은 발을 씻었다.' + calmMsg(relax(1)), 2); })];
PLACE_ACT.build.lguard = () => ['안전요원에게 묻기', () => {
  const h = G.minutes / 60, ok = h >= 9 && h < 18;
  choose('안전요원 망루', [
    { label: '바다에서 수영하기', sub: ok ? '30분 · 스태미나 -20 · 스트레스가 풀린다' : '입수 시간 09~18시', price: 0, run: () => (!ok ? say('지금은 입수 금지 시간이다. 빨간 깃발이 올라가 있다.', 3) : G.sta < 20 ? say('너무 지쳐서 들어가면 위험하다.', 2.5) : fade(() => { G.minutes += 30; G.sta -= 20; say('파도를 타며 실컷 헤엄쳤다.' + calmMsg(relax(10)), 3); })) },
    { label: '이야기 나누기', sub: '안전요원', price: 0, run: () => dialog('안전요원', ['깃발 색만 잘 보고 들어가세요. 초록이면 오케이, 빨간색이면 절대 금지!', '부표 줄 밖은 생각보다 물살이 확 세져요. 괜히 객기 부리다 끌려 나가는 분 많아요.', '해 지고 방파제 테트라포드 쪽도 미끄러우니까 조심하시고요.']) },
  ]);
}];
PLACE_ACT.build.hut = () => ['포차에 앉기', () => openShop('clam')];
PLACE_ACT.prop.scope = ['망원경 보기 ₩500', () => { if (G.money < 500) return say('동전이 없다.'); G.money -= 500; dialog('', ['오백 원을 넣자 철컥 소리와 함께 렌즈가 열린다.', '만 건너편 바람곶 원전의 하얀 돔 두 개가 제법 또렷하다.', '빨간 등대 너머 수평선 쪽엔 고깃배 몇 척이 점처럼 떠 있다.']); }];
PLACE_ACT.prop.white_alter = ['하얀 치어에게 말 걸기', () => {
  G.quests = G.quests || {};
  const st = G.quests.q_plant;
  if (st === 'done') return dialog('하얀 치어', ['이야~ 덕분에 바닷물이 한결 시원해졌어!', '덕분에 모래사장 낮잠 퀄리티가 수직 상승했달까~ 종종 놀러 와!']);
  if (st === 'sabotaged') {
    G.quests.q_plant = 'done'; G.money += 4500000; addStress(-15);
    return dialog('하얀 치어', ['오오!! 방금 저 건너편 원전 냉각탑 김이 딱 멈췄어!! 진짜 해냈구나!', '멜트다운 안 나게 안전 차단기만 싹 내렸지? 역시 믿을 만하네~', '약속한 보수 ₩4,500,000 바로 계좌로 쐈어! 바다를 지켜 줘서 고마워!']);
  }
  if (st === 'active') return dialog('하얀 치어', ['바람곶 원전은 고속도로 끝쪽이야. 낮 9시~18시에 견학으로 들어가면 돼.', '안쪽에 무장 경비들이 순찰 돌고 있을 거니까 제압하고, 주제어실 콘솔에서 안전 차단 밸브만 내려 줘!', '절대 원자로 본체는 건드리지 마! 바다가 망가지면 안 되니까.']);
  choose('하얀 치어', [
    { label: '무슨 고민 있어 보여 (이야기 듣기)', sub: '저 건너편 원전과 바다에 얽힌 사정 듣기', price: 0, run: () => dialog('하얀 치어', [
      '후아... 저 만 건너편 하얀 돔 두 개 보이지? 바람곶 원자력발전소야.',
      '나 원래 이 앞바다에서 살던 바다 수인이거든. 저기 온배수 때문에 바닷물이 미지근해지고 고기도 다 도망갈 거라고, 짓기 전에 반대 시위까지 나갔었어.',
      '근데 결국 그냥 지어 버린 거 있지? 가동 시작하고부터 모래사장 앞바다 수온이 확 올라서 낮잠도 예전 같지가 않아.',
      '그렇다고 원자로 본체를 터뜨리면 바다까지 싹 다 망가져 버리잖아. 멜트다운은 절대 안 되고... 주제어실 콘솔의 안전 차단 밸브만 망가뜨려서 가동만 딱 멈춰 줬으면 좋겠어.',
      '고속도로 끝 원전 정문으로 낮 9시~18시에 견학 출입증 받고 들어갈 수 있는데, 안쪽에 무장 경비가 순찰 돌고 있대. 꽤 위험한 일이라서 해 주면 보수 ₩4,500,000 바로 쏠게. 어때, 맡아 볼래?',
    ], () => choose('바람곶 원전 사보타주 의뢰를 수락할까?', [
      { label: '수락한다 ("안전하게 가동만 멈춰 올게")', sub: '보수 ₩4,500,000 · 내부 경비 제압 → 주제어실 안전 차단기 트립', price: 0, run: () => {
        G.quests.q_plant = 'active';
        dialog('하얀 치어', ['오, 진짜?! 말 통하네~ 고마워!', '내부 무장 경비가 있으니까 장비랑 전투 준비 단단히 챙겨서 들어가. 원자로 본체는 절대 건드리지 말고 안전 차단기만!']);
      } },
      { label: '좀 더 생각해 볼게 (보류)', sub: '나중에 다시 말 걸기', price: 0, run: () => say('하얀 치어: "응, 무리하진 마~ 난 늘 여기 모래사장에 누워 있으니까 마음 바뀌면 또 와."', 3.5) },
    ])) },
    { label: '바다 구경하다 간다', sub: '잡담', price: 0, run: () => dialog('하얀 치어', ['오늘 파도 소리 좋지? 저 건너편 원전만 없으면 완벽한 해변인데 말야.']) },
  ]);
}];
const PLACE_ITEMS = {
  icecream: { cat: 'use', icon: 'cup', name: '아이스크림', price: 1500, hp: 5, sta: 12, color: '#f0d8e0', desc: '딸기 맛 콘. 녹기 전에 먹자.' },
  clamgrill: { cat: 'use', icon: 'plate', name: '조개구이 한 판', price: 30000, hp: 70, color: '#c8a070', desc: '가리비, 키조개, 백합. 치즈를 올려 굽는다.' },
};
const PLACE_SHOPS = {
  beachshop: { title: '바닷가 매점', items: ['icecream', 'drink', 'ramen'] },
  clam: { title: '조개구이 포차', items: ['clamgrill', 'ramyeon'], eat: true },
};
