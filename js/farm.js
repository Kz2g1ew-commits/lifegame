'use strict';
// 들녘마을: farming village at the far end of the national road. Small station, fields with a plot for sale,
// greenhouses, farm supply store, village hall, an empty farmhouse, the reservoir.

AREAS.farm = {
  id: 'farm', name: '들녘마을', w: 22000, far: 'country', refl: 0.03,
  exits: { left: { area: 'highway', x: AREAS.highway.w - 240 } },
  pal: { // dirt road instead of wet paving
    dusk: { ground: [[0, '#a48c76'], [0.25, '#88725e'], [0.7, '#5a4a40'], [1, '#2e2622']], groundTint: ['#2a2040', 0.1, '#0a0818', 0.28] },
    night: { ground: [[0, '#7c8c90'], [0.25, '#64747a'], [0.7, '#404c56'], [1, '#242c38']] },
  },
  segments: [
    { id: 'entry', name: '마을 어귀', x0: 0, x1: 3000, color: '#8a9a5a', back: 'fields', gh: 700, fill: 'rural' },
    { id: 'fstation', name: '들녘역', x0: 3000, x1: 6000, color: '#2e8a8a', back: 'fields', gh: 1200, fill: 'rural' },
    { id: 'fields', name: '들녘 논밭', x0: 6000, x1: 14000, color: '#6a9a4a', back: 'fields', gh: 420, fill: 'farmland' },
    { id: 'village', name: '들녘 마을길', x0: 14000, x1: 19000, color: '#b8904a', back: 'fields', gh: 2000, fill: 'rural' },
    { id: 'reservoir', name: '들녘 저수지', x0: 19000, x1: 22000, color: '#3a6a9a', back: 'reservoir' },
  ],
  buildings: [
    { id: 'fstation', kind: 'fstation', x: 3600, w: 360, name: '들녘역', door: 3780, open: [5, 24], closedLabel: '운행 종료' },
    { id: 'frealty', kind: 'frealty', x: 4200, w: 250, name: '들녘 부동산', door: 4380, open: [9, 18] },
    { id: 'plot', kind: 'plot', x: 7200, w: 760, name: '매물 밭', door: 7580, flat: true },
    { id: 'barn', kind: 'barn', x: 12300, w: 700, name: '들녘 한우농장', door: 12600 },
    { id: 'greenhouse', kind: 'greenhouse', x: 10800, w: 560, name: '비닐하우스', door: 10840 },
    { id: 'coop', kind: 'coop', x: 14400, w: 420, name: '들녘 농협 농자재', door: 14600, open: [8, 18] },
    { id: 'vstore', kind: 'vstore', x: 15500, w: 300, name: '들녘상회', door: 15710, open: [7, 21] },
    { id: 'rclinic', kind: 'rclinic', x: 16260, w: 260, name: '들녘 보건지소', door: 16390 },
    { id: 'hall', kind: 'hall', x: 16600, w: 320, name: '들녘 마을회관', door: 16760 },
    { id: 'farmhouse', kind: 'farmhouse', x: 18000, w: 380, name: '빈 농가', door: 18190, sale: true },
  ],
  props: [{ kind: 'stone', x: 300 }, { kind: 'busstop', x: 760 }, { kind: 'bench', x: 20200 }],
};
(A => {
  for (let x = 200; x < A.w - 200; x += 500) A.props.push({ kind: 'pole', x, light: (x / 500 | 0) % 2 === 0, first: x === 200 });
  for (let x = 1100; x < A.w - 600; x += 1300 + Math.floor(hash01(x) * 1100)) A.props.push({ kind: 'ftree', x });
})(AREAS.farm);

