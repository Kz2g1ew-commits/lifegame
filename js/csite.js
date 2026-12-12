'use strict';
// ================= 초아 2구역 재개발 현장 (12-11) =================
// Inside the hoarding of the town's redevelopment site. Entered only by taking a day job at the 현장 사무소 in town
// (work.js siteMenu); walking off the left edge goes back out to the office. Left to right: the gate, the material
// yard (cement pallets, rebar racks), the haul road on steel plates past an excavator and the foreman's container,
// and the concrete frame being built, with the hoist cage where loads are dropped.
AREAS.csite = {
  id: 'csite', name: '초아 2구역 재개발 현장', w: 3800, far: 'city', refl: 0.03, noCar: true, workStress: 3, // noise and dust: +3 stress an hour just being here (main.js)
  exits: { left: { area: 'town', x: 58240 } },
  pal: { // packed dirt and gravel
    dusk: { ground: [[0, '#9a8468'], [0.25, '#7a6852'], [0.7, '#4e4438'], [1, '#2a2622']] },
    night: { ground: [[0, '#5e6470'], [0.25, '#4a505e'], [0.7, '#323846'], [1, '#1c202a']] },
  },
  segments: [
    { id: 'cgate', name: '현장 출입구', x0: 0, x1: 600, color: '#5a7aa8', back: 'hoardback' },
    { id: 'cyard', name: '자재 야적장', x0: 600, x1: 1500, color: '#a88a48', back: 'hoardback' },
    { id: 'chaul', name: '작업로', x0: 1500, x1: 2700, color: '#8a7a6a', back: 'haulback' },
    { id: 'cframe', name: '신축 골조', x0: 2700, x1: 3800, color: '#7a8094', back: 'hoardback' },
  ],
  buildings: [
    { id: 'foreman', kind: 'foreman', x: 1700, w: 240, name: '반장 컨테이너', door: 1860 },
    { id: 'skel', kind: 'skel', x: 2820, w: 900, name: '신축 골조' },
  ],
  props: [
    { kind: 'cgate', x: 160 }, { kind: 'hatrack', x: 330 }, { kind: 'rules', x: 470 },
    { kind: 'worklight', x: 610 }, { kind: 'matpile', x: 830, mat: 'rebar' }, { kind: 'matpile', x: 1300, mat: 'cement' }, // rebar sits farther from the hoist
    { kind: 'ptoilet', x: 1580 }, { kind: 'excavator', x: 2250 }, { kind: 'worklight', x: 2640 },
    { kind: 'hoist', x: 3400 },
  ],
};
AREAS.csite.ground = (c, cam, st, P) => {
  // packed site soil: the fence's concrete footing along the back, broad tonal patches, tyre tracks, gravel in small
  // clusters (bigger toward the viewer), a few timber offcuts; steel deck plates over the haul road; wet patches.
  const dirtD = nk(P, '#5e4c3a', '#262a34'), dirtL = nk(P, '#b09878', '#4a5060'), stone = [nk(P, '#a8a090', '#5a6070'), nk(P, '#8a8478', '#464c5a'), nk(P, '#c4bcac', '#6a7080')];
  const vis = (x0, x1) => [Math.max(0, x0 - cam), Math.min(W, x1 - cam)];
  const [A, B] = vis(0, WORLD_W);
  R(c, A, GY, B - A, 7, nk(P, '#8a8c90', '#3a3e4a')); R(c, A, GY + 7, B - A, 3, 'rgba(20,14,8,0.28)'); // footing
  c.save(); c.beginPath(); c.rect(A, GY + 10, B - A, H - GY - 10); c.clip();
  for (let k = 0; k < 40; k++) { const x = hash01(k + 3100) * WORLD_W - cam; if (x < -260 || x > W + 260) continue; // tonal patches
    const y = GY + 30 + hash01(k + 3110) * 150, rw = 120 + hash01(k + 3120) * 160, col = hash01(k + 3130) < 0.5 ? dirtD : dirtL;
    c.globalAlpha = 0.03; for (const f of [1, 0.72, 0.45]) E(c, x, y, rw * f, rw * 0.12 * f, col); }
  c.globalAlpha = 1;
  for (const [ty, tw] of [[GY + 52, 12], [GY + 72, 12], [GY + 150, 16], [GY + 174, 16]]) { // two vehicle tracks, tread marks
    R(c, A, ty, B - A, tw, rgba(dirtD, 0.14));
    for (let u = Math.floor((A + cam) / 16) * 16; u < B + cam; u += 16) R(c, u - cam, ty + 2, 6, tw - 4, rgba(dirtD, 0.1));
  }
  for (let k = 0; k < 120; k++) { // gravel clusters
    const x = hash01(k + 3200) * WORLD_W - cam; if (x < -20 || x > W + 20) continue;
    const t = hash01(k + 3210), y = GY + 16 + t * t * 170, sz = 0.6 + t * 0.9; c.globalAlpha = 0.75;
    for (let q = 0; q < 5; q++) E(c, x + (hash01(k * 7 + q) - 0.5) * 22 * sz, y + (hash01(k * 11 + q) - 0.5) * 5 * sz, (1.2 + hash01(k * 13 + q) * 1.6) * sz, (0.7 + hash01(k * 17 + q) * 0.6) * sz, stone[(k + q) % 3]);
  }
  c.globalAlpha = 1;
  for (const [px, py, a] of [[520, GY + 120, -0.2], [1720, GY + 160, 0.15], [2560, GY + 140, -0.1], [3720, GY + 110, 0.25]]) { const x = px - cam; if (x < -60 || x > W + 60) continue; // timber offcuts
    c.save(); c.translate(x, py); c.rotate(a); R(c, -26, -3, 52, 6, nk(P, '#9a7a52', '#4a4440')); R(c, -26, -3, 52, 1.5, rgba('#ffffff', 0.1)); c.restore(); }
  c.restore();
  // deck plates over the haul road: three rows (the far row thinner), a plate per 240px, seams, tread pattern, rust
  const hs = SEGMENTS.find(q => q.id === 'chaul');
  if (hs) { const [a, b] = vis(hs.x0, hs.x1);
    if (b > a) { c.save(); c.beginPath(); c.rect(a, GY + 18, b - a, 118); c.clip();
      const rows = [[GY + 20, 30], [GY + 52, 38], [GY + 92, 44]];
      rows.forEach(([ry, rh], ri) => { const off = ri % 2 ? 120 : 0;
        for (let u = Math.floor((a + cam - off) / 240) * 240 + off; u < b + cam; u += 240) { const x = u - cam, h0 = hash01(u * 0.37 + ri);
          R(c, x + 1, ry, 238, rh - 2, okMix(nk(P, '#767a80', '#3a3f4c'), nk(P, '#5a5e66', '#2a2e3a'), h0 * 0.6));
          for (let tx = 8; tx < 232; tx += 14) for (let tyy = 5; tyy < rh - 6; tyy += 9) R(c, x + tx + ((tyy / 9) % 2) * 7, ry + tyy, 5, 1.2, rgba(nk(P, '#2a2e36', '#14161e'), 0.22));
          R(c, x + 1, ry, 238, 1.5, rgba('#ffffff', 0.1)); R(c, x + 1, ry + rh - 3, 238, 2, 'rgba(0,0,10,0.3)');
          if (h0 > 0.55) { c.globalAlpha = 0.16; E(c, x + 40 + h0 * 150, ry + rh / 2, 26, rh * 0.3, nk(P, '#8a4a2a', '#3a2a28')); c.globalAlpha = 1; }
        } });
      c.restore(); R(c, a, GY + 136, b - a, 3, 'rgba(20,14,8,0.3)');
      for (const ex of [hs.x0, hs.x1]) { const x = ex - cam; if (x > -4 && x < W + 4) R(c, x - 2, GY + 18, 4, 118, 'rgba(20,14,8,0.35)'); } }
  }
  for (const [px, py, s0] of [[1100, GY + 150, 1], [2050, GY + 162, 0.8], [3150, GY + 140, 1.1]]) { const x = px - cam; if (x < -120 || x > W + 120) continue; // puddles: wet rim, sky in the water
    const blob = col => { c.fillStyle = col; c.beginPath(); c.ellipse(x, py, 54 * s0, 8 * s0, 0, 0, 7); c.ellipse(x + 34 * s0, py + 3, 30 * s0, 6 * s0, 0, 0, 7); c.ellipse(x - 30 * s0, py - 2, 26 * s0, 5 * s0, 0, 0, 7); c.fill(); };
    c.save(); c.translate(0, 2); c.scale(1, 1); blob(rgba(dirtD, 0.35)); c.restore();
    blob(nk(P, '#7a8ca0', '#2a3448')); c.globalAlpha = 0.5; E(c, x - 10 * s0, py - 1, 22 * s0, 1.6, nk(P, '#c8d4e0', '#5a6880')); c.globalAlpha = 1; }
};
// inside face of the fence: steel sheet panels with fine ribs, H-beam posts every 240px with a raking brace to a
// concrete block, two pipe rails, grime splashed up from the ground, a safety banner now and then
SEG_BACK.hoardback = (c, s, cam, st, P) => {
  const [X, a, b] = segSpan(s, cam); if (b <= a) return;
  const top = GY - 128, pn = nk(P, '#a4aab4', '#40465a'), pd = nk(P, '#868c98', '#2e3446'), post = nk(P, '#4e525c', '#1e2230'), pipe = nk(P, '#9a9ea8', '#4a5062');
  R(c, a, top, b - a, GY - top, vg(c, top, GY, [[0, pn], [0.75, pd], [1, okMix(pd, nk(P, '#6a5440', '#2a2626'), 0.6)]]));
  for (let u = Math.floor((a + cam) / 8) * 8; u < b + cam; u += 8) R(c, u - cam, top + 2, 1, GY - top - 2, 'rgba(0,0,20,0.07)'); // ribs
  for (let u = Math.floor((a + cam) / 120) * 120; u < b + cam; u += 120) R(c, u - cam, top, 2, GY - top, 'rgba(0,0,20,0.18)'); // panel joints
  R(c, a, top - 3, b - a, 5, post);
  for (const ry of [top + 34, GY - 44]) { R(c, a, ry, b - a, 6, pipe); R(c, a, ry, b - a, 1.5, rgba('#ffffff', 0.18)); R(c, a, ry + 5, b - a, 1.5, 'rgba(0,0,20,0.3)'); }
  for (let u = Math.floor((a + cam) / 240) * 240; u < b + cam + 120; u += 240) { const x = u - cam;
    R(c, x - 5, top - 6, 10, GY - top + 6, post); R(c, x - 5, top - 6, 2, GY - top + 6, rgba('#ffffff', 0.1)); R(c, x + 3, top - 6, 2, GY - top + 6, 'rgba(0,0,10,0.35)');
    if ((u / 240) % 2 === 0) { c.strokeStyle = post; c.lineWidth = 4; c.beginPath(); c.moveTo(x, top + 40); c.lineTo(x + 64, GY - 6); c.stroke();
      R(c, x + 52, GY - 14, 30, 14, nk(P, '#9a9ca0', '#3e424e')); R(c, x + 52, GY - 14, 30, 2, rgba('#ffffff', 0.12)); }
    if (u === 960 || u === 3360) { const bx = x + 70; R(c, bx, top + 46, 150, 40, nk(P, '#e8eae4', '#6a6e7a')); R(c, bx, top + 46, 6, 40, '#3a8a5a');
      E(c, bx + 26, top + 66, 9, 9, '#3a8a5a'); R(c, bx + 24, top + 59, 4, 14, '#eef2ea'); R(c, bx + 19, top + 64, 14, 4, '#eef2ea'); T(c, '안전제일', bx + 86, top + 67, 15, nk(P, '#2a5a3a', '#1e3a2a'), 800); }
  }
  for (let u = Math.floor((a + cam) / 30) * 30; u < b + cam; u += 30) { const h0 = hash01(u * 0.7); R(c, u - cam, GY - 10 - h0 * 16, 30, 10 + h0 * 16, rgba(nk(P, '#6a5440', '#262224'), 0.14)); } // grime
  const hx = 2410 - cam; if (hx > a - 420 && hx < b) siteBanner(c, hx, top + 2, 380, 40, P); // tied between two posts
};
// a cloth banner (현수막) tied to the fence at its corners: sags a little, a few soft folds, matte print
function siteBanner(c, x, y, w, h, P) {
  const cloth = nk(P, '#eeeae0', '#6e7080'), rope = nk(P, '#5a5a60', '#2a2c36'), sag = 4;
  c.strokeStyle = rope; c.lineWidth = 1.2; c.beginPath(); // ties to the posts at either end
  for (const [ax, ay, bx2, by2] of [[x - 10, y - 4, x + 2, y + 3], [x - 10, y + h + 6, x + 2, y + h - 3], [x + w + 10, y - 4, x + w - 2, y + 3], [x + w + 10, y + h + 6, x + w - 2, y + h - 3]]) { c.moveTo(ax, ay); c.lineTo(bx2, by2); }
  c.stroke();
  const pth = new Path2D(); pth.moveTo(x, y); pth.quadraticCurveTo(x + w / 2, y + sag, x + w, y); pth.lineTo(x + w, y + h); pth.quadraticCurveTo(x + w / 2, y + h + sag, x, y + h); pth.closePath();
  c.fillStyle = cloth; c.fill(pth); c.save(); c.clip(pth);
  for (const f of [0.18, 0.43, 0.71, 0.88]) R(c, x + w * f, y, 10, h + sag, 'rgba(0,0,20,0.05)'); // folds
  R(c, x, y + h - 2, w, 4, 'rgba(0,0,20,0.08)'); c.restore();
  for (const ex of [x + 3, x + w - 3]) for (const ey of [y + 3, y + h - 3]) E(c, ex, ey, 2, 2, nk(P, '#a8a8a8', '#4a4c56')); // grommets
  const cy2 = y + h / 2 + sag / 2 + 1, blue = nk(P, '#2a4a8a', '#1e2e50'), red = nk(P, '#b8352a', '#5a2a2e');
  const w1 = textW(c, '안전', 20, 800), w2 = textW(c, '쵸아쵸아쵸아', 20, 800), gap = 26, x0 = x + (w - w1 - gap - w2) / 2; // centred as one line
  T(c, '안전', x0, cy2, 20, blue, 800, 'left'); T(c, '쵸아쵸아쵸아', x0 + w1 + gap, cy2, 20, red, 800, 'left');
  R(c, x0 + w1 + gap / 2 - 1, cy2 - 8, 2, 16, rgba(blue, 0.4));
}
SEG_BACK.haulback = (c, s, cam, st, P) => { SEG_BACK.hoardback(c, s, cam, st, P); SEG_BACK.site(c, s, cam, st, P); }; // the tower crane from the street view
// the frame under construction, seen from inside: open ground floor, columns, slab edges, formwork above
BUILD_ART.skel = (c, b, st, x) => {
  const P = { k: st.k }, floors = 6, fh = 62, top = GY - floors * fh - 10, col = nk(P, '#8a8e9a', '#3e4456'), slab = nk(P, '#a0a4ae', '#4a5062'), dark = nk(P, '#262a36', '#0e1220');
  R(c, x + 8, top, b.w - 16, GY - top, dark);
  for (let f = 1; f <= floors; f++) { const y = GY - f * fh; R(c, x, y, b.w, 10, slab); R(c, x, y + 10, b.w, 3, 'rgba(0,0,20,0.35)'); }
  for (let i = 0; i <= 8; i++) { const cx = x + 14 + i * ((b.w - 40) / 8); R(c, cx, top + 6, 12, GY - top - 6, vg(c, top, GY, [[0, col], [1, okMix(col, '#000010', 0.25)]])); for (let k = 0; k < 3; k++) R(c, cx + 2 + k * 4, top - 16, 1.5, 22, nk(P, '#6a5444', '#2e2a2e')); }
  R(c, x + 40, top - 24, b.w * 0.55, 24, nk(P, '#b08a5a', '#4a4040')); for (let xx = x + 40; xx < x + 40 + b.w * 0.55; xx += 22) R(c, xx, top - 24, 1.5, 24, 'rgba(0,0,20,0.25)'); // formwork on the top floor
  for (let k = 0; k < 5; k++) { const px = x + 80 + k * 150; R(c, px, GY - 54, 3, 54, nk(P, '#c8b070', '#5a5040')); R(c, px + 40, GY - 54, 3, 54, nk(P, '#c8b070', '#5a5040')); R(c, px - 4, GY - 56, 52, 4, nk(P, '#b08a5a', '#4a4040')); } // shoring props
  c.strokeStyle = nk(P, '#a8a8b4', '#4a4e60'); c.lineWidth = 1.5; c.beginPath(); // scaffold up the left face
  for (let i = 0; i < 4; i++) { c.moveTo(x - 60 + i * 20, top + 20); c.lineTo(x - 60 + i * 20, GY); }
  for (let y = top + 30; y < GY; y += 31) { c.moveTo(x - 62, y); c.lineTo(x, y); } c.stroke();
  for (let f = 0; f < 3; f++) if (LIT(400 + f, st.k, 0.5)) { const y = GY - (f + 2) * fh + 20; R(c, x + 200 + f * 200, y + 20, 20, 4, '#e8e0c8'); Lights.glow(x + 210 + f * 200, y + 22, 60, '#f0e0c0', 0.15); }
  R(c, x + b.w - 260, top + 10, 240, 280, rgba(nk(P, '#24504a', '#14302c'), 0.55)); for (let xx = x + b.w - 260; xx < x + b.w - 20; xx += 24) R(c, xx, top + 10, 1, 280, 'rgba(0,0,20,0.25)'); // safety net
};
BUILD_ART.foreman = (c, b, st, x) => { // a site office container on concrete blocks: ribbed walls in a steel frame, a window
  // with blinds, a steel door with steps and a small canopy, the day's work on a whiteboard
  const P = { k: st.k }, w = b.w, y0 = GY - 14, yT = y0 - 94, dx = x + (b.door - b.x);
  const wall = nk(P, '#d6d2c6', '#4a4e5c'), frame = nk(P, '#4e535e', '#1e2230'), dark = nk(P, '#262a34', '#10131c');
  for (const bx of [6, w / 2 - 14, w - 34]) { R(c, x + bx, y0, 28, 14, nk(P, '#9a9ca0', '#3a3e4a')); R(c, x + bx, y0, 28, 2, rgba('#ffffff', 0.1)); } // blocks
  R(c, x + 2, GY - 2, w - 4, 2, 'rgba(0,0,10,0.25)');
  R(c, x, yT, w, y0 - yT, wall);
  for (let xx = x + 10; xx < x + w - 8; xx += 6) R(c, xx, yT + 8, 1.2, y0 - yT - 16, 'rgba(0,0,20,0.08)'); // ribs
  R(c, x, yT + (y0 - yT) * 0.55, w, (y0 - yT) * 0.45, 'rgba(0,0,20,0.05)');
  R(c, x - 2, yT - 4, w + 4, 8, frame); R(c, x - 2, yT - 4, w + 4, 1.5, rgba('#ffffff', 0.12)); R(c, x - 2, y0 - 6, w + 4, 7, frame); // top and bottom rails
  for (const px of [x - 2, x + w - 6]) R(c, px, yT - 4, 8, y0 - yT + 5, frame); // corner posts
  // window: aluminium frame, blinds half down, warm light at night
  const wx = x + 22, wy = yT + 20, ww = 78, wh = 40;
  R(c, wx - 3, wy - 3, ww + 6, wh + 6, nk(P, '#b8bcc4', '#5a5e6a'));
  if (LIT(77, st.k, 0.9)) { R(c, wx, wy, ww, wh, nk(P, '#e8dcc0', '#d8c090')); Lights.rect(wx, wy, ww, wh, '#f0d8a8', 0.16); } else R(c, wx, wy, ww, wh, nk(P, '#3a4a60', '#141a2c'));
  for (let k = 0; k < 6; k++) R(c, wx, wy + k * 3.4, ww, 2.2, nk(P, '#c8c4b8', '#6a6a70')); // blinds
  R(c, wx + ww / 2 - 1, wy, 2, wh, nk(P, '#b8bcc4', '#5a5e6a')); R(c, wx - 5, wy + wh + 3, ww + 10, 3, nk(P, '#a8acb4', '#4a4e5a'));
  // steel door with a small window, lever, canopy, two-step stair
  R(c, dx - 21, y0 - 80, 42, 80, frame); R(c, dx - 18, y0 - 77, 36, 77, nk(P, '#8a96a6', '#363c4c'));
  R(c, dx - 12, y0 - 70, 24, 18, nk(P, '#3a4a60', '#141a2c')); R(c, dx - 12, y0 - 70, 24, 1.5, rgba('#ffffff', 0.15));
  R(c, dx + 9, y0 - 40, 7, 2.5, nk(P, '#d0d4d8', '#7a7e88')); R(c, dx - 18, y0 - 77, 36, 1.5, rgba('#ffffff', 0.1));
  PG(c, [dx - 30, y0 - 90, dx + 30, y0 - 90, dx + 26, y0 - 82, dx - 26, y0 - 82], nk(P, '#7a7e88', '#2e3240'));
  for (const [sy, sw] of [[y0, 50], [y0 + 7, 58]]) { R(c, dx - sw / 2, sy, sw, 3, nk(P, '#8a8e96', '#3a3e48')); R(c, dx - sw / 2, sy + 3, sw, 4, rgba(dark, 0.6)); }
  R(c, dx - 29, y0, 2.5, 14, frame); R(c, dx + 27, y0, 2.5, 14, frame);
  // whiteboard with the day's work, right of the door
  const bx = dx + 30, by = yT + 18; R(c, bx, by, 52, 46, nk(P, '#9aa0a8', '#40444e')); R(c, bx + 2, by + 2, 48, 42, nk(P, '#f2f2ee', '#80828c'));
  T(c, '오늘 작업', bx + 26, by + 11, 8.5, '#2a3a6a', 800); T(c, '자재 양중', bx + 26, by + 24, 8.5, '#3a3a3a', 600); T(c, '~14:00', bx + 26, by + 36, 8.5, '#b8352a', 700);
  for (let k = 0; k < 3; k++) R(c, x + w - 22, yT + 10 + k * 5, 14, 2, rgba(dark, 0.5)); // vent
  sign(c, x + w / 2 - 70, yT - 30, 140, 22, b.name, 'navy', 12);
};
// gate (the way back out), the safety rules board, portable toilets, a parked excavator
PROP_ART.cgate = (c, x, p, st) => { const P = st.P, f = nk(P, '#3a6aa8', '#1e2e50');
  R(c, x - 90, GY - 150, 10, 150, f); R(c, x + 80, GY - 150, 10, 150, f); R(c, x - 90, GY - 156, 180, 14, f);
  RR(c, x - 56, GY - 178, 112, 22, 3, '#1d2b44'); R(c, x - 56, GY - 158, 112, 2, '#e2b23c');
  T(c, '← 현장 출입구', x, GY - 167, 11, '#f2f4fa', 800);
  c.strokeStyle = rgba(nk(P, '#c8ccd4', '#5a6076'), 0.7); c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 6; k++) { c.moveTo(x - 80 + k * 32, GY - 142); c.lineTo(x - 80 + k * 32, GY); } c.stroke(); };
