'use strict';
// Underground: subway stations (one area, the station name changes), a secret way from the platform end into the
// track tunnel, a manhole in the tunnel walkway down to the sewer, and a ladder halfway along the sewer up into the
// basement of a building where the black market is (rooms.js: market).
// No sky here: AREA.under swaps the sky/far layers for AREA.backdrop and the time of day is fixed (fixedK).

const METRO = [{ name: '초아역', town: 6010 }, { name: '달빛 상점가역', town: 31290 }, { name: '햇살 주택가역', town: 47790 }]; // 초아역 is inside the train station building

AREAS.metro = {
  id: 'metro', name: '지하철', w: 2800, under: true, fixedK: 0.5, refl: 0.14,
  pal: { dusk: { ground: [[0, '#a8b4b8'], [0.25, '#8a989e'], [0.7, '#5a666e'], [1, '#2e363e']], groundTint: ['#1a2030', 0.1, '#06080e', 0.3], near: ['#101830', 0.12], warm: 0 },
         night: { ground: [[0, '#a8b4b8'], [0.25, '#8a989e'], [0.7, '#5a666e'], [1, '#2e363e']], groundTint: ['#1a2030', 0.1, '#06080e', 0.3], near: ['#101830', 0.12], warm: 0 } },
  segments: [
    { id: 'concourse', name: '대합실', x0: 0, x1: 1120, color: '#2e8a8a', back: 'concourse' },
    { id: 'platform', name: '승강장', x0: 1120, x1: 2800, color: '#3a6ad0', back: 'platform' },
  ],
  buildings: [
    { id: 'exit', kind: 'mexit', x: 140, w: 200, name: '지상 출구', door: 240 },
    { id: 'mdoor', kind: 'mdoor', x: 2610, w: 120, name: '관계자 외 출입금지', door: 2670 },
  ],
  gate: { x: 960 }, // snug compact concourse -> gate -> platform layout (~2.7s run!)
  props: [{ kind: 'ticket', x: 640 }, { kind: 'ticket', x: 750 }, { kind: 'mmap', x: 470 }, { kind: 'board', x: 1580 }, { kind: 'bench', x: 1320 }, { kind: 'bench', x: 2120 }, { kind: 'npc_black', x: 2470 }],
};
AREAS.tracks = {
  id: 'tracks', name: '지하 선로', w: 9000, under: true, fixedK: 0.9, refl: 0.04,
  pal: { night: { ground: [[0, '#4a4e58'], [0.25, '#3a3e48'], [0.7, '#24262e'], [1, '#121418']], groundTint: ['#0a0c14', 0.3, '#020306', 0.5], near: ['#080a18', 0.35] } },
  exits: { left: { area: 'metro', x: 2520 } },
  segments: [{ id: 'tunnel', name: '지하 선로', x0: 0, x1: 9000, color: '#5a5a7a', back: 'tunnel' }],
  buildings: [{ id: 'hatch', kind: 'hatch', x: 7200, w: 120, name: '하수구 점검구', door: 7260, flat: true }],
  props: [],
};
AREAS.sewer = {
  id: 'sewer', name: '하수 터널', w: 7000, under: true, fixedK: 0.95, refl: 0.06,
  pal: { night: { ground: [[0, '#565a58'], [0.25, '#444846'], [0.7, '#2a2e2e'], [1, '#121414']], groundTint: ['#08090a', 0.3, '#020304', 0.55], near: ['#08090c', 0.3] } },
  exits: { left: { area: 'tracks', x: 7260 } },
  segments: [{ id: 'sewer', name: '하수 터널', x0: 0, x1: 7000, color: '#5a6a4a', back: 'sewer' }],
  buildings: [{ id: 'ladder', kind: 'ladder', x: 3440, w: 120, name: '쇠사다리', door: 3500, inside: 'market' }], // halfway along: up into a basement
  props: [
    { kind: 'npc_rat_girl', x: 3200 },
    { kind: 'sewercot', x: 3340 },
    { kind: 'smugglebox', x: 6480 },
  ],
};

// ---------- backdrops: everything above the floor line ----------
AREAS.metro.backdrop = (c, cam) => {
  R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#1a2230'], [0.25, '#2a3442'], [1, '#3a4652']]));
  R(c, 0, 0, W, 110, '#141a26');
  for (let x = -((cam % 320) + 320) % 320; x < W; x += 320) { R(c, x + 40, 92, 220, 10, '#e8f2f0'); Lights.glow(x + 150, 110, 200, '#e8f4f0', 0.12); } // ceiling light strips
};
AREAS.tracks.backdrop = (c, cam) => R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#06080e'], [1, '#141820']]));
AREAS.sewer.backdrop = (c, cam) => R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#050606'], [1, '#161a1a']]));

