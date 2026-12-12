'use strict';
// Places added after the first pass. Actions are merged into main.js's tables (PLACE_ACT).
// - 달빛게임즈: a small game studio on 달빛 상점가 (town.js lists the building). Lobby, open office, meeting room, pantry.
// - 바람곶 해수욕장: a walkable beach area reached from the national road (highway.js lists the turn-off).
const PLACE_ACT = { build: {}, room: {}, prop: {} };

// ================= 달빛게임즈 =================
// crescent logo: a disc with a second disc cut out of it (drawn in the backing colour)
function moonLogo(c, x, y, r, col, bg) { E(c, x, y, r, r, col); E(c, x + r * 0.42, y - r * 0.28, r * 0.86, r * 0.86, bg); }

BUILD_ART.games = (c, b, st, x, cam, open) => { // five-storey studio building: glass bands between fins, a logo fascia, a lit lobby
  const fl = 4, fh = 64, base = GY - 150, top = base - fl * fh - 12;
  facadeBody(c, x, top, b.w, GY - top, '#34405e', '#202842');
  floorsUp(c, x, b.w, base, fl, fh, 57, st, { cols: 5, ww: 0.84, wh: 0.76, band: 'rgba(0,0,16,0.3)' });
  for (const fx of [x + 4, x + b.w - 12]) { R(c, fx + 2, top + 6, 8, base - top - 6, 'rgba(0,0,16,0.3)'); R(c, fx, top + 6, 8, base - top - 6, lin(c, fx, 0, fx + 8, 0, [[0, '#3e4a6c'], [1, '#262e4a']])); R(c, fx, top + 6, 1.5, base - top - 6, rgba('#ffffff', 0.14)); } // fins
  roofTop(c, x, top, b.w, 61);
  // fascia: dark band, the logo and name, a lit top edge
  R(c, x, base, b.w, 34, vg(c, base, base + 34, [[0, '#222a46'], [1, '#161c32']])); R(c, x, base, b.w, 1.5, rgba('#ffffff', 0.16)); R(c, x, base + 34, b.w, 4, 'rgba(0,0,16,0.35)');
  const cx = x + b.w / 2; moonLogo(c, cx - 92, base + 17, 10, '#f0dfa0', '#1c2440'); T(c, b.name, cx + 6, base + 17, 18, '#f2f2ee', 800);
  // lobby behind full-height glass
  const g0 = x + 16, g1 = x + b.w - 16, gh = 108, ex = b.door - cam;
  storefront(c, g0, g1 - g0, gh, true, '#8a92a2', y => {
    R(c, g0, y, g1 - g0, gh, vg(c, y, GY, open ? [[0, '#d8dce4'], [1, '#a8aeb8']] : [[0, '#2a3044'], [1, '#1a1e30']]));
    const lw = g0 + 20; R(c, lw, y + 14, 150, gh - 14, open ? '#1e2640' : '#12162a'); moonLogo(c, lw + 34, y + 42, 13, open ? '#f0dfa0' : '#6a6450', open ? '#1e2640' : '#12162a'); T(c, '달빛게임즈', lw + 98, y + 42, 13, open ? '#f2f2ee' : '#6a6c78', 800); // logo wall
    if (open) { R(c, lw + 20, y + gh - 34, 120, 6, '#f2f2ee'); R(c, lw + 24, y + gh - 28, 112, 28, '#2a3250'); for (let i = 0; i < 3; i++) R(c, g0 + 220 + i * 46, y + 4, 30, 3, rgba('#fff8e8', 0.9)); Lights.rect(g0, y, g1 - g0, gh, '#fff2dc', 0.12); } // desk, panel lights
    R(c, g1 - 50, y + gh - 46, 6, 46, '#5a4a3a'); E(c, g1 - 47, y + gh - 56, 16, 14, open ? '#4a7a4a' : '#1e2a26'); // plant
  });
  glassDoorF(c, ex, 96, '#8a92a2', open);
  for (const px of [x - 6, x + b.w - 50]) { R(c, px + 2, GY - 26, 56, 26, 'rgba(0,0,16,0.3)'); R(c, px, GY - 28, 56, 28, vg(c, GY - 28, GY, [[0, '#7a7e86'], [1, '#5a5e66']])); R(c, px, GY - 28, 56, 2, rgba('#ffffff', 0.25)); for (let k = 0; k < 4; k++) E(c, px + 10 + k * 12, GY - 32, 8, 7, '#3e5a3e'); } // granite planters
  RR(c, cx + 70, base + 44, 66, 18, 2, '#1c222a'); T(c, '3 ~ 5F', cx + 103, base + 53, 10, '#f2f2ee', 700); // floor plate by the door
};