PROP_ART.rules = (c, x, p, st) => { const P = st.P;
  R(c, x - 3, GY - 90, 4, 90, nk(P, '#5a5a62', '#2a2a32')); R(c, x - 50, GY - 170, 100, 84, nk(P, '#e8e4d8', '#6a6e80')); R(c, x - 50, GY - 170, 100, 16, '#2a5a9a');
  T(c, '안전 수칙', x, GY - 162, 10, '#f2f2ee', 800); ['안전모 착용', '자재 위 걷지 않기', '양중 구역 접근 주의', '14시 작업 종료'].forEach((t, i) => T(c, t, x, GY - 140 + i * 13, 8.5, '#2a2a3a', 600)); };
PROP_ART.ptoilet = (c, x, p, st) => { const P = st.P;
  for (const dx of [-30, 30]) { const b = nk(P, '#3a6ab0', '#1e3050'); RR(c, x + dx - 26, GY - 120, 52, 120, 4, b); R(c, x + dx - 26, GY - 124, 52, 8, nk(P, '#e8e8e8', '#6a6e80')); R(c, x + dx - 18, GY - 108, 36, 100, 'rgba(0,0,20,0.15)'); R(c, x + dx + 10, GY - 64, 4, 10, '#c8c8c0'); } };
PROP_ART.excavator = (c, x, p, st) => { // 굴착기, boom out to the left, bucket resting on the ground
  const P = st.P, yel = nk(P, '#d8a42c', '#5e5030'), yelD = nk(P, '#a87c1e', '#423a26'), blk = nk(P, '#2a2a2e', '#121318'), stl = nk(P, '#4a4c52', '#1e2026');
  const gl = nk(P, '#4a5a6c', '#18202e'), chrome = nk(P, '#c8ccd0', '#6a6e78'), G0 = GY;
  // undercarriage: track loop with grousers, idler and sprocket, rollers
  RR(c, x - 112, G0 - 36, 224, 36, 18, blk);
  for (let u = -100; u <= 100; u += 10) { R(c, x + u, G0 - 36, 4, 4, stl); R(c, x + u, G0 - 4, 4, 4, stl); }
  RR(c, x - 96, G0 - 28, 192, 20, 10, stl);
  E(c, x - 92, G0 - 18, 13, 13, nk(P, '#5a5c62', '#26282e')); E(c, x - 92, G0 - 18, 5, 5, blk); // idler
  E(c, x + 92, G0 - 18, 14, 14, nk(P, '#5a5c62', '#26282e')); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; E(c, x + 92 + Math.cos(a) * 12, G0 - 18 + Math.sin(a) * 12, 2.5, 2.5, blk); } E(c, x + 92, G0 - 18, 5, 5, blk); // sprocket
  for (let k = 0; k < 5; k++) E(c, x - 56 + k * 28, G0 - 12, 6, 6, nk(P, '#4a4c52', '#1e2026'));
  R(c, x - 40, G0 - 46, 80, 10, blk); // slewing ring
  // boom (bent), arm, cylinders, bucket: drawn before the house so the cab on our side covers the boom foot
  const foot = [x - 14, G0 - 92], knee = [x - 104, G0 - 210], tip = [x - 160, G0 - 182], wrist = [x - 196, G0 - 52];
  const limb = (pts, wd) => { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = yelD; c.lineWidth = wd + 4; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); c.strokeStyle = yel; c.lineWidth = wd; c.stroke(); };
  const cyl = (a, b2, f) => { const mx = a[0] + (b2[0] - a[0]) * f, my = a[1] + (b2[1] - a[1]) * f; c.lineCap = 'round'; c.strokeStyle = blk; c.lineWidth = 9; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(mx, my); c.stroke(); c.strokeStyle = chrome; c.lineWidth = 4; c.beginPath(); c.moveTo(mx, my); c.lineTo(b2[0], b2[1]); c.stroke(); };
  cyl([x - 34, G0 - 64], [x - 74, G0 - 168], 0.55); // boom lift
  limb([foot, knee, tip], 20);
  cyl([knee[0] + 4, knee[1] - 14], [tip[0] - 6, tip[1] - 26], 0.55); // arm cylinder over the knee
  limb([[tip[0] + 2, tip[1] - 26], tip, wrist], 13);
  cyl([tip[0] - 4, tip[1] + 10], [wrist[0] + 10, wrist[1] - 18], 0.6); // bucket cylinder along the arm
  for (const [px, py] of [foot, knee, tip, wrist]) { E(c, px, py, 4.5, 4.5, blk); E(c, px, py, 2, 2, chrome); } // pins
  const bk = [[wrist[0] + 14, wrist[1] - 6], [wrist[0] - 6, wrist[1] - 12], [wrist[0] - 30, wrist[1] + 6], [wrist[0] - 34, G0 - 6], [wrist[0] - 14, G0 - 2], [wrist[0] + 14, G0 - 10]];
  PG(c, bk.flat(), stl); PG(c, [bk[0][0], bk[0][1], bk[1][0], bk[1][1], bk[2][0], bk[2][1], bk[2][0] + 8, bk[2][1] + 4, bk[0][0] - 4, bk[0][1] + 8], rgba(yelD, 0.9));
  for (let k = 0; k < 4; k++) PG(c, [wrist[0] - 30 + k * 11, G0 - 4, wrist[0] - 24 + k * 11, G0 - 4, wrist[0] - 28 + k * 11, G0 + 1], nk(P, '#7a7c80', '#2e3036')); // teeth
  // upper house: engine hood, rounded counterweight at the back, cab at the front left
  PG(c, [x - 56, G0 - 46, x + 96, G0 - 46, x + 104, G0 - 62, x + 104, G0 - 92, x + 88, G0 - 104, x - 20, G0 - 104, x - 20, G0 - 100, x - 56, G0 - 100], yel);
  R(c, x - 56, G0 - 58, 160, 12, yelD); // lower skirt in shade
  for (let k = 0; k < 6; k++) { const sx = x + 74 + k * 4; R(c, sx, G0 - 60, 2, 12, k % 2 ? blk : yel); } // warning stripes
  for (let k = 0; k < 5; k++) R(c, x + 10 + k * 9, G0 - 98, 5, 12, rgba(blk, 0.6)); // hood louvres
  R(c, x + 62, G0 - 122, 5, 20, blk); R(c, x + 60, G0 - 124, 9, 3, blk); // exhaust
  R(c, x + 2, G0 - 108, 70, 3, nk(P, '#e8e4d8', '#6a6a70')); // handrail
  T(c, 'CYOA', x + 50, G0 - 74, 13, blk, 800);
  // cab: frame, tinted glass with a slanted front, wiper, mirror
  PG(c, [x - 76, G0 - 46, x - 18, G0 - 46, x - 18, G0 - 152, x - 60, G0 - 152, x - 76, G0 - 128], yelD);
  PG(c, [x - 71, G0 - 102, x - 24, G0 - 102, x - 24, G0 - 146, x - 58, G0 - 146, x - 71, G0 - 126], gl);
  R(c, x - 50, G0 - 146, 3, 44, yelD); R(c, x - 72, G0 - 102, 50, 3, yelD); R(c, x - 46, G0 - 140, 18, 1.5, rgba('#ffffff', 0.12));
  R(c, x - 64, G0 - 86, 40, 2, rgba(blk, 0.4)); R(c, x - 22, G0 - 82, 3, 6, blk); // door seam, handle
  R(c, x - 80, G0 - 150, 3, 16, blk); RR(c, x - 86, G0 - 154, 9, 12, 2, blk); // mirror
};
PROP_ART.matpile = (c, x, p, st) => {
  const P = st.P, dk = nk(P, '#8a8270', '#44444e');
  R(c, x - 70, GY - 8, 140, 8, nk(P, '#8a6a44', '#3a3230')); for (let i = 0; i < 5; i++) R(c, x - 66 + i * 32, GY - 8, 10, 8, nk(P, '#6a5034', '#2a2424'));
  if (p.mat === 'rebar') { // racks of bars on timber bearers
    for (const rx of [-60, 0, 60]) { R(c, x + rx - 3, GY - 70, 6, 62, nk(P, '#5a5a62', '#26262e')); }
    for (let l = 0; l < 3; l++) for (let k = 0; k < 7; k++) R(c, x - 110, GY - 20 - l * 22 - k * 2.4, 220, 1.8, nk(P, k % 2 ? '#7a4a34' : '#6a3e2c', '#3a2a28'));
  } else for (let r = 0; r < 5; r++) for (let i = 0; i < 4 - (r === 4 ? 1 : 0); i++) { // stacked cement bags
    const bx = x - 66 + i * 34 + (r % 2) * 8 + (r === 4 ? 12 : 0), by = GY - 8 - (r + 1) * 14;
    RR(c, bx, by, 32, 14, 4, nk(P, '#c8c0ae', '#6a6a72')); R(c, bx + 4, by + 5, 24, 3, dk); R(c, bx + 2, by + 1, 28, 1.5, 'rgba(255,255,255,0.12)');
  }
  sign(c, x - 42, GY - (p.mat === 'rebar' ? 118 : 112), 84, 22, p.mat === 'rebar' ? '철근' : '시멘트', 'navy', 12);
};
PROP_ART.hoist = (c, x, p, st) => {
  const P = st.P, y0 = nk(P, '#d8a830', '#6a5a2a'), dk = nk(P, '#2a2a30', '#141418');
  R(c, x - 46, GY - 360, 6, 360, y0); R(c, x + 40, GY - 360, 6, 360, y0);
  c.strokeStyle = y0; c.lineWidth = 1.5; c.beginPath(); for (let yy = GY - 360; yy < GY - 98; yy += 24) { c.moveTo(x - 40, yy); c.lineTo(x + 40, yy + 24); } c.stroke();
  R(c, x - 50, GY - 84, 100, 84, rgba(dk, 0.75)); c.lineWidth = 2; c.strokeRect(x - 50, GY - 84, 100, 84);
  for (let i = 0; i < 8; i++) R(c, x - 50 + i * 12.5, GY - 6, 6.25, 6, i % 2 ? y0 : dk);
  sign(c, x - 40, GY - 112, 80, 22, '호이스트', 'navy', 12);
};
PROP_REACH.matpile = 140; PROP_REACH.hoist = 80; PROP_REACH.excavator = 240; PROP_REACH.cgate = 110; PROP_REACH.ptoilet = 70;
PLACE_ACT.prop.cgate = ['현장 밖으로', () => travel('town', 58240, 0, G.site.on ? '현장 밖으로 나왔다. 일은 14시까지, 사무소로 다시 들어갈 수 있다.' : '현장 밖으로 나왔다.')];