// tiled station wall with a line-colour band, station name boards, exit signs
SEG_BACK.concourse = (c, s, cam, st) => {
  const x0 = Math.max(-10, s.x0 - cam), x1 = Math.min(W + 10, s.x1 - cam); if (x1 <= x0) return;
  tileWall(c, x0, x1, cam); R(c, x0, 250, x1 - x0, 12, SIGN_LINE.teal); R(c, x0, GY - 60, x1 - x0, 60, '#4a5660');
  for (let bx = 500; bx < s.x1 - s.x0; bx += 900) { const sx = s.x0 + bx - cam; if (sx > -260 && sx < W + 20) sign(c, sx, 190, 240, 40, METRO[G.metroStation || 0].name, 'teal', 22); }
};
// platform: screen doors along the edge, dark track behind them, a train every so often
// tiled station wall between screen x a..b (shared by concourse, platform ends)
function tileWall(c, a, b, cam, top = 130) {
  R(c, a, top, b - a, GY - top, vg(c, top, GY, [[0, '#c4ccce'], [1, '#9aa6aa']]));
  c.save(); c.beginPath(); c.rect(a, top, b - a, GY - top); c.clip(); c.fillStyle = 'rgba(40,50,60,0.12)';
  for (let y = top + 20; y < GY; y += 26) c.fillRect(a, y, b - a, 1); for (let x = a - ((a + cam) % 40 + 40) % 40; x < b; x += 40) c.fillRect(x, top, 1, GY - top);
  c.restore();
}
// platform: tiled ends, a run of screen-door modules in the middle with the dark track behind, train now and then
const PSD = { a: 120, n: 5, w: 240 }; // fits cleanly inside compact 1120..2800 platform
SEG_BACK.platform = (c, s, cam, st) => {
  const x0 = Math.max(-10, s.x0 - cam), x1 = Math.min(W + 10, s.x1 - cam); if (x1 <= x0) return;
  const da = s.x0 + PSD.a - cam, db = da + PSD.n * PSD.w; // screen-door run on screen
  tileWall(c, x0, x1, cam); R(c, x0, 250, x1 - x0, 12, SIGN_LINE.teal);
  R(c, x0, GY - 60, Math.min(x1, da) - x0, 60, '#4a5660'); if (db < x1) R(c, db, GY - 60, x1 - db, 60, '#4a5660'); // dado on the solid walls
  if (db < 0 || da > W) return;
  c.save(); c.beginPath(); c.rect(da, 262, db - da, GY - 262); c.clip();
  const saved = Lights.list; Lights.list = []; // the train's window light stays behind the glass: drawn inside the clip, not queued
  R(c, da, 262, db - da, GY - 262, vg(c, 262, GY, [[0, '#0a0e16'], [1, '#1a2028']])); // the track behind the glass
  R(c, da, GY - 40, db - da, 3, '#5a5e68');
  const ph = st.t % 36, tx = s.x0 + PSD.a + (ph - 6) * 700 - cam; // a train pulls through for a few seconds
  if (ph > 4 && ph < 14) for (let i = 0; i < 6; i++) { const cx = tx + i * 520; if (cx > db || cx + 510 < da) continue; RR(c, cx, 290, 510, 240, 10, '#c8ccd4'); R(c, cx, 300, 510, 10, SIGN_LINE.teal); for (let w = 0; w < 6; w++) { R(c, cx + 20 + w * 82, 330, 60, 70, '#f0f2e8'); Lights.rect(cx + 20 + w * 82, 330, 60, 70, '#f0f4e8', 0.2); } }
  Lights.draw(c, st.P.lights); Lights.list = saved;
  c.restore();
  const fr = '#6a7480', frD = '#4a5460';
  for (let m = 0; m < PSD.n; m++) {
    const mx = da + m * PSD.w; if (mx > W || mx + PSD.w < 0) continue;
    R(c, mx, 262, PSD.w, 24, frD); R(c, mx + 96, 268, 48, 12, '#101820'); T(c, `${Math.floor(m / 2) + 1}-${m % 2 + 1}`, mx + 120, 274, 9, '#e8c040', 700); // header with car-door number
    for (const [gx, gw] of [[8, 54], [62, 58], [120, 58], [178, 54]]) R(c, mx + gx, 286, gw, GY - 300, rgba('#a8c0c8', gx === 62 || gx === 120 ? 0.2 : 0.13)); // fixed panes and sliding leaves
    R(c, mx, 262, 8, GY - 262, fr); for (const lx of [62, 178]) R(c, mx + lx - 2, 286, 4, GY - 300, fr); R(c, mx + 119, 286, 2, GY - 300, '#2a3038'); // posts, leaf edges, centre seam
    for (const lx of [91, 149]) { RR(c, mx + lx - 18, 392, 36, 12, 2, SIGN_LINE.teal); R(c, mx + lx - 12, 397, 24, 2, '#e8f4f0'); } // stickers centred on each leaf
    R(c, mx, GY - 14, PSD.w, 14, frD);
  }
  R(c, db, 262, 8, GY - 262, fr); // last post
  R(c, Math.max(x0, da), GY - 4, Math.min(x1, db) - Math.max(x0, da), 4, '#e8c040'); // yellow edge strip under the doors
};
// track tunnel: ribbed concrete, cable trays, dim lamps, green exit signs, rail bed, a train passing now and then
SEG_BACK.tunnel = (c, s, cam, st) => {
  R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#10141c'], [0.6, '#20242c'], [1, '#2a2e34']]));
  for (let x = -((cam % 260) + 260) % 260; x < W; x += 260) { R(c, x, 0, 26, GY, 'rgba(0,0,0,0.25)'); R(c, x + 26, 0, 2, GY, 'rgba(160,170,190,0.08)'); }
  for (const y of [180, 196, 212]) R(c, 0, y, W, 3, '#2e323c');
  for (let x = -((cam % 520) + 520) % 520; x < W; x += 520) { R(c, x + 200, 140, 24, 10, '#3a3e48'); E(c, x + 212, 152, 8, 4, '#f0d090'); Lights.glow(x + 212, 160, 140, '#f0c880', 0.3); }
  for (let x = -((cam % 1300) + 1300) % 1300; x < W; x += 1300) { RR(c, x + 600, 260, 70, 26, 3, '#1e8a5a'); T(c, '비상구 →', x + 635, 273, 10, '#eaf4ea', 700); Lights.rect(x + 600, 260, 70, 26, '#5ad08a', 0.25); }
  R(c, 0, GY - 40, W, 40, vg(c, GY - 40, GY, [[0, '#2a2622'], [1, '#1a1816']])); // ballast
  for (let x = -((cam % 30) + 30) % 30; x < W; x += 30) R(c, x, GY - 26, 18, 6, '#3a3430');
  R(c, 0, GY - 30, W, 3, '#8a8e98'); R(c, 0, GY - 18, W, 3, '#8a8e98');
  const ph = st.t % 48; if (ph > 40) { const blink = Math.sin(st.t * 12) > 0; for (let x = -((cam % 520) + 520) % 520; x < W; x += 520) if (blink) { E(c, x + 100, 240, 5, 5, '#ff5040'); Lights.glow(x + 100, 240, 40, '#ff5040', 0.5); } } // warning before a train
  if (ph < 6) { const tx = W + 200 - ph * 1100; for (let i = 0; i < 6; i++) { const cx = tx + i * 520; if (cx > W || cx + 510 < 0) continue; RR(c, cx, GY - 250, 510, 230, 10, '#b8bcc4'); R(c, cx, GY - 240, 510, 10, SIGN_LINE.teal); for (let w = 0; w < 6; w++) { R(c, cx + 20 + w * 82, GY - 210, 60, 70, '#f0f2e8'); Lights.rect(cx + 20 + w * 82, GY - 210, 60, 70, '#f0f4e8', 0.25); } } }
};
// sewer: an old storm-water gallery, well built: grey brick in running bond, arched bays between brick piers on stone
// plinths, round outfalls in stone rings pouring into a clean channel along the wall, caged maintenance lamps.
// Masonry, not ruins: tidy and a little grand for a drain, nothing magical.
const SW_P = 520, SW_WB = 494, SW_SPRING = 214, SW_RISE = 104; // bay pitch, wall foot (channel edge), arch springing line, arch rise
function swBricks(c, x0, x1, y0, y1, cam, base, seed) { // running bond, each brick its own shade of grey
  R(c, x0, y0, x1 - x0, y1 - y0, base);
  for (let y = y0, r = 0; y < y1; y += 14, r++) {
    const off = (r % 2) * 22, wr = Math.floor((y + 1000) / 14);
    for (let wx = Math.floor((cam + x0 - off) / 44) * 44 + off; wx - cam < x1; wx += 44) {
      const sx = wx - cam, t = hash01(wr * 131 + Math.floor(wx / 44) * 7 + seed);
      R(c, sx + 1, y + 1, 42, 12, t < 0.5 ? rgba('#ffffff', 0.02 + t * 0.06) : rgba('#000000', (t - 0.5) * 0.14));
      if (t > 0.93) R(c, sx + 4, y + 9, 30, 3, rgba('#ffffff', 0.04)); // a worn lower edge here and there
    }
    R(c, x0, y, x1 - x0, 1.3, 'rgba(0,0,0,0.3)');
    for (let wx = Math.floor((cam + x0 - off) / 44) * 44 + off; wx - cam < x1; wx += 44) R(c, wx - cam, y, 1.3, 14, 'rgba(0,0,0,0.26)');
  }
}
const swArch = (c, a, b, y, rise) => { c.beginPath(); c.moveTo(a, SW_WB); c.lineTo(a, y); c.ellipse((a + b) / 2, y, (b - a) / 2, rise, 0, Math.PI, 0); c.lineTo(b, SW_WB); c.closePath(); };
SEG_BACK.sewer = (c, s, cam, st) => {
  const t = st.t;
  swBricks(c, 0, W, 40, SW_WB, cam, '#3c4042', 0);
  R(c, 0, 0, W, 150, vg(c, 0, 150, [[0, 'rgba(4,5,6,0.96)'], [1, 'rgba(4,5,6,0)']])); // the vault going up into the dark
  const k0 = Math.floor((cam - SW_P) / SW_P), k1 = Math.ceil((cam + W + SW_P) / SW_P);
  for (let k = k0; k <= k1; k++) { // recessed bays under segmental arches
    const px = k * SW_P - cam, a = px + 30, b = px + SW_P - 30, out = ((k % 3) + 3) % 3 === 1;
    c.save(); swArch(c, a, b, SW_SPRING, SW_RISE); c.clip();
    swBricks(c, a, b, SW_SPRING - SW_RISE - 4, SW_WB, cam, '#2c3032', 17);
    R(c, a, SW_SPRING - SW_RISE, b - a, SW_WB - SW_SPRING + SW_RISE, vg(c, SW_SPRING - SW_RISE, SW_WB, [[0, 'rgba(0,0,0,0.45)'], [0.35, 'rgba(0,0,0,0.1)'], [1, 'rgba(0,0,0,0.2)']]));
    R(c, a, 0, 14, SW_WB, 'rgba(0,0,0,0.3)'); // the pier throws the reveal into shade
    c.restore();
    // arch ring: stone voussoirs, a keystone
    const cx = (a + b) / 2, rx = (b - a) / 2;
    c.lineWidth = 16; c.strokeStyle = '#5a5e5e'; c.beginPath(); c.ellipse(cx, SW_SPRING, rx + 8, SW_RISE + 8, 0, Math.PI, 0); c.stroke();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(0,0,0,0.35)'; c.beginPath();
    for (let q = 1; q < 24; q++) { const an = Math.PI + (q / 24) * Math.PI; c.moveTo(cx + Math.cos(an) * rx, SW_SPRING + Math.sin(an) * SW_RISE); c.lineTo(cx + Math.cos(an) * (rx + 16), SW_SPRING + Math.sin(an) * (SW_RISE + 16)); } c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = rgba('#d8dcd8', 0.12); c.beginPath(); c.ellipse(cx, SW_SPRING, rx + 16, SW_RISE + 16, 0, Math.PI, 0); c.stroke();
    PG(c, [cx - 12, SW_SPRING - SW_RISE + 2, cx + 12, SW_SPRING - SW_RISE + 2, cx + 15, SW_SPRING - SW_RISE - 20, cx - 15, SW_SPRING - SW_RISE - 20], '#6a6e6c');
    if (out) { // round outfall in a stone ring, a sheet of water falling into the channel
      const ox = cx, oy = 352, r = 36;
      E(c, ox, oy, r + 13, r + 13, '#5a5e5e'); c.lineWidth = 1.3; c.strokeStyle = 'rgba(0,0,0,0.35)'; c.beginPath();
      for (let q = 0; q < 16; q++) { const an = q / 16 * Math.PI * 2; c.moveTo(ox + Math.cos(an) * r, oy + Math.sin(an) * r); c.lineTo(ox + Math.cos(an) * (r + 13), oy + Math.sin(an) * (r + 13)); } c.stroke();
      E(c, ox, oy, r, r, '#0a0c0e'); E(c, ox, oy + 6, r - 6, r - 10, '#121618');
      const fy = oy + r - 6, fw = 44; // the falling sheet: translucent, streaked, a little wider at the foot
      PG(c, [ox - fw / 2, fy, ox + fw / 2, fy, ox + fw / 2 + 5, SW_WB + 8, ox - fw / 2 - 5, SW_WB + 8], vg(c, fy, SW_WB, [[0, rgba('#c8dce0', 0.55)], [1, rgba('#9ab4ba', 0.3)]]));
      E(c, ox, fy, fw / 2 + 1, 4, rgba('#dceaec', 0.5)); // water curling over the lip
      for (let q = 0; q < 9; q++) { const sx = ox - fw / 2 + 3 + q * (fw - 6) / 8, L = 26 + hash01(q + k * 9) * 30, y = fy + ((t * 230 + hash01(q * 3 + k) * 300) % (SW_WB - fy + L)) - L; const ya = Math.max(fy, y), yb = Math.min(SW_WB, y + L); if (yb > ya) R(c, sx, ya, 1.6, yb - ya, rgba('#f0f8fa', 0.4)); }
      Lights.glow(ox, SW_WB - 20, 90, '#b8d8e0', 0.12);
    } else { // a weep hole and a drip
      R(c, cx - 7, 404, 14, 9, '#141618'); R(c, cx - 9, 402, 18, 2, '#5a5e5e');
      const ph = (t * 0.9 + hash01(k) * 3) % 1.6, dy = 413 + ph * ph * 60;
      if (dy < SW_WB) E(c, cx, dy, 1.6, 2.6, rgba('#d8e8ec', 0.6));
    }
  }
  for (let k = k0; k <= k1; k++) { // brick piers on stone plinths with a stone band at the springing, a caged lamp and a bay number
    const px = k * SW_P - cam;
    swBricks(c, px - 30, px + 30, 40, SW_WB, cam, '#46494a', 31);
    R(c, px - 30, 40, 4, SW_WB - 40, rgba('#ffffff', 0.05)); R(c, px + 26, 40, 4, SW_WB - 40, 'rgba(0,0,0,0.2)');
    R(c, px - 36, SW_SPRING - 4, 72, 12, '#62665f'); R(c, px - 36, SW_SPRING - 4, 72, 2, rgba('#e8ece4', 0.15)); R(c, px - 36, SW_SPRING + 8, 72, 3, 'rgba(0,0,0,0.3)');
    R(c, px - 38, SW_WB - 46, 76, 46, vg(c, SW_WB - 46, SW_WB, [[0, '#5e625e'], [1, '#4a4e4a']])); R(c, px - 38, SW_WB - 46, 76, 2, rgba('#e8ece4', 0.15)); R(c, px - 38, SW_WB - 23, 76, 1.2, 'rgba(0,0,0,0.3)');
    RR(c, px - 22, 282, 44, 16, 2, '#d8dcd6'); T(c, 'B-' + String(((k % 40) + 40) % 40 + 1).padStart(2, '0'), px, 290, 9, '#2a2e30', 800);
    R(c, px - 3, 240, 6, 16, '#2a2e30'); RR(c, px - 13, 254, 26, 18, 4, '#2a2e30'); RR(c, px - 10, 257, 20, 12, 3, '#f4ecd8'); for (const gx of [-4, 3]) R(c, px + gx, 256, 1.5, 14, '#2a2e30');
    Lights.glow(px, 263, 46, '#ffe8c8', 0.45); Lights.glow(px, 300, 220, '#ffe2bc', 0.12);
  }
  R(c, 0, 468, W, 5, '#2e3234'); R(c, 0, 468, W, 1.2, rgba('#d8dcd8', 0.12)); // a conduit along the wall above the channel
  for (let x = -((cam % 130) + 130) % 130; x < W; x += 130) R(c, x, 464, 4, 13, '#26292a');
  // the channel: stone coping at the wall foot, darkish clear water with the piers and lamps mirrored in it
  R(c, 0, SW_WB - 6, W, 6, '#62665f'); R(c, 0, SW_WB - 6, W, 1.5, rgba('#e8ece4', 0.18));
  R(c, 0, SW_WB, W, GY - SW_WB, vg(c, SW_WB, GY, [[0, '#1a2428'], [1, '#0c1214']]));
  for (let k = k0; k <= k1; k++) {
    const px = k * SW_P - cam;
    R(c, px - 30, SW_WB, 60, GY - SW_WB, vg(c, SW_WB, GY, [[0, rgba('#7a7e7a', 0.22)], [1, rgba('#7a7e7a', 0)]]));
    for (let q = 0; q < 4; q++) R(c, px - 10 + Math.sin(t * 2 + q + k) * 3, SW_WB + 6 + q * 8, 20 - q * 3, 1.5, rgba('#ffe2bc', 0.35 - q * 0.07));
  }
  for (let i = 0; i < 22; i++) { const lx = ((i * 197 - cam + t * 46) % (W + 80) + W + 80) % (W + 80) - 40, ly = SW_WB + 5 + (i % 5) * 7; R(c, lx, ly, 26 + (i % 3) * 14, 1, rgba('#c8dce0', 0.12 + 0.06 * Math.sin(t * 1.7 + i))); } // flow lines drifting along
  for (let k = k0; k <= k1; k++) if (((k % 3) + 3) % 3 === 1) { // foam and rings where the outfall lands
    const cx = k * SW_P - cam + SW_P / 2;
    E(c, cx, SW_WB + 8, 30, 5, rgba('#dceaec', 0.35));
    for (let q = 0; q < 3; q++) { const ph = (t * 0.8 + q / 3) % 1; c.strokeStyle = rgba('#dceaec', 0.35 * (1 - ph)); c.lineWidth = 1.2; c.beginPath(); c.ellipse(cx, SW_WB + 10, 24 + ph * 60, 3 + ph * 6, 0, 0, Math.PI * 2); c.stroke(); }
  }
  R(c, 0, GY - 5, W, 5, '#5a5e5a'); R(c, 0, GY - 5, W, 1.5, rgba('#e8ece4', 0.2)); // granite kerb of the walkway
  for (let x = -((cam % 1560) + 1560) % 1560; x < W; x += 1560) { // street grate far above: a soft shaft of daylight
    R(c, x + 900, 0, 60, 14, '#2e3234'); for (let i = 0; i < 5; i++) R(c, x + 904 + i * 12, 2, 6, 10, '#c8ccc4');
    PG(c, [x + 900, 14, x + 960, 14, x + 1020, SW_WB, x + 840, SW_WB], vg(c, 14, SW_WB, [[0, rgba('#e8ece0', 0.1)], [1, rgba('#e8ece0', 0.02)]]));
  }
};

