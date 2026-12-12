'use strict';
// Interiors as separate full-screen rooms, built like the original's: a box (ceiling, back wall, slanted side
// walls, deep floor) that fills the screen and scrolls sideways. The town is only seen through windows and glass.
// Same matte B9 grammar: value steps and soft falloff, no gloss.
//
// Coordinates: room x runs 0..RM.w along the back wall. A floor point is (x, y) where y is its screen depth
// (RF = against the back wall, H = front edge). proj() turns (x, y, height) into screen space; every piece of
// furniture is a floorBox() so they all share one perspective.

const RT = 150, RF = 470;                 // back wall top / bottom on screen
const ROOM_MIN = 548, ROOM_MAX = 664;     // walkable floor band

const ROOMS = { // library: interiors.js
  store: {
    name: '달빛 편의점', w: 1500, side: 150, door: 290, refl: 0.16, tile: 100,
    ceil: ['#6e8284', '#b2c2c0'], wall: ['#d4dfdc', '#b2c3c1'], dado: ['#6a8e90', '#4c6e72'], sideW: ['#7c9494', '#b4c6c4'],
    floor: [[0, '#cad4d2'], [0.3, '#a2b2b0'], [1, '#56666c']],
    lamps: [{ x: 430, kind: 'panel' }, { x: 750, kind: 'panel' }, { x: 1070, kind: 'panel' }], lampCol: '#eafff6',
    blocks: [{ x0: 520, x1: 800, y1: 596 }],
    acts: [{ x: 290, id: 'exit', label: '나가기' }, { x: 660, id: 'clerk', label: '점원과 이야기' }, { x: 1040, id: 'shelf', label: '먹을거리 고르기' }, { x: 1278, id: 'fridge', label: '음료 고르기' }],
  },
  gym: {
    name: '튼튼 복싱', w: 1700, side: 150, door: 285, refl: 0.08, tile: 60,
    ceil: ['#1e1a28', '#3e3648'], wall: ['#6a5a76', '#54465e'], dado: ['#3a2e48', '#2c2238'], sideW: ['#3c3048', '#5a4c66'],
    floor: [[0, '#b89270'], [0.3, '#9a7656'], [1, '#4e3628']],
    lamps: [{ x: 470, kind: 'pendant' }, { x: 870, kind: 'pendant' }, { x: 1270, kind: 'pendant' }], lampCol: '#ffd8a0',
    blocks: [{ x0: 860, x1: 1010, y1: 574 }, { x0: 1070, x1: 1490, y1: 658 }, { x0: 606, x1: 634, y0: 590, y1: 610 }],
    acts: [{ x: 285, id: 'exit', label: '나가기' }, { x: 620, id: 'sandbag', label: '샌드백 치기' }, { x: 935, id: 'coach', label: '관장님과 이야기' }, { x: 1280, id: 'ring', label: '링 둘러보기' }],
  },
  home: {
    name: '햇살맨션 101호', w: 1500, side: 150, door: 275, refl: 0.06, tile: 46, paper: 'stripe', panels: 110,
    ceil: ['#8a7a6a', '#c8b8a2'], wall: ['#dccab0', '#c2ac8e'], dado: ['#8a6a52', '#6e5240'], sideW: ['#a08a70', '#c6b296'],
    floor: [[0, '#a8805e'], [0.3, '#8e6a4c'], [1, '#4a3424']],
    lamps: [{ x: 750, kind: 'flush' }], lampCol: '#ffe6c0',
    blocks: [{ x0: 1056, x1: 1324, y1: 628 }],
    acts: [{ x: 275, id: 'exit', label: '나가기' }, { x: 580, id: 'tv', label: 'TV 보기' }, { x: 910, id: 'desk', label: '책상' }, { x: 1190, id: 'bed', label: '잠자기' }],
  },
  rooftop: {
    name: '달빛 상점가 옥탑방', w: 1460, side: 150, door: 270, refl: 0.05, tile: 48, paper: 'stripe',
    ceil: ['#6f6458', '#a89986'], wall: ['#d4c8b6', '#bba992'], dado: ['#7a624c', '#5e4a38'], sideW: ['#8d7b68', '#b5a38c'],
    floor: [[0, '#9c7858'], [0.3, '#806046'], [1, '#443022']],
    lamps: [{ x: 730, kind: 'pendant' }], lampCol: '#ffe0b2',
    blocks: [{ x0: 1030, x1: 1280, y1: 626 }],
    acts: [
      { x: 270, id: 'exit', label: '옥탑방 나가기' },
      { x: 555, id: 'tv', label: 'TV 보기' },
      { x: 715, id: 'terrace', label: '옥상 창가 바람 쐬기' },
      { x: 885, id: 'desk', label: '책상' },
      { x: 1155, id: 'bed', label: '잠자기' },
    ],
  },
  farmhouse: {
    name: '들녘 시골 농가', w: 1460, side: 150, door: 270, refl: 0.04, tile: 54, paper: 'hanji', planks: 84,
    ceil: ['#6e5640', '#9c8062'], wall: ['#dfd3ba', '#c8b89b'], dado: ['#70523a', '#543c28'], sideW: ['#8e7356', '#b8a286'],
    floor: [[0, '#b58d58'], [0.3, '#9a7446'], [1, '#523b22']],
    lamps: [{ x: 730, kind: 'flush' }], lampCol: '#ffdfaa',
    blocks: [{ x0: 742, x1: 898, y0: 540, y1: 586 }, { x0: 1035, x1: 1255, y1: 616 }],
    acts: [
      { x: 270, id: 'exit', label: '마당으로 나가기' },
      { x: 535, id: 'tv', label: 'TV 보기' },
      { x: 820, id: 'farmtea', label: '마루에서 보리차 마시기' },
      { x: 1145, id: 'bed', label: '이불 펴고 잠자기' },
    ],
  },
  minbak: {
    name: '바람곶 바닷가 민박', w: 1380, side: 150, door: 270, refl: 0.05, tile: 50, planks: 80,
    ceil: ['#7c7468', '#b8aa98'], wall: ['#dae4e6', '#c0cfd4'], dado: ['#866a50', '#664e3a'], sideW: ['#968c82', '#b9c6ca'],
    floor: [[0, '#b49068'], [0.3, '#987654'], [1, '#523c28']],
    lamps: [{ x: 690, kind: 'flush' }], lampCol: '#fff0d4',
    blocks: [{ x0: 990, x1: 1210, y1: 620 }],
    acts: [
      { x: 270, id: 'exit', label: '해변으로 나가기' },
      { x: 520, id: 'tv', label: 'TV 보기' },
      { x: 795, id: 'washfeet', label: '수돗가에서 모래 씻기' },
      { x: 1100, id: 'bed', label: '민박방에서 잠자기' },
    ],
  },
  market: { // basement of an empty building, reached by a ladder up from the sewer; upstairs door is locked
    name: '지하 암시장', w: 1950, side: 150, door: 290, refl: 0.05, tile: 90,
    ceil: ['#141416', '#2a2a2e'], wall: ['#5a5650', '#46423e'], dado: ['#2e2c2a', '#22201e'], sideW: ['#2a2826', '#4a4642'],
    floor: [[0, '#6a665e'], [0.3, '#54504a'], [1, '#242220']],
    lamps: [{ x: 640, kind: 'bare' }, { x: 1060, kind: 'bare' }, { x: 1440, kind: 'bare' }], lampCol: '#ffcf8a',
    blocks: [{ x0: 500, x1: 800, y1: 590 }, { x0: 920, x1: 1180, y1: 584 }, { x0: 1320, x1: 1520, y0: 600, y1: 640 }],
    acts: [{ x: 290, id: 'exit', label: '사다리로 내려가기' }, { x: 650, id: 'dealer', label: '총포상 영감' }, { x: 1050, id: 'fence', label: '장물아비' }, { x: 1420, id: 'broker', label: '정보상' }, { x: 1690, id: 'stairs', label: '계단 올라가기' }],
  },
};
for (const k in ROOMS) ROOMS[k].id = k;
// keep a point (player feet) out of the room's furniture footprints; pad = body half-width
function pushOut(RM, pt, pad = 22) {
  for (const b of RM.blocks) {
    const x0 = b.x0 - pad, x1 = b.x1 + pad, y0 = b.y0 ?? -1e9, y1 = b.y1 + 4;
    if (pt.x <= x0 || pt.x >= x1 || pt.y <= y0 || pt.y >= y1) continue;
    const moves = [[x0 - pt.x, 0], [x1 - pt.x, 0], [0, y1 - pt.y]];
    if (b.y0 != null) moves.push([0, y0 - pt.y]);
    const [dx, dy] = moves.reduce((a, m) => (Math.abs(m[0] + m[1]) < Math.abs(a[0] + a[1]) ? m : a));
    pt.x += dx; pt.y += dy;
  }
}