ROOMS.games = room({
  id: 'games', name: '달빛게임즈', w: 2900, refl: 0.12, tile: 80,
  ceil: ['#5a6070', '#b8bcc6'], wall: ['#e6e8ec', '#cdd0d6'], dado: ['#3a4058', '#2a3046'], sideW: ['#9aa0ac', '#ccd0d8'],
  floor: [[0, '#b8bcc4'], [0.3, '#9a9ea8'], [1, '#4a4e58']], lamps: lampsEvery(520, 2620, 300, 'panel'), lampCol: '#fff6ea',
  blocks: [{ x0: 520, x1: 780, y1: 548 }, { x0: 1030, x1: 1130, y1: 540 }],
  acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 650, id: 'gdesk', label: '안내 데스크에 묻기' }, { x: 1080, id: 'arcade', label: '오락기 한 판' },
    { x: 1560, id: 'gdev', label: '개발실 둘러보기' }, { x: 2240, id: 'gmeet', label: '회의실 엿보기' }, { x: 2600, id: 'gpantry', label: '탕비실 커피 얻어 마시기' }],
});
ROOM_ART.games = {
  wall(c, RM, st, p, vx) {
    glassEntrance(c, st, '#6a7080');
    // logo wall: a dark recessed panel, the crescent and the name, lit from a slot above
    inset(c, 420, RT + 24, 440, RF - RT - 24, [[0, '#222a46'], [0.6, '#1c2440'], [1, '#161c32']], '#3a4258', { f: 6 });
    R(c, 426, RT + 30, 428, 10, vg(c, RT + 30, RT + 40, [[0, rgba('#fff2d8', 0.22)], [1, rgba('#fff2d8', 0)]]));
    moonLogo(c, 520, RT + 130, 40, '#f0dfa0', '#1e2642'); T(c, '달빛게임즈', 680, RT + 118, 30, '#f2f2ee', 800); T(c, 'DALBIT GAMES', 680, RT + 150, 12, 'rgba(240,223,160,0.8)', 700);
    // key art posters of the studio's games, framed
    const poster = (px, title, sky, draw) => { plaque(c, px, RT + 30, 96, 124, sky, '#2a2e3a', 4); c.save(); c.beginPath(); c.rect(px, RT + 30, 96, 124); c.clip(); draw(px, RT + 24); c.restore(); R(c, px, RT + 126, 96, 28, 'rgba(10,12,24,0.55)'); T(c, title, px + 48, RT + 140, 11, '#f2f2ee', 800); };
    poster(884, '새로운 길', [[0, '#2a3466'], [0.6, '#b07a8a'], [1, '#e8b88a']], (px, py) => { // dawn: one road splits three ways toward the horizon
      E(c, px + 48, py + 64, 12, 12, '#f4e0b0'); R(c, px, py + 64, 96, 40, '#3a3a5a');
      for (const [ex, col] of [[18, '#c8b8a8'], [48, '#e8d8c0'], [80, '#c8b8a8']]) PG(c, [px + 40, py + 104, px + 56, py + 104, px + ex + 2, py + 66, px + ex - 2, py + 66], col);
      PG(c, [px + 36, py + 104, px + 60, py + 104, px + 52, py + 90, px + 44, py + 90], '#f0e4d0'); });
    poster(992, '영근록', [[0, '#1e3040'], [0.7, '#5a7a7a'], [1, '#a8b8a8']], (px, py) => { // 영근록 (xianxia CYOA): a spirit-root test, then cast down into 낙선계
      for (const [bx, w, h, col] of [[-14, 54, 58, '#34505a'], [28, 48, 74, '#28404c'], [60, 50, 50, '#34505a']]) PG(c, [px + bx, py + 100, px + bx + w * 0.42, py + 100 - h, px + bx + w * 0.58, py + 100 - h, px + bx + w, py + 100], col); // misty peaks
      R(c, px, py + 62, 96, 5, rgba('#c8d8d0', 0.18)); // a band of mist
      const cx = px + 48, cy = py + 34;
      R(c, cx - 14, cy + 15, 28, 6, '#4a4038'); R(c, cx - 9, cy + 21, 18, 10, '#3a3028'); R(c, cx - 22, cy + 31, 44, 4, '#4a4038'); // stone stand
      [['#e8dca0', -1], ['#6aa86a', -0.5], ['#4a7ac8', 0], ['#d0604a', 0.5], ['#b8905a', 1]].forEach(([col, a], k) => { // five-element roots run down the stand into the ground
        const x0 = cx + a * 8, y0 = cy + 35, x1 = cx + a * 30 + (k % 2 ? 3 : -3), y1 = py + 100;
        c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + a * 2, y0 + 14, x1 - a * 10, y1 - 22, x1, y1); c.moveTo((x0 + x1) / 2 + a * 4, (y0 + y1) / 2 + 4); c.lineTo((x0 + x1) / 2 + a * 4 + (a >= 0 ? 7 : -7), (y0 + y1) / 2 + 14); c.stroke(); });
      E(c, cx, cy, 15, 15, '#d8e8e0'); E(c, cx, cy, 12.5, 12.5, rgba('#a8d0c0', 0.9)); E(c, cx - 4, cy - 4, 3.5, 3.5, rgba('#ffffff', 0.5)); }); // testing orb
    // open office: windows and a sprint board
    streetWindow(c, st, 1160, 260, '#5a6070', RT + 40, 170);
    streetWindow(c, st, 1740, 260, '#5a6070', RT + 40, 170);
    plaque(c, 1450, RT + 44, 260, 168, [[0, '#f8f8f6'], [1, '#e8eaea']], '#a8aeb8', 5);
    ['할 일', '진행 중', '완료'].forEach((h, i) => { const cx = 1450 + 44 + i * 86; T(c, h, cx, RT + 62, 11, '#3a4058', 800); if (i) R(c, 1450 + i * 86, RT + 54, 1.2, 148, '#b8bcc4');
      for (let k = 0; k < 4 - i; k++) { const nx = cx - 28 + (k % 2) * 30, ny = RT + 76 + (k >> 1) * 40 + i * 3, col = ['#f4e48a', '#a8d8f0', '#f4b8c8', '#b8e0a8'][(k + i) % 4]; R(c, nx + 2, ny + 2, 26, 26, 'rgba(0,0,16,0.12)'); R(c, nx, ny, 26, 26, col); for (let l = 0; l < 3; l++) R(c, nx + 4, ny + 6 + l * 6, 16 - l * 3, 1.2, 'rgba(40,40,60,0.5)'); } });
    R(c, 1470, RT + 206, 220, 5, '#9aa0aa'); for (const [mx, col] of [[1500, '#2a2e3a'], [1516, '#c83a2e'], [1532, '#2a5ac8']]) R(c, mx, RT + 203, 12, 3, col); // marker tray
    plaque(c, 1520, RT + 10, 120, 24, [[0, '#2a3250'], [1, '#1e2440']], '#3a4258', 2); T(c, '출시 D-14', 1580, RT + 22, 12, '#f0dfa0', 800);
    wallClock(c, 1124, RT + 40, 18, st);
    // meeting room behind glass: a long table, chairs, a dark screen and a whiteboard
    const m0 = 2050, m1 = 2440, my = RT + 40;
    sign(c, (m0 + m1) / 2 - 100, RT + 6, 200, 26, '회의실 · 보름달', 'navy', 13);
    R(c, m0 - 10, my - 10, m1 - m0 + 20, RF - my + 10, '#4a5064'); R(c, m0 - 10, my - 10, m1 - m0 + 20, 1.5, rgba('#ffffff', 0.2));
    R(c, m0, my, m1 - m0, RF - my, vg(c, my, RF, [[0, '#dcdee4'], [1, '#c4c8d0']])); R(c, m0, RF - 50, m1 - m0, 50, '#8a8e9a');
    R(c, m0 + 30, my + 24, 120, 70, '#1a1c22'); R(c, m0 + 34, my + 28, 112, 62, vg(c, my + 28, my + 90, [[0, '#2a2e3a'], [1, '#1e2028']])); // screen, off
    R(c, m0 + 200, my + 20, 160, 90, '#f4f4f2'); R(c, m0 + 200, my + 20, 160, 90, 'rgba(0,0,16,0.04)'); c.strokeStyle = 'rgba(40,60,120,0.55)'; c.lineWidth = 1.5; c.beginPath(); c.rect(m0 + 214, my + 34, 40, 24); c.rect(m0 + 290, my + 34, 40, 24); c.moveTo(m0 + 254, my + 46); c.lineTo(m0 + 290, my + 46); c.moveTo(m0 + 234, my + 58); c.lineTo(m0 + 234, my + 84); c.lineTo(m0 + 320, my + 84); c.stroke(); // a flow chart
    R(c, m0 + 40, RF - 92, m1 - m0 - 80, 8, '#7a5e48'); R(c, m0 + 40, RF - 92, m1 - m0 - 80, 1.5, rgba('#ffffff', 0.25)); for (const lx of [m0 + 60, m1 - 66]) R(c, lx, RF - 84, 6, 34, '#5a4636');
    for (let i = 0; i < 5; i++) { const ch = m0 + 66 + i * 64; RR(c, ch, RF - 112, 30, 34, 5, '#2a2e3a'); R(c, ch + 13, RF - 78, 4, 22, '#2a2e3a'); R(c, ch + 3, RF - 58, 24, 3, '#2a2e3a'); } // chair backs
    R(c, m0, my, m1 - m0, RF - my, rgba('#c8dce4', 0.16)); for (let gx = m0 + 130; gx < m1 - 10; gx += 130) { R(c, gx - 2, my, 4, RF - my, '#4a5064'); R(c, gx - 2, my, 1, RF - my, rgba('#ffffff', 0.2)); }
    PG(c, [m0 + 20, my + 6, m0 + 40, my + 6, m0 + 10, RF - 60, m0 - 10 + 10, RF - 60], rgba('#ffffff', 0.08)); RR(c, m1 - 110, my + 110, 64, 18, 3, '#c83a2e'); T(c, '회의 중', m1 - 78, my + 119, 9, '#f2f2ee', 700);
    // pantry: plate, upper cabinets, a counter with sink, a drip coffee maker and a microwave, a fridge at the end
    RR(c, 2488, RT + 14, 76, 22, 3, '#1c222a'); T(c, '탕비실', 2526, RT + 25, 11, '#f2f2ee', 700);
    inset(c, 2478, RT + 44, 260, RF - RT - 44, [[0, '#f0f0ee'], [1, '#e0e2e2']], '#b8bcc4', { f: 3 });
    for (let k = 0; k < 4; k++) { const ux = 2484 + k * 50; plaque(c, ux, RT + 50, 46, 70, [[0, '#f4f2ee'], [1, '#e4e0da']], '#c8c4bc', 1); R(c, ux + 20, RT + 108, 8, 3, '#8a8e96'); }
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) R(c, 2482 + k * 22, RT + 140 + r * 14, 21, 13, (r + k) % 2 ? '#e8ecec' : '#dfe4e4'); // tile splash
    floorBox(c, p, vx, 2478, 2690, RF + 2, RF + 40, 0, 80, { front: [[0, '#e8e6e2'], [1, '#c8c6c2']], top: '#a8a49c', side: '#b0aea8' }); fronts(c, p, 2482, 2686, RF + 40, 6, 74, 4, 1, '#8a8e96');
    { const q = p(2560, RF + 20, 80), s = q[2]; R(c, q[0], q[1] - 3, 50 * s, 3, '#8a9098'); R(c, q[0] + 20 * s, q[1] - 22 * s, 4, 20 * s, '#a8aeb6'); R(c, q[0] + 20 * s, q[1] - 22 * s, 14 * s, 3, '#a8aeb6'); } // sink, tap
    { const q = p(2500, RF + 12, 80), s = q[2]; R(c, q[0], q[1] - 40 * s, 30 * s, 40 * s, '#2a2c32'); R(c, q[0] + 4 * s, q[1] - 16 * s, 22 * s, 14 * s, rgba('#6a4a2a', 0.8)); R(c, q[0], q[1] - 40 * s, 30 * s, 1, rgba('#ffffff', 0.2)); E(c, q[0] + 24 * s, q[1] - 32 * s, 1.5, 1.5, '#e84a3a'); } // drip coffee maker
    { const q = p(2622, RF + 12, 80), s = q[2]; R(c, q[0], q[1] - 28 * s, 54 * s, 28 * s, '#d8dadc'); R(c, q[0] + 4 * s, q[1] - 24 * s, 34 * s, 20 * s, '#2a2e34'); R(c, q[0] + 42 * s, q[1] - 22 * s, 8 * s, 4, '#4ab880'); R(c, q[0], q[1] - 28 * s, 54 * s, 1, rgba('#ffffff', 0.5)); } // microwave
    floorBox(c, p, vx, 2694, 2748, RF + 2, RF + 46, 0, 176, { front: [[0, '#e4e6e8'], [1, '#c8cacc']], top: '#f0f2f2', side: '#b4b6b8' }); { const a = p(2694, RF + 46, 120), b = p(2748, RF + 46, 120); R(c, a[0] + 2, a[1], b[0] - a[0] - 4, 1.5, 'rgba(0,0,16,0.25)'); const h = p(2740, RF + 46, 150); R(c, h[0] - 4, h[1], 3, 30, '#9aa0a8'); } // fridge
  },
  floor(c, RM, st, p, vx) {
    const items = [{ y: 548, draw: () => { // reception desk with the logo on its front
      counterBox(c, p, vx, 520, 780, [[0, '#2a3250'], [1, '#1e243c']], '#f2f2ee', '#161c30');
      const f = p(650, 540, 40); moonLogo(c, f[0] - 30, f[1], 9, '#f0dfa0', '#252d4a'); T(c, 'DALBIT', f[0] + 10, f[1], 10, 'rgba(240,223,160,0.85)', 800);
      const a = p(600, 504, 92), b = p(656, 504, 92); R(c, a[0] + 24, a[1] - 10, 6, 10, '#3a3e46'); R(c, a[0] + 14, a[1] - 3, 26, 3, '#2a2e36'); R(c, a[0], a[1] - 44, b[0] - a[0], 34, '#2a2e36'); R(c, a[0] + 3, a[1] - 41, b[0] - a[0] - 6, 28, '#4a6a9a');
      const n = p(720, 506, 92); R(c, n[0], n[1] - 3, 30, 3, '#f2f2ee'); R(c, n[0] + 36, n[1] - 12, 8, 12, '#c8c2b4'); // visitor book, a mug
    } },
    { y: 520, draw: () => { // waiting sofa under the posters
      const m = p(970, 520); softShadow(c, m[0], m[1], 90, 8, 0.3);
      floorBox(c, p, vx, 890, 1060, 480, 520, 4, 26, { front: [[0, '#5a6478'], [1, '#444c5e']], top: '#6a7488', side: '#3a4252' });
      floorBox(c, p, vx, 890, 1060, 476, 488, 4, 62, { front: [[0, '#5e687c'], [1, '#485062']], top: '#727c90', side: '#3a4252' });
      for (const ax of [882, 1052]) floorBox(c, p, vx, ax, ax + 12, 478, 520, 4, 42, { front: '#4a5266', top: '#5e687c', side: '#363e4e' });
      for (const lx of [896, 1046]) floorBox(c, p, vx, lx, lx + 4, 514, 518, 0, 4, { front: '#2a2c30', top: '#2a2c30' });
    } },
    { y: 522, draw: () => { // arcade cabinet: a side panel in the studio's purple, a lit screen and marquee
      const x0 = 1040, x1 = 1110, m = p(1075, 522); softShadow(c, m[0], m[1], 50, 7, 0.32);
      floorBox(c, p, vx, x0, x1, 478, 520, 0, 150, { front: [[0, '#3a2a5a'], [1, '#261c3e']], top: '#4a3a6a', side: '#1e1632' });
      const a = p(x0 + 8, 520, 64), b = p(x1 - 8, 520, 120), s = a[2];
      R(c, a[0], b[1], b[0] - a[0], a[1] - b[1], '#101018'); R(c, a[0] + 3, b[1] + 3, b[0] - a[0] - 6, a[1] - b[1] - 6, vg(c, b[1], a[1], [[0, '#2a3a7a'], [0.6, '#4a5aa8'], [1, '#6a7a58']]));
      for (let k = 0; k < 6; k++) R(c, a[0] + 8 + k * 8, a[1] - 14 - (k % 3) * 6, 5, 5, ['#f0dfa0', '#e84a6a', '#6ae0a0'][k % 3]); Lights.glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 50, '#8aa0ff', 0.14);
      const t = p(x0 + 4, 520, 128), u = p(x1 - 4, 520, 146); R(c, t[0], u[1], u[0] - t[0], t[1] - u[1], '#f0dfa0'); T(c, 'DALBIT', (t[0] + u[0]) / 2, (t[1] + u[1]) / 2, 10 * s, '#3a2a5a', 900);
      const k = p(x0, 520, 56), l = p(x1, 520, 64); R(c, k[0] - 2, l[1], l[0] - k[0] + 4, k[1] - l[1], '#2a2040'); E(c, k[0] + 18, l[1] - 3, 3, 3, '#e84a3a'); R(c, k[0] + 17, l[1] - 12, 2, 10, '#1a1a1a'); for (let i = 0; i < 3; i++) E(c, k[0] + 34 + i * 8, l[1] + 2, 2.5, 2.5, ['#e8c040', '#4ab0e8', '#e84a6a'][i]);
    } }];
    // open office: four desks against the wall, each with two monitors, a tower underneath, a task chair pulled out
    for (let i = 0; i < 4; i++) {
      const x0 = 1180 + i * 190, x1 = x0 + 176, code = i % 2 === 0;
      items.push({ y: 518, draw: () => {
        const m = p((x0 + x1) / 2, 518); softShadow(c, m[0], m[1], 100, 8, 0.28);
        for (const lx of [x0 + 2, x1 - 8]) floorBox(c, p, vx, lx, lx + 6, 478, 516, 0, 72, { front: '#9aa0a8', top: '#b4b8c0', side: '#7a8088' });
        floorBox(c, p, vx, x1 - 50, x1 - 16, 484, 514, 0, 46, { front: [[0, '#34363e'], [1, '#22242a']], top: '#3e4048', side: '#1a1c22' }); { const q = p(x1 - 44, 514, 40); E(c, q[0] + 4, q[1], 1.5, 1.5, '#5ab0f0'); }
        floorBox(c, p, vx, x0, x1, 476, 518, 72, 4, { front: '#d8d4cc', top: '#eeeae2', side: '#b8b4ac' });
        for (const mx of [x0 + 34, x0 + 94]) { const q = p(mx, 490, 76), s = q[2], w = 54 * s, h = 34 * s;
          R(c, q[0] + w / 2 - 3, q[1] - 10 * s, 6, 10 * s, '#2a2c32'); R(c, q[0] + w / 2 - 12, q[1] - 2, 24, 2, '#2a2c32');
          R(c, q[0], q[1] - 10 * s - h, w, h, '#16181e'); R(c, q[0], q[1] - 10 * s - h, w, 1, rgba('#ffffff', 0.18));
          const sx = q[0] + 2, sy = q[1] - 10 * s - h + 2, sw = w - 4, sh = h - 5;
          if (code) { R(c, sx, sy, sw, sh, '#1e2230'); for (let l = 0; l < 6; l++) R(c, sx + 3 + (l % 3) * 4, sy + 3 + l * 4, 8 + hash01(mx + l) * 22, 1.5, ['#8ab0e8', '#e8c070', '#9ad88a', '#c8c8d0'][l % 4]); }
          else { R(c, sx, sy, sw, sh, vg(c, sy, sy + sh, [[0, '#5a7ad0'], [0.6, '#a8c0e8'], [1, '#5a8a4a']])); R(c, sx, sy + sh - 6, sw, 6, '#4a7a3a'); E(c, sx + sw * 0.6, sy + sh - 10, 3, 4, '#f0e2b0'); } }
        const kq = p(x0 + 60, 508, 76); R(c, kq[0], kq[1] - 3, 46, 3, '#2a2c32'); R(c, kq[0] + 54, kq[1] - 3, 9, 3, '#2a2c32');
        const mg = p(x0 + 150, 500, 76); R(c, mg[0], mg[1] - 10, 8, 10, ['#e8e4dc', '#c83a2e', '#3a5a9a', '#f0dfa0'][i]); E(c, mg[0] - 14, mg[1] - 5, 4, 5, ['#f0dfa0', '#8ad0a0', '#e8a0b0', '#a0b8e8'][i]); // a mug, a figurine
      } });
      items.push({ y: 546, draw: () => { // task chair, back to us
        const cx = x0 + 88, q = p(cx, 546, 0), s = q[2];
        for (const d of [-16, -8, 0, 8, 16]) { R(c, q[0] + d * s - 1, q[1] - 2, 3, 2, '#2a2c30'); } R(c, q[0] - 18 * s, q[1] - 4, 36 * s, 3, '#34363c'); R(c, q[0] - 1.5, q[1] - 30 * s, 3, 28 * s, '#5a5e66');
        floorBox(c, p, vx, cx - 18, cx + 18, 528, 548, 30, 6, { front: '#2a2e3a', top: '#3a3e4a', side: '#22252e' });
        const b = p(cx, 548, 40); RR(c, b[0] - 17 * s, b[1] - 46 * s, 34 * s, 42 * s, 6 * s, '#262a36'); R(c, b[0] - 14 * s, b[1] - 43 * s, 28 * s, 1.5, rgba('#ffffff', 0.14)); for (let l = 0; l < 6; l++) R(c, b[0] - 13 * s, b[1] - 38 * s + l * 5 * s, 26 * s, 1, 'rgba(255,255,255,0.05)');
      } });
    }
    return items;
  },
};
PLACE_ACT.room.gdesk = () => choose('달빛게임즈 안내 데스크', [
  { label: G.jobs.dev ? '개발·QA 업무 시작하기' : '주니어 개발·QA 지원하기', sub: G.jobs.dev ? `기본 시급 ${fmtMoney(JOBS.dev.wage)}${hasCert('devcert') ? ' · 정보처리기사 +30%' : ''}` : '조건: 지능 12 · 컴퓨터활용능력 1급', price: 0, run: () => workAt('dev') },
  { label: '안내 직원과 이야기', sub: '달빛게임즈', price: 0, run: () => dialog('안내 직원', ['안녕하세요, 달빛게임즈입니다! 방문증은 여기서 받아 가세요.', '요즘 신작 출시 직전이라 사무실이 좀 어수선해요. 조용히만 둘러봐 주세요.', '개발·QA 지원은 지금 바로 데스크에서 접수받고 있어요!']) },
]);
PLACE_ACT.room.arcade = () => fade(() => { G.minutes += 10; say('사내 오락기로 한 판 했다. 3스테이지에서 끝났다.' + calmMsg(relax(2)), 2.5); });
PLACE_ACT.room.gdev = () => dialog('개발자', ['(모니터에서 눈을 떼지 못한 채 중얼거린다.)', '출시 2주 남았는데 버그가 고치면 두 개씩 생기네... 커피 좀 더 타 와야겠다.', '아, 「새로운 길」 후속작 만들고 있어요. 나오면 리뷰 좋게 써 주세요...']);
PLACE_ACT.room.gmeet = () => say('유리벽 너머로 기획 회의가 한창이다. 화이트보드가 화살표로 가득하다.', 3);
PLACE_ACT.room.gpantry = () => fade(() => { const r = restRecover(15, 0, 'gpantry', 2); if (!r.ok) return say('탕비실 무료 커피는 하루 2잔까지만 마시자. 카페인이 과하다.', 2.8); G.minutes += 10; say(`탕비실에서 커피 한 잔 얻어 마셨다. (스태미나 +${r.sta} · 오늘 잔여 ${r.left}잔)`, 2.5); });