// ---------- buildings (doors and fixtures in the near layer) ----------
BUILD_ART.metroin = (c, b, st, x) => { // glass canopy over a stairwell that opens in the pavement (hole and side walls: AREAS.town.fore)
  const w = b.w, cx = x + w / 2, top = GY - 168;
  R(c, x + 8, top + 12, w - 16, GY - top - 12, rgba('#a8c0d0', 0.14));                                                 // back glass
  for (const gx of [x + 8 + (w - 16) / 3, x + 8 + (w - 16) * 2 / 3]) R(c, gx - 1, top + 12, 2, GY - top - 12, '#3a4258'); // mullions
  R(c, x + 8, GY - 62, w - 16, 2, '#3a4258');
  for (const px of [x + 4, x + w - 10]) R(c, px, top + 8, 6, GY - top - 8, '#3a4258');                                 // posts
  R(c, x - 10, top, w + 20, 12, '#3a4258'); R(c, x - 10, top - 4, w + 20, 4, rgba('#c8d8e8', 0.35)); R(c, x + 8, top + 12, w - 16, 6, 'rgba(0,0,16,0.2)'); // roof
  RR(c, cx - 72, top - 16, 144, 26, 3, '#1a2230'); R(c, cx - 72, top + 8, 144, 2, SIGN_LINE.teal);
  E(c, cx - 54, top - 3, 8.5, 8.5, SIGN_LINE.teal); T(c, 'M', cx - 54, top - 3, 10.5, '#f2f2ee', 800); T(c, b.name, cx + 10, top - 3, 11, '#f2f2ee', 700);
  Lights.glow(cx, GY - 6, 70, '#e8f4f0', 0.14);                                                                         // station light rising from the stairwell
};
// the stairwell itself is a hole in the pavement in front of the canopy: steps dropping away, granite side walls
AREAS.town.fore = (c, cam, st, pass) => {
  if (pass !== 'back') return;
  for (const b of AREAS.town.buildings) {
    if (b.kind !== 'metroin') continue;
    const x = scr(b.x, cam); if (x < -b.w - 20 || x > W + 20) continue;
    const a = x + 14, w = b.w - 28, y0 = GY + 1, y1 = GY + 34;
    R(c, a, y0, w, y1 - y0, vg(c, y0, y1, [[0, '#4a5a66'], [0.35, '#161c28'], [1, '#2a3240']]));
    for (let k = 0; k < 7; k++) R(c, a, y1 - 3 - k * 4.4, w, 1.5, rgba('#c8d0dc', 0.5 - k * 0.06));                      // nosings, fainter as they go down
    R(c, a, y0, w, 3, 'rgba(0,0,8,0.4)'); R(c, x, y1, b.w, 4, '#9a9ea8');                                               // far lip, near kerb
    for (const sx of [x, x + b.w - 14]) {
      R(c, sx, GY - 44, 14, y1 + 4 - GY + 44, vg(c, GY - 44, y1 + 4, [[0, '#9a9ea6'], [1, '#6a6e78']])); R(c, sx - 1, GY - 47, 16, 4, '#b0b4bc');
      R(c, sx + 5, GY - 66, 3, 20, '#c8ccd4'); R(c, sx + 1, GY - 68, 12, 3, '#c8ccd4');                                   // handrail stub
    }
  }
};
BUILD_ART.mexit = (c, b, st, x) => { // stairwell up to the street: daylight at the top
  const w = b.w, oy = GY - 260, cx = x + w / 2;
  R(c, x - 10, oy - 10, w + 20, GY - oy + 10, '#5a6470'); R(c, x, oy, w, GY - oy, vg(c, oy, GY, [[0, '#dfe8ee'], [0.35, '#8a98a8'], [1, '#3a4452']])); // frame, stair hall lit from above
  const n = 11, sh = 20;
  for (let k = 0; k < n; k++) { const sy = GY - (k + 1) * sh, ins = 8 + k * 4; R(c, x + ins, sy, w - ins * 2, sh, k % 2 ? '#6a7480' : '#727c88'); R(c, x + ins, sy, w - ins * 2, 3, '#9aa4b0'); }
  c.strokeStyle = '#c8ccd4'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 6, GY - 80); c.lineTo(x + 8 + n * 4, GY - n * sh - 40); c.moveTo(x + w - 6, GY - 80); c.lineTo(x + w - 8 - n * 4, GY - n * sh - 40); c.stroke();
  Lights.glow(cx, oy + 20, 120, '#fff8e8', 0.2);
  RR(c, cx - 70, oy - 52, 140, 32, 3, '#e8c040'); T(c, '↑ 지상 출구', cx, oy - 36, 14, '#1c222a', 800);
};
// fare gates: cabinets standing across the walkway at gate.x, one in front of each lane, depth-sorted with the player
const GATE_ROWS = [566, 614, 662], GATE_LANES = [590, 638]; // cabinet front edges / lane centres (screen y)
const gateDx = y => (y - 614) * 0.5; // the row recedes diagonally so it reads as a line across the floor
AREAS.metro.fore = (c, cam, st, pass, py) => {
  const g0 = AREAS.metro.gate.x - cam; if (g0 < -100 || g0 > W + 100) return;
  const open = G.metroPaid, items = [];
  for (const uy of GATE_ROWS) items.push([uy, () => {
    const gx = g0 + gateDx(uy);
    E(c, gx, uy + 1, 46, 5, 'rgba(0,6,12,0.35)');
    R(c, gx - 38, uy - 50, 76, 50, vg(c, uy - 50, uy, [[0, '#7a8692'], [1, '#56606c']])); PG(c, [gx - 38, uy - 50, gx + 38, uy - 50, gx + 34, uy - 58, gx - 42, uy - 58], '#a4b0bc'); // body, top
    R(c, gx - 30, uy - 57, 20, 5, '#2a3040'); E(c, gx - 20, uy - 54.5, 5, 1.6, '#5ad0c8'); // card reader
    R(c, gx + 14, uy - 46, 20, 11, '#1a1e28'); // status lamp: a green arrow when the way is open, a red cross when closed
    if (open) PG(c, [gx + 17, uy - 42, gx + 25, uy - 42, gx + 25, uy - 44, gx + 31, uy - 40.5, gx + 25, uy - 37, gx + 25, uy - 39, gx + 17, uy - 39], '#5ad08a');
    else { c.strokeStyle = '#e8504a'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx + 20, uy - 44); c.lineTo(gx + 28, uy - 37); c.moveTo(gx + 28, uy - 44); c.lineTo(gx + 20, uy - 37); c.stroke(); }
    R(c, gx - 34, uy - 24, 68, 2, rgba('#c8d8e0', 0.35));
  }]);
  for (const ly of GATE_LANES) items.push([ly, () => { // flaps: closed across the lane, open folded back
    // two glass paddles standing in the gate line (it runs into the depth of the floor), one out of each cabinet side;
    // closed they meet in the middle of the lane, open they fold back into the cabinets
    const X = y => g0 + gateDx(y), reach = open ? 4 : 21;
    for (const [ya, yb] of [[ly - 24, ly - 24 + reach], [ly + 24 - 8 - reach, ly + 24 - 8]]) {
      const q = [X(ya), ya - 44, X(yb), yb - 44, X(yb), yb - 16, X(ya), ya - 16];
      PG(c, q, rgba('#c8dce8', 0.52)); c.strokeStyle = '#7a8692'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.lineTo(q[6], q[7]); c.stroke();
      PG(c, [q[0] + 2, q[1] + 4, q[2] - 2, q[3] + 3, q[2] - 2, q[3] + 6, q[0] + 2, q[1] + 7], rgba('#ffffff', 0.25)); // sheen on the glass
      if (!open) { const ex = ya < ly ? yb : ya; R(c, X(ex) - 1, ex - 44, 2.5, 28, '#e8504a'); } // red edge where they meet
    }
  }]);
  for (const [y, d] of items) if ((y <= py) === (pass === 'back')) d();
};

