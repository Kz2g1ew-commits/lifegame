'use strict';
// Places to eat, shop and get patched up in 초아동: cafe, burger shop, Korean diner, bistro, snack bar,
// department store and hospital. Facades (BUILD_ART) and their interiors (ROOMS + ROOM_ART), all in the matte
// grammar of rooms.js. Gameplay (menus, jobs, prices) lives in main.js and phone.js.

// ---------- facades ----------
// glass shop front between x..x+w, h tall: interior() paints what is seen through it when open, a shutter otherwise
function storefront(c, x, w, h, open, frame, interior) {
  const y = GY - h;
  if (open) { R(c, x, y, w, h, '#141a2c'); interior(y); R(c, x, y, w, h, rgba('#1a2a40', 0.14)); R(c, x, y, w, Math.min(20, h * 0.2), rgba('#c8d8f0', 0.06)); }
  else shutter(c, x, y, w, h);
  const n = Math.max(1, Math.round(w / 130));
  R(c, x, y, w, 5, 'rgba(0,0,16,0.3)'); R(c, x, y, w, Math.min(16, h * 0.12), 'rgba(0,0,16,0.12)'); // reveal under the head
  R(c, x - 5, y - 5, w + 10, 6, 'rgba(0,0,16,0.3)'); R(c, x - 4, y - 4, w + 8, 5, frame); R(c, x - 4, y - 4, w + 8, 1, rgba('#ffffff', 0.2));
  R(c, x - 4, GY - 6, w + 8, 6, frame); R(c, x - 4, GY - 6, w + 8, 1.5, rgba('#ffffff', 0.25));
  for (let i = 0; i <= n; i++) { const mx = x + (w - 4) * i / n; R(c, mx, y, 4, h, frame); R(c, mx, y, 1, h, rgba('#ffffff', 0.18)); R(c, mx + 4, y, 1.5, h, 'rgba(0,0,16,0.25)'); }
}
const glassDoorF = (c, ex, h, frame, open) => { R(c, ex - 27, GY - h - 5, 54, h + 5, 'rgba(0,0,16,0.3)'); R(c, ex - 26, GY - h - 4, 52, h + 4, frame); R(c, ex - 26, GY - h - 4, 52, 1, rgba('#ffffff', 0.2)); R(c, ex - 22, GY - h, 44, h, open ? rgba('#e8d8b8', 0.35) : '#1a2236'); R(c, ex - 1, GY - h, 2, h, frame); R(c, ex - 12, GY - h * 0.5, 3, 16, '#c8ccd4'); R(c, ex + 9, GY - h * 0.5, 3, 16, '#c8ccd4'); };
const warm = (c, y, a = '#e8c890', b = '#a87850') => vg(c, y, GY, [[0, a], [1, b]]);