// ---------- rural dummies: houses, small fields, greenhouses, sheds ----------
FILL_MIX.rural = [['rhouse', 0.42], ['field', 0.3], ['ghouse', 0.13], ['shed', 0.15]];
FILL_MIX.farmland = [['field', 0.55], ['ghouse', 0.3], ['shed', 0.15]];
Object.assign(FILL_W, { rhouse: [300, 140], field: [380, 420], ghouse: [380, 260], shed: [150, 70] });
// ---------- shared rural parts ----------
const ROOF_COL = ['#3e5a7a', '#6a3a3a', '#3a5a4a', '#4a4a5a', '#7a4a34'];
// pitched (hipped) roof seen from the street: tile courses, seams, ridge cap, fascia and gutter. Matte.
function pitchRoof(c, x0, x1, eave, ridge, inset, col) {
  const dk = okMix(col, '#000010', 0.35), lt = okMix(col, '#ffffff', 0.14);
  const shape = () => { c.beginPath(); c.moveTo(x0, eave); c.lineTo(x1, eave); c.lineTo(x1 - inset, ridge); c.lineTo(x0 + inset, ridge); c.closePath(); };
  shape(); c.fillStyle = vg(c, ridge, eave, [[0, okMix(col, '#ffffff', 0.06)], [1, col]]); c.fill();
  c.save(); shape(); c.clip();
  for (let y = ridge + 5; y < eave; y += 6) R(c, x0, y, x1 - x0, 1.5, rgba(dk, 0.5));           // tile courses
  for (let xx = x0 + 6; xx < x1; xx += 12) R(c, xx, ridge, 1, eave - ridge, rgba(lt, 0.16));   // seams
  c.restore();
  R(c, x0 + inset - 4, ridge - 5, x1 - x0 - inset * 2 + 8, 6, dk); R(c, x0 + inset - 4, ridge - 5, x1 - x0 - inset * 2 + 8, 1.5, rgba(lt, 0.45)); // ridge cap
  R(c, x0 - 2, eave, x1 - x0 + 4, 5, dk); R(c, x0 - 2, eave + 5, x1 - x0 + 4, 2, '#8a8e96');   // fascia, gutter
}
// plain rendered wall: gradient, corner shade, a few rain stains
function ruralWall(c, x, y, w, h, col, sd) {
  R(c, x, y, w, h, vg(c, y, y + h, okStops([[0, col], [1, okMix(col, '#2a2030', 0.35)]], 8)));
  for (let i = 0; i < 4; i++) { const sx = x + 8 + hash01(sd + i * 13) * (w - 20); R(c, sx, y + 6, 2 + hash01(sd + i * 5) * 4, 16 + hash01(sd + i * 7) * 40, 'rgba(30,26,20,0.08)'); }
  R(c, x, y, 3, h, 'rgba(0,0,20,0.2)'); R(c, x + w - 3, y, 3, h, 'rgba(0,0,20,0.2)');
}
// block yard wall with a coping and a steel double gate centred on gx; a red mailbox beside it
function yardWall(c, x, w, h, gx, gw, gateCol) {
  const y = GY - h;
  R(c, x, y, w, h, vg(c, y, GY, [[0, '#9a9284'], [1, '#6e675c']]));
  for (let r = 0, yy = y + 10; yy < GY; yy += 10, r++) { R(c, x, yy, w, 1, 'rgba(30,24,18,0.16)'); for (let xx = x + (r % 2) * 20; xx < x + w; xx += 40) R(c, xx, yy - 10, 1, 10, 'rgba(30,24,18,0.12)'); }
  R(c, x, GY - 6, w, 6, 'rgba(0,0,10,0.16)');                                                                          // damp line
  R(c, x - 4, y - 6, w + 8, 6, '#5a5660'); R(c, x - 4, y - 6, w + 8, 1.5, rgba('#c8c8d8', 0.25)); R(c, x - 4, y, w + 8, 2, 'rgba(0,0,16,0.25)'); // coping
  const gy = y - 12;
  Lights.cover(x - 4, y - 6, w + 8, h + 6); Lights.cover(gx - gw / 2 - 14, gy - 7, gw + 28, 7); // the wall, the gate and its posts hide what is behind
  for (const px of [gx - gw / 2 - 12, gx + gw / 2]) { R(c, px, gy - 2, 12, GY - gy + 2, '#8a8478'); R(c, px - 2, gy - 7, 16, 5, '#5a5660'); R(c, px, gy - 2, 2, GY - gy + 2, 'rgba(255,255,255,0.08)'); }
  R(c, gx - gw / 2, gy, gw, GY - gy, okMix(gateCol, '#000010', 0.4));
  for (const hx of [gx - gw / 2 + 2, gx + 1]) {
    const lw = gw / 2 - 3;
    R(c, hx, gy + 2, lw, GY - gy - 2, gateCol); R(c, hx + 3, gy + 5, lw - 6, 12, okMix(gateCol, '#ffffff', 0.1));
    for (let bx = hx + 4; bx < hx + lw - 3; bx += 5) R(c, bx, gy + 21, 1.5, GY - gy - 27, okMix(gateCol, '#000010', 0.35));
    R(c, hx, GY - 6, lw, 2, okMix(gateCol, '#000010', 0.3));
  }
  R(c, gx - 4, gy + (GY - gy) * 0.45, 3, 8, '#d8d0b8');                                                                // latch
  const mx = gx + gw / 2 + 18; if (mx + 18 < x + w) { R(c, mx, y + 8, 16, 12, '#b84a3a'); R(c, mx, y + 8, 16, 3, '#8a3a2e'); }   // mailbox
}
// a one- or two-storey farm village house behind its yard wall
function ruralHouse(c, x, w, st, sd, o) {
  const h = o.h, top = GY - h, bx = x + 22, bw = w - 44, two = o.two, p = o.empty ? 0 : 0.6;
  const look = { frame: pickOf(['#b8bcc8', '#8a90a4', '#6a5040'], sd + 2), kind: pickOf(['slide', 'slide', 'casement', 'guard'], sd + 4), lintel: false };
  const cols = Math.max(1, Math.floor((bw - 28) / 96));
  ruralWall(c, bx, top, bw, h, o.wall, sd);
  if (two) {
    R(c, bx - 4, top - 8, bw + 8, 8, okMix(o.wall, '#000010', 0.25)); R(c, bx - 4, top - 8, bw + 8, 1.5, rgba('#d8d8e8', 0.25)); // parapet
    R(c, bx, top - 24, bw, 2, '#8a8e98'); for (let px = bx + 2; px < bx + bw; px += 18) R(c, px, top - 24, 2, 16, '#7a7e88'); // roof rail
    if (hash01(sd + 31) < 0.7) { const tx = bx + bw - 66; RR(c, tx, top - 50, 44, 42, 6, '#4a7a8a'); R(c, tx, top - 36, 44, 2, '#3a6070'); R(c, tx + 18, top - 56, 8, 6, '#3a6070'); } // water tank
    R(c, bx, top + Math.round(h * 0.47), bw, 5, okMix(o.wall, '#000010', 0.22));                                          // floor slab
    windowsGrid(c, bx + 14, top + 10, bw - 28, h - 56, cols, 2, sd, p, st, 0.66, 0.6, look);
  } else {
    windowsGrid(c, bx + 14, top + 26, bw - 28, h - 64, cols, 1, sd, p, st, 0.7, 0.72, look);
    pitchRoof(c, x, x + w, top + 12, top - 32, 36, o.roof);
    R(c, bx, top + 19, bw, 7, 'rgba(0,0,16,0.18)');                                                                       // eave shadow
    R(c, bx + bw - 10, top + 19, 4, h - 19, '#8a8e96');                                                                    // downpipe
    if (hash01(sd + 9) < 0.45) { R(c, x + w - 60, top - 44, 2, 30, '#3a3a44'); E(c, x + w - 56, top - 40, 9, 4, '#c8c8c0', -0.4); } // satellite dish
  }
  if (o.empty) { // boarded windows
    const cw = (bw - 28) / cols, rows = two ? 2 : 1, ry = two ? top + 10 : top + 26, rh = (two ? h - 56 : h - 64) / rows, ww = two ? 0.66 : 0.7, wh = two ? 0.6 : 0.72;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const wx = bx + 14 + i * cw + cw * (1 - ww) / 2, wy = ry + j * rh + rh * (1 - wh) / 2, W_ = cw * ww, H_ = rh * wh;
      PG(c, [wx - 4, wy + 6, wx + W_ + 4, wy + H_ - 10, wx + W_ + 4, wy + H_ - 2, wx - 4, wy + 14], '#7a6a54'); PG(c, [wx - 4, wy + H_ * 0.5, wx + W_ + 4, wy + H_ * 0.4, wx + W_ + 4, wy + H_ * 0.4 + 7, wx - 4, wy + H_ * 0.5 + 7], '#6a5a46');
    }
  }
  if (!two && hash01(sd + 17) < 0.5) { R(c, bx - 12, top + 58, 14, 3, '#a8acb4'); R(c, bx - 14, top + 22, 3, 39, '#a8acb4'); PG(c, [bx - 19, top + 22, bx - 6, top + 22, bx - 12, top + 15], '#8a8e96'); } // boiler flue
  if (o.pots) for (let i = 0; i < 4; i++) { // jangdok: glazed jars with lids standing on the wall top
    const px = o.potX + i * 24, s = 8 + (i % 2) * 3, by = GY - o.wallH - 6, h = s * 2.1;
    PG(c, [px - s * 0.62, by, px + s * 0.62, by, px + s, by - h * 0.55, px + s * 0.7, by - h, px - s * 0.7, by - h, px - s, by - h * 0.55], '#4a2e22');
    PG(c, [px - s * 0.5, by - h * 0.15, px - s * 0.8, by - h * 0.55, px - s * 0.55, by - h * 0.9, px - s * 0.38, by - h * 0.55], 'rgba(255,220,180,0.12)'); // glaze sheen
    R(c, px - s * 0.6, by - h - 2, s * 1.2, 3, '#3a2218'); E(c, px, by - h - 3, s * 0.78, 2.6, '#5a3a2a'); R(c, px - 1.5, by - h - 7, 3, 4, '#3a2218'); // rim, lid, knob
    Lights.cover(px - s * 0.8, by - h - 2, s * 1.6, h + 2);
  }
  yardWall(c, x - 6, w + 12, o.wallH, o.gx, o.gw, o.gate);
}
FILL_ART.rhouse = (c, b, st, x, sd) => {
  const w = b.w, two = hash01(sd + 21) < 0.35, gx = x + w * (0.3 + hash01(sd + 5) * 0.4);
  ruralHouse(c, x, w, st, sd, {
    two, h: two ? 168 + ((hash01(sd) * 20) | 0) : 120 + ((hash01(sd) * 26) | 0), wall: pickOf(['#c4b8a4', '#b8b0a8', '#c8bea6', '#b4ac9c'], sd), roof: pickOf(ROOF_COL, sd * 3),
    wallH: 48, gx, gw: 52, gate: pickOf(['#3a6a5a', '#3a4e7a', '#6a3a3a', '#5a5a62'], sd + 8), pots: hash01(sd + 41) < 0.5, potX: gx < x + w / 2 ? x + w - 110 : x + 40,
  });
};
FILL_ART.field = (c, b, st, x, sd) => {
  const crop = pickOf(['#4a7a3e', '#5a8a46', '#6a8a3a', '#3e6a4a'], sd);
  R(c, x, GY - 24, b.w, 24, vg(c, GY - 24, GY, [[0, '#6a5444'], [1, '#4a3a2e']]));
  for (let j = 0; j < 5; j++) { const y = GY - 22 + j * 4.6; R(c, x + 4, y, b.w - 8, 2.4, '#7e6654'); for (let i = 0; i < b.w / 14; i++) E(c, x + 10 + i * 14 + (j % 2) * 7, y - 1, 5, 4 + hash01(sd + i * 3 + j) * 2, crop); }
  if (hash01(sd + 3) < 0.5) { R(c, x + 14, GY - 46, 3, 46, '#5a4a3a'); R(c, x + 6, GY - 40, 20, 3, '#5a4a3a'); E(c, x + 15, GY - 50, 6, 6, '#c8b890'); } // scarecrow
};
FILL_ART.ghouse = (c, b, st, x, sd) => BUILD_ART.greenhouse(c, { w: b.w, door: b.x + 34 }, st, x, b.x - x);
// corrugated steel shed: ribs, rust streaks, mono-pitch roof, sliding door on a top rail, a high window
FILL_ART.shed = (c, b, st, x, sd) => {
  const w = b.w, h = 86 + ((hash01(sd) * 14) | 0), top = GY - h, col = pickOf(['#7a8494', '#8a8478', '#6a7a8a', '#7a6e66'], sd);
  R(c, x, top, w, h, vg(c, top, GY, [[0, col], [1, okMix(col, '#101020', 0.35)]]));
  for (let rx = x + 4; rx < x + w; rx += 7) { R(c, rx, top, 2, h, 'rgba(0,0,20,0.15)'); R(c, rx + 2, top, 1, h, 'rgba(220,220,240,0.06)'); }
  for (let i = 0; i < 4; i++) { const sx = x + 6 + hash01(sd + i * 7) * (w - 16); R(c, sx, top + 8, 3, 16 + hash01(sd + i * 9) * 36, 'rgba(120,60,30,0.2)'); }
  PG(c, [x - 10, top + 2, x + w + 10, top + 2, x + w + 10, top - 6, x - 10, top - 16], okMix(col, '#000010', 0.3)); R(c, x - 10, top + 2, w + 20, 3, '#3a3e4a'); R(c, x, top + 5, w, 6, 'rgba(0,0,16,0.18)');
  const dw = Math.min(58, Math.round(w * 0.42)), dx = Math.round(x + (w - dw) * (0.3 + hash01(sd + 3) * 0.4));
  R(c, x + 6, GY - 74, w - 12, 3, '#3a3e4a');                                                                         // door rail
  R(c, dx, GY - 71, dw, 71, okMix(col, '#000010', 0.18)); R(c, dx, GY - 71, dw, 2, 'rgba(255,255,255,0.08)');
  c.strokeStyle = okMix(col, '#000010', 0.4); c.lineWidth = 2; c.beginPath(); c.moveTo(dx + 3, GY - 68); c.lineTo(dx + dw - 3, GY - 3); c.moveTo(dx + dw - 3, GY - 68); c.lineTo(dx + 3, GY - 3); c.stroke();
  R(c, dx + 4, GY - 40, 4, 10, '#2a2e38');
  if (w > 110) { const wx = dx > x + w / 2 ? x + 12 : x + w - 36; R(c, wx - 2, top + 14, 28, 18, '#3a3e4a'); R(c, wx, top + 16, 24, 14, '#1a2034'); R(c, wx + 11, top + 16, 2, 14, '#3a3e4a'); }
  if (hash01(sd) < 0.5) { R(c, x + w + 6, GY - 30, 40, 26, '#8a3a2e'); R(c, x + w + 8, GY - 30, 36, 4, '#a84a3a'); R(c, x + w + 40, GY - 48, 3, 20, '#3a3a44'); E(c, x + w + 14, GY - 4, 7, 7, '#141418'); E(c, x + w + 38, GY - 4, 9, 9, '#141418'); } // small tiller
};
fillArea(AREAS.farm, ['ftree', 'busstop', 'stone', 'bench']);