BUILD_ART.mdoor = (c, b, st, x) => { // maintenance door at the far end of the platform, left ajar
  R(c, x, GY - 200, b.w, 200, '#3a4250'); R(c, x + 14, GY - 180, b.w - 28, 180, '#5a6270'); R(c, x + 14, GY - 180, 14, 180, '#0a0c12');
  R(c, x + 20, GY - 150, b.w - 40, 40, '#e8e4d8'); T(c, '관계자 외', x + b.w / 2 + 4, GY - 138, 10, '#b8342c', 800); T(c, '출입금지', x + b.w / 2 + 4, GY - 122, 10, '#b8342c', 800);
  Lights.glow(x + 20, GY - 90, 30, '#ffe0a0', 0.15);
};
BUILD_ART.hatch = () => {}; // drawn flat on the walkway by AREAS.tracks.fore
// manhole plate in the tunnel walkway floor, hazard-striped rim, lifting handle
AREAS.tracks.fore = (c, cam, st, pass) => {
  if (pass !== 'back') return;
  const x = AREAS.tracks.buildings[0].door - cam, y = 604; if (x < -80 || x > W + 80) return;
  PG(c, [x - 58, y - 4, x + 50, y - 4, x + 62, y + 30, x - 46, y + 30], '#14161a');
  for (let i = 0; i < 9; i++) PG(c, [x - 58 + i * 12, y - 4, x - 52 + i * 12, y - 4, x - 46 + i * 12 + 6, y + 30, x - 52 + i * 12 + 6, y + 30], i % 2 ? '#e8c040' : '#1c1c20'); // hazard stripes on the near half only
  PG(c, [x - 50, y, x + 44, y, x + 54, y + 26, x - 40, y + 26], '#4a4e56');
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 5; k++) for (let m = 0; m < 8; m++) c.fillRect(x - 42 + m * 11 + k * 2, y + 4 + k * 4.5, 5, 1.4); // tread pattern
  R(c, x - 8, y + 11, 18, 3, '#2a2c32'); R(c, x - 8, y + 9, 3, 5, '#2a2c32'); R(c, x + 7, y + 9, 3, 5, '#2a2c32');
};
BUILD_ART.ladder = (c, b, st, x) => { // a shaft in the sewer vault with iron rungs: the way up into a basement
  const m = x + b.w / 2;
  R(c, m - 46, 0, 92, 70, '#020302'); R(c, m - 50, 68, 100, 6, '#2a3026'); Lights.glow(m, 20, 70, '#f0c070', 0.12); // light from the room above
  for (const rx of [m - 26, m + 22]) R(c, rx, 30, 4, GY - 30, vg(c, 30, GY, [[0, '#3a2e26'], [1, '#5a4434']]));
  for (let y = 60; y < GY - 10; y += 24) { R(c, m - 26, y, 52, 3, '#6a5240'); R(c, m - 26, y + 3, 52, 1, 'rgba(0,0,0,0.3)'); }
  c.strokeStyle = 'rgba(230,230,210,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m + 44, GY - 130); c.lineTo(m + 54, GY - 142); c.lineTo(m + 64, GY - 130); c.moveTo(m + 54, GY - 142); c.lineTo(m + 54, GY - 116); c.stroke(); // chalk arrow
};