// hard hat rack inside the gate: pick one up and it goes on the head (the old hat is kept aside); it comes off by
// itself when the day's work ends or you leave the site (work.js hardhatOff)
PLACE_ACT.prop.hatrack = () => (G.equip.head === 'hardhat' ? ['안전모 벗어 두기', () => { hardhatOff(); say('안전모를 선반에 걸어 두었다.', 2); }]
  : ['안전모 쓰기', () => { G.site.prevHead = G.equip.head || null; G.equip.head = 'hardhat'; say('안전모를 쓰고 턱끈을 조였다.' + (G.site.on ? '' : ' 오늘 일은 없지만.'), 2.5); }]);
PROP_REACH.hatrack = 60;
PROP_ART.hatrack = (c, x, p, st) => { // a steel rack: two rows of pegs, hard hats on them, a small label
  const P = st.P, frame = nk(P, '#5a5e68', '#22262f'), hats = [nk(P, '#e8b42c', '#6a5830'), nk(P, '#e8e6e0', '#6e7080'), nk(P, '#e8b42c', '#6a5830')];
  R(c, x - 36, GY - 110, 4, 110, frame); R(c, x + 32, GY - 110, 4, 110, frame); R(c, x - 40, GY - 4, 80, 4, frame);
  for (const [ry, n] of [[GY - 92, 3], [GY - 56, 3]]) { R(c, x - 36, ry, 72, 4, frame);
    for (let k = 0; k < n; k++) { if (ry > GY - 60 && k === 1 && G.equip.head === 'hardhat') continue; // the one you took
      const hx = x - 22 + k * 22, col = hats[(k + (ry > GY - 60 ? 1 : 0)) % 3];
      c.beginPath(); c.ellipse(hx, ry - 1, 10, 10, 0, Math.PI, 0); c.fillStyle = col; c.fill(); R(c, hx - 12, ry - 2, 24, 3, okMix(col, '#000010', 0.25)); R(c, hx - 1, ry - 11, 2, 9, rgba('#ffffff', 0.18)); } }
  sign(c, x - 30, GY - 134, 60, 20, '안전모', 'navy', 11);
};