BUILD_ART.burger = (c, b, st, x, cam, open) => { // flats over a burger shop: menu light boxes and the grill seen through the glass
  const w = b.w, base = GY - 196, top = base - 2 * 68 - 8, ex = b.door - cam;
  facadeBody(c, x, top, w, GY - top, '#6a6e78', '#44485a'); floorsUp(c, x, w, base, 2, 68, 131, st, { cols: 4 }); roofTop(c, x, top, w, 131);
  R(c, x, base, w, 46, '#a84a34'); R(c, x, base + 46, w, 4, '#7a3424'); R(c, x, base, w, 2, 'rgba(255,255,255,0.12)'); // matte red fascia
  sign(c, x + w / 2 - 90, base + 9, 180, 28, b.name, 'red', 16);
  storefront(c, x + 16, w - 32, 146, open, '#3a3e48', y => {
    R(c, x + 16, y, w - 32, 146, vg(c, y, GY, [[0, '#f0e4cc'], [0.6, '#d8c4a0'], [1, '#a88a6a']]));
    for (let i = 0; i < 3; i++) { const mx = x + 150 + i * 70; R(c, mx, y + 12, 60, 34, '#2a2a30'); R(c, mx + 3, y + 15, 54, 28, '#f4ecd8'); E(c, mx + 30, y + 27, 12, 6, '#c8873a'); R(c, mx + 18, y + 30, 24, 3, '#5a3a22'); Lights.rect(mx + 3, y + 15, 54, 28, '#fff0d0', 0.2); } // menu light boxes
    R(c, x + 140, GY - 54, w - 180, 54, '#b8452e'); R(c, x + 140, GY - 58, w - 180, 5, '#e8e4dc'); // counter
    R(c, x + 160, y + 54, 120, 30, '#8a8e96'); R(c, x + 164, y + 84, 112, 10, rgba('#ffb060', 0.5)); // hood and grill glow
    Lights.rect(x + 16, y, w - 32, 146, '#ffe8c0', 0.12);
  });
  glassDoorF(c, ex, 104, '#3a3e48', open);
  if (open) { const ax = x + w - 60; PG(c, [ax, GY, ax + 8, GY - 56, ax + 32, GY - 56, ax + 40, GY], '#2a2a30'); PG(c, [ax + 5, GY - 6, ax + 11, GY - 50, ax + 29, GY - 50, ax + 35, GY - 6], '#e8e4dc'); R(c, ax + 10, GY - 44, 20, 4, '#a84a34'); for (let k = 0; k < 3; k++) R(c, ax + 11, GY - 34 + k * 8, 18, 1.5, '#8a8478'); } // A-frame menu board by the glass
};
BUILD_ART.korean = (c, b, st, x, cam, open) => { // old two-storey building: tiled upper floor, a diner with a canvas awning, aluminium sliding fronts, menu sheets and a few pots outside
  const w = b.w, base = GY - 180, top = base - 72 - 8, ex = b.door - cam;
  facadeBody(c, x, top, w, GY - top, '#b4a48c', '#8e7e68');
  c.fillStyle = 'rgba(60,40,20,0.1)'; for (let yy = top + 6, r = 0; yy < base; yy += 9, r++) { c.fillRect(x + 3, yy, w - 6, 1); for (let xx = x + 3 + (r % 2) * 9; xx < x + w - 3; xx += 18) c.fillRect(xx, yy, 1, 9); } // small facade tiles
  floorsUp(c, x, w, base, 1, 72, 141, st, { cols: 3, look: { frame: '#c8ccd4', kind: 'slide', lintel: false } }); roofTop(c, x, top, w, 141);
  // exhaust duct from the kitchen: down the wall, an elbow into it, brackets
  { const dx = x + w - 22; R(c, dx, top - 26, 13, base - top + 20, '#8a8e96'); R(c, dx + 2, top - 26, 3, base - top + 20, rgba('#ffffff', 0.18)); R(c, dx + 9, top - 26, 4, base - top + 20, 'rgba(0,0,16,0.2)'); R(c, dx - 3, top - 34, 19, 8, '#6a6e76'); for (const by of [top + 20, base - 30]) R(c, dx - 2, by, 17, 4, '#5a5e66'); }
  // ground floor: piers, a signboard with the name and what is served, a green canvas awning with a scalloped valance
  R(c, x, base, w, GY - base, vg(c, base, GY, [[0, '#7a6a58'], [1, '#5a4c3e']]));
  R(c, x + 6, base + 2, w - 12, 42, '#3a424e'); RR(c, x + 9, base + 5, w - 18, 36, 3, '#1c222a');
  T(c, b.name, x + 26, base + 24, 18, '#f2f2ee', 800, 'left'); R(c, x + w - 150, base + 13, 1.5, 22, '#4a525e'); T(c, '백반 · 찌개 · 정식', x + w - 26, base + 24, 11, '#c8ccc4', 600, 'right');
  // shop front: aluminium frame, the sliding door section at the door, kick panels, glass onto the dining room
  const g0 = x + 14, g1 = x + w - 14, gy = GY - 128, d0 = ex - 30, d1 = ex + 30;
  if (open) {
    R(c, g0, gy, g1 - g0, 128, warm(c, gy, '#f0dcb4', '#b08860'));
    R(c, g0, GY - 64, g1 - g0, 40, '#8a6a4a'); for (let xx = g0 + 6; xx < g1; xx += 10) R(c, xx, GY - 64, 1, 40, 'rgba(60,30,10,0.25)'); R(c, g0, GY - 66, g1 - g0, 3, '#6a5038'); // wainscot inside
    { const cx = g0 + 150; E(c, cx, gy + 52, 9, 9, '#4a3a2e'); E(c, cx, gy + 52, 7.5, 7.5, '#f2ead8'); R(c, cx - 0.6, gy + 46, 1.2, 6, '#2a2230'); R(c, cx, gy + 51.4, 4, 1.2, '#2a2230'); } // wall clock
    R(c, g1 - 74, gy + 30, 50, 30, '#18161e'); R(c, g1 - 72, gy + 32, 46, 26, vg(c, gy + 32, gy + 58, [[0, '#6a8aa8'], [1, '#3a5a78']])); // TV
    for (const tx of [g0 + 56, g0 + 160, d1 + 30]) { for (const cx of [tx - 44, tx + 32]) { R(c, cx, GY - 60, 3, 36, '#6a4a30'); R(c, cx + 9, GY - 60, 3, 36, '#6a4a30'); R(c, cx - 1, GY - 40, 14, 4, '#8a6440'); } R(c, tx - 30, GY - 46, 60, 5, '#b88a5a'); R(c, tx - 30, GY - 41, 60, 2, '#6a4a30'); R(c, tx - 24, GY - 41, 3, 17, '#4a4e56'); R(c, tx + 21, GY - 41, 3, 17, '#4a4e56'); E(c, tx - 10, GY - 48, 6, 2.2, '#f0ece4'); E(c, tx + 8, GY - 48, 6, 2.2, '#c8402a'); R(c, tx + 18, GY - 56, 4, 9, rgba('#c8e0f0', 0.8)); } // tables, chairs, bowls
    Lights.rect(g0, gy, g1 - g0, 128, '#ffe8c0', 0.13);
    R(c, g0, gy, g1 - g0, 128, rgba('#1a2a40', 0.12)); PG(c, [g0 + 40, gy, g0 + 90, gy, g0 + 30, GY - 24, g0 - 20 < g0 ? g0 : g0 - 20, GY - 24], rgba('#ffffff', 0.05)); // tint, a faint reflection
  } else shutter(c, g0, gy, g1 - g0, 128);
  const AL = '#b8bcc4', ALd = '#8a8e96';
  R(c, g0, GY - 24, g1 - g0, 24, vg(c, GY - 24, GY, [[0, '#a8acb4'], [1, '#7a7e86']])); R(c, g0, GY - 24, g1 - g0, 1.5, rgba('#ffffff', 0.3)); // kick panels
  R(c, g0 - 4, gy - 4, g1 - g0 + 8, 5, AL); R(c, g0 - 4, GY - 3, g1 - g0 + 8, 3, ALd);
  for (const mx of [g0, g0 + 104, d0, d1, g1]) { R(c, mx - 2, gy, 4, 128, AL); R(c, mx + 1, gy, 1, 128, ALd); }
  R(c, d0 + 2, gy + 2, d1 - d0 - 4, 2, AL); R(c, d0 + 6, GY - 72, 3, 22, '#e8eaec'); R(c, d1 - 9, GY - 72, 3, 22, '#e8eaec'); // the sliding door, its pulls
  const ay = base + 46, ah = 14;
  PG(c, [x + 8, ay, x + w - 8, ay, x + w - 2, ay + ah, x + 2, ay + ah], '#3e5a46');
  for (let k = 0, sx = x + 8; sx < x + w - 8; sx += 22, k++) if (k % 2) PG(c, [sx, ay, sx + 11, ay, sx + 11 + 0.3 * ah * ((sx - x - w / 2) / (w / 2)) + 0, ay + ah, sx + 0.3 * ah * ((sx - x - w / 2) / (w / 2)), ay + ah], 'rgba(255,255,255,0.06)');
  R(c, x + 2, ay + ah, w - 4, 6, '#34503c'); for (let sx = x + 2; sx < x + w - 4; sx += 20) E(c, sx + 10, ay + ah + 6, 10, 4, '#34503c'); R(c, x + 2, ay, w - 4, 1.5, rgba('#ffffff', 0.12));
  R(c, x + 14, ay + ah + 10, w - 28, 8, vg(c, ay + ah + 10, ay + ah + 18, [[0, 'rgba(0,0,16,0.25)'], [1, 'rgba(0,0,16,0)']])); // awning shadow on the glass
  if (open) { c.strokeStyle = '#8a8e96'; c.lineWidth = 1; c.beginPath(); c.moveTo(ex - 12, GY - 96); c.lineTo(ex, GY - 106); c.lineTo(ex + 12, GY - 96); c.stroke(); RR(c, ex - 16, GY - 96, 32, 13, 2, '#1c222a'); T(c, '영업중', ex, GY - 89, 8, '#f2f2ee', 700); } // "open" plate on the door
  if (open) for (let i = 0; i < 3; i++) { const px = g0 + 14 + i * 28; R(c, px, GY - 104, 22, 30, '#f4efe2'); R(c, px + 3, GY - 100, 16, 3, '#8a3a2e'); for (let k = 0; k < 3; k++) R(c, px + 3, GY - 93 + k * 5, 16 - (k % 2) * 4, 1.5, '#5a4a3a'); R(c, px - 2, GY - 106, 7, 3, rgba('#f0e8c0', 0.8)); R(c, px + 17, GY - 106, 7, 3, rgba('#f0e8c0', 0.8)); } // menu sheets taped to the glass
  // outside: a styrofoam box of spring onions, a red rubber tub, an A-frame menu board
  { const bx = x + 18; R(c, bx, GY - 16, 36, 16, '#eeeeea'); R(c, bx, GY - 16, 36, 2, '#ffffff'); R(c, bx, GY - 4, 36, 4, 'rgba(0,0,16,0.15)'); for (let k = 0; k < 9; k++) R(c, bx + 3 + k * 3.6, GY - 30 + (k % 3) * 3, 1.6, 15 - (k % 3) * 3, ['#4a8a3e', '#5aa04a', '#3e7a34'][k % 3]); }
  { const tx = x + 60; PG(c, [tx, GY - 14, tx + 30, GY - 14, tx + 27, GY, tx + 3, GY], '#b83a2e'); R(c, tx - 1, GY - 15, 32, 3, '#c84a3a'); }
  if (open) { const ax = ex - 76; PG(c, [ax, GY, ax + 6, GY - 46, ax + 30, GY - 46, ax + 36, GY], '#2a2e36'); PG(c, [ax + 4, GY - 5, ax + 9, GY - 41, ax + 27, GY - 41, ax + 32, GY - 5], '#1c222a'); T(c, '오늘의', ax + 18, GY - 34, 7, '#c8ccc4', 600); T(c, '백반', ax + 18, GY - 24, 9, '#f2f2ee', 800); T(c, '8,000', ax + 18, GY - 14, 7, '#e8a040', 700); }
};
BUILD_ART.western = (c, b, st, x, cam, open) => { // dark green bistro front with an awning, planters and warm pendant light
  const w = b.w, base = GY - 186, top = base - 2 * 70 - 8, ex = b.door - cam;
  facadeBody(c, x, top, w, GY - top, '#7a5e52', '#4a3830'); brick(c, x + 3, top + 4, w - 6, base - top - 4); floorsUp(c, x, w, base, 2, 70, 151, st, { cols: 3, look: { frame: '#e8e0d0', kind: 'casement', lintel: true } }); roofTop(c, x, top, w, 151);
  R(c, x, base, w, GY - base, vg(c, base, GY, [[0, '#2e4a3e'], [1, '#203630']]));
  sign(c, x + w / 2 - 90, base + 10, 180, 26, b.name, 'green', 15);
  const ay = base + 44; PG(c, [x + 10, ay, x + w - 10, ay, x + w + 4, ay + 22, x - 4, ay + 22], '#2a3a34'); R(c, x - 4, ay + 22, w + 8, 4, '#1a2420'); // awning
  storefront(c, x + 20, ex - 34 - x - 20, 112, open, '#1e2c26', y => {
    R(c, x + 20, y, ex - 54 - x, 112, warm(c, y, '#d8a870', '#7a4a30'));
    for (let i = 0; i < 3; i++) { const lx = x + 50 + i * 60; R(c, lx, y, 1, 30, '#2a1a12'); E(c, lx, y + 32, 9, 5, '#ffd8a0'); Lights.glow(lx, y + 34, 30, '#ffd090', 0.25); }
    for (const tx of [x + 70, x + 160]) { R(c, tx - 30, GY - 40, 60, 6, '#f0ece4'); R(c, tx - 2, GY - 34, 4, 34, '#2a1a12'); E(c, tx, GY - 44, 2, 4, '#ffe0a0'); }
  });
  storefront(c, ex + 34, x + w - 20 - ex - 34, 112, open, '#1e2c26', y => { R(c, ex + 34, y, x + w - 54 - ex, 112, warm(c, y, '#d8a870', '#7a4a30')); R(c, ex + 50, GY - 40, 70, 6, '#f0ece4'); });
  glassDoorF(c, ex, 104, '#1e2c26', open);
  for (const px of [x + 22, x + w - 70]) { R(c, px, GY - 22, 48, 22, '#3a2e28'); for (let k = 0; k < 4; k++) E(c, px + 8 + k * 11, GY - 24, 7, 7, '#4a6a3e'); } // planters
};
BUILD_ART.snack = (c, b, st, x, cam, open) => { // narrow snack bar: the steel counter with the rice-cake pan right at the window
  const w = b.w, base = GY - 160, top = base - 2 * 64 - 8, ex = b.door - cam;
  facadeBody(c, x, top, w, GY - top, '#8a7a6e', '#5a4e46'); floorsUp(c, x, w, base, 2, 64, 161, st, { cols: 2 }); roofTop(c, x, top, w, 161);
  R(c, x, base, w, 36, '#c8a040'); R(c, x, base + 36, w, 3, '#8a6a28');
  sign(c, x + 24, base + 5, w - 48, 26, b.name, 'ochre', 15);
  storefront(c, x + 14, ex - 30 - x - 14, 120, open, '#9aa0aa', y => {
    const sw = ex - 44 - x;
    R(c, x + 14, y, sw, 120, warm(c, y, '#f4e6c8', '#c0a07a'));
    R(c, x + 14, GY - 50, sw, 50, '#b8bcc4'); R(c, x + 14, GY - 54, sw, 5, '#d8dce2');                       // steel counter
    R(c, x + 24, GY - 66, 90, 14, '#2a2a30'); R(c, x + 28, GY - 64, 82, 8, '#c83a2a'); for (let k = 0; k < 6; k++) R(c, x + 32 + k * 12, GY - 66, 8, 4, '#f0e0c0'); // rice cakes in the pan
    R(c, x + 124, GY - 70, 40, 18, '#9a9ea6'); for (let k = 0; k < 4; k++) R(c, x + 128 + k * 9, GY - 84, 2, 16, '#c8a060'); // fish-cake pot with skewers
    Lights.rect(x + 14, y, sw, 120, '#fff0d0', 0.14); Lights.glow(x + 70, GY - 70, 40, '#fff4e0', 0.15);
  });
  glassDoorF(c, ex, 100, '#9aa0aa', open);
  { const ay = GY - 122, ah = 16; PG(c, [x + 6, ay, x + w - 6, ay, x + w, ay + ah, x, ay + ah], '#c8a040'); for (let sx = x + 6, k = 0; sx < x + w - 6; sx += 20, k++) if (k % 2) R(c, sx, ay, 10, ah, 'rgba(255,255,255,0.12)'); // canvas awning over the glass
    R(c, x, ay + ah, w, 5, '#9a7a2a'); for (let sx = x; sx < x + w - 2; sx += 18) E(c, sx + 9, ay + ah + 5, 9, 3.5, '#9a7a2a'); R(c, x + 14, ay + ah + 8, w - 28, 8, vg(c, ay + ah + 8, ay + ah + 16, [[0, 'rgba(0,0,16,0.25)'], [1, 'rgba(0,0,16,0)']])); R(c, x + 6, ay, w - 12, 1.5, rgba('#ffffff', 0.2)); }
  if (open) { const ax = x + 20; PG(c, [ax, GY, ax + 6, GY - 44, ax + 30, GY - 44, ax + 36, GY], '#2a2e36'); PG(c, [ax + 4, GY - 5, ax + 9, GY - 39, ax + 27, GY - 39, ax + 32, GY - 5], '#1c222a'); T(c, '떡볶이', ax + 18, GY - 30, 7, '#f2f2ee', 800); T(c, '4,500', ax + 18, GY - 18, 7, '#e8a040', 700); } // A-frame board
};
BUILD_ART.dept = (c, b, st, x, cam, open) => { // department store: stone block, blank banner panels, lit display windows, entrance canopy
  const w = b.w, top = GY - 440, ex = b.door - cam;
  facadeBody(c, x, top, w, GY - top, '#b8b0a4', '#7a7268');
  for (let xx = x + 40; xx < x + w - 20; xx += 60) R(c, xx, top + 10, 1.5, GY - top - 160, 'rgba(40,30,20,0.12)'); // stone joints
  for (let yy = top + 40; yy < GY - 150; yy += 40) R(c, x, yy, w, 1.5, 'rgba(40,30,20,0.1)');
  for (const bx of [x + 60, x + w - 160]) { R(c, bx, top + 40, 100, 220, '#5a4a6a'); R(c, bx + 6, top + 46, 88, 208, '#6a5a7a'); R(c, bx + 6, top + 46, 88, 6, 'rgba(255,255,255,0.08)'); } // banner panels
  windowsGrid(c, x + 200, top + 40, w - 400, 220, 6, 3, 171, 0.8, st, 0.7, 0.6, { frame: '#3a3e48', kind: 'slide', lintel: false });
  sign(c, x + w / 2 - 130, GY - 196, 260, 34, b.name, 'plum', 18);
  R(c, x - 6, GY - 150, w + 12, 6, '#5a5450');
  for (const [wx, ww] of [[x + 20, ex - 110 - x - 20], [ex + 110, x + w - 20 - ex - 110]]) storefront(c, wx, ww, 120, open, '#3a3640', y => {
    R(c, wx, y, ww, 120, warm(c, y, '#f4ecdc', '#c8b498')); Lights.rect(wx, y, ww, 120, '#fff4e0', 0.16);
    for (let i = 0; i < Math.floor(ww / 70); i++) { const hx = wx + 30 + i * 70; R(c, hx - 1, y + 14, 2, 10, '#5a5450'); PG(c, [hx - 16, y + 30, hx + 16, y + 30, hx + 20, y + 84, hx - 20, y + 84], pickC2(i + wx)); PG(c, [hx - 8, y + 24, hx + 8, y + 24, hx + 16, y + 30, hx - 16, y + 30], pickC2(i + wx)); } // clothes on hangers
  });
  R(c, ex - 120, GY - 140, 240, 12, '#3a3640'); R(c, ex - 120, GY - 140, 240, 2, 'rgba(255,255,255,0.15)'); R(c, ex - 110, GY - 128, 220, 6, 'rgba(0,0,16,0.25)'); // canopy
  for (const dx of [-60, 0]) { R(c, ex + dx - 2, GY - 120, 64, 120, '#3a3640'); R(c, ex + dx + 2, GY - 116, 56, 116, open ? rgba('#f0e4cc', 0.5) : '#1a2236'); R(c, ex + dx + 29, GY - 116, 2, 116, '#3a3640'); }
};
const pickC2 = n => ['#33406e', '#8a3a3a', '#d8d0c0', '#3a5a4a', '#6a4a6a', '#2a2a30'][(hash01(n * 3 + 7) * 6) | 0];
BUILD_ART.hospital = (c, b, st, x, cam, open) => { // general hospital: tall pale block, ribbon windows, emergency entrance with its own sign
  const w = b.w, top = GY - 470, ex = b.door - cam;
  facadeBody(c, x, top, w, GY - top, '#d8dce0', '#9aa2aa');
  for (let f = 0; f < 5; f++) { const fy = top + 30 + f * 56; windowsGrid(c, x + 20, fy, w - 40, 40, 9, 1, 181 + f, 0.6, st, 0.86, 0.8, { frame: '#5a6a7a', kind: 'slide', lintel: false }); R(c, x, fy + 46, w, 4, 'rgba(0,0,16,0.1)'); }
  R(c, x + w / 2 - 22, top - 40, 44, 40, '#c8ccd2'); R(c, x + w / 2 - 6, top - 34, 12, 28, '#2a8a5a'); R(c, x + w / 2 - 14, top - 26, 28, 12, '#2a8a5a'); // green cross on the roof box
  sign(c, x + 60, GY - 150, 260, 34, b.name, 'teal', 18);
  R(c, x, GY - 110, w, 110, vg(c, GY - 110, GY, [[0, '#a8b0b8'], [1, '#7a828a']]));
  storefront(c, x + 30, ex - 90 - x - 30, 96, true, '#5a6470', y => { const lw = ex - 120 - x; // lobby seen through the glass: panel lights, teal dado, the reception desk, rows of waiting seats
    R(c, x + 30, y, lw, 96, warm(c, y, '#eef4f2', '#b8c8c6')); R(c, x + 30, GY - 34, lw, 34, vg(c, GY - 34, GY, [[0, '#5a9a92'], [1, '#3e7a72']]));
    for (let k = 0; k < 3; k++) { R(c, x + 60 + k * 110, y + 10, 70, 4, '#ffffff'); Lights.rect(x + 60 + k * 110, y + 10, 70, 4, '#e8fff8', 0.3); }
    R(c, x + 50, y + 26, 120, 18, '#1c222a'); T(c, '접수 · 수납', x + 110, y + 35, 9, '#f2f2ee', 700); R(c, x + 40, GY - 44, 150, 30, '#e8ecea'); R(c, x + 40, GY - 44, 150, 3, '#f8faf8'); R(c, x + 40, GY - 26, 150, 4, '#5a9a92');
    for (let k = 0; k < 6; k++) { const sx = x + 220 + k * 22; R(c, sx, GY - 36, 18, 12, '#3e7a72'); R(c, sx, GY - 26, 18, 4, '#2e5a54'); } R(c, x + 222, GY - 22, 2, 18, '#6a7078'); R(c, x + 344, GY - 22, 2, 18, '#6a7078');
    Lights.rect(x + 30, y, lw, 96, '#e8fff8', 0.12); });
  R(c, ex - 90, GY - 122, 180, 12, '#5a6470'); R(c, ex - 84, GY - 110, 168, 6, 'rgba(0,0,16,0.25)'); for (const px of [ex - 84, ex + 80]) R(c, px, GY - 110, 5, 110, '#8a929a'); // canopy
  for (const dx of [-50, 0]) { R(c, ex + dx - 2, GY - 104, 54, 104, '#5a6470'); R(c, ex + dx + 2, GY - 100, 46, 100, rgba('#e8f4f0', 0.45)); }
  // emergency entrance at the right end: its own canopy and sign straight over its own doors, bollards for the ambulance bay
  { const e0 = ex + 112, e1 = x + w - 8, em = (e0 + e1) / 2;
    R(c, e0 - 4, GY - 112, e1 - e0 + 8, 112, '#5a6470'); R(c, e0, GY - 108, e1 - e0, 108, open ? rgba('#e8f4f0', 0.5) : '#1a2236'); R(c, em - 1, GY - 108, 2, 108, '#5a6470');
    R(c, e0, GY - 44, e1 - e0, 4, '#c8302a'); if (open) Lights.rect(e0, GY - 108, e1 - e0, 108, '#e8fff8', 0.12);
    R(c, e0 - 12, GY - 128, e1 - e0 + 16, 16, '#c8302a'); R(c, e0 - 12, GY - 128, e1 - e0 + 16, 1.5, rgba('#ffffff', 0.2)); R(c, e0 - 8, GY - 112, e1 - e0 + 16, 4, 'rgba(0,0,16,0.3)'); T(c, '24시간 응급진료', em, GY - 120, 9, '#ffffff', 700); // canopy fascia
    sign(c, e0 - 6, GY - 170, e1 - e0 + 12, 30, '', 'red'); R(c, e0 + 4, GY - 163, 16, 16, '#ffffff'); R(c, e0 + 10, GY - 161, 4, 12, '#c8302a'); R(c, e0 + 6, GY - 157, 12, 4, '#c8302a'); T(c, '응급실', em + 10, GY - 154, 15, '#f2f2ee', 800); Lights.rect(e0 + 4, GY - 163, 16, 16, '#ff6a5a', 0.25); // sign: dark plate, red cross, white text
    for (const bx of [e0 - 4, e1 - 6]) { R(c, bx, GY - 30, 10, 30, '#e8c040'); R(c, bx, GY - 22, 10, 5, '#2a2a30'); R(c, bx, GY - 10, 10, 5, '#2a2a30'); } }
};