// ---------- props ----------
PROP_ART.ticket = (c, x) => { R(c, x - 40, GY - 150, 80, 150, '#3a6a8a'); R(c, x - 32, GY - 140, 64, 46, '#dceaf0'); Lights.rect(x - 32, GY - 140, 64, 46, '#e0f0f8', 0.25); R(c, x - 24, GY - 80, 48, 6, '#1a2030'); T(c, '승차권', x, GY - 108, 10, '#1a3c58', 800); };
PROP_ART.mmap = (c, x) => { R(c, x - 120, GY - 260, 240, 140, '#1c222a'); R(c, x - 112, GY - 252, 224, 124, '#e8ecee'); c.strokeStyle = SIGN_LINE.teal; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 90, GY - 190); c.lineTo(x + 90, GY - 190); c.stroke(); METRO.forEach((m, i) => { E(c, x - 80 + i * 80, GY - 190, 6, 6, '#ffffff'); c.stroke(); T(c, m.name, x - 80 + i * 80, GY - 170, 9, '#1c222a', 700); }); T(c, '초아선 노선도', x, GY - 236, 12, '#1c222a', 800); };
PROP_ART.board = (c, x) => { R(c, x - 2, 110, 4, 60, '#2a3040'); RR(c, x - 110, 170, 220, 40, 3, '#0c1018'); T(c, '이번 열차  초아선 순환', x, 184, 12, '#e8c040', 700); T(c, '곧 도착합니다', x, 200, 10, '#5ad08a', 600); };
PROP_ART.npc_black = () => {};
PROP_ART.npc_rat_girl = () => {};
PROP_ART.sewercot = (c, x) => {
  // Cozy makeshift hideout camp cot + dim lantern tucked right by the sewer ladder
  RR(c, x - 44, GY - 24, 88, 12, 3, '#4c545a');
  RR(c, x - 40, GY - 32, 80, 10, 4, '#5a6a74');
  RR(c, x - 38, GY - 36, 22, 8, 3, '#c8ccd0');
  R(c, x - 38, GY - 12, 4, 14, '#2a2e34'); R(c, x + 34, GY - 12, 4, 14, '#2a2e34');
  RR(c, x + 48, GY - 22, 12, 18, 3, '#3a4046'); E(c, x + 54, GY - 14, 4, 5, '#ffd878');
  Lights.glow(x + 54, GY - 14, 55, '#ffd878', 0.25);
};
PROP_ART.smugglebox = (c, x) => {
  if (typeof G !== 'undefined' && G.quests && G.quests.q_rat === 'done') return;
  // Heavy military-grade olive smuggling crate at far eastern pump room
  RR(c, x - 46, GY - 54, 92, 54, 4, '#4e5840');
  R(c, x - 46, GY - 54, 92, 9, '#626e52');
  R(c, x - 42, GY - 30, 84, 3, '#2c3224');
  RR(c, x - 14, GY - 36, 28, 14, 2, '#d8b44c');
  T(c, '화물', x, GY - 16, 10, '#d8dec8', 800);
  if (typeof G !== 'undefined' && G.quests && G.quests.q_rat === 'active' && !countItem('smuggle_crate')) {
    Lights.glow(x, GY - 36, 75, '#f0c860', 0.35);
  }
};

AREAS.tracks.pal.dusk = AREAS.tracks.pal.night; AREAS.sewer.pal.dusk = AREAS.sewer.pal.night;