// reservoir: still water between grassy banks that slope down at both ends, a far shore with trees, reeds, a fishing deck
SEG_BACK.reservoir = (c, s, cam, st, P) => {
  const a = s.x0 - cam, b = s.x1 - cam, top = GY - 40, bank = 340; if (b < -20 || a > W + 20) return;
  bandFade(c, a - 200, b + 200, top - 8, GY - top + 8, nk(P, '#6a6a48', '#1a2026'), 200);                       // the land the water lies in
  const shape = () => { c.beginPath(); c.moveTo(a, GY); c.bezierCurveTo(a + bank * 0.45, GY, a + bank * 0.55, top, a + bank, top); c.lineTo(b - bank, top); c.bezierCurveTo(b - bank * 0.55, top, b - bank * 0.45, GY, b, GY); c.closePath(); };
  shape(); c.fillStyle = vg(c, top, GY, okStops([[0, P.sky[7][1]], [0.6, P.sky[5][1]], [1, nk(P, '#4a4a6a', '#0a1838')]], 8)); c.fill();
  c.save(); shape(); c.clip();
  R(c, a, top, b - a, 2, rgba(nk(P, '#3a4a3a', '#141c28'), 0.6));
  for (let i = 0; i < 26; i++) { const lx = s.x0 + hash01(i + 300) * (s.x1 - s.x0) - cam, ly = top + 6 + hash01(i + 400) * 28; if (lx > -40 && lx < W) R(c, lx, ly, 16 + hash01(i + 450) * 30, 1.2, rgba('#f0d8a8', 0.2 + 0.15 * Math.sin(st.t * 1.2 + i))); }
  c.restore();
  const shore = nk(P, '#3e4a34', '#10161c');                                                                      // far shore and its trees
  R(c, Math.max(a + bank - 20, -10), top - 4, Math.min(b - bank + 20, W + 10) - Math.max(a + bank - 20, -10), 5, shore);
  for (let i = 0; i < 40; i++) { const tx = s.x0 + bank + hash01(i + 700) * (s.x1 - s.x0 - bank * 2) - cam; if (tx < -30 || tx > W + 30) continue; const r = 7 + hash01(i + 710) * 9; E(c, tx, top - 4 - r * 0.6, r, r * 0.8, shore); }
  c.strokeStyle = nk(P, '#5a5a3a', '#1a2228'); c.lineWidth = 1.2; c.beginPath();
  for (let i = 0; i < 180; i++) { const rx = s.x0 + hash01(i + 800) * (s.x1 - s.x0) - cam; if (rx < -10 || rx > W + 10) continue; const h = 10 + hash01(i + 900) * 22, lean = (hash01(i + 950) - 0.5) * 6; c.moveTo(rx, GY + 2); c.lineTo(rx + lean, GY - h); }
  c.stroke();
  const dx = s.x0 + 700 - cam; if (dx > -120 && dx < W + 20) { R(c, dx, GY - 16, 110, 5, nk(P, '#7a6250', '#2a2a38')); for (const px of [6, 50, 100]) R(c, dx + px, GY - 11, 4, 12, nk(P, '#5a4638', '#1e202c')); } // fishing deck
};