// ---------- interiors ----------
// shared bits for eat-in rooms: a glass entrance, a window onto the street, a board, tables
function glassEntrance(c, st, frame) { const dx = 220, dy = RF - 236, RM = roomWall.RM, cs = RM ? okMix(RM.dado[0], '#000010', 0.15) : '#5a5048'; R(c, dx - 16, dy - 16, 156, 252, cs); R(c, dx - 16, dy - 16, 156, 2, rgba('#ffffff', 0.15)); R(c, dx - 16, dy - 16, 2, 252, rgba('#ffffff', 0.1)); R(c, dx + 138, dy - 16, 2, 252, 'rgba(0,0,16,0.25)'); frameRect(c, dx, dy, 124, 236, 6, frame); // a casing around the door frame so the wall finishes cleanly against it
  outsideView(c, dx, dy, 124, 236, st); R(c, dx, dy, 124, 236, rgba('#1a3a50', 0.2)); R(c, dx + 61, dy, 2, 236, frame); R(c, dx + 50, dy + 120, 4, 34, '#c8d4d4'); R(c, dx + 70, dy + 120, 4, 34, '#c8d4d4'); }
function streetWindow(c, st, x, w, frame, y = RT + 40, h = 200) { inset(c, x, y, w, h, null, frame, { f: 6, sill: true }); outsideView(c, x, y, w, h, st); R(c, x, y, w, Math.min(5, h * 0.1), 'rgba(0,0,16,0.32)'); R(c, x, y, 3, h, 'rgba(0,0,16,0.22)'); R(c, x + w - 2, y, 2, h, rgba('#d0d0e8', 0.12)); R(c, x, y, w, Math.min(18, h * 0.1), rgba('#c8d8f0', 0.05)); const n = Math.round(w / 160); for (let i = 1; i < n; i++) { const mx = x + w * i / n - 3; R(c, mx, y, 6, h, frame); R(c, mx, y, 1.5, h, rgba('#ffffff', 0.15)); R(c, mx + 6, y, 2, h, 'rgba(0,0,16,0.2)'); } }
function staffDoor(c, x, col) { panelDoor(c, x - 40, RF - 214, 80, 214, col, { casing: okMix(col, '#000010', 0.35), t: 8, kick: 1 }); RR(c, x - 30, RF - 196, 60, 20, 3, '#1c222a'); T(c, '직원 전용', x, RF - 186, 10, '#f2f2ee', 700); }
function boardLines(c, x, y, w, rows, bg, fg, title, size = 13) {
  RR(c, x, y, w, 30 + rows.length * (size + 9), 4, bg);
  if (title) T(c, title, x + w / 2, y + 16, size + 1, fg, 800);
  rows.forEach(([a, b2], i) => { const ry = y + 34 + i * (size + 9) + (title ? 6 : -8); T(c, a, x + 16, ry, size, fg, 600, 'left'); T(c, b2, x + w - 16, ry, size, fg, 600, 'right'); });
}
const menuRows = ids => ids.map(id => [ITEMS[id].name, ITEMS[id].price.toLocaleString('ko-KR')]);
// a table against the back of the walk band (depth y0..y1) with chairs; nothing here blocks the player
// A dining table with a chair at each end. Table: four legs, an apron, a top slab with a lit edge (o.cloth: a cloth
// falling over the edges in soft folds). Chairs: four legs and a stretcher, a seat (o.cushion: a padded one), and a
// framed back across the depth with a panel or slats (o.slats).
function chairAt(c, p, vx, cx0, cx1, out, col, o) {
  const dark = okMix(col, '#000010', 0.35), legC = o.chairLeg || dark, bx = out ? cx1 - 4 : cx0;
  for (const ly of [504]) for (const lx of [cx0 + 1, cx1 - 4]) floorBox(c, p, vx, lx, lx + 3, ly, ly + 3, 0, 40, { front: legC, top: legC, flat: 1 });
  sideQuad(c, p, out ? cx1 - 2 : cx0 + 2, 502, 526, 40, 86, dark); // back frame
  sideQuad(c, p, out ? cx1 - 2 : cx0 + 2, 505, 523, o.slats ? 46 : 50, 82, o.slats ? 'rgba(0,0,0,0)' : okMix(col, '#ffffff', 0.08));
  if (o.slats) for (let k = 0; k < 3; k++) sideQuad(c, p, out ? cx1 - 2 : cx0 + 2, 506 + k * 6, 509 + k * 6, 46, 80, col);
  sideQuad(c, p, out ? cx1 - 2 : cx0 + 2, 502, 526, 80, 86, okMix(col, '#ffffff', 0.12)); // top rail
  floorBox(c, p, vx, cx0, cx1, 502, 526, 38, 5, { front: okMix(col, '#000010', 0.18), top: col, side: dark });
  if (o.cushion) floorBox(c, p, vx, cx0 + 2, cx1 - 2, 504, 524, 43, 4, { front: o.cushion, top: okMix(o.cushion, '#ffffff', 0.12), side: okMix(o.cushion, '#000010', 0.2) });
  for (const lx of [cx0 + 1, cx1 - 4]) floorBox(c, p, vx, lx, lx + 3, 523, 526, 0, 38, { front: legC, top: legC, flat: 1 });
  floorBox(c, p, vx, cx0 + 2, cx1 - 2, 523, 525, 12, 2, { front: legC, top: legC, flat: 1 }); // stretcher
}
function tableSet(c, p, vx, x0, x1, top, leg, chair, o = {}) {
  const m = p((x0 + x1) / 2, 532); softShadow(c, m[0], m[1], (x1 - x0) * 0.7, 12, 0.32);
  chairAt(c, p, vx, x0 - 34, x0 - 8, false, chair, o);
  const legBox = (lx, ly) => floorBox(c, p, vx, lx, lx + 6, ly, ly + 6, 0, 64, { front: leg, top: leg, side: okMix(isHex(leg) ? leg : '#3a3a40', '#000010', 0.3) });
  for (const lx of [x0 + 8, x1 - 14]) legBox(lx, 500);
  for (const lx of [x0 + 8, x1 - 14]) legBox(lx, 524);
  const tc = isHex(top.top) ? top.top : '#c8c0b0';
  if (o.cloth) {
    floorBox(c, p, vx, x0 - 3, x1 + 3, 494, 536, 44, 26, { front: o.cloth, top: o.cloth, side: okMix(o.cloth, '#000010', 0.15) });
    const a = p(x0 - 3, 536, 44), b = p(x1 + 3, 536, 70); for (let k = 1; k < 7; k++) { const fx = a[0] + (b[0] - a[0]) * k / 7; R(c, fx, b[1] + 6, 1.2, a[1] - b[1] - 6, 'rgba(0,0,16,0.08)'); R(c, fx + 2, b[1] + 6, 1.2, a[1] - b[1] - 6, 'rgba(255,255,255,0.18)'); }
    R(c, a[0], a[1] - 2, b[0] - a[0], 2, 'rgba(0,0,16,0.12)');
  } else {
    floorBox(c, p, vx, x0 + 6, x1 - 6, 500, 530, 56, 8, { front: okMix(isHex(top.front) ? top.front : tc, '#000010', 0.25), top: tc });
    floorBox(c, p, vx, x0, x1, 496, 534, 64, 6, top);
    if (o.wood) for (let k = 1; k < 6; k++) { const y = 496 + k * 6.3, a = p(x0 + 4, y, 70), b = p(x1 - 4, y, 70); R(c, a[0], a[1], b[0] - a[0], 0.8, rgba('#3a2010', 0.12)); }
  }
  if (o.set) o.set(x0, x1);
  chairAt(c, p, vx, x1 + 8, x1 + 34, true, chair, o);
}
// a chair pulled up on our side of a table, so we see its back: legs, seat, a framed back panel (cushioned if o.cushion)
function chairBack(c, p, vx, cx, y0, col, o = {}) {
  const dark = okMix(col, '#000010', 0.35), w = 34, m = p(cx + w / 2, y0 + 24); softShadow(c, m[0], m[1], 22, 5, 0.3);
  for (const lx of [cx + 1, cx + w - 5]) floorBox(c, p, vx, lx, lx + 4, y0, y0 + 4, 0, 40, { front: dark, top: dark, flat: 1 });
  floorBox(c, p, vx, cx, cx + w, y0, y0 + 22, 38, 5, { front: okMix(col, '#000010', 0.18), top: o.cushion || col, side: dark });
  for (const lx of [cx + 1, cx + w - 5]) floorBox(c, p, vx, lx, lx + 4, y0 + 18, y0 + 22, 0, 80, { front: dark, top: dark, flat: 1 });
  floorBox(c, p, vx, cx + 3, cx + w - 3, y0 + 19, y0 + 22, 48, 30, { front: o.cushion ? okMix(o.cushion, '#000010', 0.1) : col, top: col });
  floorBox(c, p, vx, cx, cx + w, y0 + 17, y0 + 22, 78, 6, { front: col, top: okMix(col, '#ffffff', 0.1) });
}
// shop counter: kick plate, body with panel seams, an overhanging top with a shadow under it
const counterBox = (c, p, vx, x0, x1, front, topCol, side, o = {}) => {
  const m = p((x0 + x1) / 2, 540); softShadow(c, m[0], m[1], (x1 - x0) * 0.6, 14, 0.36);
  const fc = Array.isArray(front) ? front[front.length - 1][1] : front;
  floorBox(c, p, vx, x0 + 8, x1 - 8, 502, 534, 0, 8, { front: okMix(fc, '#000010', 0.45), top: okMix(fc, '#000010', 0.45) });
  floorBox(c, p, vx, x0 + 3, x1 - 3, 500, 537, 8, 78, { front, side });
  const a = p(x0 + 3, 537, 8), b = p(x1 - 3, 537, 86), n = Math.max(1, Math.round((x1 - x0) / 120));
  for (let k = 1; k < n; k++) { const sx = a[0] + (b[0] - a[0]) * k / n; R(c, sx - 1, b[1] + 6, 1.5, a[1] - b[1] - 6, 'rgba(0,0,16,0.22)'); R(c, sx + 0.5, b[1] + 6, 1, a[1] - b[1] - 6, 'rgba(255,255,255,0.12)'); }
  R(c, a[0], b[1] + 1, b[0] - a[0], 5, 'rgba(0,0,16,0.3)'); // under the overhang
  if (o.planks) for (let x = a[0] + 10; x < b[0] - 4; x += 11) { R(c, x, b[1] + 6, 1, a[1] - b[1] - 6, 'rgba(0,0,16,0.14)'); R(c, x + 1, b[1] + 6, 0.8, a[1] - b[1] - 6, rgba('#ffffff', 0.06)); } // vertical boards
  if (o.strip) { R(c, a[0] + 4, b[1] + 6, b[0] - a[0] - 8, 2, o.strip); Lights.rect(a[0], b[1] + 6, b[0] - a[0], 14, o.strip, 0.12); }
  return floorBox(c, p, vx, x0, x1, 498, 540, 86, 6, { front: okMix(isHex(topCol) ? topCol : '#c8c8c8', '#000010', 0.18), top: topCol, side });
};
const mat = (c, p, col) => ({ y: 0, draw: () => quad(c, p(222, RF + 2), p(342, RF + 2), p(342, RF + 40), p(222, RF + 40), col) });
const room = o => ({ side: 150, door: 282, refl: 0.08, tile: 60, blocks: [], ...o });
const workAct = (x, job) => ({ x, id: 'work', job, label: () => (G.jobs[job] ? '근무하기' : '알바 지원하기') });