// ================= 초아 디지털단지 (town.js segment 'digital') =================
// 지식산업센터: a wide glass slab over a stone podium, a core strip with the name down it, a car park ramp at the side
BUILD_ART.kcenter = (c, b, st, x) => {
  const fl = 9, fh = 50, base = GY - 122, top = base - fl * fh - 10;
  facadeBody(c, x, top, b.w, GY - top, '#3a4a6a', '#243048');
  floorsUp(c, x, b.w, base, fl, fh, 131, st, { cols: Math.round(b.w / 72), ww: 0.9, wh: 0.7, band: 'rgba(0,0,16,0.32)' });
  const cx = x + b.w / 2 - 28; // stair and lift core
  R(c, cx + 3, top + 8, 56, base - top - 8, 'rgba(0,0,16,0.3)'); R(c, cx, top + 8, 56, base - top - 8, lin(c, cx, 0, cx + 56, 0, [[0, '#c8ccd4'], [0.5, '#b4b8c2'], [1, '#9aa0ac']])); R(c, cx, top + 8, 1.5, base - top - 8, rgba('#ffffff', 0.3));
  [...'지식산업센터'].forEach((ch, i) => T(c, ch, cx + 28, base - 196 + i * 30, 20, '#2a3450', 800));
  roofTop(c, x, top, b.w, 133); R(c, x + 30, top - 34, 120, 28, '#2e3650'); for (let k = 0; k < 6; k++) R(c, x + 36 + k * 19, top - 30, 12, 20, '#3a4260'); // cooling plant on the roof
  // podium: granite band, glass lobby, a canopy over the entrance, the ramp down to the car park
  R(c, x, base, b.w, GY - base, vg(c, base, GY, [[0, '#8a8478'], [1, '#6a645a']])); R(c, x, base, b.w, 2, rgba('#ffffff', 0.25)); for (let y = base + 24; y < GY; y += 24) R(c, x, y, b.w, 1, 'rgba(0,0,16,0.15)');
  const g0 = x + 40, g1 = x + b.w - 190;
  storefront(c, g0, g1 - g0, 92, true, '#8a92a2', y => { R(c, g0, y, g1 - g0, 92, vg(c, y, GY, st.k > 0.5 ? [[0, '#c8c4b8'], [1, '#8a8678']] : [[0, '#d8d8d4'], [1, '#a8a8a2']])); for (let i = 0; i < 5; i++) R(c, g0 + 40 + i * 120, y + 4, 60, 3, rgba('#fff8e8', 0.9)); R(c, g0 + 60, y + 30, 120, 62, '#3a4258'); T(c, '층별 입주사', g0 + 120, y + 42, 9, '#f2f2ee', 700); for (let r = 0; r < 5; r++) R(c, g0 + 70, y + 54 + r * 7, 100, 3, rgba('#c8d0e0', 0.6)); Lights.rect(g0, y, g1 - g0, 92, '#fff2dc', 0.1); });
  const ex = (g0 + g1) / 2; R(c, ex - 120, GY - 126, 240, 4, 'rgba(0,0,16,0.3)'); R(c, ex - 120, GY - 134, 240, 10, lin(c, ex - 120, 0, ex + 120, 0, [[0, '#6a7284'], [1, '#4a5264']])); R(c, ex - 120, GY - 134, 240, 1.5, rgba('#ffffff', 0.3)); for (const sx of [ex - 104, ex + 100]) R(c, sx, GY - 124, 4, 124, '#5a6274');
  sign(c, ex - 120, GY - 162, 240, 24, b.name, 'navy', 14);
  const r0 = x + b.w - 160; R(c, r0, GY - 70, 140, 70, '#14161c'); R(c, r0 - 6, GY - 76, 152, 6, '#5a5e66'); PG(c, [r0, GY, r0 + 140, GY, r0 + 140, GY - 10, r0, GY - 4], '#2a2c32'); // car park mouth
  for (let k = 0; k < 7; k++) R(c, r0 + k * 20, GY - 82, 10, 6, '#e8c040'); for (let k = 0; k < 7; k++) R(c, r0 + 10 + k * 20, GY - 82, 10, 6, '#1a1a1a'); T(c, '주차장 입구 · 높이 2.3m', r0 + 70, GY - 90, 9, '#f2f2ee', 700);
  RR(c, r0 + 46, GY - 64, 48, 16, 2, '#1c222a'); T(c, 'P', r0 + 58, GY - 56, 11, '#5aa0f0', 900); T(c, '만차', r0 + 80, GY - 56, 9, st.k > 0.5 ? '#6ae08a' : '#e84a3a', 700);
};
// entrance monument: a granite slab with the district's name in steel letters, a low planter in front
PROP_ART.dgate = (c, x) => {
  E(c, x, GY + 4, 150, 6, 'rgba(0,4,16,0.3)');
  R(c, x - 136, GY - 96, 272, 96, 'rgba(0,0,16,0.3)'); R(c, x - 140, GY - 100, 272, 96, vg(c, GY - 100, GY - 4, [[0, '#9a968c'], [0.6, '#8a8478'], [1, '#6e685e']])); R(c, x - 140, GY - 100, 272, 2, rgba('#ffffff', 0.3)); R(c, x + 130, GY - 100, 2, 96, 'rgba(0,0,16,0.25)');
  T(c, '초아 디지털단지', x - 4, GY - 66, 24, '#e8eaee', 800); T(c, '초아 디지털단지', x - 3, GY - 65, 24, 'rgba(0,0,16,0.25)', 800); T(c, '초아 디지털단지', x - 4, GY - 66, 24, '#dde0e6', 800);
  T(c, 'CYOA DIGITAL COMPLEX', x - 4, GY - 38, 11, 'rgba(240,242,246,0.8)', 700);
  R(c, x - 150, GY - 18, 292, 18, vg(c, GY - 18, GY, [[0, '#7a766c'], [1, '#5e5a52']])); R(c, x - 150, GY - 18, 292, 1.5, rgba('#ffffff', 0.25)); for (let k = 0; k < 12; k++) E(c, x - 138 + k * 24, GY - 21, 12, 8, k % 2 ? '#3e5a3e' : '#46664a');
};
// plaza sculpture: a steel ring standing on a granite block
PROP_ART.sculpt = (c, x, p, st) => {
  E(c, x, GY + 4, 70, 5, 'rgba(0,4,16,0.3)');
  R(c, x - 40, GY - 40, 80, 40, vg(c, GY - 40, GY, [[0, '#8a8478'], [1, '#625c52']])); R(c, x - 40, GY - 40, 80, 2, rgba('#ffffff', 0.3));
  c.lineWidth = 12; c.strokeStyle = lin(c, x - 60, 0, x + 60, 0, [[0, '#c8ccd2'], [0.5, '#9aa0a8'], [1, '#6a7078']]); c.beginPath(); c.ellipse(x, GY - 104, 50, 62, 0.2, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 2; c.strokeStyle = rgba('#ffffff', 0.35); c.beginPath(); c.ellipse(x, GY - 104, 55, 67, 0.2, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
  RR(c, x - 34, GY - 32, 68, 14, 2, '#2a2e36'); T(c, '연결 · 2012', x, GY - 25, 8, '#d8dce4', 700);
};
Object.assign(PROP_REACH, { dgate: 200, sculpt: 120 });