// ---------- buildings ----------
// cattle shed: low block wall, open sides under a wide corrugated roof, 한우 heads through the feed rail,
// a feed bin on legs and wrapped silage bales beside it
BUILD_ART.barn = (c, b, st, x, cam) => {
  const w = b.w, eave = GY - 150, ridge = GY - 214, sx = x + 40, sw = w - 200;
  R(c, sx, eave, sw, 150, '#2a2622');
  for (let i = 0; i < 6; i++) R(c, sx + 10 + i * (sw - 20) / 6, eave + 10, 3, 80, 'rgba(255,240,200,0.05)');
  const cows = Math.floor((sw - 40) / 46);
  for (let i = 0; i < cows; i++) { // 3 varied Hanwoo head poses peeking through the feed rail
    const cx = sx + 34 + i * 46 + (hash01(i + 3) - 0.5) * 8, col = ['#a8683a', '#8e5630', '#b8763e'][i % 3];
    const pose = i % 3; // 0: upright gaze, 1: lowered grazing, 2: slight head tilt
    E(c, cx + 6, GY - 90, 24, 12, rgba('#4a3022', 0.6));
    if (hash01(i + 11) < 0.25) continue;
    const hy = GY - (pose === 1 ? 58 : 66) + (hash01(i + 7) - 0.5) * 4;
    c.save(); c.translate(cx, hy); if (pose === 2) c.rotate((i % 2 ? 1 : -1) * 0.14);
    E(c, -13, -10, 7.5, 4, col); E(c, 13, -10, 7.5, 4, col);
    // Rounded trapezoidal cow head + sunlit brow tuft + broad pale muzzle
    PG(c, [-10.5, -14, 10.5, -14, 8, 9, -8, 9], col);
    PG(c, [-8, -14, 6, -14, 5, -5, -7, -5], okMix(col, '#e8cfa4', 0.22));
    E(c, 0, 9.5, 8.5, 5.2, '#dcb994'); E(c, -3.2, 9.5, 1.3, 1.2, '#3a2a20'); E(c, 3.2, 9.5, 1.3, 1.2, '#3a2a20');
    E(c, -5.2, -4, 1.7, 1.7, '#1a1210'); E(c, 5.2, -4, 1.7, 1.7, '#1a1210');
    if (i % 4 === 1) RR(c, 10, -5, 5, 5, 1, '#e8c040'); // yellow cattle ear tag
    c.restore();
  }
  R(c, sx, GY - 78, sw, 4, '#8a8e92'); for (let k = sx; k < sx + sw; k += 46) R(c, k + 22, GY - 78, 3, 34, '#7a7e82'); R(c, sx, GY - 46, sw, 4, '#8a8e92');
  R(c, sx, GY - 42, sw, 42, vg(c, GY - 42, GY, [[0, '#b0aca0'], [1, '#8e8a80']])); R(c, sx, GY - 42, sw, 2, '#c8c4b8');
  for (let i = 0; i < 9; i++) E(c, sx + 20 + hash01(i + 30) * (sw - 40), GY - 44, 10 + hash01(i + 31) * 12, 3, '#c8b070');
  for (const px of [sx, sx + sw / 2, sx + sw]) R(c, px - 4, eave, 8, 150, '#6a6e72');
  const roof = '#7a8a8e';
  PG(c, [sx - 34, eave + 10, sx + sw + 34, eave + 10, sx + sw + 4, ridge, sx - 4, ridge], vg(c, ridge, eave + 10, [[0, '#8a9a9e'], [1, roof]]));
  c.fillStyle = 'rgba(0,0,0,0.1)'; for (let k = 0; k < 64; k++) { const t = k / 63, xa = sx - 4 + t * (sw + 8), xb = sx - 34 + t * (sw + 68); c.beginPath(); c.moveTo(xa, ridge); c.lineTo(xa + 1.5, ridge); c.lineTo(xb + 1.5, eave + 10); c.lineTo(xb, eave + 10); c.fill(); }
  R(c, sx - 34, eave + 10, sw + 68, 4, '#5a666a'); R(c, sx - 6, ridge - 4, sw + 12, 5, '#9aa8ac');
  for (let k = 0; k < 4; k++) { const vx = sx + sw * (0.2 + k * 0.2); R(c, vx - 26, ridge - 14, 52, 10, '#5a6a6e'); R(c, vx - 22, ridge - 10, 44, 4, '#2a3236'); }
  sign(c, sx + sw / 2 - 80, eave + 14, 160, 22, b.name, 'green', 12);
  // Cylindrical feed silo with elliptical rim bevels & conical roof
  const bx = sx + sw + 70;
  for (const dx of [-22, 18]) R(c, bx + dx, GY - 70, 4, 70, '#8a8e92');
  PG(c, [bx - 26, GY - 70, bx + 26, GY - 70, bx + 5, GY - 40, bx - 5, GY - 40], '#c4c8ce');
  R(c, bx - 26, GY - 230, 52, 160, lin(c, bx - 26, 0, bx + 26, 0, [[0, '#dce0e4'], [0.48, '#b8bcc2'], [1, '#848a92']]));
  for (let y = GY - 216; y < GY - 72; y += 22) { c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(bx, y, 26, 3.5, 0, 0, Math.PI); c.stroke(); }
  E(c, bx, GY - 70, 26, 4.5, '#9ea4ac');
  E(c, bx, GY - 230, 26, 4.5, '#cfd4da');
  PG(c, [bx - 27, GY - 230, bx + 27, GY - 230, bx, GY - 255], '#a8aeb4');
  PG(c, [bx - 27, GY - 230, bx, GY - 230, bx, GY - 255], '#c2c8ce');
  R(c, bx + 4, GY - 50, 50, 6, '#8a8e92'); // auger pipe to shed
  // Wrapped silage bales (soft squished RR(44x40, r14) with plastic wrap folds)
  for (const [hx, hy] of [[x + w - 72, 0], [x + w - 28, 0], [x + w - 50, -37]]) {
    RR(c, hx - 22, GY - 40 + hy, 44, 40, 14, '#ebede8');
    RR(c, hx - 20, GY - 38 + hy, 22, 34, 10, 'rgba(255,255,255,0.45)');
    c.strokeStyle = 'rgba(80,90,100,0.14)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(hx - 20, GY - 24 + hy); c.quadraticCurveTo(hx, GY - 20 + hy, hx + 20, GY - 25 + hy);
    c.moveTo(hx - 18, GY - 12 + hy); c.quadraticCurveTo(hx, GY - 9 + hy, hx + 18, GY - 13 + hy); c.stroke();
  }
};
// a field plot for sale: bare ridges, a few weeds, a stake sign
BUILD_ART.plot = (c, b, st, x, cam) => {
  const ex = b.door - cam;
  R(c, x, GY - 26, b.w, 26, vg(c, GY - 26, GY, [[0, '#6a5444'], [1, '#4a3a2e']]));
  for (let j = 0; j < 6; j++) { const y = GY - 25 + j * 4.2; R(c, x + 4, y, b.w - 8, 2.2, '#7e6654'); R(c, x + 4, y + 2.2, b.w - 8, 1, 'rgba(20,10,0,0.25)'); }
  for (let i = 0; i < 40; i++) { const wx = x + 10 + hash01(i + 77) * (b.w - 20), wy = GY - 24 + hash01(i + 88) * 22; PG(c, [wx - 3, wy, wx + 3, wy, wx, wy - 5 - hash01(i + 99) * 5], '#5a6a3a'); }
  for (let px = x; px <= x + b.w; px += 76) R(c, px - 2, GY - 34, 4, 34, '#6a5240');
  R(c, x, GY - 28, b.w, 1.2, 'rgba(200,190,170,0.6)');
  R(c, ex - 2, GY - 70, 4, 70, '#6a5240');
  const ownedPlot = typeof G !== 'undefined' && G.farm && G.farm.plots && G.farm.plots.length > 0;
  if (!ownedPlot) {
    RR(c, ex - 56, GY - 112, 112, 46, 3, '#e8e2d4');
    T(c, '매매', ex, GY - 98, 15, '#b8342c', 800); T(c, '문의: 들녘 부동산', ex, GY - 78, 10, '#3a3a4a', 700);
  }
};