Object.assign(ROOMS, {
  cafe: room({
    name: '별무리 카페', w: 1500, ceil: ['#2e2422', '#5a463a'], wall: ['#dccab0', '#c0a888'], dado: ['#6a4c38', '#4a3226'], dadoH: 96, panels: 84, sideW: ['#6a5444', '#9a8068'],
    floor: [[0, '#9a7656'], [0.3, '#7e5e44'], [1, '#3a2a20']], lamps: [{ x: 560, kind: 'pendant' }, { x: 760, kind: 'pendant' }, { x: 1110, kind: 'pendant' }, { x: 1280, kind: 'pendant' }], lampCol: '#ffd8a0',
    acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 640, id: 'order', shop: 'cafe', label: '주문하기' }, workAct(930, 'cafe')],
  }),
  burger: room({
    name: '한입버거', w: 1500, refl: 0.12, ceil: ['#5a5e66', '#a8acb2'], wall: ['#ecebe6', '#d2d0c8'], dado: ['#a84a34', '#7a3424'], paper: 'tile', sideW: ['#8a8e96', '#c8ccd2'],
    floor: [[0, '#c8c4bc'], [0.3, '#a8a49c'], [1, '#5a5650']], lamps: [{ x: 520, kind: 'panel' }, { x: 860, kind: 'panel' }, { x: 1200, kind: 'panel' }], lampCol: '#fff4e0',
    acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 680, id: 'order', shop: 'burger', label: '카운터 주문' }, workAct(950, 'burger')],
  }),
  snack: room({
    name: '골목분식', w: 1500, ceil: ['#5a564e', '#a8a296'], wall: ['#f0e6cc', '#d8c8a4'], dado: ['#c8a040', '#9a7a2a'], dadoH: 86, paper: 'stripe', sideW: ['#a89a80', '#d0c2a4'],
    floor: [[0, '#b8b0a2'], [0.3, '#9a9284'], [1, '#4a4640']], lamps: [{ x: 520, kind: 'panel' }, { x: 900, kind: 'panel' }, { x: 1200, kind: 'panel' }], lampCol: '#fff6e0',
    acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 600, id: 'order', shop: 'snack', label: '주문하기' }, { x: 1010, id: 'order', shop: 'snack', label: '자리 잡고 주문하기' }, { x: 1230, id: 'order', shop: 'snack', label: '창가 자리에서 주문하기' }],
  }),
});
for (const k in ROOMS) ROOMS[k].id = k;