// ---- perspective ----
// lines of constant x run from the back wall (x) to the front edge, where the side-wall corner lands on screen 0
function proj(RM, cam) {
  const cx = RM.w / 2, f = cx / (cx - RM.side);
  return (x, y, up = 0) => { const t = (y - RF) / (H - RF), s = 1 + (f - 1) * t; return [x + (cx + (x - cx) * f - x) * t - cam, y - up * s, s]; };
}
const quad = (c, a, b, d, e, fill) => PG(c, [a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]], fill);
// furniture box: x0..x1 along the room, y0 (back) .. y1 (front) in floor depth, standing from height z to z + h
// Solid faces get a little material light: the front darkens towards the floor with a lit top edge and a contact line,
// the top brightens towards us. Glass (rgba) and col.flat stay as given.
const isHex = v => typeof v === 'string' && v.length === 7 && v[0] === '#';
function floorBox(c, p, vx, x0, x1, y0, y1, z, h, col) {
  const bl = p(x0, y0, z + h), br = p(x1, y0, z + h), fl = p(x0, y1, z + h), fr = p(x1, y1, z + h);
  const bl0 = p(x0, y0, z), br0 = p(x1, y0, z), fl0 = p(x0, y1, z), fr0 = p(x1, y1, z);
  const shade = !col.flat, fw = fr[0] - fl[0], fh = fl0[1] - fl[1];
  if (col.side) { const sd = shade && isHex(col.side) && fh > 8 ? vg(c, fr[1], fr0[1], [[0, okMix(col.side, '#ffffff', 0.05)], [1, okMix(col.side, '#000010', 0.15)]]) : col.side; if (br0[0] < vx) quad(c, fr, br, br0, fr0, sd); else if (bl0[0] > vx) quad(c, fl, bl, bl0, fl0, sd); }
  if (h > 0) {
    const f = Array.isArray(col.front) ? vg(c, fl[1], fl0[1], col.front) : shade && isHex(col.front) && fh >= 6 && fw >= 8 ? vg(c, fl[1], fl0[1], [[0, okMix(col.front, '#ffffff', 0.07)], [1, okMix(col.front, '#000010', 0.14)]]) : col.front;
    quad(c, fl, fr, fr0, fl0, f);
    if (shade && fh >= 5 && fw >= 10 && (isHex(col.front) || Array.isArray(col.front))) { R(c, fl[0], fl[1], fw, 1.2, 'rgba(255,255,255,0.2)'); if (z === 0) R(c, fl0[0], fl0[1] - 1.5, fw, 1.5, 'rgba(0,0,16,0.28)'); }
  }
  const th = fl[1] - bl[1];
  quad(c, bl, br, fr, fl, shade && isHex(col.top) && th >= 4 ? vg(c, bl[1], fl[1], [[0, okMix(col.top, '#000010', 0.08)], [1, okMix(col.top, '#ffffff', 0.06)]]) : col.top);
  return { bl, br, fl, fr };
}
// panel seams and pulls on the front face of a floor box (front edge at depth y, faces from z0 to z1): cols x rows doors/drawers
function fronts(c, p, x0, x1, y, z0, z1, cols, rows, pull = '#c8b890', knob) {
  const a = p(x0, y, z0), b = p(x1, y, z1), w = b[0] - a[0], h = a[1] - b[1];
  for (let i = 1; i < cols; i++) { const x = a[0] + w * i / cols; R(c, x - 0.8, b[1] + 2, 1.6, h - 4, 'rgba(0,0,16,0.3)'); }
  for (let j = 1; j < rows; j++) { const y = b[1] + h * j / rows; R(c, a[0] + 2, y - 0.8, w - 4, 1.6, 'rgba(0,0,16,0.3)'); }
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cx = a[0] + w * (i + 0.5) / cols, cy = b[1] + h * (j + (rows > 1 ? 0.5 : 0.3)) / rows;
    if (knob) E(c, cols > 1 ? (i % 2 ? a[0] + w * i / cols + 6 : a[0] + w * (i + 1) / cols - 6) : cx, cy, 2, 2, pull); else { R(c, cx - 8, cy - 1, 16, 2.4, pull); R(c, cx - 8, cy - 1, 16, 0.8, rgba('#ffffff', 0.4)); } }
}
// a vertical plane across the depth at room x (chair backs, booth ends): y from ya to yb, height za..zb
const sideQuad = (c, p, x, ya, yb, za, zb, fill) => quad(c, p(x, ya, zb), p(x, yb, zb), p(x, yb, za), p(x, ya, za), fill);
// a potted plant on the floor: a tapered planter and a crown of overlapping leaves in three greens
function pottedPlant(c, p, vx, x, y, size = 1, pot = '#c8bca8') {
  const m = p(x, y); softShadow(c, m[0], m[1], 30 * size, 6, 0.3);
  floorBox(c, p, vx, x - 16 * size, x + 16 * size, y - 14 * size, y, 0, 34 * size, { front: pot, top: okMix(pot, '#000010', 0.45), side: okMix(pot, '#000010', 0.2) });
  const q = p(x, y - 7 * size, 34 * size), sc = q[2] * size, cx = q[0], cy = q[1];
  R(c, cx - 1.5, cy - 30 * sc, 3, 30 * sc, '#5a4a32');
  for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + (hash01(k * 7 + x) - 0.5) * 2.6, r = (18 + hash01(k * 3 + x) * 26) * sc, lx = cx + Math.cos(a) * r, ly = cy - 28 * sc + Math.sin(a) * r * 0.8;
    c.save(); c.translate(lx, ly); c.rotate(a + Math.PI / 2); E(c, 0, 0, 5 * sc, 13 * sc, ['#2e5a34', '#3e7244', '#4e8a50'][k % 3]); R(c, -0.5, -11 * sc, 1, 22 * sc, 'rgba(0,0,0,0.15)'); c.restore(); }
}
// shop till on a counter at depth y, top z: a low base, the staff screen seen from behind on a stem, a card reader facing us
function till(c, p, vx, x, y, z) {
  floorBox(c, p, vx, x, x + 50, y, y + 14, z, 8, { front: '#2a2e36', top: '#3a3e48', side: '#1e2228' });
  const a = p(x + 6, y + 2, z + 8), b = p(x + 46, y + 2, z + 8), sc = a[2];
  R(c, (a[0] + b[0]) / 2 - 2, a[1] - 14 * sc, 4, 14 * sc, '#3a3e46'); PG(c, [a[0], a[1] - 14 * sc, b[0], b[1] - 14 * sc, b[0] + 2, b[1] - 46 * sc, a[0] - 2, a[1] - 46 * sc], '#3a3e46'); R(c, a[0] + 3, a[1] - 42 * sc, b[0] - a[0] - 6, 3, rgba('#ffffff', 0.08));
  const r = p(x + 54, y + 10, z); floorBox(c, p, vx, x + 54, x + 70, y + 6, y + 14, z, 4, { front: '#2a2e36', top: '#3a3e48' }); R(c, r[0] + 1, r[1] - 18 * sc, 14 * sc, 14 * sc, '#2a2e36'); R(c, r[0] + 3, r[1] - 16 * sc, 10 * sc, 6 * sc, '#5ad0a0');
}
function softShadow(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,12,${a})`); g.addColorStop(1, 'rgba(0,0,12,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
function frameRect(c, x, y, w, h, t, col) { R(c, x - t, y - t, w + 2 * t, t, col); R(c, x - t, y + h, w + 2 * t, t, col); R(c, x - t, y, t, h, col); R(c, x + w, y, t, h, col); }
// the outside seen through a window or glass door. The cached wall only gets a hole here (its frames and glass tint
// are drawn over it afterwards); windowView() fills the hole every frame with the street's own sky and far layers,
// panned a little with the room camera so the town drifts behind the frame like it does outside.
function outsideView(c, x, y, w, h, st) { st.windows.push([x, y, w, h]); c.clearRect(x, y, w, h); }
const WIN_PAR = 1.5; // room camera -> street camera for the view (far layers then apply their own parallax)
function windowView(c, x, y, w, h, st, cam) {
  const P = st.P, ocam = AREA.loop ? st.streetCam + cam * WIN_PAR : clamp(st.streetCam + cam * WIN_PAR, 0, WORLD_W - W), hy = y + h * 0.88;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.translate(x + w / 2 - W / 4, hy - GY * 0.5); c.scale(0.5, 0.5);
  drawSky(c, P, ocam, st.t); drawFar(c, ocam, P.k);
  R(c, 0, GY, W, H - GY, vg(c, GY, H, okStops(P.ground, 12)));
  c.restore();
}

// ---- static parts, drawn at cam = 0 into room-wide bitmaps ----
function roomShell(c, RM) {
  const L = RM.side, Rr = RM.w - RM.side, r0 = RM.w;
  PG(c, [0, 0, r0, 0, Rr, RT, L, RT], vg(c, 0, RT, okStops([[0, RM.ceil[0]], [1, RM.ceil[1]]], 10)));
  PG(c, [L, RF, Rr, RF, r0, H, 0, H], vg(c, RF, H, okStops(RM.floor, 16)));
  // floor seams: rows widening toward us + lines following the perspective
  c.save(); PG(c, [L, RF, Rr, RF, r0, H, 0, H], 'rgba(0,0,0,0)'); c.clip();
  c.fillStyle = 'rgba(0,0,16,0.06)';
  for (let i = 1; i < 10; i++) c.fillRect(0, RF + (H - RF) * Math.pow(i / 10, 1.5), RM.w, 1);
  const p = proj(RM, 0); c.strokeStyle = 'rgba(0,0,16,0.05)'; c.lineWidth = 1;
  for (let x = L; x <= Rr; x += RM.tile) { const a = p(x, RF), b = p(x, H); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  c.restore();
  const D = RM.dadoH || 64, dh = D * H / (RF - RT); // dado continues on the side walls, taller toward us
  for (const [o, i] of [[0, L], [r0, Rr]]) {
    PG(c, [o, 0, i, RT, i, RF, o, H], lin(c, o, 0, i, 0, [[0, RM.sideW[0]], [1, RM.sideW[1]]]));
    PG(c, [i, RF - D, i, RF, o, H, o, H - dh], rgba(RM.dado[1], 0.5));
    const k = H / (RF - RT), at = (y0, y1) => [i, RF - y0, i, RF - y1, o, H - y1 * k, o, H - y0 * k]; // a strip at heights y0..y1 above the floor, carried along the side wall
    PG(c, at(D, D + 6), okMix(RM.dado[0], '#ffffff', 0.12)); PG(c, at(D - 3, D), 'rgba(0,0,16,0.18)'); PG(c, at(0, 12), okMix(RM.dado[1], '#000010', 0.3)); // chair rail, baseboard
    R(c, i - 1, RT, 2, RF - RT, 'rgba(0,0,16,0.14)');
  }
  for (const l of RM.lamps) {
    const x = l.x;
    if (l.kind === 'panel') { PG(c, [x - 92, RT - 40, x + 92, RT - 40, x + 104, RT - 26, x - 104, RT - 26], '#f2fbf8'); R(c, x - 104, RT - 26, 208, 3, '#9ab0b0'); Lights.glow(x, RT + 40, 240, RM.lampCol, 0.1); Lights.pool(x, 600, 260, 50, RM.lampCol, 0.1); }
    if (l.kind === 'pendant') { R(c, x - 1, 0, 2, RT - 46, '#141018'); PG(c, [x - 30, RT - 26, x + 30, RT - 26, x + 12, RT - 50, x - 12, RT - 50], '#2a2230'); E(c, x, RT - 26, 30, 4, '#ffe6b8'); Lights.glow(x, RT - 20, 90, RM.lampCol, 0.22); Lights.pool(x, 610, 230, 46, RM.lampCol, 0.14); }
    if (l.kind === 'bare') { R(c, x - 1, 0, 2, RT - 34, '#0a0a0c'); R(c, x - 5, RT - 40, 10, 8, '#2a2622'); E(c, x, RT - 26, 8, 10, '#ffe2b0'); Lights.glow(x, RT - 26, 120, RM.lampCol, 0.3); Lights.pool(x, 610, 240, 46, RM.lampCol, 0.16); }
    if (l.kind === 'flush') { E(c, x, RT - 30, 50, 9, '#f6ead6'); E(c, x, RT - 33, 50, 5, '#fff6e6'); Lights.glow(x, RT + 20, 300, RM.lampCol, 0.12); Lights.pool(x, 610, 300, 60, RM.lampCol, 0.1); }
  }
}
function roomWall(c, RM, st) {
  const L = RM.side, w = RM.w - 2 * RM.side, p = proj(RM, 0), vx = RM.w / 2;
  R(c, L, RT, w, RF - RT, vg(c, RT, RF, okStops([[0, RM.wall[0]], [1, RM.wall[1]]], 10)));
  if (RM.paper) wallPaper(c, RM, L, w);
  const D = RM.dadoH || 64;
  R(c, L, RF - D, w, D, vg(c, RF - D, RF, [[0, RM.dado[0]], [1, RM.dado[1]]]));
  if (RM.planks) for (let x = L + RM.planks; x < L + w; x += RM.planks) { R(c, x, RF - D, 1.5, D, 'rgba(0,0,16,0.22)'); R(c, x + 1.5, RF - D, 1, D, rgba('#ffffff', 0.1)); if (hash01(x) < 0.5) R(c, x - RM.planks * 0.5, RF - D + 6, 1, D - 18, 'rgba(60,30,10,0.06)'); } // tongue-and-groove boards
  if (RM.panels) { const py = RF - D + 12, ph = D - 30; for (let x = L + 24; x + RM.panels <= L + w - 16; x += RM.panels + 16) { R(c, x, py, RM.panels, ph, 'rgba(0,0,16,0.08)'); R(c, x, py, RM.panels, 1.5, 'rgba(0,0,16,0.24)'); R(c, x, py + ph - 1.5, RM.panels, 1.5, rgba('#ffffff', 0.14)); R(c, x, py, 1.5, ph, 'rgba(0,0,16,0.2)'); R(c, x + RM.panels - 1.5, py, 1.5, ph, rgba('#ffffff', 0.1)); R(c, x + 6, py + 6, RM.panels - 12, ph - 12, rgba('#ffffff', 0.03)); } } // raised panels in the dado
  R(c, L, RF - D - 6, w, 6, okMix(RM.dado[0], '#ffffff', 0.12)); R(c, L, RF - D - 6, w, 1.5, rgba('#ffffff', 0.22)); R(c, L, RF - D, w, 3, 'rgba(0,0,16,0.22)'); // chair rail with its shadow
  R(c, L, RF - 12, w, 12, okMix(RM.dado[1], '#000010', 0.3)); R(c, L, RF - 12, w, 1.5, rgba('#ffffff', 0.12)); // baseboard
  R(c, L, RT, w, 8, okMix(RM.wall[0], '#ffffff', 0.2)); R(c, L, RT + 8, w, 2, okMix(RM.wall[0], '#000010', 0.18)); // crown moulding
  R(c, L, RT + 10, w, 14, vg(c, RT + 10, RT + 24, [[0, 'rgba(0,0,16,0.12)'], [1, 'rgba(0,0,16,0)']]));
  st.windows = RM.windows = []; roomWall.RM = RM;
  ROOM_ART[RM.id].wall(c, RM, st, p, vx);
}

// The dummy-window grammar (world.js windowsGrid) for things on the walls: a dark shadow line, a frame with a lit top edge,
// a three-stop fill, then either a reveal (recessed: dark top and left, lit right) or a bevel (proud of the wall), and a sill with its shadow.
function inset(c, x, y, w, h, fill, frame, o = {}) {
  const f = o.f ?? 4;
  R(c, x - f - 1, y - f - 1, w + 2 * f + 2, h + 2 * f + 2, 'rgba(0,0,16,0.3)'); R(c, x - f, y - f, w + 2 * f, h + 2 * f, frame); R(c, x - f, y - f, w + 2 * f, 1.5, rgba('#ffffff', 0.2));
  if (fill) R(c, x, y, w, h, Array.isArray(fill) ? vg(c, y, y + h, fill) : fill);
  R(c, x, y, w, Math.min(5, h * 0.1), 'rgba(0,0,16,0.32)'); R(c, x, y, 3, h, 'rgba(0,0,16,0.22)'); R(c, x + w - 2, y, 2, h, rgba('#d0d0e8', 0.12));
  if (o.sill) { R(c, x - f - 4, y + h + f, w + 2 * f + 8, 4, okMix(frame, '#ffffff', 0.25)); R(c, x - f - 4, y + h + f + 4, w + 2 * f + 8, 3, 'rgba(0,0,16,0.28)'); }
}
// a window or glass door in the same grammar: frame block, then the hole onto the outside view, then the reveal over it
function winHole(c, st, x, y, w, h, frame, f = 6, sill = false) {
  inset(c, x, y, w, h, null, frame, { f, sill }); outsideView(c, x, y, w, h, st);
  R(c, x, y, w, Math.min(5, h * 0.1), 'rgba(0,0,16,0.32)'); R(c, x, y, 3, h, 'rgba(0,0,16,0.22)'); R(c, x + w - 2, y, 2, h, rgba('#d0d0e8', 0.12)); R(c, x, y, w, Math.min(18, h * 0.1), rgba('#c8d8f0', 0.05));
}
// a door in the same grammar: casing with a lit top, slab with a three-stop fill and a reveal, raised panels, kick plate, lever or knob
function panelDoor(c, x, y, w, h, col, o = {}) {
  const cs = o.casing || okMix(col, '#000010', 0.35), t = o.t ?? 6;
  R(c, x - t - 1, y - t - 1, w + 2 * t + 2, h + t + 1, 'rgba(0,0,16,0.3)'); R(c, x - t, y - t, w + 2 * t, h + t, lin(c, x - t, 0, x + w + t, 0, [[0, okMix(cs, '#ffffff', 0.1)], [1, cs]])); R(c, x - t, y - t, w + 2 * t, 1.5, rgba('#ffffff', 0.2));
  R(c, x, y, w, h, vg(c, y, y + h, [[0, okMix(col, '#ffffff', 0.08)], [0.6, col], [1, okMix(col, '#000010', 0.18)]]));
  R(c, x, y, w, 4, 'rgba(0,0,16,0.3)'); R(c, x, y, 3, h, 'rgba(0,0,16,0.2)'); R(c, x + w - 2, y, 2, h, rgba('#ffffff', 0.12));
  const n = o.panels || 0, kick = o.kick ? 20 : 0, px = x + 14, pw = w - 28 - (o.glass ? 0 : 0), ph = n ? (h - 28 - kick - 12 * (n - 1)) / n : 0;
  for (let k = 0; k < n; k++) { const py = y + 14 + k * (ph + 12); R(c, px, py, pw, ph, 'rgba(0,0,16,0.05)'); R(c, px, py, pw, 1.5, 'rgba(0,0,16,0.25)'); R(c, px, py, 1.5, ph, 'rgba(0,0,16,0.18)'); R(c, px, py + ph - 1.5, pw, 1.5, rgba('#ffffff', 0.16)); R(c, px + pw - 1.5, py, 1.5, ph, rgba('#ffffff', 0.12)); }
  if (o.kick) { R(c, x + 3, y + h - 18, w - 6, 16, lin(c, x, 0, x + w, 0, [[0, '#9aa0a8'], [0.5, '#c8ccd2'], [1, '#8a9098']])); R(c, x + 3, y + h - 18, w - 6, 1, rgba('#ffffff', 0.5)); }
  const hx = o.left ? x + 12 : x + w - 16, hy = y + h * 0.52;
  if (o.knob) { E(c, hx, hy, 5.5, 5.5, '#b8a070'); E(c, hx - 1.5, hy - 1.5, 2, 2, rgba('#ffffff', 0.5)); }
  else { R(c, hx - 2, hy - 6, 6, 12, '#a8acb4'); R(c, o.left ? hx : hx - 16, hy - 2, 18, 4, '#c8ccd2'); R(c, o.left ? hx : hx - 16, hy - 2, 18, 1, rgba('#ffffff', 0.6)); }
}
function plaque(c, x, y, w, h, fill, frame, f = 3) {
  R(c, x - f + 2, y - f + 3, w + 2 * f, h + 2 * f, 'rgba(0,0,16,0.2)'); R(c, x - f - 1, y - f - 1, w + 2 * f + 2, h + 2 * f + 2, 'rgba(0,0,16,0.25)');
  R(c, x - f, y - f, w + 2 * f, h + 2 * f, frame); R(c, x - f, y - f, w + 2 * f, 1.5, rgba('#ffffff', 0.22)); R(c, x - f, y + h + f - 1.5, w + 2 * f, 1.5, 'rgba(0,0,16,0.28)');
  R(c, x, y, w, h, Array.isArray(fill) ? vg(c, y, y + h, fill) : fill); R(c, x, y, w, 1.5, 'rgba(0,0,16,0.22)'); R(c, x, y, 1.5, h, 'rgba(0,0,16,0.14)'); R(c, x, y + h - 1, w, 1, rgba('#ffffff', 0.18));
}
// faint wallpaper: 'hanji' (fibres), 'stripe' (pinstripes), 'tile' (glazed square tiles above the dado)
function wallPaper(c, RM, L, w) {
  const top = RT + 10, bot = RF - (RM.dadoH || 64);
  if (RM.paper === 'hanji') for (let i = 0; i < w * 0.5; i++) { const x = L + hash01(i * 3 + 1) * w, y = top + hash01(i * 7 + 2) * (bot - top); c.save(); c.translate(x, y); c.rotate(hash01(i * 11) * 3.14); R(c, 0, 0, 4 + hash01(i * 5) * 8, 0.8, hash01(i) < 0.5 ? 'rgba(90,60,30,0.07)' : 'rgba(255,255,255,0.12)'); c.restore(); }
  if (RM.paper === 'stripe') for (let x = L; x < L + w; x += 26) { R(c, x, top, 9, bot - top, 'rgba(255,255,255,0.035)'); R(c, x + 9, top, 1, bot - top, 'rgba(0,0,16,0.05)'); }
  if (RM.paper === 'tile') { c.fillStyle = 'rgba(0,0,16,0.07)'; for (let y = bot; y > top; y -= 22) c.fillRect(L, y, w, 1); for (let x = L; x < L + w; x += 22) c.fillRect(x, top, 1, bot - top); }
}
// ---- per-room art: wall() is cached (back wall and furniture against it), floor() is drawn every frame and
// returns [{y, draw}] so the player is depth-sorted against it ----
const PRODUCT = ['#c87a6a', '#e0c080', '#6aa0b4', '#9ab88a', '#d8d0c4', '#8a7ab0', '#d89a5a'];
const pick = seed => PRODUCT[(hash01(seed) * PRODUCT.length) | 0];
const BOOK = ['#7a3a34', '#33406e', '#3a5a46', '#8a6a30', '#5a3a5a', '#c8b89a', '#2c5a6a', '#6a5a4a'];
const ROOM_ART = {
  store: {
    wall(c, RM, st) {
      R(c, RM.side, RT + 16, RM.w - 2 * RM.side, 38, '#2c6a6c'); R(c, RM.side, RT + 54, RM.w - 2 * RM.side, 3, '#1e4e50');
      T(c, '달빛 편의점', 450, RT + 36, 17, '#eee6d2', 700); T(c, '24시간 · 택배 · 공과금 수납', 1050, RT + 36, 14, '#d8eee8', 600);
      // glass entrance door
      const dx = 228, dy = RF - 236; R(c, dx - 16, dy - 16, 156, 252, '#5a7a80'); R(c, dx - 16, dy - 16, 156, 2, rgba('#ffffff', 0.15)); R(c, dx + 138, dy - 16, 2, 252, 'rgba(0,0,16,0.25)'); winHole(c, st, dx, dy, 124, 236, '#34505a'); R(c, dx, dy, 124, 236, rgba('#1a3a50', 0.22)); R(c, dx + 61, dy, 2, 236, '#34505a'); R(c, dx + 50, dy + 120, 4, 34, '#c8d4d4'); R(c, dx + 70, dy + 120, 4, 34, '#c8d4d4');
      plaque(c, 403, 253, 68, 90, [[0, '#30220e'], [1, '#22180a']], '#8a6a30', 3); T(c, '1+1', 437, 288, 22, '#f4e2b8', 800); T(c, '음료', 437, 318, 13, '#d8c8a0', 600);
      // back shelf behind the counter
      R(c, 520, 250, 290, 110, '#3a5a60'); for (let r = 0; r < 3; r++) { R(c, 524, 286 + r * 34, 282, 3, '#5e7e84'); for (let i = 0; i < 18; i++) R(c, 528 + i * 15.5, 262 + r * 34, 11, 22, pick(400 + r * 31 + i)); }
      // food shelves
      R(c, 860, RF - 250, 360, 250, '#e2eae8'); R(c, 860, RF - 250, 360, 8, '#b8c8c6');
      for (let r = 0; r < 5; r++) { const y = RF - 236 + r * 48; R(c, 866, y + 38, 348, 5, '#9aacaa'); let px = 870, i = 0; while (px < 1206) { const sd = 700 + r * 97 + i++, pw = 14 + ((hash01(sd) * 3) | 0) * 6, ph = 18 + hash01(sd + 50) * 16; R(c, px, y + 38 - ph, pw - 2, ph, pick(sd + 9)); R(c, px, y + 38 - ph, pw - 2, 3, 'rgba(255,255,255,0.18)'); px += pw; } }
      for (const sx of [860, 1040, 1216]) R(c, sx, RF - 250, 4, 250, '#b8c8c6');
      // drink fridge
      R(c, 1216, RF - 270, 124, 270, '#2a4048');
      for (const fx of [1224, 1280]) R(c, fx, RF - 262, 52, 230, vg(c, RF - 262, RF - 32, [[0, '#cff0f4'], [1, '#7ac0cc']]));
      for (let r = 0; r < 5; r++) { for (let i = 0; i < 6; i++) R(c, 1228 + i * 17 + (i > 2 ? 4 : 0), RF - 250 + r * 44, 10, 26, pick(900 + r * 13 + i)); R(c, 1224, RF - 220 + r * 44, 108, 2, 'rgba(40,70,80,0.4)'); }
      Lights.rect(1224, RF - 262, 108, 230, '#c8f4f8', 0.12); Lights.glow(1278, RF - 150, 160, '#c8f4f8', 0.1);
    },
    floor(c, RM, st, p, vx) {
      return [
        { y: 0, draw: () => quad(c, p(222, RF + 2), p(358, RF + 2), p(358, RF + 40), p(222, RF + 40), rgba('#2a3a40', 0.55)) }, // door mat
        { y: 588, draw: () => {
          const m = p(660, 588); softShadow(c, m[0], m[1], 170, 16, 0.35);
          floorBox(c, p, vx, 520, 800, 540, 588, 0, 92, { front: [[0, '#3c7074'], [1, '#22464c']], top: '#e4ebe9', side: '#2a5458' });
          fronts(c, p, 524, 796, 588, 10, 86, 3, 1, '#a8c8c8');
          { const a = p(520, 588, 0), b = p(800, 588, 8); R(c, a[0], b[1], b[0] - a[0], a[1] - b[1], '#1e3438'); const t = p(520, 588, 70); R(c, t[0], t[1], b[0] - a[0], 4, '#e8a040'); } // kick plate, brand stripe
          till(c, p, vx, 560, 548, 92);
          { const g = p(690, 560, 92), sc = g[2]; R(c, g[0], g[1] - 30 * sc, 60 * sc, 30 * sc, '#c8ccd4'); for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) R(c, g[0] + (3 + k * 9.4) * sc, g[1] - (27 - r * 9) * sc, 7 * sc, 7 * sc, ['#e84a4a', '#4ac8a8', '#f0c040', '#8a5ac8', '#4a8ae8', '#f08a3a'][(k + r * 2) % 6]); // gum and candy rack
            const h = p(760, 556, 92); R(c, h[0], h[1] - 20 * sc, 22 * sc, 20 * sc, '#f4f2ee'); R(c, h[0] + 2, h[1] - 18 * sc, 18 * sc, 3, '#3e9a6a'); } // a roll of bags
        } },
      ];
    },
  },
  gym: {
    wall(c, RM, st, p, vx) {
      for (let i = 0; i < 6; i++) { const wx = 440 + i * 190; winHole(c, st, wx, RT + 34, 150, 56, '#2a2236', 4, true); R(c, wx + 74, RT + 34, 2, 56, '#2a2236'); } // the only look outside
      R(c, 214, RF - 238, 142, 238, '#3a3446'); R(c, 214, RF - 238, 142, 1.5, rgba('#ffffff', 0.15)); R(c, 354, RF - 238, 2, 238, 'rgba(0,0,16,0.3)'); // casing
      R(c, 226, RF - 226, 118, 226, '#2a2434'); R(c, 232, RF - 220, 106, 220, vg(c, RF - 220, RF, [[0, '#5e5a6c'], [0.6, '#4e4a5c'], [1, '#44404e']])); R(c, 232, RF - 220, 106, 4, 'rgba(0,0,16,0.3)'); R(c, 232, RF - 220, 3, 220, 'rgba(0,0,16,0.2)');
      R(c, 244, RF - 150, 82, 12, '#8a8e96'); R(c, 244, RF - 150, 82, 1.5, rgba('#ffffff', 0.3)); R(c, 244, RF - 138, 82, 2, 'rgba(0,0,16,0.3)'); R(c, 246, RF - 216, 78, 3, '#3a3646'); // panic bar, closer
      RR(c, 258, RF - 196, 54, 22, 3, '#1e8a5a'); T(c, '비상구', 285, RF - 185, 11, '#e8f4ea', 700);
      { const bx = 1080, by = RT + 116, bw = 420, bh = 54; R(c, bx + 3, by + 4, bw, bh, 'rgba(0,0,16,0.25)'); R(c, bx, by, bw, bh, vg(c, by, by + bh, [[0, '#8a3430'], [0.6, '#7a2e2a'], [1, '#6a2622']])); R(c, bx, by, bw, 1.5, rgba('#ffffff', 0.18)); R(c, bx, by + bh - 4, bw, 4, '#5a1e1a');
        for (let k = 1; k < 6; k++) R(c, bx + bw * k / 6, by + 2, 1, bh - 6, 'rgba(0,0,16,0.08)'); for (const gx of [bx + 8, bx + bw - 14]) for (const gy of [by + 6, by + bh - 12]) { E(c, gx + 3, gy + 3, 3.5, 3.5, '#c8ccd4'); E(c, gx + 3, gy + 3, 1.8, 1.8, '#3a1a18'); } } T(c, '튼튼 복싱', 1290, RT + 144, 24, '#f2e2c0', 800); // vinyl banner with grommets
      plaque(c, 886, 268, 98, 84, [[0, '#423042'], [1, '#32243a']], '#2a1e2c', 6); T(c, '기본기!', 935, 300, 20, '#e8c47c', 800); R(c, 900, 322, 70, 2, rgba('#e8c47c', 0.6)); T(c, '줄넘기 · 섀도', 935, 336, 10, '#c8b8c8', 500);
      for (let i = 0; i < 4; i++) { const gx = 1030 + i * 26; R(c, gx - 0.5, 380, 1, 10, '#1a1420'); E(c, gx, 400, 9, 12, i % 2 ? '#a83a34' : '#2a4a8a'); }
      for (const lx of [480, 744]) floorBox(c, p, vx, lx, lx + 6, RF + 4, RF + 24, 0, 22, { front: '#3a3e46', top: '#3a3e46', flat: 1 }); // bench: steel legs, a padded top with piping and stitched panels
      floorBox(c, p, vx, 470, 760, RF + 2, RF + 26, 22, 10, { front: '#6a2a2a', top: '#8a3a34', side: '#4a1c1c' });
      { const a = p(472, RF + 26, 22), b = p(758, RF + 26, 32); R(c, a[0], b[1] + 1, b[0] - a[0], 1, rgba('#e8c8b8', 0.35)); for (let k = 1; k < 4; k++) { const x = a[0] + (b[0] - a[0]) * k / 4; R(c, x, b[1], 1, a[1] - b[1], 'rgba(0,0,0,0.25)'); } }
      for (const [tx, col] of [[560, '#f0ece4'], [700, '#3a5a8a']]) { const q = p(tx, RF + 14, 32); RR(c, q[0], q[1] - 8, 26, 8, 3, col); } // a folded towel, a gym bag
    },
    floor(c, RM, st, p, vx) {
      return [
        { y: 600, draw: () => { // sandbag on a chain from the ceiling, swinging
          const [ax, ay, s] = p(620, 600);
          softShadow(c, ax, ay, 46 * s, 8 * s, 0.35 - Math.min(0.15, Math.abs(st.bagAngle) * 0.3));
          c.save(); c.translate(ax, 0); c.rotate(st.bagAngle || 0); c.scale(s, 1);
          const top = ay - 140 * s - 86 * s; // bag hangs about 86 units above the floor
          R(c, -1.5, 0, 3, top - 22, '#3a3640'); c.strokeStyle = '#3a3640'; c.lineWidth = 2;
          for (const dx of [-14, 14]) { c.beginPath(); c.moveTo(0, top - 22); c.lineTo(dx, top + 2); c.stroke(); }
          const bh = 140 * s;
          RR(c, -24, top, 48, bh, 14, vg(c, top, top + bh, [[0, '#a8443c'], [0.5, '#8c3430'], [1, '#5e2220']])); R(c, -24, top + bh * 0.2, 48, 5, '#4a1a18'); R(c, -24, top + bh * 0.76, 48, 5, '#4a1a18'); R(c, 8, top + 6, 10, bh - 10, 'rgba(0,0,0,0.14)');
          c.restore();
        } },
        { y: 566, draw: () => { // coach's desk
          const m = p(935, 566); softShadow(c, m[0], m[1], 100, 12, 0.3);
          floorBox(c, p, vx, 860, 1010, 528, 566, 0, 72, { front: [[0, '#5a4a3a'], [1, '#3a2e24']], top: '#7a6450', side: '#3a2e24' });
          { const a = p(866, 566, 0), b = p(1004, 566, 66), sc = a[2]; for (const k of [0, 1, 2]) { const y = b[1] + 8 + k * 20 * sc; R(c, a[0] + 8, y, (b[0] - a[0]) * 0.45, 16 * sc, 'rgba(0,0,0,0.12)'); R(c, a[0] + 8 + (b[0] - a[0]) * 0.2, y + 7 * sc, 14, 2, '#c8b890'); } } // drawers with pulls
          floorBox(c, p, vx, 890, 930, 536, 548, 72, 2, { front: '#c8c2b4', top: '#e8e2d4' }); { const q = p(892, 540, 74); R(c, q[0] + 4, q[1] - 1, 24, 1, '#8a8478'); R(c, q[0] + 4, q[1] + 2, 18, 1, '#8a8478'); }
          floorBox(c, p, vx, 950, 990, 538, 548, 72, 2, { front: '#2a2a34', top: '#3a3a44' }); { const q = p(952, 538, 74), r = p(988, 538, 74); PG(c, [q[0], q[1], r[0], r[1], r[0] + 2, r[1] - 22, q[0] + 2, q[1] - 22], '#2a2a34'); R(c, q[0] + 4, q[1] - 19, r[0] - q[0] - 4, 16, '#3a5a7a'); } // open laptop
          { const q = p(990, 530, 72); R(c, q[0], q[1] - 18, 10, 18, '#c84a3a'); R(c, q[0] + 2, q[1] - 22, 6, 4, '#2a2a30'); } // water bottle
        } },
        { y: 650, draw: () => { // the ring
          const m = p(1280, 650); softShadow(c, m[0], m[1], 290, 22, 0.4);
          const r = floorBox(c, p, vx, 1070, 1490, 540, 650, 0, 34, { front: [[0, '#26306a'], [1, '#161c44']], top: '#33406e', side: '#1a2250' });
          const f0 = p(1070, 650, 0), f1 = p(1490, 650, 0); R(c, f0[0], f0[1] - 12 * f0[2], f1[0] - f0[0], 3, '#e8c47c');
          const post = (x, y) => [p(x, y, 34), p(x, y, 134)];
          const B0 = post(1070, 540), B1 = post(1490, 540), F0 = post(1070, 650), F1 = post(1490, 650);
          const at = (P0, fr) => [lerp(P0[0][0], P0[1][0], fr), lerp(P0[0][1], P0[1][1], fr)];
          const rope = (A, B, fr, col) => { const a = at(A, fr), b = at(B, fr); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); };
          const pole = (P0, wd) => { R(c, P0[1][0] - wd / 2, P0[1][1], wd, P0[0][1] - P0[1][1], '#d8d0c0'); R(c, P0[1][0] - wd / 2 - 2, P0[1][1] - 4, wd + 4, 8, '#c0544a'); };
          pole(B0, 5); pole(B1, 5);
          for (let i = 0; i < 3; i++) { const fr = 0.3 + i * 0.3, col = i === 2 ? '#c0544a' : '#e8e2d4'; rope(B0, B1, fr, col); rope(B0, F0, fr, col); rope(B1, F1, fr, col); }
          pole(F0, 8); pole(F1, 8);
          for (let i = 0; i < 3; i++) rope(F0, F1, 0.3 + i * 0.3, i === 2 ? '#c0544a' : '#e8e2d4');
        } },
      ];
    },
  },
  home: {
    wall(c, RM, st, p, vx) {
      panelDoor(c, 220, RF - 226, 110, 226, '#7a5840', { casing: '#5a3e2e', panels: 2, knob: 1 });
      floorBox(c, p, vx, 350, 430, RF + 2, RF + 22, 0, 66, { front: '#7a5a42', top: '#9a7858', side: '#5a4030' }); fronts(c, p, 352, 428, RF + 22, 4, 64, 2, 1, '#d8c8a0', 1); // shoe cabinet
      { const q = p(370, RF + 12, 66); R(c, q[0], q[1] - 3, 14, 3, '#c8a060'); E(c, q[0] + 30, q[1] - 2, 5, 2, '#8a8e96'); } // a tray, keys
      // wall clock showing the game time (the wall bitmap is redrawn each game minute)
      const m = st.minutes;
      E(c, 470, 240, 26, 26, '#4a3a2e'); E(c, 470, 240, 22, 22, '#f2ead8');
      for (const [a, len, wd] of [[(m / 720) * Math.PI * 2, 12, 3], [(m % 60) / 60 * Math.PI * 2, 18, 2]]) { c.save(); c.translate(470, 240); c.rotate(a); R(c, -wd / 2, -len, wd, len, '#2a2230'); c.restore(); }
      // TV on a low cabinet
      floorBox(c, p, vx, 470, 690, RF + 2, RF + 30, 0, 50, { front: [[0, '#6a4e3a'], [1, '#4e3828']], top: '#8a6a50', side: '#4a3424' }); fronts(c, p, 472, 688, RF + 30, 4, 46, 3, 1, '#c8b890');
      { const q = p(650, RF + 14, 50); R(c, q[0], q[1] - 6, 26, 6, '#1e2028'); R(c, q[0] + 3, q[1] - 4, 6, 1, '#5ad0a0'); R(c, q[0] - 40, q[1] - 2, 14, 3, '#2a2a30'); } // game console, remote
      const tv = p(500, RF + 12, 50), tvw = 160 * tv[2], tvh = 100 * tv[2];
      R(c, tv[0] + tvw / 2 - 18, tv[1] - 4, 36, 4, '#22202a'); R(c, tv[0] + tvw / 2 - 4, tv[1] - 10, 8, 8, '#22202a'); // stand
      R(c, tv[0] - 1, tv[1] - tvh - 1, tvw + 2, tvh - 6, 'rgba(0,0,16,0.3)'); R(c, tv[0], tv[1] - tvh, tvw, tvh - 8, '#18161e'); R(c, tv[0] + 1, tv[1] - tvh, tvw - 2, 1, rgba('#ffffff', 0.2)); R(c, tv[0] + 5, tv[1] - tvh + 5, tvw - 10, tvh - 18, st.tvOn ? vg(c, tv[1] - tvh, tv[1], [[0, '#8ab8d8'], [1, '#4a78a8']]) : vg(c, tv[1] - tvh, tv[1], [[0, '#2e3240'], [0.5, '#22242e'], [1, '#1a1c24']])); if (!st.tvOn) PG(c, [tv[0] + 20, tv[1] - tvh + 5, tv[0] + 60, tv[1] - tvh + 5, tv[0] + 30, tv[1] - 13, tv[0] - 10 + 15, tv[1] - 13], rgba('#ffffff', 0.04)); // bezel, a dark screen with a faint reflection
      if (st.tvOn) { R(c, tv[0] + 20, tv[1] - tvh + 20, 60, 40, rgba('#e8d0a0', 0.5)); Lights.glow(tv[0] + tvw / 2, tv[1] - tvh / 2, 200, '#a8c8f0', 0.18); }
      // window with curtains: the town is only seen here
      const wx = 770, wy = 206, ww = 290, wh = 180;
      winHole(c, st, wx, wy, ww, wh, '#f0e6d4', 7); R(c, wx + ww / 2 - 3, wy, 6, wh, '#f0e6d4'); R(c, wx - 12, wy + wh + 7, ww + 24, 8, '#e2d6c0');
      for (const x0 of [wx - 34, wx + ww + 4]) { R(c, x0, wy - 22, 30, wh + 40, vg(c, wy, wy + wh, [[0, '#46588a'], [1, '#33406e']])); for (let i = 1; i < 3; i++) R(c, x0 + i * 10, wy - 22, 1.5, wh + 40, 'rgba(0,0,20,0.18)'); }
      R(c, wx - 40, wy - 26, ww + 80, 5, '#6a5040');
      // desk under the window, books and a lamp on it
      floorBox(c, p, vx, 820, 1000, RF + 2, RF + 34, 0, 76, { front: [[0, '#8a6a4e'], [1, '#6a4e38']], top: '#a8845e', side: '#5a4030' }); fronts(c, p, 930, 996, RF + 34, 4, 72, 1, 3, '#d8c8a0'); fronts(c, p, 824, 926, RF + 34, 58, 72, 1, 1, '#d8c8a0');
      chairBack(c, p, vx, 858, RF + 38, '#3a3e4a', { cushion: '#5a6a8a' });
      floorBox(c, p, vx, 840, 884, RF + 8, RF + 22, 76, 8, { front: '#33406e', top: '#46588a' });
      floorBox(c, p, vx, 842, 880, RF + 9, RF + 21, 84, 7, { front: '#c8a060', top: '#e8c47c' });
      const lp = p(968, RF + 14, 76); R(c, lp[0] - 1.5, lp[1] - 40, 3, 40, '#2a2230'); PG(c, [lp[0] - 17, lp[1] - 40, lp[0] + 17, lp[1] - 40, lp[0] + 9, lp[1] - 56, lp[0] - 9, lp[1] - 56], '#e8c47c'); Lights.glow(lp[0], lp[1] - 30, 70, '#ffd890', 0.28);
      plaque(c, 1166, 242, 108, 72, [[0, '#3a4a7a'], [0.6, '#8a6a8a'], [1, '#d8a070']], '#4a3a2e', 6); R(c, 1166, 290, 108, 24, '#2a3058'); // picture
    },
    floor(c, RM, st, p, vx) {
      return [
        { y: 0, draw: () => { quad(c, p(560, 520), p(900, 520), p(900, 600), p(560, 600), rgba('#6a4a6a', 0.55)); quad(c, p(572, 526), p(888, 526), p(888, 594), p(572, 594), rgba('#8a6a7a', 0.35)); } }, // rug
        { y: 620, draw: () => { // bed, head against the back wall
          const m = p(1190, 620); softShadow(c, m[0], m[1], 170, 14, 0.35);
          const wood = { front: [[0, '#6a4e3a'], [1, '#4a3424']], top: '#7a5a42', side: '#4a3424' };
          floorBox(c, p, vx, 1056, 1324, RF + 2, RF + 12, 0, 96, wood);                                                       // headboard
          floorBox(c, p, vx, 1060, 1320, RF + 12, 620, 0, 30, wood);                                                          // frame
          floorBox(c, p, vx, 1066, 1314, RF + 12, 614, 30, 20, { front: '#d8d2dc', top: '#ece8ee', side: '#c8c2cc' });      // mattress
          floorBox(c, p, vx, 1086, 1294, RF + 16, RF + 44, 50, 10, { front: '#e0dae2', top: '#f6f2f6', side: '#d0cad2' });   // pillow
          floorBox(c, p, vx, 1062, 1318, 536, 618, 30, 24, { front: [[0, '#33406e'], [1, '#26305a']], top: '#3a4a7a', side: '#26305a' }); // blanket
        } },
      ];
    },
  },
  rooftop: {
    wall(c, RM, st, p, vx) {
      // Exposed rooftop ceiling beam accent
      R(c, RM.side, RT + 10, RM.w - 2 * RM.side, 9, '#5e4b3a'); R(c, RM.side, RT + 19, RM.w - 2 * RM.side, 2, 'rgba(0,0,16,0.22)');
      // Steel rooftop entry door (with small frosted top pane)
      panelDoor(c, 215, RF - 224, 108, 224, '#566474', { casing: '#3a424e', panels: 2, knob: 1 });
      R(c, 232, RF - 208, 74, 42, '#9eb4c4'); R(c, 234, RF - 206, 70, 38, vg(c, RF - 206, RF - 168, [[0, '#c8dce8'], [1, '#8ba4b8']]));
      // Compact shoe cabinet & umbrella stand
      floorBox(c, p, vx, 344, 418, RF + 2, RF + 22, 0, 62, { front: '#6c5642', top: '#8c7258', side: '#4e3e2e' });
      fronts(c, p, 346, 416, RF + 22, 4, 60, 2, 1, '#c8b890', 1);
      // Wall clock
      const m = st.minutes;
      E(c, 456, 236, 22, 22, '#3e342c'); E(c, 456, 236, 18.5, 18.5, '#f2ead8');
      for (const [a, len, wd] of [[(m / 720) * Math.PI * 2, 10, 2.5], [(m % 60) / 60 * Math.PI * 2, 15, 1.8]]) { c.save(); c.translate(456, 236); c.rotate(a); R(c, -wd / 2, -len, wd, len, '#2a2230'); c.restore(); }
      // TV on low birch cabinet
      floorBox(c, p, vx, 462, 646, RF + 2, RF + 28, 0, 46, { front: [[0, '#6a523e'], [1, '#4c3a2b']], top: '#8a6c52', side: '#463426' });
      fronts(c, p, 464, 644, RF + 28, 4, 42, 3, 1, '#c8b890');
      const tv = p(484, RF + 12, 46), tvw = 140 * tv[2], tvh = 88 * tv[2];
      R(c, tv[0] + tvw / 2 - 16, tv[1] - 4, 32, 4, '#22202a'); R(c, tv[0] + tvw / 2 - 3, tv[1] - 9, 6, 7, '#22202a');
      R(c, tv[0], tv[1] - tvh, tvw, tvh - 7, '#18161e');
      R(c, tv[0] + 4, tv[1] - tvh + 4, tvw - 8, tvh - 15, st.tvOn ? vg(c, tv[1] - tvh, tv[1], [[0, '#8ab8d8'], [1, '#4a78a8']]) : vg(c, tv[1] - tvh, tv[1], [[0, '#2c303e'], [1, '#1a1c24']]));
      if (st.tvOn) { R(c, tv[0] + 18, tv[1] - tvh + 16, 52, 34, rgba('#e8d0a0', 0.48)); Lights.glow(tv[0] + tvw / 2, tv[1] - tvh / 2, 170, '#a8c8f0', 0.16); }
      // Wide panoramic rooftop window overlooking Dalbit shopping street
      const wx = 678, wy = 198, ww = 310, wh = 178;
      winHole(c, st, wx, wy, ww, wh, '#ece3d2', 7, true);
      R(c, wx + ww / 2 - 3, wy, 6, wh, '#ece3d2');
      // Rooftop terrace railing visible outside the lower window
      R(c, wx, wy + wh - 34, ww, 3, 'rgba(60,68,78,0.65)');
      for (let rx = wx + 22; rx < wx + ww; rx += 28) R(c, rx, wy + wh - 34, 2, 34, 'rgba(60,68,78,0.55)');
      for (const x0 of [wx - 28, wx + ww + 4]) { R(c, x0, wy - 18, 24, wh + 34, vg(c, wy, wy + wh, [[0, '#5a6a7e'], [1, '#3b4858']])); R(c, x0 + 11, wy - 18, 1.5, wh + 34, 'rgba(0,0,20,0.2)'); }
      R(c, wx - 34, wy - 22, ww + 68, 4, '#5a4636');
      // Compact desk under right half of window + warm lamp
      floorBox(c, p, vx, 796, 972, RF + 2, RF + 32, 0, 74, { front: [[0, '#86684c'], [1, '#664c36']], top: '#a2805d', side: '#543c2c' });
      fronts(c, p, 906, 968, RF + 32, 4, 70, 1, 3, '#d8c8a0');
      chairBack(c, p, vx, 842, RF + 36, '#3a3e4a', { cushion: '#78624e' });
      floorBox(c, p, vx, 816, 858, RF + 8, RF + 22, 74, 7, { front: '#4a5a7a', top: '#5e7296' });
      const lp = p(944, RF + 14, 74); R(c, lp[0] - 1.5, lp[1] - 38, 3, 38, '#2a2230'); PG(c, [lp[0] - 15, lp[1] - 38, lp[0] + 15, lp[1] - 38, lp[0] + 8, lp[1] - 53, lp[0] - 8, lp[1] - 53], '#e4be74'); Lights.glow(lp[0], lp[1] - 28, 68, '#ffd68c', 0.25);
      // Cork memo board & hanging shelf above bed
      plaque(c, 1086, 238, 134, 78, [[0, '#b6966e'], [1, '#987a56']], '#584434', 5);
      R(c, 1102, 254, 34, 24, '#efe9dc'); R(c, 1148, 250, 44, 28, '#d4e0ec'); R(c, 1118, 286, 62, 18, '#e8d8b0');
      R(c, 1044, 342, 224, 5, '#5e4836');
    },
    floor(c, RM, st, p, vx) {
      return [
        { y: 0, draw: () => {
          quad(c, p(530, 524), p(845, 524), p(845, 598), p(530, 598), rgba('#5e6878', 0.48));
          quad(c, p(542, 530), p(833, 530), p(833, 592), p(542, 592), rgba('#8694a8', 0.28));
          pottedPlant(c, p, vx, 712, RF + 24, 0.78, '#b87654');
        } },
        { y: 620, draw: () => { // cozy rooftop single/queen bed
          const m = p(1155, 620); softShadow(c, m[0], m[1], 158, 13, 0.34);
          const wood = { front: [[0, '#6a503c'], [1, '#4a3626']], top: '#7e6048', side: '#463224' };
          floorBox(c, p, vx, 1030, 1280, RF + 2, RF + 12, 0, 88, wood);
          floorBox(c, p, vx, 1034, 1276, RF + 12, 620, 0, 28, wood);
          floorBox(c, p, vx, 1040, 1270, RF + 12, 614, 28, 19, { front: '#dbd6dc', top: '#efebf0', side: '#c8c3cc' });
          floorBox(c, p, vx, 1062, 1248, RF + 16, RF + 42, 47, 10, { front: '#e4dede', top: '#f6f2f0', side: '#d2ccc8' });
          floorBox(c, p, vx, 1036, 1274, 534, 618, 28, 22, { front: [[0, '#4c665c'], [1, '#364a42']], top: '#5a786c', side: '#32443c' });
        } },
      ];
    },
  },
  farmhouse: {
    wall(c, RM, st, p, vx) {
      // Exposed wooden rafters along ceiling line
      R(c, RM.side, RT + 8, RM.w - 2 * RM.side, 12, '#5a402c'); R(c, RM.side, RT + 20, RM.w - 2 * RM.side, 2, 'rgba(0,0,16,0.22)');
      // Wooden rural entrance door
      panelDoor(c, 215, RF - 222, 110, 222, '#7d5b3e', { casing: '#523a26', panels: 2, knob: 1 });
      // Low wooden shoe step
      floorBox(c, p, vx, 344, 412, RF + 2, RF + 24, 0, 22, { front: '#6c4e34', top: '#8a6848', side: '#4c3624' });
      // Wall clock + rural wall calendar
      const m = st.minutes;
      E(c, 456, 232, 22, 22, '#4a3524'); E(c, 456, 232, 18.5, 18.5, '#f4ecd8');
      for (const [a, len, wd] of [[(m / 720) * Math.PI * 2, 10, 2.5], [(m % 60) / 60 * Math.PI * 2, 15, 1.8]]) { c.save(); c.translate(456, 232); c.rotate(a); R(c, -wd / 2, -len, wd, len, '#2a2230'); c.restore(); }
      plaque(c, 504, 210, 74, 86, [[0, '#f4efe2'], [1, '#e4dcc8']], '#6c4e34', 3);
      R(c, 504, 210, 74, 20, '#3a6e4a'); T(c, '들녘 농협', 541, 220, 9.5, '#f2eee4', 700);
      T(c, String(G.day || 1), 541, 258, 22, '#2a3028', 800);
      // Retro TV on wooden chest
      floorBox(c, p, vx, 450, 616, RF + 2, RF + 28, 0, 52, { front: [[0, '#6e4f34'], [1, '#4f3824']], top: '#8c694a', side: '#44301e' });
      fronts(c, p, 454, 612, RF + 28, 6, 48, 2, 2, '#c8b48a', 1);
      const tv = p(480, RF + 12, 52), tvw = 108 * tv[2], tvh = 76 * tv[2];
      RR(c, tv[0], tv[1] - tvh, tvw, tvh, 5, '#302c2a');
      R(c, tv[0] + 6, tv[1] - tvh + 6, tvw - 22, tvh - 14, st.tvOn ? vg(c, tv[1] - tvh, tv[1], [[0, '#8cb8d0'], [1, '#4b769c']]) : '#1f2228');
      E(c, tv[0] + tvw - 9, tv[1] - tvh + 20, 4, 4, '#6e6a64'); E(c, tv[0] + tvw - 9, tv[1] - tvh + 34, 4, 4, '#6e6a64');
      if (st.tvOn) Lights.glow(tv[0] + tvw * 0.45, tv[1] - tvh / 2, 150, '#a8c8e8', 0.16);
      // Wide Korean lattice window overlooking rural fields
      const wx = 660, wy = 204, ww = 310, wh = 172;
      winHole(c, st, wx, wy, ww, wh, '#684c34', 7, true);
      R(c, wx + ww / 2 - 3, wy, 6, wh, '#684c34');
      for (const gx of [wx + ww * 0.25, wx + ww * 0.75]) R(c, gx - 1, wy, 2, wh, 'rgba(104,76,52,0.72)');
      for (const gy of [wy + wh * 0.34, wy + wh * 0.68]) R(c, wx, gy - 1, ww, 2, 'rgba(104,76,52,0.72)');
      // Traditional dark-wood wardrobe (장롱) behind sleeping mat
      floorBox(c, p, vx, 1044, 1254, RF + 2, RF + 26, 0, 178, { front: [[0, '#62422c'], [1, '#462e1e']], top: '#785238', side: '#3e281a' });
      fronts(c, p, 1048, 1250, RF + 26, 12, 168, 3, 1, '#c8a862', 1);
      // Framed mountain ink painting above window/wardrobe
      plaque(c, 1084, 212, 130, 62, [[0, '#ece4d0'], [1, '#d8ceb6']], '#4e3826', 4);
      PG(c, [1092, 266, 1126, 236, 1158, 256, 1188, 230, 1210, 266], 'rgba(60,72,62,0.52)');
    },
    floor(c, RM, st, p, vx) {
      return [
        { y: 0, draw: () => {
          // Straw floor mat (돗자리) under low table
          quad(c, p(695, 520), p(945, 520), p(945, 608), p(695, 608), rgba('#b89a64', 0.62));
          quad(c, p(703, 525), p(937, 525), p(937, 603), p(703, 603), rgba('#d0b47c', 0.42));
        } },
        { y: 586, draw: () => { // low wooden Korean table (앉은뱅이 상) with barley tea kettle & cup
          const m = p(820, 586); softShadow(c, m[0], m[1], 102, 10, 0.28);
          floorBox(c, p, vx, 742, 898, 540, 586, 0, 26, { front: [[0, '#785236'], [1, '#583b26']], top: '#946a48', side: '#4c3220' });
          const kt = p(796, 558, 26); RR(c, kt[0] - 11, kt[1] - 18, 22, 18, 5, '#c4a44a'); R(c, kt[0] - 6, kt[1] - 21, 12, 3, '#a48636');
          const cp = p(844, 566, 26); RR(c, cp[0] - 5, cp[1] - 9, 10, 9, 2, '#e8e2d4');
        } },
        { y: 616, draw: () => { // Korean floor mattress & quilt (요와 이불)
          const m = p(1145, 616); softShadow(c, m[0], m[1], 145, 11, 0.26);
          floorBox(c, p, vx, 1035, 1255, RF + 28, 616, 0, 12, { front: '#d8ceb8', top: '#ebe2cf', side: '#bfb49c' }); // yo mat
          floorBox(c, p, vx, 1066, 1224, RF + 32, RF + 56, 12, 10, { front: '#e2dac8', top: '#f4eee0', side: '#cdc4b0' }); // pillow
          floorBox(c, p, vx, 1038, 1252, 536, 614, 10, 14, { front: [[0, '#8c4c42'], [1, '#68362e']], top: '#a45c50', side: '#5e2e28' }); // warm quilt
        } },
      ];
    },
  },
  minbak: {
    wall(c, RM, st, p, vx) {
      panelDoor(c, 215, RF - 222, 108, 222, '#8a6c4e', { casing: '#5c4632', panels: 2, knob: 1 });
      // Coastal towel rack & beach sandals shelf
      R(c, 344, 314, 72, 4, '#5c4632');
      R(c, 354, 318, 20, 46, '#e8eef2'); R(c, 354, 350, 20, 6, '#487ea6');
      R(c, 384, 318, 20, 42, '#f0e4c8');
      // Small retro TV & oscillating fan on cabinet
      floorBox(c, p, vx, 444, 602, RF + 2, RF + 26, 0, 48, { front: [[0, '#785e46'], [1, '#584432']], top: '#94785c', side: '#4c3a2a' });
      fronts(c, p, 446, 600, RF + 26, 4, 44, 2, 1, '#d4c8aa');
      const tv = p(464, RF + 12, 48), tvw = 104 * tv[2], tvh = 68 * tv[2];
      R(c, tv[0], tv[1] - tvh, tvw, tvh - 6, '#1a1e26');
      R(c, tv[0] + 4, tv[1] - tvh + 4, tvw - 8, tvh - 14, st.tvOn ? vg(c, tv[1] - tvh, tv[1], [[0, '#8ac0dc'], [1, '#487ca8']]) : '#242a34');
      if (st.tvOn) Lights.glow(tv[0] + tvw / 2, tv[1] - tvh / 2, 145, '#9ed0f0', 0.16);
      // Electric fan next to TV
      const fn = p(584, RF + 14, 48); R(c, fn[0] - 8, fn[1] - 4, 16, 4, '#cfd8de'); R(c, fn[0] - 1.5, fn[1] - 28, 3, 24, '#b8c4cc');
      E(c, fn[0], fn[1] - 34, 13, 13, '#dce4ea'); E(c, fn[0], fn[1] - 34, 10, 10, '#6a9ab8'); E(c, fn[0], fn[1] - 34, 3, 3, '#eef4f8');
      // Wide ocean-view window with light coastal curtains
      const wx = 660, wy = 202, ww = 280, wh = 172;
      winHole(c, st, wx, wy, ww, wh, '#eceae2', 7, true);
      R(c, wx + ww / 2 - 2.5, wy, 5, wh, '#eceae2');
      for (const x0 of [wx - 28, wx + ww + 4]) { R(c, x0, wy - 18, 24, wh + 32, vg(c, wy, wy + wh, [[0, '#72a4be'], [1, '#4e7d98']])); R(c, x0 + 11, wy - 18, 1.5, wh + 32, 'rgba(0,0,20,0.16)'); }
      R(c, wx - 34, wy - 22, ww + 68, 4, '#7a624a');
      // Small wooden desk / washbasin mirror area under window
      floorBox(c, p, vx, 728, 864, RF + 2, RF + 28, 0, 68, { front: [[0, '#886c50'], [1, '#68503a']], top: '#a68868', side: '#56402e' });
      const cup = p(768, RF + 12, 68); RR(c, cup[0] - 6, cup[1] - 12, 12, 12, 2, '#f0eee8');
      // Seaside lighthouse framed picture above bed
      plaque(c, 1044, 232, 110, 70, [[0, '#74a8c8'], [0.65, '#487ca0'], [1, '#e0d2b0']], '#5c4632', 5);
      R(c, 1114, 252, 8, 30, '#d84a3e'); R(c, 1112, 250, 12, 4, '#f4f0e8');
    },
    floor(c, RM, st, p, vx) {
      return [
        { y: 0, draw: () => {
          quad(c, p(530, 526), p(830, 526), p(830, 598), p(530, 598), rgba('#5688a4', 0.44));
          quad(c, p(542, 532), p(818, 532), p(818, 592), p(542, 592), rgba('#c8dce6', 0.28));
        } },
        { y: 618, draw: () => {
          const m = p(1100, 618); softShadow(c, m[0], m[1], 144, 13, 0.32);
          const wood = { front: [[0, '#7c6044'], [1, '#58422e']], top: '#967658', side: '#523e2c' };
          floorBox(c, p, vx, 990, 1210, RF + 2, RF + 12, 0, 86, wood);
          floorBox(c, p, vx, 994, 1206, RF + 12, 618, 0, 28, wood);
          floorBox(c, p, vx, 1000, 1200, RF + 12, 612, 28, 18, { front: '#dce2e6', top: '#f0f4f6', side: '#c6ced4' });
          floorBox(c, p, vx, 1020, 1180, RF + 16, RF + 42, 46, 10, { front: '#e4e8ec', top: '#f6f8fa', side: '#d0d6dc' });
          floorBox(c, p, vx, 996, 1204, 534, 616, 28, 22, { front: [[0, '#3a668c'], [1, '#284a68']], top: '#4a7ba4', side: '#24425e' });
        } },
      ];
    },
  },
  market: {
    wall(c, RM, st, p, vx) {
      const L = RM.side, w = RM.w - 2 * L;
      c.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = RT + 60; y < RF - 64; y += 58) c.fillRect(L, y, w, 1.5); // form-work lines
      for (let i = 0; i < 9; i++) { const sx = L + 80 + hash01(i + 300) * (w - 160); R(c, sx, RT + 20, 10 + hash01(i + 310) * 30, 120 + hash01(i + 320) * 140, 'rgba(20,24,16,0.12)'); } // damp streaks
      for (let y = RT + 89; y < RF - 64; y += 116) for (let x = L + 60; x < L + w - 20; x += 120) { E(c, x, y, 3, 3, 'rgba(0,0,0,0.28)'); E(c, x, y + 1.5, 3, 1.2, rgba('#ffffff', 0.06)); } // form-tie holes
      for (let x = L + 70; x < L + w; x += 170) { R(c, x, RT, 2, 52, '#22241f'); } // hangers
      for (const [y, d] of [[RT + 22, 10], [RT + 40, 12]]) { R(c, L, y + d, w, 3, 'rgba(0,0,0,0.18)'); R(c, L, y, w, d, vg(c, y, y + d, [[0, '#6e726a'], [0.3, '#50544c'], [1, '#2a2e28']]));
        for (let x = L + 70; x < L + w; x += 170) { R(c, x - 4, y - 1, 10, d + 2, '#34362f'); R(c, x - 4, y - 1, 10, 1, rgba('#ffffff', 0.12)); } // clamps
        for (let x = L + 150; x < L + w; x += 340) { R(c, x, y - 3, 7, d + 6, vg(c, y - 3, y + d + 3, [[0, '#62665e'], [1, '#2e322c']])); R(c, x, y - 3, 7, 1, rgba('#ffffff', 0.16)); } } // flange joints
      { const vx0 = 1250, vy = RT + 30; R(c, vx0 - 3, vy - 10, 6, 12, '#3a3c36'); c.strokeStyle = '#6a3a2e'; c.lineWidth = 2.5; c.beginPath(); c.arc(vx0, vy - 14, 9, 0, Math.PI * 2); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 1.5; c.moveTo(vx0, vy - 14); c.lineTo(vx0 + Math.cos(a) * 9, vy - 14 + Math.sin(a) * 9); } c.stroke(); } // a valve wheel, red paint gone rusty
      for (let i = 0; i < 4; i++) { const sx = L + 120 + i * 430 + hash01(i + 90) * 60; R(c, sx, RT + 52, 3, 40 + hash01(i + 91) * 60, 'rgba(20,26,18,0.16)'); } // rust run-off under the pipes
      // the floor hatch's lid leaning on the wall, a breaker box above it
      R(c, 240, RF - 114, 104, 116, 'rgba(0,0,0,0.3)'); R(c, 236, RF - 118, 104, 116, '#34383e'); R(c, 240, RF - 114, 96, 108, vg(c, RF - 114, RF, [[0, '#5a6068'], [0.5, '#4e535a'], [1, '#40444a']])); R(c, 236, RF - 118, 104, 1.5, rgba('#ffffff', 0.25)); for (const hx of [252, 312]) { R(c, hx, RF - 8, 14, 6, '#2a2c30'); R(c, hx, RF - 8, 14, 1, rgba('#ffffff', 0.2)); } R(c, 278, RF - 112, 20, 5, '#2a2c30'); c.fillStyle = 'rgba(0,0,0,0.22)'; for (let k = 0; k < 9; k++) for (let m = 0; m < 6; m++) c.fillRect(246 + m * 15 + (k % 2) * 7, RF - 106 + k * 11, 7, 2);
      R(c, 280, RT + 50, 6, RF - 220 - RT - 50, vg(c, 0, 0, [[0, '#4a4e48'], [1, '#4a4e48']])); R(c, 280, RT + 50, 1.5, RF - 270 - RT, rgba('#ffffff', 0.12)); // conduit up to the pipes
      plaque(c, 250, RF - 220, 70, 84, [[0, '#626860'], [0.6, '#565c54'], [1, '#4a4e48']], '#3a3e38', 3); R(c, 258, RF - 210, 54, 64, 'rgba(0,0,0,0.08)'); R(c, 258, RF - 210, 54, 1.5, 'rgba(0,0,0,0.3)'); R(c, 258, RF - 147, 54, 1, rgba('#ffffff', 0.12));
      for (let i = 0; i < 4; i++) { R(c, 264 + i * 12, RF - 196, 6, 18, '#22241f'); R(c, 265 + i * 12, RF - 194 + (i % 2) * 8, 4, 6, i === 2 ? '#b8342c' : '#c8c8c0'); } R(c, 306, RF - 186, 4, 12, '#2a2c2a'); // breakers, a latch
      PG(c, [282, RF - 166, 300, RF - 166, 291, RF - 182], '#d8b840'); T(c, '!', 291, RF - 171, 9, '#1a1a1a', 900); // warning sticker
      R(c, 284, RF - 136, 2, 18, '#1a1a1c');
      // stairwell: a doorway in the back wall, the stairs climbing straight away from us to a locked steel door
      const ox = 1620, ow = 150, oh = 250, oy = RF - oh;
      R(c, ox - 12, oy - 12, ow + 24, oh + 12, 'rgba(0,0,0,0.3)'); R(c, ox - 10, oy - 10, ow + 20, oh + 10, vg(c, oy - 10, RF, [[0, '#4a4842'], [1, '#34322e']])); R(c, ox - 10, oy - 10, ow + 20, 1.5, rgba('#ffffff', 0.18)); R(c, ox, oy, ow, oh, vg(c, oy, RF, [[0, '#0c0c0e'], [1, '#2a2826']])); // frame, dark hall
      const n = 9, sh = 19;
      for (let k = 0; k < n; k++) { const sy = RF - (k + 1) * sh, inset = 6 + k * 3.2; R(c, ox + inset, sy, ow - inset * 2, sh, k % 2 ? '#4a4640' : '#524e48'); R(c, ox + inset, sy, ow - inset * 2, 3, '#6a665e'); } // treads (nose lit) and risers
      const ly = RF - n * sh, li = 6 + n * 3.2, dw = ow - li * 2 - 20, dh = ly - oy - 8;
      R(c, ox + li, ly - 2, ow - li * 2, 2, '#6a665e'); R(c, ox + li + 10, ly - dh, dw, dh, '#3e444c'); R(c, ox + li + 13, ly - dh + 3, dw - 6, dh - 3, '#4c535c'); R(c, ox + li + dw - 2, ly - dh * 0.5, 4, 8, '#8a8478'); // locked door at the top
      c.strokeStyle = '#2a2826'; c.lineWidth = 3; c.beginPath(); c.moveTo(ox + 8, RF - 70); c.lineTo(ox + li + 2, ly - 40); c.stroke(); // handrail up the left side
      R(c, ox, oy, ow, 6, 'rgba(0,0,0,0.45)'); R(c, ox, oy, 4, oh, 'rgba(0,0,0,0.3)'); R(c, ox + ow - 2, oy, 2, oh, rgba('#ffffff', 0.06)); // reveal
      R(c, ox + 22, oy - 37, 110, 26, 'rgba(0,0,0,0.3)'); R(c, ox + 20, oy - 40, 110, 26, '#e6e0cc'); for (const tx of [ox + 22, ox + 118]) R(c, tx, oy - 43, 10, 6, rgba('#d8dce0', 0.6)); T(c, '위층 출입금지', ox + 75, oy - 27, 12, '#b8342c', 800); // paper sign, taped
      // gun dealer: pegboard with outlines, a price list in marker
      plaque(c, 480, 236, 340, 150, [[0, '#7a6850'], [0.6, '#6a5a44'], [1, '#5a4c3a']], '#3e3428', 5); c.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 248; y < 380; y += 12) for (let x = 490; x < 812; x += 12) c.fillRect(x, y, 2, 2);
      const hook = (hx, hy) => { R(c, hx, hy - 8, 2, 9, '#9a9ea4'); R(c, hx, hy - 8, 2, 1, rgba('#ffffff', 0.4)); };
      const rifle = (x, y) => { hook(x + 46, y); hook(x + 126, y); c.fillStyle = 'rgba(0,0,0,0.3)'; c.save(); c.translate(3, 3); PG(c, [x, y + 4, x + 172, y + 4, x + 172, y + 36, x, y + 22], 'rgba(0,0,0,0.0)'); c.restore();
        const k = '#1e2026', sh = (pts) => { c.save(); c.translate(2, 3); PG(c, pts, 'rgba(0,0,0,0.25)'); c.restore(); PG(c, pts, k); };
        sh([x, y + 5, x + 36, y + 2, x + 36, y + 14, x + 6, y + 22, x, y + 21]); sh([x + 36, y, x + 92, y, x + 92, y + 12, x + 36, y + 12]); sh([x + 62, y + 12, x + 73, y + 12, x + 69, y + 30, x + 58, y + 30]); sh([x + 78, y + 12, x + 90, y + 12, x + 97, y + 34, x + 85, y + 36]);
        sh([x + 92, y + 1, x + 136, y + 1, x + 136, y + 11, x + 92, y + 11]); sh([x + 136, y + 4, x + 172, y + 4, x + 172, y + 8, x + 136, y + 8]); R(c, x + 40, y - 3, 44, 3, k); R(c, x + 164, y - 3, 3, 7, k);
        R(c, x + 36, y, 100, 1, rgba('#ffffff', 0.14)); R(c, x + 2, y + 5, 32, 1, rgba('#ffffff', 0.1)); for (let v = 0; v < 4; v++) R(c, x + 98 + v * 9, y + 4, 5, 2, '#34363c'); // lit edges, handguard vents
        c.strokeStyle = '#1e2026'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 70, y + 13, 6, 0, Math.PI); c.stroke();
        c.strokeStyle = 'rgba(220,214,196,0.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + 66, y + 18); c.lineTo(x + 70, y + 40); c.stroke(); R(c, x + 64, y + 40, 18, 10, '#e4dcc4'); R(c, x + 67, y + 44, 11, 1, '#b8342c'); }; // a price tag on a string
      const pistol = (x, y) => { hook(x + 12, y); hook(x + 40, y); const k = '#22242a'; c.save(); c.translate(2, 3); PG(c, [x - 4, y, x + 50, y, x + 50, y + 14, x + 46, y + 36, x + 32, y + 36, x + 30, y + 14, x - 4, y + 14], 'rgba(0,0,0,0.25)'); c.restore();
        R(c, x - 4, y + 3, 4, 5, k); R(c, x, y, 50, 10, k); R(c, x, y, 50, 1, rgba('#ffffff', 0.16)); for (let v = 0; v < 4; v++) R(c, x + 36 + v * 3, y + 2, 1.2, 6, '#3a3c42'); R(c, x + 4, y + 10, 42, 4, '#2a2c32'); PG(c, [x + 30, y + 14, x + 46, y + 14, x + 50, y + 36, x + 34, y + 36], k);
        for (let g = 0; g < 4; g++) R(c, x + 36 + g * 0.8, y + 18 + g * 4, 9, 1, '#34363c'); c.strokeStyle = k; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 26, y + 15, 5, 0, Math.PI); c.stroke(); };
      rifle(498, 258); rifle(498, 300); pistol(712, 262); pistol(712, 308);
      R(c, 488, 356, 324, 4, '#4a3e2e'); R(c, 488, 356, 324, 1, rgba('#ffffff', 0.18)); R(c, 488, 360, 324, 3, 'rgba(0,0,0,0.3)'); for (const bx of [500, 790]) PG(c, [bx, 360, bx + 6, 360, bx + 6, 372], '#3e3428'); // shelf on brackets
      for (const [bx, bw, bh, col, lab] of [[512, 34, 18, '#6a7048', '7.62'], [550, 34, 18, '#6a7048', '9mm'], [596, 18, 26, '#8a3a2e', ''], [624, 46, 12, '#2a2c30', ''], [680, 30, 18, '#a89070', '']]) { R(c, bx, 356 - bh, bw, bh, vg(c, 356 - bh, 356, [[0, okMix(col, '#ffffff', 0.12)], [1, okMix(col, '#000010', 0.2)]])); R(c, bx, 356 - bh, bw, 1, rgba('#ffffff', 0.22)); if (lab) T(c, lab, bx + bw / 2, 356 - bh / 2, 8, 'rgba(230,226,200,0.75)', 800); } // ammo tins, an oil can, a scope case, a box of parts
      R(c, 838, 253, 90, 120, 'rgba(0,0,0,0.25)'); R(c, 836, 250, 90, 120, vg(c, 250, 370, [[0, '#ece6d4'], [1, '#d8d2c0']])); R(c, 876, 247, 10, 6, rgba('#d8dce0', 0.7)); T(c, '현금만', 881, 266, 12, '#b8342c', 800); for (let i = 0; i < 5; i++) R(c, 846, 286 + i * 16, 60 + hash01(i + 40) * 10, 2, '#5a5448');
      const board = (cx, tx, bw) => { for (const wx of [cx - bw / 2 + 12, cx + bw / 2 - 12]) { c.strokeStyle = 'rgba(30,30,30,0.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(wx, RT + 52); c.lineTo(wx, 206); c.stroke(); } R(c, cx - bw / 2 + 3, 209, bw, 26, 'rgba(0,0,0,0.3)'); R(c, cx - bw / 2, 206, bw, 26, vg(c, 206, 232, [[0, '#a08a68'], [1, '#86704f']])); for (let g = 0; g < 4; g++) R(c, cx - bw / 2 + 4, 211 + g * 5 + hash01(cx + g) * 2, bw - 8, 0.8, 'rgba(70,50,30,0.25)'); R(c, cx - bw / 2, 206, bw, 1, rgba('#ffffff', 0.2)); T(c, tx, cx, 219, 15, '#1c1a16', 800); }; // plywood boards on wire, in marker
      board(650, '수리 · 개조', 130);
      // fence: crates and a tarp
      for (const [bx, by, bw, bh, lab] of [[930, RF - 90, 120, 90, 'NO. 7'], [1060, RF - 70, 100, 70, 'B-12'], [960, RF - 160, 100, 70, 'KEEP DRY'], [1180, RF - 110, 80, 110, 'NO. 3']]) { // plank crates: battens at the corners, board seams, a stencil
        R(c, bx + 3, by + 3, bw, bh, 'rgba(0,0,0,0.3)'); R(c, bx, by, bw, bh, vg(c, by, by + bh, [[0, '#7a6448'], [0.6, '#6a5640'], [1, '#54442f']])); for (let yy = by + 14; yy < by + bh - 4; yy += 14) { R(c, bx, yy, bw, 1.5, 'rgba(30,20,10,0.4)'); R(c, bx, yy + 1.5, bw, 1, rgba('#ffffff', 0.08)); }
        for (const cx of [bx, bx + bw - 8]) { R(c, cx, by, 8, bh, '#5a4834'); R(c, cx, by, 1.5, bh, rgba('#ffffff', 0.12)); } R(c, bx, by, bw, 3, '#8a7254'); T(c, lab, bx + bw / 2, by + bh / 2, 9, 'rgba(20,14,8,0.4)', 800); }
      PG(c, [954, RF - 163, 1064, RF - 170, 1068, RF - 146, 1052, RF - 151, 1034, RF - 138, 1004, RF - 147, 978, RF - 136, 956, RF - 142], vg(c, RF - 170, RF - 136, [[0, '#4e647a'], [1, '#2e4054']]));
      for (const [fx, fy] of [[982, RF - 160], [1014, RF - 162], [1044, RF - 165]]) { c.strokeStyle = 'rgba(10,20,30,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx - 4, fy + 12, fx - 8, fy + 22); c.stroke(); c.strokeStyle = rgba('#ffffff', 0.1); c.beginPath(); c.moveTo(fx + 3, fy); c.quadraticCurveTo(fx, fy + 12, fx - 4, fy + 20); c.stroke(); }
      R(c, 954, RF - 164, 110, 1.2, rgba('#ffffff', 0.18)); c.strokeStyle = '#c8b890'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(992, RF - 162); c.lineTo(988, RF - 90); c.stroke(); // tarp with folds, a cord round the crate
      board(1060, '삽니다', 96);
      // broker: a corkboard with photos and string
      plaque(c, 1336, 246, 178, 118, [[0, '#b0926a'], [1, '#9a7c58']], '#7a6248', 6); for (let i = 0; i < 90; i++) R(c, 1338 + hash01(i * 3) * 172, 248 + hash01(i * 7) * 112, 2, 1.5, 'rgba(60,40,20,0.18)');
      const pins = [[1360, 270], [1420, 262], [1480, 290], [1380, 330], [1460, 340]];
      for (const [px, py] of pins) { R(c, px - 16, py - 12, 32, 26, '#e0dccc'); R(c, px - 12, py - 8, 24, 16, '#6a6a72'); E(c, px, py - 12, 3, 3, '#c83a2e'); }
      c.strokeStyle = 'rgba(200,58,46,0.7)'; c.lineWidth = 1.2; c.beginPath(); pins.forEach(([px, py], i) => (i ? c.lineTo(px, py - 12) : c.moveTo(px, py - 12))); c.stroke();
      board(1425, '정보', 80);
    },
    floor(c, RM, st, p, vx) {
      const wood = { front: [[0, '#5a4a38'], [1, '#3a2e24']], top: '#7a644a', side: '#32281e' };
      return [
        { y: 0, draw: () => { // the hole in the floor with an anchored steel ladder & grab rails coming up out of it
          quad(c, p(234, RF + 5), p(346, RF + 5), p(346, RF + 50), p(234, RF + 50), '#34383e');
          quad(c, p(242, RF + 9), p(338, RF + 9), p(338, RF + 46), p(242, RF + 46), '#050504');
          // Subtle yellow-black caution rim along front lip of cellar hatch
          quad(c, p(236, RF + 46), p(344, RF + 46), p(344, RF + 50), p(236, RF + 50), '#6a5c32');
          for (const lx of [262, 318]) {
            const a = p(lx, RF + 24), b = p(lx, RF + 24, 78);
            R(c, a[0] - 2.5, b[1], 5 * a[2], a[1] - b[1], '#4c3c30');
            R(c, a[0] - 1, b[1], 1.5 * a[2], a[1] - b[1], '#7a6452');
            // Rounded top safety grab-loop cap
            E(c, a[0], b[1], 3.5 * a[2], 3.5 * a[2], '#6a5646');
          }
          for (const h of [14, 34, 54]) {
            const a = p(262, RF + 24, h), b = p(318, RF + 24, h);
            R(c, a[0], a[1], b[0] - a[0], 3.5, '#6a5240');
            R(c, a[0], a[1], b[0] - a[0], 1, 'rgba(255,255,255,0.16)');
          }
          Lights.glow(p(290, RF + 26)[0], p(290, RF + 26)[1], 30, '#405040', 0.1);
          { const a = p(1236, RF + 70), b = p(1284, RF + 70), d = p(1284, RF + 92), e = p(1236, RF + 92); quad(c, a, b, d, e, '#2a2824'); for (let k = 1; k < 6; k++) { const t = k / 6; R(c, a[0] + (b[0] - a[0]) * t, a[1], 1.5, e[1] - a[1], '#141412'); } } // floor drain
          for (const [sx, sy, rx, al] of [[820, RF + 120, 60, 0.18], [1180, RF + 76, 40, 0.14], [470, RF + 150, 50, 0.12]]) { const q = p(sx, sy); c.save(); c.translate(q[0], q[1]); c.scale(1, 0.22); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(10,10,8,${al})`); g.addColorStop(1, 'rgba(10,10,8,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); } // oil and damp stains
          c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; for (const cr of [[[600, RF + 30], [640, RF + 52], [632, RF + 80], [676, RF + 110]], [[1560, RF + 20], [1530, RF + 60], [1548, RF + 90]]]) { c.beginPath(); cr.forEach(([x, y], i) => { const q = p(x, y); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); } // cracks
        } },
        { y: 590, draw: () => { // dealer's counter: a steel desk with guns laid on a cloth
          const m = p(650, 590); softShadow(c, m[0], m[1], 180, 16, 0.4);
          floorBox(c, p, vx, 500, 800, 546, 590, 0, 88, { front: [[0, '#4a4e54'], [1, '#2e3238']], top: '#6a6e74', side: '#24282c' }); fronts(c, p, 504, 796, 590, 8, 80, 3, 2, '#8a8e96');
          { const a = p(500, 590, 0), b = p(800, 590, 6); R(c, a[0], b[1], b[0] - a[0], a[1] - b[1], '#1e2024'); } // drawers of parts, a kick plate
          floorBox(c, p, vx, 530, 770, 552, 584, 88, 1, { front: '#2a3a2a', top: '#3a4a36' });
          for (const [gx, gl] of [[560, 90], [690, 44]]) floorBox(c, p, vx, gx, gx + gl, 560, 570, 89, 4, { front: '#141418', top: '#2a2c32' });
        } },
        { y: 584, draw: () => { const m = p(1050, 584); softShadow(c, m[0], m[1], 150, 14, 0.35); floorBox(c, p, vx, 920, 1180, 548, 584, 0, 70, wood); fronts(c, p, 922, 1178, 584, 4, 66, 4, 1, '#8a7a5a');
          floorBox(c, p, vx, 960, 1040, 556, 574, 70, 26, { front: '#7a6040', top: '#8a7050', side: '#4a3a28' }); { const a = p(960, 574, 70), b = p(1040, 574, 96); for (let k = 1; k < 3; k++) R(c, a[0], a[1] - (a[1] - b[1]) * k / 3, b[0] - a[0], 1.4, 'rgba(0,0,0,0.3)'); R(c, a[0] + 4, b[1] + 3, 4, a[1] - b[1] - 6, '#5a4830'); R(c, b[0] - 8, b[1] + 3, 4, a[1] - b[1] - 6, '#5a4830'); T(c, 'FRAGILE', (a[0] + b[0]) / 2, b[1] + 8, 8, 'rgba(150,40,30,0.7)', 700); } // slatted crate
          { const q = p(1080, 560, 70), sc = q[2]; R(c, q[0], q[1] - 6 * sc, 50 * sc, 6 * sc, '#2a2a2e'); R(c, q[0] + 4, q[1] - 5 * sc, 42 * sc, 1, '#5a5a60'); const n = p(1130, 572, 70); R(c, n[0], n[1] - 2, 30, 2, '#e8e4d8'); R(c, n[0] + 2, n[1] - 4, 26, 2, '#d8d4c8'); } } }, // a case, a stack of paper
        { y: 640, draw: () => { // broker's folding table
          const m = p(1420, 640); softShadow(c, m[0], m[1], 120, 12, 0.3);
          for (const lx of [1326, 1506]) for (const ly of [604, 632]) floorBox(c, p, vx, lx, lx + 4, ly, ly + 4, 0, 66, { front: '#2a2a2e', top: '#3a3a3e', flat: 1 });
          for (const lx of [1326, 1506]) { const a = p(lx, 636, 6), b = p(lx + 4, 636, 60); R(c, a[0] - 1, b[1] + 4, 6, 2, '#2a2a2e'); }
          floorBox(c, p, vx, 1320, 1520, 600, 640, 66, 4, { front: '#6a6a62', top: '#8a8a80', side: '#4a4a44' });
          { const q = p(1340, 606, 70), sc = q[2]; for (let k = 0; k < 4; k++) { c.save(); c.translate(q[0] + k * 14, q[1] + k * 3); c.rotate(-0.1 + k * 0.08); R(c, 0, -2, 26 * sc, 2, '#ece8dc'); R(c, 2, -1.5, 18 * sc, 0.8, '#8a8478'); c.restore(); } // papers, a map, a mug
            const mp = p(1380, 620, 70); PG(c, [mp[0], mp[1], mp[0] + 50, mp[1], mp[0] + 54, mp[1] - 8, mp[0] + 4, mp[1] - 8], '#d8d0b0'); R(c, mp[0] + 14, mp[1] - 7, 1, 7, 'rgba(160,40,30,0.6)'); R(c, mp[0] + 30, mp[1] - 5, 12, 1, 'rgba(60,90,160,0.5)');
            const mg = p(1490, 614, 70); R(c, mg[0], mg[1] - 10 * sc, 9 * sc, 10 * sc, '#c8c2b4'); R(c, mg[0] + 9 * sc, mg[1] - 8 * sc, 3, 5, '#c8c2b4'); }
          const lp = p(1460, 610, 70); R(c, lp[0] - 10, lp[1] - 14 * lp[2], 22 * lp[2], 14 * lp[2], '#1a1e28'); Lights.glow(lp[0], lp[1] - 8, 40, '#a8c8f0', 0.2); // phone glow
          { const q = p(1336, 624, 70), sc = q[2]; R(c, q[0] - 4, q[1] - 3, 16, 3, '#2a2c2a'); c.strokeStyle = '#2a2c2a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q[0] + 4, q[1] - 3); c.lineTo(q[0] + 2, q[1] - 46 * sc); c.lineTo(q[0] + 24, q[1] - 56 * sc); c.stroke(); PG(c, [q[0] + 18, q[1] - 60 * sc, q[0] + 34, q[1] - 58 * sc, q[0] + 38, q[1] - 44 * sc, q[0] + 20, q[1] - 46 * sc], '#3a4a3a'); R(c, q[0] + 22, q[1] - 46 * sc, 14, 2, '#ffe6b0'); Lights.glow(q[0] + 30, q[1] - 40 * sc, 70, '#ffd8a0', 0.22); Lights.pool(q[0] + 40, q[1] - 4, 70, 10, '#ffd8a0', 0.16); } // a clamp lamp over the papers
          { const q = p(1400, 606, 70), sc = q[2]; R(c, q[0], q[1] - 18 * sc, 38 * sc, 18 * sc, '#3a3632'); R(c, q[0], q[1] - 18 * sc, 38 * sc, 1, rgba('#ffffff', 0.2)); c.fillStyle = 'rgba(0,0,0,0.4)'; for (let k = 0; k < 4; k++) for (let m = 0; m < 3; m++) c.fillRect(q[0] + 4 + k * 4, q[1] - 14 * sc + m * 4, 2, 2); R(c, q[0] + 22, q[1] - 14 * sc, 12, 5, '#8a9a6a'); E(c, q[0] + 28, q[1] - 5 * sc, 3, 3, '#6a6660'); R(c, q[0] + 34, q[1] - 34 * sc, 1.2, 16 * sc, '#8a8e96'); } // a battered radio with its aerial up
        } },
      ];
    },
  },
};