// small country station: rendered walls on a stone base, hipped roof, entrance canopy, clock, timetable, bench
BUILD_ART.fstation = (c, b, st, x, cam, open) => {
  const w = b.w, h = 170, top = GY - h, ex = b.door - cam;
  ruralWall(c, x, top, w, h, '#c8bca8', 41);
  R(c, x, GY - 26, w, 26, vg(c, GY - 26, GY, [[0, '#8a8478'], [1, '#6a645a']])); for (let xx = x + 30; xx < x + w; xx += 44) R(c, xx, GY - 26, 1.5, 26, 'rgba(20,16,12,0.2)'); R(c, x, GY - 26, w, 2, 'rgba(255,255,255,0.12)'); // stone base
  const look = { frame: '#e8e4dc', kind: 'casement', lintel: true };
  windowsGrid(c, x + 16, top + 64, ex - 70 - x - 16, 84, 2, 1, 211, open ? 0.9 : 0.1, st, 0.74, 0.8, look);
  windowsGrid(c, ex + 70, top + 64, x + w - 16 - ex - 70, 84, 2, 1, 212, open ? 0.9 : 0.1, st, 0.74, 0.8, look);
  pitchRoof(c, x - 24, x + w + 24, top + 2, top - 44, 44, '#3a4260'); R(c, x, top + 9, w, 7, 'rgba(0,0,16,0.18)');
  sign(c, ex - 70, top + 20, 140, 28, b.name, 'navy', 15);
  E(c, ex + 96, top + 34, 13, 13, '#3a424e'); E(c, ex + 96, top + 34, 11, 11, '#ece8e0'); c.strokeStyle = '#2a2a34'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex + 96, top + 34); c.lineTo(ex + 96, top + 26); c.moveTo(ex + 96, top + 34); c.lineTo(ex + 102, top + 36); c.stroke(); // clock
  R(c, ex - 44, GY - 104, 88, 104, '#5a6068'); R(c, ex - 40, GY - 100, 80, 100, '#141a3c');                       // glass double door
  if (open) { R(c, ex - 40, GY - 100, 80, 100, vg(c, GY - 100, GY, [[0, '#d8c8a0'], [1, '#9a8a68']])); Lights.rect(ex - 40, GY - 100, 80, 100, '#f0dcb0', 0.16); R(c, ex - 30, GY - 40, 20, 40, 'rgba(60,46,36,0.35)'); }
  R(c, ex - 1, GY - 100, 2, 100, '#5a6068'); R(c, ex - 40, GY - 62, 80, 2, '#5a6068'); R(c, ex - 8, GY - 56, 3, 14, '#c8ccd4'); R(c, ex + 5, GY - 56, 3, 14, '#c8ccd4');
  R(c, ex - 76, GY - 126, 152, 10, '#4a5068'); R(c, ex - 76, GY - 126, 152, 2, rgba('#d8dce8', 0.3)); R(c, ex - 70, GY - 116, 140, 6, 'rgba(0,0,16,0.22)'); // canopy
  for (const px of [ex - 70, ex + 66]) R(c, px, GY - 116, 4, 116, '#3a4058');
  R(c, x + w + 6, GY - 70, 50, 54, '#2a3050'); R(c, x + w + 9, GY - 67, 44, 48, '#e8e2d4'); T(c, '시간표', x + w + 31, GY - 58, 9, '#2a3a6a', 800);
  for (let i = 0; i < 4; i++) R(c, x + w + 14, GY - 48 + i * 7, 34, 1.5, '#9a9488');
  R(c, x + w + 28, GY - 16, 4, 16, '#2a3050');
  R(c, x + 30, GY - 30, 70, 5, '#7a5a40'); R(c, x + 30, GY - 46, 70, 4, '#7a5a40'); for (const px of [x + 34, x + 92]) R(c, px, GY - 46, 3, 46, '#3a3a44'); // bench
};
// plastic greenhouse: film over steel hoops, purlins, rolled-up side vent with insect net, ground skirt, braced door, fan
BUILD_ART.greenhouse = (c, b, st, x, cam) => {
  const w = b.w, top = GY - 118, ex = b.door - cam;
  const shape = () => { c.beginPath(); c.moveTo(x, GY); c.lineTo(x, GY - 70); c.quadraticCurveTo(x, top, x + 54, top); c.lineTo(x + w - 54, top); c.quadraticCurveTo(x + w, top, x + w, GY - 70); c.lineTo(x + w, GY); c.closePath(); };
  shape(); c.fillStyle = vg(c, top, GY, [[0, '#dadeda'], [0.5, '#c4cac4'], [1, '#a8b0a8']]); c.fill();
  c.save(); shape(); c.clip();
  R(c, x, GY - 58, w, 58, rgba('#3a5a34', 0.5));
  for (let i = 0; i < 30; i++) { const lx = x + 12 + i * (w - 24) / 30; E(c, lx, GY - 44 + (i % 2) * 6, 10, 14, rgba('#4a7a40', 0.5)); E(c, lx + 3, GY - 50 + (i % 2) * 6, 5, 6, rgba('#6a9a50', 0.35)); }
  for (let rx = x + 40; rx < x + w - 20; rx += 46) { R(c, rx, top, 2, GY - top, 'rgba(40,50,60,0.2)'); R(c, rx + 2, top, 1, GY - top, 'rgba(255,255,255,0.12)'); } // hoops
  for (const py of [top + 10, GY - 90]) R(c, x, py, w, 1.5, 'rgba(40,50,60,0.16)');                                 // purlins
  R(c, x, top, w, 16, rgba('#ffffff', 0.14));                                                                            // film sheen
  R(c, x, GY - 64, w, 7, '#8a948a'); R(c, x, GY - 64, w, 2, '#b8c0b8');                                                 // rolled side vent
  R(c, x, GY - 57, w, 36, 'rgba(40,60,50,0.16)'); for (let nx = x + 2; nx < x + w; nx += 4) R(c, nx, GY - 57, 1, 36, 'rgba(30,40,36,0.1)'); // insect net
  R(c, x, GY - 16, w, 16, vg(c, GY - 16, GY, [[0, '#3a4636'], [1, '#2a322a']]));                                         // ground skirt
  c.restore();
  shape(); c.strokeStyle = 'rgba(60,70,70,0.5)'; c.lineWidth = 1.5; c.stroke();
  R(c, ex - 22, GY - 92, 44, 92, '#7a847c'); R(c, ex - 18, GY - 88, 36, 88, rgba('#c8d0c8', 0.85)); R(c, ex - 1, GY - 88, 2, 88, '#7a847c');
  c.strokeStyle = '#7a847c'; c.lineWidth = 2; c.beginPath(); c.moveTo(ex - 18, GY - 4); c.lineTo(ex - 1, GY - 44); c.moveTo(ex + 1, GY - 4); c.lineTo(ex + 18, GY - 44); c.stroke(); R(c, ex - 6, GY - 48, 3, 8, '#4a524c'); // braces, handle
  const fx = ex > x + w / 2 ? x + 40 : x + w - 64; R(c, fx, GY - 108, 26, 26, '#6a706a'); E(c, fx + 13, GY - 95, 10, 10, '#3a403a'); for (let k = 0; k < 3; k++) E(c, fx + 13, GY - 95, 9, 2.5, '#8a908a', k * 1.05); // vent fan
};
// farm co-op supply store: arched steel warehouse front, clerestory, shutter housing, shelves of supplies, bags on pallets
BUILD_ART.coop = (c, b, st, x, cam, open) => {
  const w = b.w, top = GY - 200;
  const shape = () => { c.beginPath(); c.moveTo(x, GY); c.lineTo(x, top + 24); c.quadraticCurveTo(x + w / 2, top - 34, x + w, top + 24); c.lineTo(x + w, GY); c.closePath(); };
  shape(); c.fillStyle = vg(c, top - 10, GY, okStops([[0, '#7e8c7e'], [1, '#4a5a4e']], 8)); c.fill();
  c.save(); shape(); c.clip();
  for (let rx = x + 4; rx < x + w; rx += 8) { R(c, rx, top - 20, 2, GY - top + 20, 'rgba(0,0,20,0.14)'); R(c, rx + 2, top - 20, 1, GY - top + 20, 'rgba(220,240,220,0.06)'); }
  c.restore();
  c.beginPath(); c.moveTo(x - 8, top + 28); c.quadraticCurveTo(x + w / 2, top - 36, x + w + 8, top + 28); c.strokeStyle = '#3a4a40'; c.lineWidth = 7; c.stroke(); // roof edge
  R(c, x + 24, GY - 146, w - 48, 14, '#3a4440'); R(c, x + 24, GY - 146, w - 48, 2, 'rgba(255,255,255,0.1)');           // shutter housing
  R(c, x + 30, GY - 132, w - 60, 132, '#141a2c');
  if (open) {
    R(c, x + 30, GY - 132, w - 60, 132, vg(c, GY - 132, GY, [[0, '#c8c0a0'], [1, '#8a8068']])); Lights.rect(x + 30, GY - 132, w - 60, 132, '#f0e8c8', 0.12);
    for (let r = 0; r < 3; r++) R(c, x + 44, GY - 110 + r * 34, w - 88, 3, '#6a5a48');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) R(c, x + 50 + i * 36, GY - 128 + r * 34, 24, 16, ['#e8e4d8', '#c8a050', '#5a8a5a', '#a8604a'][(i + r) % 4]);
    R(c, x + 30, GY - 132, w - 60, 8, '#4a5068'); for (let yy = GY - 130; yy < GY - 124; yy += 3) R(c, x + 30, yy, w - 60, 1, 'rgba(10,12,30,0.3)'); // shutter rolled up
  } else shutter(c, x + 30, GY - 132, w - 60, 132);
  for (let i = 0; i < 4; i++) { const bx = x + 34 + i * 44; R(c, bx - 2, GY - 6, 44, 6, '#8a6a4a'); for (let k = 0; k < 3 - (i % 2); k++) { const by = GY - 20 - k * 13; RR(c, bx, by, 40, 14, 4, '#e8e4dc'); R(c, bx + 4, by + 5, 32, 3, '#3a8a5a'); } } // bags on pallets
  R(c, x + w - 60, GY - 50, 3, 50, '#3a3a44'); R(c, x + w - 60, GY - 6, 24, 3, '#3a3a44'); E(c, x + w - 50, GY - 4, 5, 5, '#141418'); // hand truck
  sign(c, x + 50, GY - 184, w - 100, 30, b.name, 'green', 16);
};
// village shop: a two-storey house with the shop on the ground floor, awning, wooden bench platform, ice chest
BUILD_ART.vstore = (c, b, st, x, cam, open) => {
  const w = b.w, top = GY - 232, ex = b.door - cam;
  ruralWall(c, x, top, w, 232, '#b8a894', 71);
  R(c, x - 4, top - 8, w + 8, 8, '#7a6e62'); R(c, x - 4, top - 8, w + 8, 1.5, rgba('#d8d8e8', 0.25));
  windowsGrid(c, x + 14, top + 8, w - 28, 62, 3, 1, 151, 0.6, st, 0.66, 0.66, { frame: '#b8bcc8', kind: 'slide', lintel: false });
  R(c, x, top + 76, w, 5, '#7a6e62');
  sign(c, x + 30, top + 86, w - 60, 28, b.name, 'ochre', 15);
  const ay = GY - 116; PG(c, [x + 6, ay, x + w - 6, ay, x + w + 6, ay + 20, x - 6, ay + 20], '#3a6a5a'); for (let sx = x - 6; sx < x + w + 6; sx += 14) E(c, sx + 7, ay + 20, 7, 4, '#3a6a5a'); R(c, x + 6, ay, w - 12, 2, 'rgba(255,255,255,0.1)'); // awning
  R(c, x, ay + 22, w, 6, 'rgba(0,0,16,0.2)');
  const sx0 = x + 16, sw = ex - 30 - sx0;
  R(c, sx0 - 3, GY - 88, sw + 6, 88, '#9a9ca4'); R(c, sx0, GY - 85, sw, 85, '#141a2c');
  if (open) { R(c, sx0, GY - 85, sw, 85, vg(c, GY - 85, GY, [[0, '#d8c8a0'], [1, '#9a8060']])); Lights.rect(sx0, GY - 85, sw, 85, '#f8e8c0', 0.14); for (let r = 0; r < 3; r++) { R(c, sx0 + 4, GY - 64 + r * 26, sw - 8, 2, '#7a6a58'); for (let i = 0; i < Math.floor((sw - 12) / 18); i++) R(c, sx0 + 8 + i * 18, GY - 82 + r * 26, 12, 17, pickC(r * 8 + i)); } }
  R(c, sx0 + sw / 2 - 1, GY - 85, 2, 85, '#9a9ca4');
  R(c, ex - 25, GY - 92, 50, 92, '#9a9ca4'); door(c, ex - 22, GY - 88, 44, 88, open ? 0.6 : 0); R(c, ex - 22, GY - 62, 44, 2, '#9a9ca4');
  R(c, x + 24, GY - 26, 110, 6, '#a88458'); R(c, x + 24, GY - 20, 110, 3, '#7a5a3a'); for (const px of [x + 28, x + 126]) R(c, px, GY - 20, 4, 20, '#6a4a30'); // wooden bench platform
  R(c, x + w - 4, GY - 40, 50, 40, '#e8e8e4'); R(c, x + w - 4, GY - 40, 50, 6, '#c8ccd4'); R(c, x + w, GY - 30, 42, 14, rgba('#4a8ac8', 0.5)); // ice chest
  { const bx = x + 150; R(c, bx, GY - 18, 40, 18, '#2a6a4a'); for (let k = 0; k < 4; k++) R(c, bx + 4 + k * 9, GY - 26, 4, 10, '#6a8a5a'); } // bottle crate
};
const pickC = n => ['#c87a6a', '#e0c080', '#6aa0b4', '#9ab88a', '#d8d0c4'][(hash01(n + 1234) * 5) | 0];
// village hall: two storeys, roof rail and loudspeakers, entrance canopy on columns, notice board, steps
BUILD_ART.hall = (c, b, st, x, cam, open) => {
  const w = b.w, top = GY - 230, ex = b.door - cam;
  ruralWall(c, x, top, w, 230, '#a8a296', 91);
  R(c, x, GY - 22, w, 22, vg(c, GY - 22, GY, [[0, '#8a8478'], [1, '#6a645a']])); R(c, x, GY - 22, w, 2, 'rgba(255,255,255,0.12)');
  R(c, x - 4, top - 8, w + 8, 8, '#6a645a'); R(c, x - 4, top - 8, w + 8, 1.5, rgba('#d8d8e8', 0.25));
  R(c, x, top - 24, w, 2, '#8a8e98'); for (let px = x + 2; px < x + w; px += 18) R(c, px, top - 24, 2, 16, '#7a7e88');
  R(c, x + w - 60, top - 52, 4, 44, '#3a3a44'); for (const dx of [-14, 6]) PG(c, [x + w - 58, top - 48, x + w - 58 + dx, top - 56, x + w - 58 + dx, top - 40], '#c8c8c0'); // loudspeakers
  const look = { frame: '#b8bcc8', kind: 'slide', lintel: true };
  sign(c, ex - 90, top + 6, 180, 24, b.name, 'navy', 14);
  windowsGrid(c, x + 16, top + 34, w - 32, 70, 4, 1, 91, 0.5, st, 0.7, 0.72, look);
  R(c, x, top + 108, w, 5, '#7a746a');
  windowsGrid(c, x + 16, GY - 108, ex - 66 - x - 16, 82, 2, 1, 92, 0.5, st, 0.72, 0.72, look);
  RR(c, ex + 66, GY - 108, x + w - 16 - ex - 66, 66, 2, '#5a4a3a'); RR(c, ex + 69, GY - 105, x + w - 22 - ex - 66, 60, 2, '#c8b890'); // notice board
  for (let i = 0; i < 4; i++) R(c, ex + 74 + (i % 2) * 30, GY - 100 + ((i / 2) | 0) * 26, 24, 20, ['#f2eee4', '#e8e0c8', '#f0e8d8', '#e4e8f0'][i]);
  R(c, ex - 30, GY - 100, 60, 100, '#5a6068'); door(c, ex - 26, GY - 96, 52, 96, open === false ? 0 : 0.25);
  R(c, ex - 62, GY - 116, 124, 10, '#5a5e68'); R(c, ex - 62, GY - 116, 124, 2, rgba('#d8dce8', 0.3)); R(c, ex - 56, GY - 106, 112, 5, 'rgba(0,0,16,0.22)'); // canopy
  for (const px of [ex - 56, ex + 50]) R(c, px, GY - 106, 6, 106, '#9a968c');
  R(c, ex - 46, GY - 8, 92, 8, '#8a8478'); R(c, ex - 38, GY - 14, 76, 6, '#9a948a');                                     // steps
};
BUILD_ART.farmhouse = (c, b, st, x, cam) => {
  const ex = b.door - cam;
  ruralHouse(c, x, b.w, st, 18001, { two: false, h: 140, wall: '#a89a88', roof: '#3e5a7a', wallH: 56, gx: ex, gw: 60, gate: '#5a5a62', empty: true, pots: true, potX: x + 40 });
  // Stacked firewood pile under wall eave for rural character
  const fx = x + b.w - 58;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4 - (row === 2 ? 1 : 0); col++) {
    const lx = fx + col * 10 + row * 3, ly = GY - 5 - row * 8.5;
    E(c, lx, ly, 4.8, 4.2, '#5c412c'); E(c, lx, ly, 3.5, 3, '#a48660');
  }
  // Curved multi-blade wild weed tufts along base of the wall
  for (let i = 0; i < 8; i++) {
    const gx2 = x + 10 + hash01(i + 600) * (b.w - 20);
    for (let bl = -2; bl <= 2; bl++) {
      const h = 10 + hash01(i + bl * 13 + 620) * 12;
      c.strokeStyle = bl % 2 ? '#4d6134' : '#657a40'; c.lineWidth = 1.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(gx2, GY); c.quadraticCurveTo(gx2 + bl * 3, GY - h * 0.6, gx2 + bl * 5.2, GY - h); c.stroke();
    }
  }
  const owned = typeof G !== 'undefined' && (G.startLoc === 'st_farm' || (G.farm && G.farm.lands && G.farm.lands.includes('land_house')));
  if (b.sale && !owned) { RR(c, ex - 27, GY - 54, 24, 30, 2, '#ece6d8'); T(c, '매매', ex - 15, GY - 43, 9, '#b8342c', 800); T(c, '부동산', ex - 15, GY - 31, 7.5, '#3a3a4a', 700); }
};
// humble 2010s Korean rural public health sub-center (들녘 보건지소): outer-region clinic & rescue destination
BUILD_ART.rclinic = (c, b, st, x, cam) => {
  const w = b.w, top = GY - 138, ex = b.door - cam;
  R(c, x + 4, top + 4, w, GY - top, 'rgba(0,0,16,0.22)');
  R(c, x, top, w, GY - top, vg(c, top, GY, [[0, '#e2dfd4'], [0.82, '#c2beb2'], [1, '#a6a296']]));
  R(c, x, GY - 18, w, 18, '#7e7c74'); // concrete plinth
  // Aged slate-teal pitched roof & eaves
  PG(c, [x - 12, top + 2, x + w + 12, top + 2, x + w + 2, top - 22, x - 2, top - 22], '#446868');
  PG(c, [x - 12, top + 2, x + w * 0.5, top + 2, x + w * 0.5, top - 22, x - 2, top - 22], '#567d7c');
  R(c, x - 12, top + 2, w + 24, 3.5, '#2f4b4b');
  // Classic Korean rural health center sign with green/red cross emblem
  RR(c, x + 20, top + 12, w - 40, 24, 3, '#1e3038');
  R(c, x + 28, top + 17, 14, 14, '#f4f6f4'); R(c, x + 33, top + 19, 4, 10, '#c8342c'); R(c, x + 30, top + 22, 10, 4, '#c8342c');
  T(c, b.name, x + w / 2 + 8, top + 24.5, 12.5, '#f2f6f2', 800);
  // Frosted aluminum sliding entrance door + awning
  R(c, ex - 38, GY - 94, 76, 8, '#3b5c5c'); R(c, ex - 34, GY - 86, 68, 4, 'rgba(0,0,16,0.18)');
  R(c, ex - 28, GY - 86, 56, 86, '#5c666e');
  R(c, ex - 24, GY - 82, 23, 82, vg(c, GY - 82, GY, [[0, '#d8ece8'], [1, '#98b4b0']]));
  R(c, ex + 1, GY - 82, 23, 82, vg(c, GY - 82, GY, [[0, '#cce2de'], [1, '#8ea8a4']]));
  // Clinic window on left & small waiting bench on right
  R(c, x + 16, GY - 82, 68, 44, '#5c666e'); R(c, x + 19, GY - 79, 62, 38, '#d2e2de');
  R(c, x + 49, GY - 79, 2, 38, '#5c666e'); R(c, x + 19, GY - 60, 62, 2, '#5c666e');
  RR(c, x + w - 72, GY - 24, 58, 6, 2, '#866646'); R(c, x + w - 68, GY - 18, 4, 18, '#4e3c2a'); R(c, x + w - 22, GY - 18, 4, 18, '#4e3c2a');
  Lights.rect(ex - 24, GY - 82, 48, 82, '#e2fff8', 0.10);
};