Object.assign(ROOM_ART, {
  cafe: {
    wall(c, RM, st) {
      glassEntrance(c, st, '#3a2c26');
      { const bh = RF - RT - 16 - 96; R(c, 440, RT + 16, 420, bh, vg(c, RT + 16, RT + 16 + bh, [[0, '#7a4a3c'], [0.5, '#8a5444'], [1, '#7a4a3a']])); brick(c, 440, RT + 16, 420, bh, 0.2);
        for (let i = 0; i < 60; i++) { const r = (i * 7) % 30, bx = 440 + (hash01(i * 3) * 23 | 0) * 18 + (r % 2) * 9, by = RT + 16 + r * 6 + 1; if (by < RT + 16 + bh - 6) R(c, bx, by, 17, 5, hash01(i) < 0.5 ? 'rgba(255,220,200,0.07)' : 'rgba(40,10,0,0.08)'); } // brick-to-brick variation
        R(c, 436, RT + 16, 4, bh, 'rgba(0,0,16,0.25)'); R(c, 860, RT + 16, 4, bh, 'rgba(0,0,16,0.25)'); R(c, 440, RT + 16, 2, bh, rgba('#ffffff', 0.1)); } // brick feature wall, its edges
      plaque(c, 480, RT + 34, 340, 120, [[0, '#2a2e2c'], [0.6, '#262a28'], [1, '#1e2220']], '#6a4a34', 6);
      T(c, '메뉴', 650, RT + 52, 14, '#ece6d4', 800); menuRows(SHOPS.cafe.items).forEach(([a, b2], i) => { T(c, a, 500, RT + 80 + i * 22, 13, '#e2dccc', 600, 'left'); T(c, b2, 800, RT + 80 + i * 22, 13, '#e2dccc', 600, 'right'); });
      R(c, 470, RF - 132, 360, 6, '#5a3e2c'); R(c, 470, RF - 132, 360, 1.5, rgba('#ffffff', 0.2)); R(c, 470, RF - 126, 360, 4, 'rgba(0,0,16,0.3)'); for (const bx of [490, 810]) PG(c, [bx, RF - 126, bx + 6, RF - 126, bx + 6, RF - 112, bx, RF - 126], '#3a2a20'); // floating shelf on brackets
      for (let i = 0; i < 14; i++) { const cx = 482 + i * 25, col = i % 3 ? '#ece6da' : '#3a2c26'; R(c, cx, RF - 150, 14, 18, col); E(c, cx + 7, RF - 150, 7, 1.8, okMix(col, '#000010', 0.25)); R(c, cx + 14, RF - 146, 3, 8, col); R(c, cx + 1, RF - 148, 2, 14, rgba('#ffffff', 0.18)); } // cups
      staffDoor(c, 930, '#6a5040');
      streetWindow(c, st, 1010, 330, '#3a2c26', RT + 40, 170);
      for (const px of [1018, 1306]) { PG(c, [px + 4, RF - 124, px + 26, RF - 124, px + 24, RF - 108, px + 6, RF - 108], '#c8b8a0'); R(c, px + 4, RF - 124, 22, 3, '#d8c8b0');
        for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (hash01(k + px) - 0.5) * 2.4, r = 10 + hash01(k * 3 + px) * 12; c.save(); c.translate(px + 15 + Math.cos(a) * r, RF - 128 + Math.sin(a) * r * 0.8); c.rotate(a + Math.PI / 2); E(c, 0, 0, 3.5, 9, ['#2e5a34', '#3e7244', '#4e8a50'][k % 3]); c.restore(); } }
    },
    floor(c, RM, st, p, vx) {
      return [mat(c, p, rgba('#3a2a20', 0.5)), { y: 540, draw: () => {
        counterBox(c, p, vx, 460, 840, [[0, '#5a3e2e'], [0.6, '#4a3226'], [1, '#2e1e16']], '#c8b49a', '#3a2a20', { planks: 1 });
        floorBox(c, p, vx, 490, 580, 506, 526, 92, 48, { front: [[0, '#b8bcc2'], [1, '#8a9098']], top: '#c8ccd4', side: '#6a7078' });                  // espresso machine
        { const f = p(490, 526, 92), sc = f[2], X = x => f[0] + x * sc, Y = z => f[1] - z * sc; // two group heads with portafilters, a drip tray, cups warming on top
          R(c, X(4), Y(10), 82 * sc, 4 * sc, '#5a5e66'); for (const gx of [22, 56]) { R(c, X(gx), Y(34), 14 * sc, 8 * sc, '#4a4e56'); R(c, X(gx + 2), Y(26), 10 * sc, 4 * sc, '#2a2a30'); R(c, X(gx + 12), Y(25), 14 * sc, 3 * sc, '#2a2a30'); }
          R(c, X(78), Y(36), 2.5 * sc, 22 * sc, '#d8dce2'); R(c, X(8), Y(44), 70 * sc, 2, rgba('#ffffff', 0.25));
          for (let k = 0; k < 4; k++) { const q = p(498 + k * 20, 514, 140); R(c, q[0], q[1] - 8 * sc, 10 * sc, 8 * sc, k % 2 ? '#f0ece4' : '#e0d8cc'); } }
        floorBox(c, p, vx, 594, 620, 508, 524, 92, 40, { front: '#2a2a30', top: '#3a3a44' });                                   // grinder
        floorBox(c, p, vx, 690, 820, 504, 536, 92, 40, { front: rgba('#d8e8f0', 0.35), top: rgba('#d8e8f0', 0.45) });          // pastry case
        for (let i = 0; i < 4; i++) { const q = p(706 + i * 30, 528, 98); R(c, q[0], q[1] - 12, 20 * q[2], 12, ['#f0dca0', '#6a3a2a', '#e8c0c0', '#f0dca0'][i]); }
      } }, { y: 534, draw: () => { const cups = (x0, x1) => { for (const [cx, col] of [[x0 + 22, '#f4f0e8'], [x1 - 30, '#e8dccc']]) { const q = p(cx, 512, 70), sc = q[2]; E(c, q[0] + 6 * sc, q[1] - 1, 9 * sc, 2.6 * sc, '#f8f6f2'); R(c, q[0], q[1] - 11 * sc, 12 * sc, 10 * sc, col); E(c, q[0] + 6 * sc, q[1] - 11 * sc, 6 * sc, 1.8 * sc, '#6a4030'); R(c, q[0] + 12 * sc, q[1] - 9 * sc, 3 * sc, 5 * sc, col); } const k = p((x0 + x1) / 2, 520, 70); R(c, k[0] - 8, k[1] - 6, 16, 6, '#e8c890'); R(c, k[0] - 8, k[1] - 6, 16, 2, '#f4dca8'); }; // two cups on saucers, a slice of cake
          for (const tx of [1050, 1220]) tableSet(c, p, vx, tx, tx + 100, { front: '#5a4030', top: '#8a6a4c', side: '#3a2a20' }, '#2a2020', '#4a3428', { wood: 1, cushion: '#8a6a52', set: cups }); } }];
    },
  },
  burger: {
    wall(c, RM, st) {
      glassEntrance(c, st, '#3a3e48');
      R(c, RM.side, RT + 16, RM.w - 2 * RM.side, 30, vg(c, RT + 16, RT + 46, [[0, '#b8523a'], [1, '#9a4230']])); R(c, RM.side, RT + 16, RM.w - 2 * RM.side, 1.5, rgba('#ffffff', 0.2)); R(c, RM.side, RT + 46, RM.w - 2 * RM.side, 3, '#7a3424'); R(c, RM.side, RT + 49, RM.w - 2 * RM.side, 3, 'rgba(0,0,16,0.15)');
      for (let i = 0; i < 4; i++) { const mx = 480 + i * 100; plaque(c, mx + 4, RT + 66, 82, 72, [[0, '#fbf6ea'], [0.7, '#f6efe0'], [1, '#e8dcc4']], '#2a2a30', 4); Lights.rect(mx + 4, RT + 66, 82, 72, '#fff4e0', 0.18); // menu light boxes
        const id = SHOPS.burger.items[i]; itemIcon(c, id, mx + 45, RT + 92, 40); T(c, ITEMS[id].name, mx + 45, RT + 120, 10, '#3a2a22', 700); T(c, ITEMS[id].price.toLocaleString('ko-KR'), mx + 45, RT + 132, 10, '#a84a34', 800); }
      // kitchen behind the pass: white tile, a flat grill under a hood, twin fryers with baskets, a heated shelf of wrapped burgers, the order screen
      inset(c, 476, RF - 164, 408, 92, [[0, '#f2f0ea'], [0.7, '#e4e2dc'], [1, '#c8c6c0']], '#2a2c32', { f: 6 }); c.fillStyle = 'rgba(0,0,16,0.08)'; for (let y = RF - 164; y < RF - 72; y += 12) c.fillRect(476, y, 408, 1); for (let x = 476; x < 884; x += 12) c.fillRect(x, RF - 164, 1, 92);
      PG(c, [500, RF - 164, 700, RF - 164, 690, RF - 140, 510, RF - 140], '#9aa0a8'); R(c, 510, RF - 140, 180, 3, '#6a6e76');
      R(c, 510, RF - 104, 180, 32, '#5a5e66'); R(c, 514, RF - 108, 172, 6, '#2a2a30'); for (let k = 0; k < 5; k++) { E(c, 534 + k * 34, RF - 110, 12, 3.5, '#6a3a1a'); E(c, 534 + k * 34, RF - 111, 10, 2.4, '#8a5028'); } Lights.glow(600, RF - 104, 70, '#ffa060', 0.22); // patties on the grill
      R(c, 712, RF - 106, 70, 34, '#7a7e86'); R(c, 716, RF - 104, 28, 10, rgba('#e8b040', 0.75)); R(c, 750, RF - 104, 28, 10, rgba('#e8b040', 0.75)); for (const bx of [718, 752]) { R(c, bx, RF - 120, 24, 14, 'rgba(60,60,70,0.55)'); for (let k = 0; k < 4; k++) R(c, bx + 2 + k * 6, RF - 120, 1, 14, '#2a2a30'); R(c, bx + 10, RF - 128, 3, 9, '#2a2a30'); } // fryers and baskets
      R(c, 800, RF - 138, 76, 4, '#8a8e96'); R(c, 800, RF - 106, 76, 4, '#8a8e96'); for (let k = 0; k < 4; k++) { RR(c, 804 + k * 18, RF - 120, 14, 14, 3, ['#e8c040', '#f0ece4', '#e8c040', '#c84a34'][k]); } R(c, 806, RF - 134, 64, 2, '#ff9a50'); Lights.rect(800, RF - 134, 76, 30, '#ffa050', 0.12); // heated shelf
      R(c, 806, RF - 160, 64, 18, '#1a1e28'); for (let k = 0; k < 3; k++) R(c, 810 + k * 20, RF - 157, 16, 12, '#f4f2ee'); // order tickets screen
      staffDoor(c, 950, '#8a8e96');
      streetWindow(c, st, 1040, 300, '#3a3e48');
    },
    floor(c, RM, st, p, vx) {
      return [mat(c, p, rgba('#3a3e48', 0.45)), { y: 540, draw: () => {
        const k = p(430, 520); softShadow(c, k[0], k[1], 40, 8, 0.3);
        // condiment and tray-return station: a bin under a flap, a tray shelf on top, napkins, straws, ketchup pump
        floorBox(c, p, vx, 396, 470, 506, 530, 0, 96, { front: [[0, '#b8452e'], [1, '#8a3424']], top: '#ece8e0', side: '#6a2a1e' });
        { const f = p(396, 530, 0), sc = f[2], X = v => f[0] + v * sc, Y = v => f[1] - v * sc; R(c, X(10), Y(80), 54 * sc, 22 * sc, '#2a2a30'); R(c, X(12), Y(78), 50 * sc, 4 * sc, '#5a5e66'); T(c, '감사합니다', X(37), Y(66), 7, '#f2f2ee', 700); R(c, X(6), Y(48), 62 * sc, 1.5, 'rgba(0,0,0,0.25)'); R(c, X(8), Y(8), 58 * sc, 6 * sc, '#5a2018'); }
        { const t = p(400, 514, 96), sc = t[2]; for (let k = 0; k < 3; k++) R(c, t[0] + 2, t[1] - (3 + k * 3) * sc, 30 * sc, 2.4 * sc, '#8a3424'); R(c, t[0] + 34 * sc, t[1] - 16 * sc, 10 * sc, 16 * sc, '#f4f2ee'); for (let k = 0; k < 4; k++) R(c, t[0] + (48 + k * 2) * sc, t[1] - 22 * sc, 1.2, 10 * sc, ['#e84a4a', '#f0c040', '#4ac8a8', '#e84a4a'][k]); R(c, t[0] + 47 * sc, t[1] - 12 * sc, 10 * sc, 12 * sc, rgba('#c8ccd4', 0.8)); R(c, t[0] + 60 * sc, t[1] - 14 * sc, 9 * sc, 14 * sc, '#c8302a'); R(c, t[0] + 62 * sc, t[1] - 20 * sc, 5 * sc, 6 * sc, '#2a2a30'); R(c, t[0] + 66 * sc, t[1] - 20 * sc, 5 * sc, 2, '#2a2a30'); }
        counterBox(c, p, vx, 520, 880, [[0, '#b8452e'], [1, '#8a3424']], '#ece8e0', '#7a2e20');
        till(c, p, vx, 556, 506, 92); for (let i = 0; i < 4; i++) floorBox(c, p, vx, 760, 830, 510, 530, 92 + i * 4, 3, { front: '#8a3424', top: '#a84a34' }); // register, trays
      } }, { y: 534, draw: () => { const tray = (x0, x1) => { const q = p(x0 + 24, 506, 70), sc = q[2], b = p(x0 + 74, 528, 70); PG(c, [q[0], q[1], b[0], q[1], b[0] + 3, b[1], q[0] - 3, b[1]], '#b8452e'); const m = p(x0 + 40, 518, 70); E(c, m[0], m[1] - 4 * sc, 9 * sc, 4 * sc, '#d89a48'); R(c, m[0] - 9 * sc, m[1] - 4 * sc, 18 * sc, 2 * sc, '#6a3a1a'); R(c, m[0] + 16 * sc, m[1] - 10 * sc, 9 * sc, 10 * sc, '#e8c040'); for (let k = 0; k < 4; k++) R(c, m[0] + (17 + k * 2) * sc, m[1] - 14 * sc, 1.4, 5 * sc, '#f0c860'); const cu = p(x1 - 22, 512, 70); R(c, cu[0], cu[1] - 16 * sc, 10 * sc, 16 * sc, '#f4f2ee'); R(c, cu[0], cu[1] - 12 * sc, 10 * sc, 5 * sc, '#b8452e'); R(c, cu[0] + 4 * sc, cu[1] - 22 * sc, 1.5, 7 * sc, '#e8e4dc'); }; // tray: burger, fries, a cup
          for (const tx of [1050, 1220]) tableSet(c, p, vx, tx, tx + 100, { front: '#d8d4cc', top: '#ece8e0', side: '#a8a49c' }, '#8a9098', '#b8452e', { chairLeg: '#8a9098', set: tray }); } }];
    },
  },
  snack: {
    wall(c, RM, st) {
      glassEntrance(c, st, '#9aa0aa');
      plaque(c, 424, RT + 28, 452, 104, [[0, '#f4d060'], [0.6, '#ecc444'], [1, '#d8ae30']], '#9a7a2a', 5);
      for (const [nx, txt, rot] of [[450, '포장 됩니다', -0.04], [590, '현금 · 카드 다 돼요', 0.03], [760, '떡볶이 맵기 조절', -0.02]]) { c.save(); c.translate(nx + 55, RT + 168); c.rotate(rot); R(c, -55, -16, 110, 32, '#fbf6e8'); R(c, -6, -20, 12, 6, rgba('#c8dce4', 0.7)); T(c, txt, 0, 0, 11, '#5a2a1a', 700); c.restore(); } T(c, '골목분식 메뉴', 650, RT + 42, 15, '#5a2a1a', 800); // paper notes taped up
      SHOPS.snack.items.forEach((id, i) => { const col = i % 2, row = (i / 2) | 0, mx = 440 + col * 220; T(c, ITEMS[id].name, mx, RT + 76 + row * 30, 15, '#2a1a12', 800, 'left'); T(c, ITEMS[id].price.toLocaleString('ko-KR'), mx + 196, RT + 76 + row * 30, 15, '#b8302a', 800, 'right'); });
      R(c, 940, RF - 250, 110, 250, '#2a4048'); R(c, 940, RF - 250, 110, 1.5, rgba('#ffffff', 0.2)); R(c, 944, RF - 26, 102, 22, '#1e3036'); for (let k = 0; k < 8; k++) R(c, 952 + k * 11, RF - 20, 6, 10, '#2a4048'); inset(c, 948, RF - 242, 94, 214, [[0, '#d8f4f8'], [0.5, '#b4e2ea'], [1, '#7ac0cc']], '#2a4048', { f: 0 }); R(c, 1036, RF - 200, 3, 60, '#c8d4d8'); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) R(c, 952 + i * 18, RF - 232 + r * 50, 10, 26, pick(1500 + r * 7 + i)); // drinks fridge
      streetWindow(c, st, 1140, 200, '#9aa0aa', RT + 60, 170); R(c, 1130, RT + 238, 220, 8, '#c8a040'); // window counter ledge
    },
    floor(c, RM, st, p, vx) {
      return [mat(c, p, rgba('#3a3a40', 0.4)), { y: 540, draw: () => {
        counterBox(c, p, vx, 430, 860, [[0, '#b8bcc4'], [1, '#8a8e96']], '#d8dce2', '#6a6e76');
        // a wide steel pan of rice cakes in red sauce, fish cake skewers in broth, a board of gimbap rolls and slices
        floorBox(c, p, vx, 446, 604, 502, 536, 92, 12, { front: '#9aa0a8', top: '#c8ccd4', side: '#6a7078' });
        { const a = p(452, 506, 104), b = p(598, 532, 104); quad(c, a, [b[0], a[1]], b, [a[0], b[1]], '#b8301e'); R(c, a[0], a[1], b[0] - a[0], 2, 'rgba(0,0,0,0.3)');
          for (let i = 0; i < 26; i++) { const x = 458 + hash01(i * 5) * 130, y = 510 + hash01(i * 7) * 18, q = p(x, y, 104), sc = q[2]; RR(c, q[0], q[1] - 3 * sc, 12 * sc, 4.5 * sc, 2, i % 5 === 0 ? '#e8b878' : '#f4e8d8'); R(c, q[0] + 1, q[1] - 3 * sc, 10 * sc, 1, rgba('#ffffff', 0.5)); }
          for (let i = 0; i < 4; i++) { const q = p(470 + i * 32, 516, 104); E(c, q[0], q[1], 3, 2, '#5a8a3a'); } Lights.glow((a[0] + b[0]) / 2, a[1], 60, '#ff7040', 0.08); }
        floorBox(c, p, vx, 618, 694, 504, 534, 92, 18, { front: '#9aa0a8', top: '#c8ccd4', side: '#6a7078' });
        { const a = p(622, 508, 110), b = p(690, 530, 110); quad(c, a, [b[0], a[1]], b, [a[0], b[1]], '#b88a48');
          for (let i = 0; i < 6; i++) { const q = p(628 + i * 11, 512 + (i % 2) * 8, 110), sc = q[2]; R(c, q[0] + 3, q[1] - 30 * sc, 1.4, 30 * sc, '#d8c090'); for (let k = 0; k < 3; k++) PG(c, [q[0] - 2, q[1] - (8 + k * 7) * sc, q[0] + 9, q[1] - (6 + k * 7) * sc, q[0] + 9, q[1] - (11 + k * 7) * sc, q[0] - 2, q[1] - (13 + k * 7) * sc], k % 2 ? '#c89a58' : '#d8aa68'); }
          for (let k = 0; k < 3; k++) { c.strokeStyle = rgba('#ffffff', 0.25); c.lineWidth = 2; c.beginPath(); const sx = a[0] + 12 + k * 18; c.moveTo(sx, a[1] - 4); c.bezierCurveTo(sx - 6, a[1] - 16, sx + 6, a[1] - 22, sx, a[1] - 34); c.stroke(); } }
        floorBox(c, p, vx, 708, 842, 504, 534, 92, 6, { front: '#8a6a4a', top: '#b8946a', side: '#6a4a30' });
        for (let r = 0; r < 2; r++) { const a = p(716, 510 + r * 7, 98), b = p(800, 510 + r * 7, 98), sc = a[2]; RR(c, a[0], a[1] - 9 * sc, b[0] - a[0], 9 * sc, 4, '#1e2a1e'); R(c, a[0] + 4, a[1] - 8 * sc, b[0] - a[0] - 8, 1.5, rgba('#ffffff', 0.15)); }
        for (let i = 0; i < 6; i++) { const q = p(722 + i * 18, 526, 98), sc = q[2]; E(c, q[0], q[1] - 5 * sc, 7 * sc, 6 * sc, '#1e2a1e'); E(c, q[0], q[1] - 5 * sc, 5.5 * sc, 4.6 * sc, '#f4f0e6'); E(c, q[0] - 1.5 * sc, q[1] - 6 * sc, 1.6 * sc, 1.6 * sc, '#e8a040'); E(c, q[0] + 1.6 * sc, q[1] - 4.5 * sc, 1.4 * sc, 1.4 * sc, '#4a8a3a'); E(c, q[0] + 1, q[1] - 7 * sc, 1.2 * sc, 1.2 * sc, '#c84a3a'); } // gimbap slices board
      } }, { y: 534, draw: () => { const setS = (x0, x1) => { const q = p(x0 + 16, 508, 70), sc = q[2]; R(c, q[0], q[1] - 10 * sc, 20 * sc, 10 * sc, '#f4f2ee'); E(c, q[0] + 10 * sc, q[1] - 11 * sc, 4 * sc, 2 * sc, '#ffffff'); const b = p(x0 + 44, 508, 70); R(c, b[0], b[1] - 14 * sc, 12 * sc, 14 * sc, '#b8bcc4'); for (let k = 0; k < 3; k++) R(c, b[0] + (2 + k * 3) * sc, b[1] - 20 * sc, 1.4, 7 * sc, '#d8dce2'); const d = p(x1 - 36, 520, 70); E(c, d[0] + 10, d[1] - 2, 14 * sc, 4 * sc, '#e8e4dc'); E(c, d[0] + 10, d[1] - 3, 10 * sc, 2.6 * sc, '#c8402a'); }; // tissues, a spoon tin, a plate of rice cakes
          for (const tx of [960, 1180]) tableSet(c, p, vx, tx, tx + 100, { front: '#b8bcc4', top: '#d8dce2', side: '#8a8e96' }, '#5a5e66', '#c8302a', { chairLeg: '#5a5e66', set: setS }); } }];
    },
  },
});