// ---- per-frame: blit cached shell and wall, mirror the wall on the floor, depth-sort floor items with the player ----
function drawRoom(c, rc, RM, cam, st, drawPlayer) {
  const shell = slot('room-shell:' + RM.id, 'static', RM.w, H, cc => roomShell(cc, RM));
  const upKey = typeof G !== 'undefined' && G.homeUps ? G.homeUps.length : 0;
  const wall = slot('room-wall:' + RM.id, `${st.tvOn}|${Math.floor(st.minutes)}|${Math.round(st.k * K_STEPS)}|${upKey}`, RM.w, H, cc => roomWall(cc, RM, st));
  blit(c, shell, 0, 0, cam, W);
  rc.setTransform(1, 0, 0, 1, 0, 0); rc.clearRect(0, 0, W / 4, H / 4);
  rc.drawImage(wall.cv, cam * wall.sc, 0, W * wall.sc, wall.cv.height, 0, 0, W / 4, H / 4);
  c.save(); c.beginPath(); c.rect(RM.side - cam, RF, RM.w - 2 * RM.side, 180); c.clip();
  c.translate(0, RF * 2); c.scale(1, -1); c.globalAlpha = RM.refl; c.drawImage(rc.canvas, 0, 0, W, H); c.restore();
  R(c, RM.side - cam, RF, RM.w - 2 * RM.side, 10, vg(c, RF, RF + 10, [[0, 'rgba(0,0,16,0.22)'], [1, 'rgba(0,0,16,0)']])); // only along the back wall
  for (const [x, y, w, h] of RM.windows) if (x - cam < W && x + w - cam > 0) windowView(c, x - cam, y, w, h, st, cam);
  blit(c, wall, 0, 0, cam, W);
  // Draw interior wall/lamp/machine glows BEFORE floor furniture, NPCs, and the player so light never bleeds through characters!
  Lights.draw(c, 1); Lights.clear();
  const p = proj(RM, cam), items = ROOM_ART[RM.id].floor(c, RM, st, p, RM.w / 2 - cam);
  if (typeof Entities !== 'undefined') Entities.drawRoomNPCs(c, RM, p, st, items);
  items.push({ y: st.playerY, draw: drawPlayer });
  items.sort((a, b) => a.y - b.y).forEach(o => o.draw());
  // Subtle foreground floor/counter lights (if any were added by floor items) drawn softly
  if (Lights.list.length) { Lights.draw(c, 0.55); Lights.clear(); }
}