// shabby one-storey office by the station: stained plaster, tin roof, yellowed listings, a plastic chair outside
BUILD_ART.frealty = (c, b, st, x, cam, open) => {
  const top = GY - 130, ex = b.door - cam;
  R(c, x, top, b.w, 130, vg(c, top, GY, okStops([[0, '#8a8478'], [1, '#686258']], 8)));
  for (let i = 0; i < 7; i++) { const sx = x + 10 + hash01(i + 40) * (b.w - 40); R(c, sx, top + 8, 3 + hash01(i + 50) * 5, 30 + hash01(i + 60) * 60, 'rgba(30,26,20,0.12)'); } // rain stains
  R(c, x + 30, GY - 30, 60, 22, 'rgba(240,236,226,0.08)'); R(c, x + 4, GY - 14, b.w - 8, 14, 'rgba(20,18,14,0.18)');
  PG(c, [x - 12, top + 6, x + b.w + 12, top + 6, x + b.w + 6, top - 12, x - 6, top - 12], '#5a6270');                      // tin roof
  for (let rx = x - 8; rx < x + b.w + 8; rx += 9) R(c, rx, top - 11, 2, 16, 'rgba(20,24,30,0.2)');
  R(c, x - 12, top + 6, b.w + 24, 3, '#6e5a4a');                                                                         // rusty gutter
  R(c, x + 14, GY - 104, 122, 74, '#141a2c');
  if (open) { R(c, x + 14, GY - 104, 122, 74, vg(c, GY - 104, GY - 30, [[0, '#b8ac8c'], [1, '#7e735c']])); Lights.rect(x + 14, GY - 104, 122, 74, '#f0e4c0', 0.1); }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const lx = x + 20 + i * 23, ly = GY - 98 + r * 34; R(c, lx, ly, 18, 26, hash01(i * 3 + r + 7) < 0.5 ? '#e0d6b8' : '#d8cca4'); R(c, lx + 2, ly + 3, 14, 3, '#9a5a4a'); R(c, lx + 2, ly + 10, 12, 1.5, '#9a9078'); R(c, lx + 2, ly + 15, 9, 1.5, '#9a9078'); }
  R(c, x + 14, GY - 30, 122, 4, '#5a5a62');
  R(c, ex - 26, GY - 96, 52, 96, '#5a6068'); R(c, ex - 22, GY - 92, 21, 92, open ? rgba('#c8c0a8', 0.6) : '#2a2e3a'); R(c, ex + 1, GY - 92, 21, 92, open ? rgba('#c8c0a8', 0.5) : '#2a2e3a'); // sliding aluminium door
  RR(c, x + 150, GY - 112, 36, 52, 2, '#e8e4d8'); T(c, '토지', x + 168, GY - 100, 9, '#2a2a3a', 800); T(c, '농가', x + 168, GY - 87, 9, '#2a2a3a', 800); T(c, '전원', x + 168, GY - 74, 9, '#2a2a3a', 800); // hand-lettered board
  R(c, x + b.w + 6, GY - 26, 26, 4, '#3a6a8a'); R(c, x + b.w + 8, GY - 22, 3, 22, '#3a6a8a'); R(c, x + b.w + 27, GY - 22, 3, 22, '#3a6a8a'); R(c, x + b.w + 28, GY - 46, 4, 24, '#3a6a8a'); // plastic chair
  sign(c, x + 20, top + 14, b.w - 40, 24, b.name, 'ochre', 13);
};

// ---------- props ----------
PROP_ART.stone = (c, x) => { // village landmark monolith: shadow FIRST, stone plinth, smooth 3-tone granite contour, chiseled text
  E(c, x + 5, GY + 5, 56, 6, 'rgba(0,4,16,0.28)'); // shadow BEFORE stone!
  RR(c, x - 52, GY - 5, 104, 10, 3, '#64666e'); R(c, x - 50, GY - 5, 100, 2.5, '#8a8c94'); // stone plinth
  // Smooth organic boulder silhouette
  c.fillStyle = '#7c7e86';
  c.beginPath();
  c.moveTo(x - 44, GY - 2);
  c.quadraticCurveTo(x - 46, GY - 46, x - 24, GY - 70);
  c.quadraticCurveTo(x + 2, GY - 80, x + 28, GY - 68);
  c.quadraticCurveTo(x + 46, GY - 50, x + 46, GY - 2);
  c.closePath(); c.fill();
  // Sunlit left granite facet + shaded right bevel
  c.fillStyle = '#9b9da6';
  c.beginPath();
  c.moveTo(x - 42, GY - 3); c.quadraticCurveTo(x - 44, GY - 46, x - 24, GY - 70);
  c.quadraticCurveTo(x, GY - 78, x + 12, GY - 66); c.quadraticCurveTo(x - 8, GY - 42, x - 12, GY - 3);
  c.closePath(); c.fill();
  c.fillStyle = '#5e6068';
  c.beginPath();
  c.moveTo(x + 24, GY - 66); c.quadraticCurveTo(x + 44, GY - 50, x + 45, GY - 3);
  c.lineTo(x + 26, GY - 3); c.quadraticCurveTo(x + 26, GY - 36, x + 24, GY - 66);
  c.closePath(); c.fill();
  // Engraved village name with 1px light chisel edge
  for (const [i, ch] of [...'들녘마을'].entries()) {
    T(c, ch, x + 3, GY - 53 + i * 13, 12, rgba('#e6e8f0', 0.45), 800);
    T(c, ch, x + 2, GY - 54 + i * 13, 12, '#222432', 800);
  }
};
PROP_ART.busstop = (c, x) => { // rural bus shelter: overhanging eave + shadow, 3-pane framed glass, route timetable, auto-fit sign
  E(c, x + 4, GY + 2, 74, 5, 'rgba(0,4,16,0.22)');
  // Overhanging shelter canopy + underside shadow
  PG(c, [x - 78, GY - 102, x + 78, GY - 102, x + 70, GY - 110, x - 70, GY - 110], '#3b4e70');
  R(c, x - 78, GY - 102, 156, 4, '#27344e');
  R(c, x - 68, GY - 98, 136, 5, 'rgba(0,0,16,0.20)');
  // Structural frame posts + 3-pane back glass
  for (const px of [-66, -22, 22, 62]) R(c, x + px, GY - 98, px === -66 || px === 62 ? 5 : 2.5, 98, '#2a3552');
  R(c, x - 61, GY - 96, 123, 62, rgba('#b4c8dc', 0.24));
  R(c, x - 61, GY - 35, 123, 3, '#2a3552');
  // Route timetable notice panel mounted in right glass bay
  RR(c, x + 27, GY - 88, 30, 40, 2, '#25314d'); RR(c, x + 29, GY - 86, 26, 36, 1.5, '#eef2f6');
  R(c, x + 29, GY - 86, 26, 8, '#26509a');
  for (let i = 0; i < 4; i++) R(c, x + 32, GY - 74 + i * 6, 20 - (i % 2) * 4, 1.8, '#8a94a8');
  // Warm wooden shelter bench
  RR(c, x - 52, GY - 35, 72, 6, 2, '#7d5f46'); R(c, x - 50, GY - 35, 68, 2, '#9a785a');
  R(c, x - 48, GY - 29, 4, 29, '#2a3552'); R(c, x + 12, GY - 29, 4, 29, '#2a3552');
  // Sign post + auto-fit name plate
  const bLbl = `${(typeof AREA !== 'undefined' ? AREA.name.split(' ')[0] : '들녘마을')} 정류장`;
  R(c, x - 2.5, GY - 160, 5, 52, '#2a3552'); R(c, x - 2.5, GY - 160, 1.5, 52, '#44557e');
  RR(c, x - 56, GY - 182, 112, 28, 4, '#25314d'); RR(c, x - 54, GY - 180, 108, 24, 3, '#eef3f8');
  let fs = 11; c.font = `800 ${fs}px ${FONT}`;
  while (fs > 8.5 && c.measureText(bLbl).width > 96) c.font = `800 ${(fs -= 0.5)}px ${FONT}`;
  T(c, bLbl, x, GY - 168, fs, '#1a3c78', 800);
};
// concrete utility pole; continuous catenary wires run both off-edge on first/last pole and 500px east to next pole (never cut off!)
PROP_ART.pole = (c, x, p, st) => {
  const top = GY - 250;
  R(c, x - 4, top, 8, 250, '#5a5e68'); R(c, x - 30, top + 16, 60, 4, '#4a4e58'); R(c, x - 22, top + 40, 44, 3, '#4a4e58');
  c.strokeStyle = 'rgba(30,34,48,0.75)'; c.lineWidth = 1; c.beginPath();
  for (const [dx, dy] of [[-28, 16], [28, 16], [-20, 40], [20, 40]]) {
    const xa = x + dx, ya = top + dy;
    // Incoming left wire on the very first pole so lines never abruptly terminate at x=200
    if (p.first) { c.moveTo(xa - 500, ya); c.quadraticCurveTo(xa - 250, ya + 30, xa, ya); }
    // Outgoing right wire to the next pole 500px east (and off-edge on the final pole!)
    c.moveTo(xa, ya); c.quadraticCurveTo(xa + 250, ya + 30, xa + 500, ya);
  }
  c.stroke();
  if (p.light) { R(c, x, top + 70, 36, 3, '#4a4e58'); PG(c, [x + 26, top + 72, x + 44, top + 72, x + 41, top + 78, x + 29, top + 78], '#f2e6c8'); Lights.glow(x + 35, top + 78, 46, '#ffe2b0', 0.3); Lights.pool(x + 35, GY + 14, 100, 12, '#ffdca0', 0.14); }
};
