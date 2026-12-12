'use strict';
// Bigger interiors (user 12-11: big places should feel big, not one standard box): the library, department store
// and hospital run two to three screens wide and are laid out in zones; the Korean and Western restaurants got a
// second seating area. Overrides the earlier ROOMS/ROOM_ART entries of the same id (rooms.js, eat.js).

// ---- shared bits ----
// a row of book spines standing on a shelf line (wall plane)
function bookRow(c, x0, x1, base, seed, hMin = 20, hVar = 10) {
  let bx = x0, i = 0;
  for (;;) { const sd = seed + i++, bw = 7 + hash01(sd) * 7; if (bx + bw > x1) break; const bh = hMin + hash01(sd + 5) * hVar; R(c, bx, base - bh, bw - 1.5, bh, BOOK[(hash01(sd + 3) * BOOK.length) | 0]); if (hash01(sd + 7) < 0.3) R(c, bx + 1, base - bh + 4, bw - 3.5, 2, 'rgba(255,240,200,0.35)'); bx += bw; }
}
// book spines on the front face of a floor shelf (depth y), between heights z0..z1, in rows
function faceBooks(c, p, x0, x1, y, z0, z1, rows, seed) {
  const rh = (z1 - z0) / rows;
  for (let r = 0; r < rows; r++) {
    let bx = x0 + 4, i = 0; const zb = z0 + r * rh + 3;
    for (;;) { const sd = seed + r * 97 + i++, bw = 7 + hash01(sd) * 6; if (bx + bw > x1 - 4) break; const bh = rh * (0.6 + hash01(sd + 5) * 0.3), a = p(bx, y, zb), b = p(bx, y, zb + bh); R(c, a[0], b[1], (bw - 1.5) * a[2], a[1] - b[1], BOOK[(hash01(sd + 3) * BOOK.length) | 0]); bx += bw; }
    const s = p(x0, y, zb - 3), e = p(x1, y, zb - 3); R(c, s[0], s[1] - 3 * s[2], e[0] - s[0], 3 * s[2], '#6a4e36');
  }
}
const lampsEvery = (a, b, step, kind) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => ({ x: a + i * step, kind }));
const wallClock = (c, x, y, r, st) => {
  E(c, x, y, r, r, '#4a3a2e'); E(c, x, y, r - 3, r - 3, '#f2ead8');
  for (const [a, len, wd] of [[(st.minutes / 720) * Math.PI * 2, r * 0.45, 2.5], [(st.minutes % 60) / 60 * Math.PI * 2, r * 0.7, 1.6]]) { c.save(); c.translate(x, y); c.rotate(a); R(c, -wd / 2, -len, wd, len, '#2a2230'); c.restore(); }
};
const plate = (c, x, y, w, text, bg = '#1c222a', fg = '#f2f2ee', size = 11) => { RR(c, x, y, w, size + 10, 3, bg); T(c, text, x + w / 2, y + (size + 10) / 2, size, fg, 700); };

// ================= 초아 시립도서관 =================
ROOMS.library = {
  id: 'library', name: '초아 시립도서관', w: 3000, side: 150, door: 280, refl: 0.07, tile: 72, panels: 120,
  ceil: ['#6a6458', '#aaa08a'], wall: ['#dcd2bc', '#c2b49a'], dado: ['#6a5640', '#523f2e'], sideW: ['#8e8270', '#bcae94'],
  floor: [[0, '#a08e76'], [0.3, '#84725e'], [1, '#40362c']],
  lamps: lampsEvery(560, 2700, 360, 'panel'), lampCol: '#fff2da',
  blocks: [{ x0: 420, x1: 640, y1: 578 }, { x0: 860, x1: 1120, y0: 594, y1: 636 }, { x0: 1240, x1: 1500, y0: 594, y1: 636 }],
  acts: [{ x: 280, id: 'exit', label: '나가기' }, { x: 530, id: 'librarian', label: '사서에게 묻기' }, { x: 990, id: 'study', label: '공부하기' }, { x: 1370, id: 'study', label: '공부하기' },
    { x: 1885, id: 'reader_npc', label: '책 든 독서가에게 말 걸기' }, { x: 2040, id: 'books', label: '서가 둘러보기' }, { x: 2540, id: 'study', label: '열람실에서 공부하기' },
    { x: 2770, id: 'examhall', label: '자격증 시험장 응시하기' }],
};
ROOM_ART.library = {
  wall(c, RM, st, p, vx) {
    panelDoor(c, 220, RF - 226, 120, 226, '#6e5440', { casing: '#4a3a2c', kick: 1 }); winHole(c, st, 236, RF - 210, 24, 150, '#4a3a2c', 3); // wooden door with a glass slit
    plaque(c, 376, 242, 108, 74, [[0, '#d0bc96'], [1, '#bca680']], '#6a5440', 6); for (let i = 0; i < 50; i++) R(c, 378 + hash01(i * 5) * 102, 244 + hash01(i * 9) * 70, 2, 1.5, 'rgba(80,60,30,0.18)'); // cork notice board
    for (const [nx, ny, nw, nh, col] of [[384, 250, 40, 30, '#f2ece0'], [430, 248, 46, 36, '#e8e2f0'], [386, 286, 52, 24, '#f0e4c8'], [444, 290, 32, 22, '#e0ecdc']]) { R(c, nx, ny, nw, nh, col); for (let i = 0; i < 3; i++) R(c, nx + 4, ny + 7 + i * 6, nw - 10, 1.2, '#9a9488'); }
    T(c, '시험 일정 · 열람실 안내', 430, 228, 11, '#5a4a3a', 700);
    sign(c, 506, 278, 116, 26, '안내 · 대출', 'navy', 13);
    for (const wx of [700, 1000, 1300]) { // tall windows over low shelves
      winHole(c, st, wx, RT + 30, 140, 190, '#e8dcc4', 6, true); R(c, wx + 67, RT + 30, 6, 190, '#e8dcc4'); R(c, wx, RT + 120, 140, 5, '#e8dcc4');
      floorBox(c, p, vx, wx - 20, wx + 160, RF + 2, RF + 26, 0, 62, { front: [[0, '#7a5e44'], [1, '#5a4432']], top: '#94765a', side: '#4a3828' });
      faceBooks(c, p, wx - 20, wx + 160, RF + 26, 6, 58, 2, wx * 3);
    }
    wallClock(c, 880, 196, 20, st);
    RR(c, 1170, 186, 64, 24, 3, '#2c6a6c'); T(c, '정숙', 1202, 198, 12, '#eee6d2', 700);
    // stacks: floor-to-ceiling shelving in bays, a class number plate on each
    const s0 = 1560, bays = ['000 총류', '100 철학', '300 사회과학', '400 자연과학', '800 문학'];
    R(c, s0 - 10, RT + 10, bays.length * 150 + 12, RF - RT - 10, '#3e2e20');
    bays.forEach((name, k) => {
      const bx = s0 + k * 150; R(c, bx, RT + 18, 142, RF - RT - 18, '#5a4432'); R(c, bx, RT + 18, 142, 4, '#6e5440');
      plate(c, bx + 21, RT + 26, 100, name, '#2a3a5a', '#f2f2ee', 10);
      for (let r = 0; r < 6; r++) { const base = RT + 86 + r * 44; R(c, bx + 4, base, 134, 5, '#7a5e44'); bookRow(c, bx + 6, bx + 136, base, 4000 + k * 300 + r * 41, 22, 12); }
    });
    // Brass overhead sliding rail across stacks + anchored rolling wooden library ladder
    R(c, s0 - 6, RT + 24, bays.length * 150 + 4, 4, '#8a7448'); R(c, s0 - 6, RT + 24, bays.length * 150 + 4, 1.2, '#c8b078');
    const lx = s0 + 2 * 150 + 110;
    c.strokeStyle = 'rgba(20,14,8,0.28)'; c.lineWidth = 5; c.beginPath(); c.moveTo(lx + 4, RT + 27); c.lineTo(lx + 44, RF - 2); c.moveTo(lx + 26, RT + 27); c.lineTo(lx + 66, RF - 2); c.stroke();
    c.strokeStyle = '#8a6a48'; c.lineWidth = 4; c.beginPath(); c.moveTo(lx, RT + 26); c.lineTo(lx + 40, RF - 2); c.moveTo(lx + 22, RT + 26); c.lineTo(lx + 62, RF - 2); c.stroke();
    // Brass rail hooks at top of ladder stiles
    RR(c, lx - 3, RT + 21, 7, 9, 2, '#b89a5c'); RR(c, lx + 19, RT + 21, 7, 9, 2, '#b89a5c');
    c.strokeStyle = '#9c7a56'; c.lineWidth = 3; c.beginPath(); for (let k = 1; k < 9; k++) { const t = k / 9; c.moveTo(lx + 40 * t, RT + 26 + (RF - RT - 28) * t); c.lineTo(lx + 22 + 40 * t, RT + 26 + (RF - RT - 28) * t); } c.stroke();
    // reading room behind a glass partition: rows of carrels with little lamps
    const g0 = 2380, g1 = 2840, gy = RT + 40;
    sign(c, (g0 + g1) / 2 - 118, RT + 6, 236, 26, '제1 열람실 · 자격증 시험장', 'navy', 13);
    R(c, g0 - 8, gy - 8, g1 - g0 + 16, RF - gy + 8, '#6a5440');
    R(c, g0, gy, g1 - g0, RF - gy, vg(c, gy, RF, [[0, '#e8dcc4'], [1, '#c8b898']])); R(c, g0, RF - 70, g1 - g0, 70, '#8a7058');
    for (let i = 0; i < 5; i++) { // carrels along the reading room's back wall: dividers, a hutch of books, a lamp strip, a chair pulled in
      const x = g0 + 16 + i * 68, dy = RF - 84;
      R(c, x + 4, dy - 56, 60, 56, '#d8ccb0'); R(c, x + 4, dy - 56, 60, 56, 'rgba(0,0,0,0.04)');
      R(c, x + 4, dy - 60, 60, 5, '#8a7054'); bookRow(c, x + 7, x + 61, dy - 60, 600 + i * 37, 10, 6);
      R(c, x + 10, dy - 54, 48, 2, '#fff2cc'); Lights.glow(x + 34, dy - 36, 30, '#ffe6b0', 0.22);
      if (i % 2 === 0) { R(c, x + 16, dy - 8, 20, 8, '#f4f0e4'); R(c, x + 40, dy - 10, 12, 10, '#4a5a7a'); } // open book, a pencil case
      R(c, x, dy - 64, 4, 64 + 36, '#7a6248'); R(c, x + 64, dy - 64, 4, 64 + 36, '#7a6248'); // dividers
      R(c, x, dy, 68, 6, '#b08a62'); R(c, x + 4, dy + 6, 60, 30, '#8a6e50'); // desk top, modesty panel
      RR(c, x + 20, dy - 4, 28, 30, 5, '#3e4e6e'); R(c, x + 22, dy - 2, 24, 3, rgba('#ffffff', 0.08)); R(c, x + 32, dy + 26, 4, 16, '#2a2e36'); R(c, x + 20, dy + 40, 28, 3, '#2a2e36'); // chair back, post, base
    }
    R(c, g0, gy, g1 - g0, RF - gy, rgba('#c8dce4', 0.14)); for (let gx = g0 + 115; gx < g1; gx += 115) R(c, gx - 2, gy, 4, RF - gy, '#6a5440'); // glass and mullions
    R(c, g0 + 20, gy + 14, 100, 2, rgba('#ffffff', 0.3));
    R(c, g1 - 100, RF - 200, 86, 200, '#6a5440'); R(c, g1 - 94, RF - 194, 74, 194, rgba('#d8e4e8', 0.3)); R(c, g1 - 34, RF - 110, 4, 24, '#c8b890'); // reading room & exam hall door
    plate(c, g1 - 102, RF - 180, 90, '자격 시험장', '#1f3652', '#f2e8cc', 10);
  },
  floor(c, RM, st, p, vx) {
    const wood = { front: [[0, '#8a6a4c'], [1, '#62482e']], top: '#a88660', side: '#5a4230' };
    const table = (x0, x1) => ({ y: 636, draw: () => {
      const m = p((x0 + x1) / 2, 636); softShadow(c, m[0], m[1], (x1 - x0) * 0.6, 14, 0.3);
      for (const lx of [x0 + 8, x1 - 16]) for (const ly of [598, 628]) floorBox(c, p, vx, lx, lx + 8, ly, ly + 6, 0, 70, { front: '#4a3424', top: '#5a4030', side: '#3a2a1e' });
      floorBox(c, p, vx, x0 + 8, x1 - 8, 628, 634, 60, 10, { front: '#5a4030', top: '#6a4c34', flat: 1 }); // apron
      floorBox(c, p, vx, x0, x1, 594, 636, 70, 6, wood);
      for (let k = 1; k < 6; k++) { const y = 594 + k * 7, a = p(x0 + 4, y, 76), b = p(x1 - 4, y, 76); R(c, a[0], a[1], b[0] - a[0], 0.8, 'rgba(60,30,10,0.12)'); }
      for (const bx of [x0 + 40, x1 - 100]) floorBox(c, p, vx, bx, bx + 46, 604, 618, 76, 4, { front: '#c8c0b0', top: '#ece6da' });
      const lp = p((x0 + x1) / 2, 606, 76); R(c, lp[0] - 1.5, lp[1] - 26 * lp[2], 3, 26 * lp[2], '#2a3028'); PG(c, [lp[0] - 16, lp[1] - 26 * lp[2], lp[0] + 16, lp[1] - 26 * lp[2], lp[0] + 9, lp[1] - 36 * lp[2], lp[0] - 9, lp[1] - 36 * lp[2]], '#3a6a4a'); Lights.glow(lp[0], lp[1] - 20 * lp[2], 70, '#ffe0a0', 0.22);
    } });
    const island = x0 => { const x1 = x0 + 220; const m = p(x0 + 110, 534); softShadow(c, m[0], m[1], 150, 10, 0.3); floorBox(c, p, vx, x0, x1, 500, 534, 0, 120, { front: [[0, '#6e5440'], [1, '#4e3a2a']], top: '#8a6a4c', side: '#3e2e20' }); faceBooks(c, p, x0, x1, 534, 6, 116, 3, x0 * 7); };
    return [
      { y: 0, draw: () => quad(c, p(218, RF + 2), p(342, RF + 2), p(342, RF + 36), p(218, RF + 36), rgba('#3a2a20', 0.5)) },
      { y: 578, draw: () => {
        const m = p(530, 578); softShadow(c, m[0], m[1], 140, 14, 0.3);
        floorBox(c, p, vx, 420, 640, 536, 578, 0, 84, { front: [[0, '#6a5240'], [1, '#4a3828']], top: '#c8b8a0', side: '#3e2e22' });
        { const a = p(424, 578, 6), b = p(636, 578, 78); for (let k = 1; k < 8; k++) { const x = a[0] + (b[0] - a[0]) * k / 8; R(c, x, b[1] + 4, 1.2, a[1] - b[1] - 8, 'rgba(0,0,0,0.18)'); } R(c, a[0], b[1] + 6, b[0] - a[0], 2, '#3e9a8a'); T(c, '안내 · 대출 · 반납', (a[0] + b[0]) / 2, b[1] + 22, 10, rgba('#f0e8d8', 0.85), 700); } // panelled front, a nameplate band
        till(c, p, vx, 556, 542, 84);
        { const q = p(600, 548, 84), sc = q[2]; R(c, q[0], q[1] - 16 * sc, 24 * sc, 16 * sc, '#2a2e36'); R(c, q[0] + 2, q[1] - 14 * sc, 20 * sc, 6 * sc, '#c84a3a'); E(c, q[0] + 12 * sc, q[1] - 4 * sc, 3, 2, '#e8e8e0'); } // barcode scanner dock
        floorBox(c, p, vx, 440, 500, 544, 560, 84, 14, { front: '#33406e', top: '#46588a' });
      } },
      { y: 534, draw: () => { island(1620); island(1960); const cart = (x0, x1) => { // book return cart: steel frame, two shelves of books, castors
        for (const z of [16, 52]) { floorBox(c, p, vx, x0, x1, 508, 528, z, 4, { front: '#7a8692', top: '#9aa4ae' }); faceBooks(c, p, x0, x1, 528, z + 4, z + 30, 1, x0 + z); }
        for (const [px, py] of [[x0, 528], [x1 - 3, 528]]) { const a = p(px, py, 0), b = p(px, py, 86); R(c, a[0], b[1], 3, a[1] - b[1] - 6, '#5a6470'); E(c, a[0] + 1.5, a[1] - 3, 4, 3, '#2a2e36'); }
        const h0 = p(x0, 528, 86), h1 = p(x1, 528, 86); R(c, h0[0], h0[1], h1[0] - h0[0], 3, '#5a6470');
      }; cart(2220, 2300); } }, // islands, return cart
      table(860, 1120), table(1240, 1500),
    ];
  },
};

// a garment on a hanger seen flat: hook, shoulders, body, sleeve line; long = coat
function garment(c, x, y, w, h, col, long) {
  c.strokeStyle = '#8a8e96'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + 5); c.moveTo(x + 2, y + 10); c.lineTo(x + w / 2, y + 5); c.lineTo(x + w - 2, y + 10); c.stroke();
  const hh = long ? h : h * 0.62;
  PG(c, [x + w * 0.36, y + 6, x + w * 0.64, y + 6, x + w, y + 12, x + w + 1, y + hh, x - 1, y + hh, x, y + 12], col);
  R(c, x + w * 0.46, y + 6, w * 0.08, hh - 8, 'rgba(0,0,16,0.12)'); R(c, x, y + 12, 2, hh - 14, 'rgba(0,0,16,0.18)'); R(c, x + w - 1, y + 12, 2, hh - 14, rgba('#ffffff', 0.1));
  PG(c, [x + w * 0.36, y + 6, x + w * 0.5, y + 14, x + w * 0.64, y + 6], okMix(col, '#000010', 0.25)); // collar
}
// ================= 초아 백화점 =================
const BRANDS = [['루미에르', '#e8dcd0', '#8a5a5a'], ['소담', '#dce4d8', '#4a6a4a'], ['오르비', '#e0dce8', '#5a4a7a'], ['베르데', '#ece4d4', '#6a5a3a']];
ROOMS.dept = room({
  name: '초아 백화점 1층', w: 3600, refl: 0.22, tile: 120, ceil: ['#8a8278', '#d0c8bc'], wall: ['#ece6dc', '#d6cebe'], dado: ['#b8ac98', '#9a8e7a'], sideW: ['#a89e8e', '#d4ccbe'],
  floor: [[0, '#ece6dc'], [0.3, '#ccc4b6'], [1, '#6a645a']], lamps: lampsEvery(520, 3300, 280, 'panel'), lampCol: '#fff8ec',
  acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 560, id: 'deptinfo', label: '안내 데스크' }, { x: 1240, id: 'shopOpen', shop: 'beauty', label: '화장품 매장 둘러보기' },
    { x: 2030, id: 'escal', label: '에스컬레이터 타기' }, { x: 2820, id: 'shopOpen', shop: 'clothes', label: '패션 매장 둘러보기' }, { x: 3370, id: 'escal', label: '엘리베이터 부르기' }],
});
ROOM_ART.dept = {
  wall(c, RM, st, p, vx) {
    glassEntrance(c, st, '#5a5450');
    // info: floor directory
    plaque(c, 404, RT + 34, 222, 192, [[0, '#3a3e48'], [0.6, '#363a44'], [1, '#2e323c']], '#2a2e36', 4); T(c, '층별 안내', 515, RT + 52, 14, '#f2eee4', 800);
    [['6F', '식당가 · 문화센터'], ['5F', '리빙 · 가전'], ['4F', '아동 · 스포츠'], ['3F', '남성 패션'], ['2F', '여성 패션'], ['1F', '화장품 · 잡화'], ['B1', '식품관']].forEach(([f, n], i) => {
      const y = RT + 76 + i * 21; T(c, f, 424, y, 12, f === '1F' ? '#e8c070' : '#c8ccd4', 800, 'left'); T(c, n, 460, y, 12, f === '1F' ? '#e8c070' : '#e8e4dc', 600, 'left'); });
    // cosmetics: a lit back panel per brand
    BRANDS.forEach(([name, bg, ink], i) => {
      const bx = 780 + i * 230, w = 200;
      R(c, bx, RT + 30, w, RF - RT - 94, bg); R(c, bx, RT + 30, w, 3, okMix(bg, '#000010', 0.15));
      T(c, name, bx + w / 2, RT + 56, 18, ink, 800); R(c, bx + 60, RT + 72, w - 120, 1.5, ink);
      for (let r = 0; r < 3; r++) { const sy = RT + 118 + r * 52; R(c, bx + 14, sy + 30, w - 28, 3, okMix(bg, '#000010', 0.2)); for (let k = 0; k < 9; k++) { const px = bx + 20 + k * 19, ph = 14 + hash01(i * 50 + r * 9 + k) * 14; RR(c, px, sy + 30 - ph, 12, ph, 2, ['#f0e8e0', '#c87a8a', '#2a2a30', '#d8a878', ink][(k + r + i) % 5]); } }
      Lights.rect(bx, RT + 30, w, RF - RT - 94, '#fff8ee', 0.1);
    });
    sign(c, 1080, RT + 4, 220, 22, '화장품 · 향수', 'plum', 12);
    // escalators up through the slab: truss cladding, the step band, a deck, glass balustrade and a rubber handrail looping round a newel
    const e0 = 1760, e1 = 2300, eb = RF - 4, et = RT + 2, s0 = 2080, s1 = 2420, sh = 46;
    R(c, s0, RT + sh, s1 - s0, 16, vg(c, RT + sh, RT + sh + 16, [[0, 'rgba(0,0,16,0.14)'], [1, 'rgba(0,0,16,0)']])); // the slab's shadow on the wall
    c.save(); c.beginPath(); c.rect(0, RT, RM.w, RF - RT); c.clip(); // the run goes up into the slab of the floor above
    for (const [dx, dim] of [[46, 0.2], [0, 0]]) { // two runs side by side, the far one a step back and darker
      const D = col => okMix(col, '#000010', dim), xa = e0 + dx, xb = e1 + dx, lo = 80, x0 = xa + lo, k = (eb - et) / (xb - x0), TH = 44, GH = 64, DK = 12;
      const S = x => eb - k * clamp(x - x0, 0, xb - x0), xf = x0 + TH / k, n2 = 1 + k * k;
      PG(c, [x0 + 12, eb, xb + 12, et + 8, xb + 12, et + TH + 12, xf + 12, eb], 'rgba(0,0,16,0.06)'); // shadow on the wall behind
      // truss cladding: stainless shaded across its depth, panel seams, a lit top edge and a dark underside
      { const mx = (x0 + xb) / 2, my = S(mx); PG(c, [x0, eb, xb, et, xb, et + TH, xf, eb], c.fillStyle = (() => { const g = c.createLinearGradient(mx, my, mx + k * TH / n2, my + TH / n2); g.addColorStop(0, D('#c8ccd2')); g.addColorStop(0.2, D('#b6bbc2')); g.addColorStop(1, D('#8a9098')); return g; })()); }
      for (let x = x0 + 70; x < xb - 10; x += 92) { const y0 = S(x), y1 = Math.min(S(x) + TH, eb); R(c, x, y0, 1.2, y1 - y0, 'rgba(0,0,16,0.22)'); R(c, x + 1.2, y0, 1, y1 - y0, rgba('#ffffff', 0.18)); }
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,16,0.35)'; c.beginPath(); c.moveTo(xf, eb); c.lineTo(xb, et + TH); c.stroke();
      // steps: dark risers with aluminium treads, a yellow nose on each, peeking over the deck
      c.fillStyle = D('#3a3e46'); c.beginPath(); c.moveTo(xa + 10, eb); c.lineTo(xa + 10, eb - DK - 4); for (let x = x0; x < xb; x += 15) { c.lineTo(x, S(x) - DK - 4); c.lineTo(x + 15, S(x) - DK - 4); } c.lineTo(xb, et); c.lineTo(x0, eb); c.closePath(); c.fill();
      for (let x = x0; x < xb; x += 15) { const y = S(x) - DK - 4; R(c, x, y, 15, 1.2, D('#9aa0a8')); R(c, x, y, 3, 1.2, D('#c8a640')); }
      R(c, xa + 10, eb - DK - 4, lo - 10, 1.2, D('#9aa0a8'));
      // deck board along the steps, rounded at the foot
      c.fillStyle = D('#d2d6da'); c.beginPath(); c.moveTo(xa + 4, eb); c.lineTo(xa + 4, eb - DK + 4); c.quadraticCurveTo(xa + 4, eb - DK, xa + 10, eb - DK); c.lineTo(x0, eb - DK); c.lineTo(xb, et - DK); c.lineTo(xb, et); c.lineTo(x0, eb); c.closePath(); c.fill();
      c.lineWidth = 1; c.strokeStyle = rgba('#ffffff', 0.55 - dim); c.beginPath(); c.moveTo(xa + 8, eb - DK); c.lineTo(x0, eb - DK); c.lineTo(xb, et - DK); c.stroke();
      c.strokeStyle = 'rgba(0,0,16,0.25)'; c.beginPath(); c.moveTo(xa + 4, eb - 0.5); c.lineTo(x0, eb - 0.5); c.lineTo(xb, et - 0.5); c.stroke();
      // glass balustrade with clamped joints and a sheen in each pane
      const top = x => S(x) - GH, bot = x => S(x) - DK;
      c.fillStyle = rgba(D('#cfe2ea'), 0.34); c.beginPath(); c.moveTo(xa + 8, eb - DK); c.lineTo(x0, eb - DK); c.lineTo(xb, et - DK); c.lineTo(xb, et - GH); c.lineTo(x0, eb - GH); c.lineTo(xa + 20, eb - GH); c.arc(xa + 20, eb - GH + 18, 18, Math.PI * 1.5, Math.PI, true); c.closePath(); c.fill();
      for (let x = x0; x < xb - 20; x += 110) { R(c, x, top(x) + 3, 1.5, bot(x) - top(x) - 3, 'rgba(0,0,16,0.18)'); R(c, x + 1.5, top(x) + 3, 1, bot(x) - top(x) - 3, rgba('#ffffff', 0.35)); const z = x + 36; PG(c, [z, top(z) + 8, z + 9, top(z + 9) + 8, z - 11, bot(z - 20) - 6, z - 20, bot(z - 20) - 6], rgba('#ffffff', 0.12)); }
      PG(c, [xa + 30, eb - GH + 10, xa + 38, eb - GH + 10, xa + 26, eb - DK - 6, xa + 18, eb - DK - 6], rgba('#ffffff', 0.12));
      // handrail: black rubber, a lit top, looping down round the newel at the foot
      c.lineCap = 'round'; c.strokeStyle = D('#22242a'); c.lineWidth = 7; c.beginPath(); c.moveTo(xa + 30, eb - GH + 36); c.lineTo(xa + 20, eb - GH + 36); c.arc(xa + 20, eb - GH + 18, 18, Math.PI / 2, Math.PI * 1.5); c.lineTo(x0, eb - GH); c.lineTo(xb, et - GH); c.stroke();
      c.strokeStyle = rgba('#ffffff', 0.22 - dim / 2); c.lineWidth = 1.2; c.beginPath(); c.arc(xa + 20, eb - GH + 18, 20.5, Math.PI * 1.15, Math.PI * 1.5); c.lineTo(x0, eb - GH - 2.5); c.lineTo(xb, et - GH - 2.5); c.stroke(); c.lineCap = 'butt';
      R(c, xa, eb - 1, lo + 20, 5, D('#a8acb2')); R(c, xa, eb - 1, lo + 20, 1, rgba('#ffffff', 0.5)); R(c, x0 - 4, eb - 1, 3, 2, D('#c8a640')); // landing plate and comb
    }
    c.restore();
    // slab of the floor above: fascia with a reveal, a dark soffit edge, a lit end
    R(c, s0, RT, s1 - s0, sh, vg(c, RT, RT + sh, [[0, '#a29a8e'], [0.6, '#968e82'], [1, '#8a8276']])); R(c, s0, RT + 14, s1 - s0, 1.5, 'rgba(0,0,16,0.2)'); R(c, s0, RT + 15.5, s1 - s0, 1, rgba('#ffffff', 0.16));
    R(c, s0, RT + sh - 5, s1 - s0, 5, '#5e584e'); R(c, s0, RT + sh - 5, s1 - s0, 1, rgba('#ffffff', 0.16)); R(c, s0, RT, 3, sh, rgba('#ffffff', 0.22)); R(c, s1 - 3, RT, 3, sh, 'rgba(0,0,16,0.2)');
    sign(c, 1800, RT + 40, 200, 24, '↑ 2F 여성 패션', 'navy', 12);
    // fashion: cubbies of folded knits, a rail of hangers, fitting rooms
    const f0 = 2460;
    R(c, f0, RT + 40, 280, 230, '#d8ccb8'); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const cx = f0 + 10 + k * 54, cy = RT + 50 + r * 55; R(c, cx, cy, 50, 50, '#efe8dc'); for (let s = 0; s < 3; s++) R(c, cx + 5, cy + 36 - s * 10, 40, 9, pickC2(r * 7 + k * 3 + s)); }
    R(c, f0 + 300, RT + 80, 300, 5, '#8a8e96'); for (const bx of [f0 + 302, f0 + 594]) R(c, bx, RT + 64, 4, 20, '#8a8e96'); for (let k = 0; k < 9; k++) garment(c, f0 + 328 + k * 31, RT + 84, 26, 92 + (k % 3) * 14, pickC2(k + 40), k % 2); // a wall rail of coats and shirts, side on
    for (let k = 0; k < 2; k++) { const dx = f0 + 606 + k * 104; R(c, dx, RF - 230, 96, 230, '#5a5450'); R(c, dx + 4, RF - 226, 88, 4, '#c8ccd4'); for (let f = 0; f < 6; f++) { R(c, dx + 6 + f * 14, RF - 220, 13, 214, f % 2 ? '#8a7a6a' : '#9a8a78'); R(c, dx + 6 + f * 14, RF - 220, 2, 214, rgba('#ffffff', 0.08)); } } // curtained fitting rooms on a rail
    sign(c, f0 + 616, RF - 262, 180, 22, '피팅룸', 'plum', 12);
    sign(c, f0 + 120, RT + 6, 220, 22, '패션 · 의류', 'plum', 12);
    // lift lobby at the far end
    const lx = 3290; R(c, lx, RF - 250, 150, 250, '#8a8e96'); R(c, lx + 10, RF - 236, 130, 236, '#b8bcc2'); R(c, lx + 74, RF - 236, 2, 236, '#6a6e76');
    R(c, lx + 40, RF - 272, 70, 18, '#1a1e28'); T(c, '▲ 1', lx + 75, RF - 263, 11, '#e8a040', 800); R(c, lx + 156, RF - 140, 12, 30, '#c8ccd4'); E(c, lx + 162, RF - 130, 3, 3, '#f0c060');
  },
  floor(c, RM, st, p, vx) {
        const rack = (x0, x1) => { const m = p((x0 + x1) / 2, 530); softShadow(c, m[0], m[1], (x1 - x0) * 0.6, 8, 0.25); for (const lx of [x0, x1 - 4]) floorBox(c, p, vx, lx, lx + 4, 514, 520, 0, 130, { front: '#8a8e96', top: '#8a8e96' }); floorBox(c, p, vx, x0, x1, 514, 520, 128, 3, { front: '#c8ccd4', top: '#c8ccd4' });
      for (let i = 0; i < Math.floor((x1 - x0 - 12) / 22); i++) { const q = p(x0 + 8 + i * 22, 517, 128); garment(c, q[0], q[1], 18 * q[2], 78 * q[2], pickC2(i + x0), 0); } };
    const form = (x, col) => { // headless dress form on a low plinth
      floorBox(c, p, vx, x - 30, x + 30, 506, 532, 0, 14, { front: '#d8d0c4', top: '#ece6dc', side: '#b8b0a4' });
      const b = p(x, 519, 14), t = p(x, 519, 120), s = b[2]; R(c, b[0] - 2 * s, t[1], 4 * s, b[1] - t[1], '#5a5450');
      const y0 = p(x, 519, 160)[1], y1 = p(x, 519, 92)[1];
      const X = b[0];
      c.fillStyle = col; c.beginPath(); c.moveTo(X - 8 * s, y0); c.quadraticCurveTo(X - 26 * s, y0 + 2 * s, X - 24 * s, y0 + 16 * s); c.quadraticCurveTo(X - 14 * s, y0 + 38 * s, X - 15 * s, y0 + 46 * s); c.quadraticCurveTo(X - 26 * s, y1 - 6 * s, X - 22 * s, y1);
      c.lineTo(X + 22 * s, y1); c.quadraticCurveTo(X + 26 * s, y1 - 6 * s, X + 15 * s, y0 + 46 * s); c.quadraticCurveTo(X + 14 * s, y0 + 38 * s, X + 24 * s, y0 + 16 * s); c.quadraticCurveTo(X + 26 * s, y0 + 2 * s, X + 8 * s, y0); c.closePath(); c.fill();
      R(c, X - 22 * s, y1 - 3 * s, 44 * s, 3 * s, 'rgba(0,0,16,0.15)'); R(c, X + 6 * s, y0 + 8 * s, 4 * s, y1 - y0 - 12 * s, rgba('#ffffff', 0.1));
      RR(c, X - 5 * s, y0 - 10 * s, 10 * s, 11 * s, 2, '#e8e0d4'); E(c, X, y0 - 11 * s, 7 * s, 2.5 * s, '#5a5450'); // neck cap
    };
    return [mat(c, p, rgba('#5a5450', 0.4)), { y: 534, draw: () => {
      const m0 = p(520, 534); softShadow(c, m0[0], m0[1], 110, 10, 0.3);
      floorBox(c, p, vx, 440, 640, 500, 534, 0, 86, { front: [[0, '#3a3e48'], [1, '#2a2e36']], top: '#e8e4dc', side: '#1e2228' }); // info desk
      { const a = p(440, 534, 0), b = p(640, 534, 0), sc = a[2]; R(c, a[0], a[1] - 70 * sc, b[0] - a[0], 2, '#c8a060'); R(c, a[0], a[1] - 8 * sc, b[0] - a[0], 8 * sc, '#1e2228'); T(c, 'INFORMATION', (a[0] + b[0]) / 2, a[1] - 54 * sc, 10, '#c8a060', 700); T(c, '안내', (a[0] + b[0]) / 2, a[1] - 34 * sc, 14, '#f2eee4', 800); }
      for (let k = 0; k < 3; k++) { const q = p(470 + k * 16, 512, 86); R(c, q[0], q[1] - 16, 12, 16, ['#e8c8c0', '#c8dce4', '#f0e4c8'][k]); } // leaflets
      { const q = p(590, 510, 86); R(c, q[0] + 10, q[1] - 12, 3, 12, '#c8a060'); E(c, q[0] + 11.5, q[1] - 14, 7, 5, '#3a6a4a'); } // small plant
      BRANDS.forEach(([, bg, ink], i) => { // display counters: a solid base in the brand colour, a glass case on top with the range inside
        const bx = 800 + i * 230, m = p(bx + 80, 534); softShadow(c, m[0], m[1], 110, 8, 0.2);
        floorBox(c, p, vx, bx, bx + 160, 500, 534, 0, 48, { front: [[0, bg], [1, okMix(bg, '#000010', 0.12)]], top: '#f6f4ee', side: okMix(bg, '#000010', 0.2) });
        const f = p(bx, 534, 0), g = p(bx + 160, 534, 0); R(c, f[0], f[1] - 26 * f[2], g[0] - f[0], 2, ink);
        for (let k = 0; k < 7; k++) { const q = p(bx + 16 + k * 20, 516, 50); RR(c, q[0], q[1] - 16 * q[2], 10 * q[2], 16 * q[2], 2, ['#c87a8a', '#f0e8e0', '#d8a878', '#2a2a30', ink][(k + i) % 5]); }
        floorBox(c, p, vx, bx, bx + 160, 500, 534, 48, 32, { front: rgba('#dceaf0', 0.22), top: rgba('#eef6f8', 0.35), side: rgba('#c8d8e0', 0.25) });
        const t0 = p(bx, 534, 80), t1 = p(bx + 160, 534, 80); R(c, t0[0], t0[1] - 1, t1[0] - t0[0], 2, '#c8ccd4'); R(c, f[0], t0[1], 2, f[1] - 48 * f[2] - t0[1], '#c8ccd4'); R(c, g[0] - 2, t1[1], 2, g[1] - 48 * g[2] - t1[1], '#c8ccd4');
      });
      form(2410, '#c8a888'); rack(2600, 2740); form(2850, '#3a3e52'); rack(2930, 3050);
    } }];
  },
};

// ================= 초아 연합병원 =================
ROOMS.hospital = room({
  name: '초아 연합병원', w: 2800, refl: 0.16, tile: 90, ceil: ['#7a8a8a', '#c8d4d2'], wall: ['#eef2f0', '#d4dcda'], dado: ['#5a9a92', '#3e7a72'], sideW: ['#9aaaa8', '#d0dad8'],
  floor: [[0, '#d8e0de'], [0.3, '#b8c4c2'], [1, '#5a6664']], lamps: lampsEvery(480, 2500, 300, 'panel'), lampCol: '#f0fffa',
  acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 620, id: 'treat', label: '접수하고 진료 받기' }, { x: 1240, id: 'rest', label: '대기실에서 쉬기' },
    { x: 1770, id: 'shopOpen', shop: 'pharm', label: '원내 약국' }, { x: 2300, id: 'clinic', label: '진료실 앞 둘러보기' }],
});
ROOM_ART.hospital = {
  wall(c, RM, st, p, vx) {
    glassEntrance(c, st, '#5a6470');
    [['접수', 430], ['수납', 600], ['제증명', 770]].forEach(([n, x]) => sign(c, x, RT + 30, 140, 26, n, 'teal', 13));
    { const h = RF - RT - 110; R(c, 418, RT + 108, 504, h + 2, 'rgba(0,0,16,0.2)'); R(c, 420, RT + 110, 500, h, vg(c, RT + 110, RF, [[0, '#d0b08a'], [0.6, '#c8a882'], [1, '#b0906a']])); for (let x = 445; x < 920; x += 25) { R(c, x, RT + 110, 1.5, h, 'rgba(60,40,20,0.18)'); R(c, x + 1.5, RT + 110, 1, h, rgba('#ffffff', 0.12)); } R(c, 416, RT + 104, 508, 8, '#a8885e'); R(c, 416, RT + 104, 508, 1.5, rgba('#ffffff', 0.25)); R(c, 416, RT + 112, 508, 3, 'rgba(0,0,16,0.2)'); R(c, 420, RF - 12, 500, 12, '#8a6a48'); } // wood panelling behind the desks, cap to floor
    R(c, 450, RT + 126, 120, 70, '#e8ecea'); for (let r = 0; r < 2; r++) { R(c, 452, RT + 160 + r * 34, 116, 3, '#a8b4b2'); for (let k = 0; k < 9; k++) R(c, 456 + k * 12, RT + 136 + r * 34, 9, 24, ['#3e7a72', '#e8e4dc', '#5a8ab8', '#d8c8a0'][(k + r) % 4]); } // file shelf
    R(c, 780, RT + 130, 110, 60, '#f4f6f4'); R(c, 784, RT + 134, 102, 52, '#dce6e4'); T(c, '진료 시간', 835, RT + 148, 10, '#3e7a72', 800); T(c, '평일 09:00 ~ 18:00', 835, RT + 166, 9, '#4a5a58', 600);
    R(c, 960, RT + 30, 170, 60, '#1a1e28'); T(c, '대기 번호', 1045, RT + 46, 11, '#9aa2b0', 600); T(c, String(100 + (Math.floor(st.minutes / 7) % 60)), 1045, RT + 72, 24, '#5ad0a0', 800); Lights.rect(960, RT + 30, 170, 60, '#5ad0a0', 0.08);
    // waiting area: a high window, a TV on an arm, notices
    streetWindow(c, st, 1180, 300, '#5a6470', RT + 30, 110);
    R(c, 1018, RT + 118, 134, 80, 'rgba(0,0,16,0.3)'); R(c, 1020, RT + 120, 130, 76, '#14161e'); R(c, 1022, RT + 120, 126, 1, rgba('#ffffff', 0.18)); R(c, 1024, RT + 124, 122, 66, vg(c, RT + 124, RT + 190, [[0, '#2a6a8a'], [1, '#1a4a6a']])); R(c, 1024, RT + 124, 122, 12, '#3e9a8a'); T(c, '건강 정보', 1085, RT + 130, 8, '#ffffff', 700); E(c, 1046, RT + 160, 10, 10, '#e85a5a'); for (let k = 0; k < 4; k++) R(c, 1064, RT + 148 + k * 8, 70 - k * 10, 3, rgba('#ffffff', 0.6)); Lights.rect(1024, RT + 124, 122, 66, '#8ac8e8', 0.06);
    plaque(c, 1182, RT + 162, 296, 66, [[0, '#f2f8f6'], [1, '#dce8e6']], '#a8bcb8', 2); T(c, '손 씻기 · 마스크 착용', 1330, RT + 182, 13, '#3e7a72', 800); T(c, '감염 예방에 함께해 주세요', 1330, RT + 206, 11, '#5a6a68', 600);
    // pharmacy window
    const ph = 1620; R(c, ph, RT + 50, 300, 250, '#c8d4d2'); R(c, ph + 10, RT + 60, 280, 190, '#f4f8f6');
    for (let r = 0; r < 4; r++) { const by = RT + 100 + r * 40; R(c, ph + 14, by, 272, 3, '#a8b8b6'); R(c, ph + 14, by + 3, 272, 2, 'rgba(0,0,16,0.12)');
      for (let k = 0, x = ph + 18; x < ph + 280; k++) { const t = hash01(r * 31 + k * 7), sd = r * 31 + k;
        if (t < 0.3) { const w = 10, h = 18; RR(c, x, by - h, w, h, 3, '#b8783a'); R(c, x + 2, by - h - 4, w - 4, 5, '#f4f4f0'); R(c, x + 1, by - h + 6, w - 2, 6, '#f4f0e4'); x += w + 3; } // amber bottle
        else { const w = 12 + (t * 10 | 0), h = 14 + (hash01(sd + 3) * 8 | 0), col = ['#3e9a6a', '#4a7ac8', '#d8423a', '#e8a040', '#8a5ac8'][(hash01(sd + 5) * 5) | 0]; R(c, x, by - h, w, h, '#f6f6f2'); R(c, x, by - h, w, 4, col); R(c, x + 2, by - h + 7, w - 4, 1, 'rgba(0,0,0,0.2)'); R(c, x + 2, by - h + 10, w - 6, 1, 'rgba(0,0,0,0.15)'); R(c, x + w - 1, by - h, 1, h, 'rgba(0,0,16,0.15)'); x += w + 2; } } }
    R(c, ph + 10, RT + 60, 280, 190, rgba('#c8e0e8', 0.2)); R(c, ph + 10, RT + 250, 280, 50, '#dce6e4'); RR(c, ph + 100, RT + 262, 100, 26, 3, '#2a3a3a'); T(c, '약 받는 곳', ph + 150, RT + 275, 11, '#e8f0ee', 700);
    sign(c, ph + 60, RT + 16, 180, 26, '원내 약국', 'green', 13);
    // clinic corridor: doors with name plates and a "in session" light
    [['내과', 1], ['정형외과', 0], ['영상의학과', 1]].forEach(([n, busy], i) => {
      const dx = 2010 + i * 210; panelDoor(c, dx + 8, RF - 232, 114, 232, '#e8eeec', { casing: '#c8d4d2', t: 8, kick: 1 });
      R(c, dx + 18, RF - 200, 40, 60, rgba('#c8dce4', 0.6)); plate(c, dx + 10, RF - 276, 110, n, '#2a3a3a', '#eef4f2', 11);
      RR(c, dx + 135, RF - 260, 44, 18, 3, busy ? '#c8302a' : '#3a4a4a'); T(c, busy ? '진료 중' : '대기', dx + 157, RF - 251, 9, '#f2f2ee', 700); if (busy) Lights.rect(dx + 135, RF - 260, 44, 18, '#ff6a5a', 0.2);
    });
  },
  floor(c, RM, st, p, vx) {
    const guide = (y, col, x1) => ({ y: 0, draw: () => quad(c, p(980, y), p(x1, y), p(x1, y + 6), p(980, y + 6), rgba(col, 0.55)) }); // coloured floor lines leading to each department
    return [mat(c, p, rgba('#3a4a4a', 0.35)), guide(598, '#3e9a6a', 2075), guide(608, '#e8a040', 2285), guide(618, '#4a7ac8', 2495), { y: 540, draw: () => {
      counterBox(c, p, vx, 420, 920, [[0, '#e8ecea'], [1, '#c4ccca']], '#f4f6f4', '#a8b4b2');
      { const f0 = p(423, 537, 60), f1 = p(917, 537, 68); R(c, f0[0], f1[1], f1[0] - f0[0], f0[1] - f1[1], '#5a9a92'); R(c, f0[0], f1[1], f1[0] - f0[0], 1, rgba('#ffffff', 0.3)); } // teal band, flush with the counter front
      for (const x of [480, 650, 820]) { const a = p(x, 504, 92), b = p(x + 56, 504, 92); R(c, a[0] + 24, a[1] - 10, 6, 10, '#3a3e46'); R(c, a[0] + 14, a[1] - 3, 26, 3, '#2a2e36'); R(c, a[0] + 14, a[1] - 3, 26, 1, rgba('#ffffff', 0.2)); R(c, a[0], a[1] - 44, b[0] - a[0], 34, '#3a3e46'); R(c, a[0] + 3, a[1] - 41, b[0] - a[0] - 6, 28, '#4a4e56'); E(c, (a[0] + b[0]) / 2, a[1] - 26, 4, 4, '#5a5e66'); } // monitor backs, the screens face the staff
      for (let row = 0; row < 2; row++) { // two rows of linked seats on a steel beam: backrest, seat, legs at the ends
        const y0 = 494 + row * 26, x0 = 1180 + row * 24, n = 6, sw = 46;
        for (const lx of [x0 + 6, x0 + n * sw - 10]) floorBox(c, p, vx, lx, lx + 4, y0 + 4, y0 + 18, 0, 26, { front: '#6a7078', top: '#6a7078' });
        floorBox(c, p, vx, x0, x0 + n * sw, y0 + 8, y0 + 14, 22, 4, { front: '#7a8088', top: '#8a9098' });
        for (let i = 0; i < n; i++) { const sx = x0 + i * sw + 2; floorBox(c, p, vx, sx, sx + sw - 4, y0, y0 + 4, 30, 34, { front: '#3e7a72', top: '#5a9a92' }); floorBox(c, p, vx, sx, sx + sw - 4, y0 + 4, y0 + 20, 26, 6, { front: '#2e5a54', top: '#5a9a92' }); }
      }
      floorBox(c, p, vx, 1540, 1580, 500, 524, 0, 120, { front: [[0, '#e8ecec'], [1, '#c8ccd0']], top: '#d8dcdc', side: '#a8acb0' }); floorBox(c, p, vx, 1544, 1576, 504, 516, 120, 34, { front: rgba('#a8d0e8', 0.7), top: '#c8e8f8' }); // water dispenser
      const w = p(1560, 524, 70); R(c, w[0] - 8 * w[2], w[1], 16 * w[2], 6 * w[2], '#5a6a7a');
      { const m = p(1770, 534); softShadow(c, m[0], m[1], 140, 10, 0.25); floorBox(c, p, vx, 1640, 1900, 504, 534, 0, 64, { front: [[0, '#5a9a92'], [1, '#3e7a72']], top: '#eef2f0', side: '#2e5a54' }); fronts(c, p, 1644, 1896, 534, 6, 58, 4, 1, '#d8e8e4'); { const k = p(1640, 534, 0), t = p(1900, 534, 5); R(c, k[0], t[1], t[0] - k[0], k[1] - t[1], '#24484a'); } const q = p(1700, 520, 64); R(c, q[0], q[1] - 10, 30, 10, '#f4f4f0'); R(c, q[0] + 4, q[1] - 14, 22, 4, '#e8e4dc'); } // pharmacy pickup counter, a paper bag on it
      { // wheelchair parked by the last door, side on and facing left: far wheel, sling seat and back, steel frame, near wheel with a push rim, caster, footplate, armrest
        const q = p(2582, 518, 0), s = q[2], X = u => q[0] + u * s, Y = v => q[1] - v * s, TW = Math.PI * 2;
        const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w * s; c.beginPath(); pts.forEach(([u, v], i) => i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v))); c.stroke(); };
        const wheel = (u, v, r, far) => { const cx = X(u), cy = Y(v);
          c.strokeStyle = far ? '#3a3e46' : '#1e2026'; c.lineWidth = 4.5 * s; c.beginPath(); c.arc(cx, cy, (r - 2) * s, 0, TW); c.stroke(); // tyre
          c.strokeStyle = far ? '#6a7078' : '#b8bec6'; c.lineWidth = 1.2 * s; c.beginPath(); c.arc(cx, cy, (r - 4.5) * s, 0, TW); c.stroke(); // rim
          c.strokeStyle = far ? '#5a6068' : '#8a9098'; c.lineWidth = 0.7 * s; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TW / 16; c.moveTo(cx + Math.cos(a) * 3 * s, cy + Math.sin(a) * 3 * s); c.lineTo(cx + Math.cos(a + 0.5) * (r - 5) * s, cy + Math.sin(a + 0.5) * (r - 5) * s); } c.stroke();
          if (!far) { c.strokeStyle = '#d0d4da'; c.lineWidth = 1.8 * s; c.beginPath(); c.arc(cx, cy, (r - 7.5) * s, 0, TW); c.stroke(); c.strokeStyle = rgba('#ffffff', 0.25); c.lineWidth = 1 * s; c.beginPath(); c.arc(cx, cy, (r + 0.6) * s, Math.PI * 1.1, Math.PI * 1.6); c.stroke(); } // push rim, a lit edge on the tyre
          E(c, cx, cy, 4 * s, 4 * s, far ? '#5a6068' : '#c8ccd2'); E(c, cx, cy, 1.6 * s, 1.6 * s, '#3a3e46'); };
        E(c, X(-12), q[1] + 1, 50 * s, 5 * s, 'rgba(0,0,16,0.22)');
        wheel(5, 33, 30, 1); E(c, X(-33), Y(10), 6 * s, 6 * s, '#2e3238'); line([[-31, 54], [10, 54], [15, 98]], '#6a7078', 2.2); // far side
        PG(c, [X(-40), Y(52), X(5), Y(52), X(10), Y(55), X(-35), Y(55)], '#2a4664'); PG(c, [X(4), Y(50), X(9), Y(96), X(17), Y(99), X(12), Y(53)], '#223c58'); R(c, X(-40), Y(52), 45 * s, 1, rgba('#ffffff', 0.2)); // sling seat and back
        line([[-48, 13], [-40, 50], [6, 50]], '#a8aeb6', 2.6); line([[6, 30], [6, 50], [10, 96], [21, 98]], '#a8aeb6', 2.6); line([[-38, 24], [6, 26]], '#a8aeb6', 2.2); line([[-37, 25], [-37, 16]], '#8a9098', 2.6); line([[6, 26], [22, 10]], '#8a9098', 1.8); // frame, caster post, anti-tip bar
        line([[-37, 16], [-39, 7]], '#8a9098', 1.6); E(c, X(-39), Y(7), 7 * s, 7 * s, '#2a2e36'); E(c, X(-39), Y(7), 2.5 * s, 2.5 * s, '#a8aeb6'); E(c, X(22), Y(9), 2 * s, 2 * s, '#2a2e36'); // caster
        R(c, X(-57), Y(15), 14 * s, 3 * s, '#3a3e46'); R(c, X(-57), Y(15), 14 * s, 1, rgba('#ffffff', 0.25)); // footplate
        wheel(0, 30, 30, 0);
        line([[-26, 52], [-26, 76]], '#a8aeb6', 2.2); line([[2, 52], [2, 76]], '#a8aeb6', 2.2); RR(c, X(-31), Y(80), 36 * s, 5 * s, 2 * s, '#2a2e36'); R(c, X(-29), Y(80), 32 * s, 1, rgba('#ffffff', 0.22)); // armrest
        line([[13, 97.5], [23, 98.5]], '#2a2e36', 4); // grip
      }
      floorBox(c, p, vx, 1940, 1980, 504, 524, 0, 4, { front: '#8a9098', top: '#a8aeb6' }); floorBox(c, p, vx, 1957, 1963, 512, 516, 4, 96, { front: '#a8aeb6', top: '#a8aeb6' }); floorBox(c, p, vx, 1948, 1972, 508, 520, 100, 30, { front: '#f4f6f6', top: '#ffffff', side: '#c8ccd0' }); { const q = p(1950, 520, 100); R(c, q[0] + 4, q[1] - 22, 16, 9, '#3e9a6a'); R(c, q[0] + 8, q[1] - 34, 8, 4, '#5a6068'); } // hand sanitiser on a stand
    } }];
  },
};

// ================= 들마루 식당 (한식) =================
ROOMS.korean = room({
  name: '들마루 식당', w: 1900, ceil: ['#4a4036', '#8a7a64'], wall: ['#e8dcc2', '#d0c0a0'], dado: ['#9a7650', '#7a5a3c'], dadoH: 150, planks: 26, paper: 'hanji', sideW: ['#8a7a64', '#b8a888'],
  floor: [[0, '#a89a84'], [0.3, '#8a7c68'], [1, '#423a30']], lamps: [{ x: 560, kind: 'flush' }, { x: 900, kind: 'flush' }, { x: 1300, kind: 'pendant' }, { x: 1560, kind: 'pendant' }], lampCol: '#fff0d8',
  acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 640, id: 'order', shop: 'korean', label: '자리 잡고 주문하기' }, { x: 940, id: 'order', shop: 'korean', label: '자리 잡고 주문하기' }, { x: 1440, id: 'order', shop: 'korean', label: '좌식 자리에서 주문하기' }],
});
ROOM_ART.korean = {
  wall(c, RM, st, p, vx) {
    glassEntrance(c, st, '#9aa0aa');
    plaque(c, 226, RT + 24, 112, 24, [[0, '#2a2e36'], [1, '#1c222a']], '#6a5038'); T(c, '영업 07:00 ~ 22:00', 282, RT + 36, 10, '#f2f2ee', 700); // hours over the door
    // menu placards: wooden frames, paper with a faint grain, the dish name top to bottom and its price
    SHOPS.korean.items.forEach((id, i) => { const mx = 404 + i * 92;
      plaque(c, mx, RT + 24, 76, 106, [[0, '#f4ead2'], [0.6, '#ece0c4'], [1, '#e0d2b2']], '#8a6440', 4);
      for (let k = 0; k < 12; k++) R(c, mx + 4 + hash01(i * 13 + k) * 66, RT + 30 + hash01(i * 7 + k) * 96, 3 + hash01(k) * 5, 0.8, 'rgba(120,90,50,0.12)');
      [...ITEMS[id].name].slice(0, 5).forEach((ch, k) => T(c, ch, mx + 38, RT + 40 + k * 16, 14, '#3a2a1e', 800)); R(c, mx + 22, RT + 114, 32, 1, 'rgba(90,60,30,0.3)'); T(c, ITEMS[id].price.toLocaleString('ko-KR'), mx + 38, RT + 122, 10, '#8a3a2e', 800); });
    plaque(c, 404, RT + 140, 352, 18, [[0, '#2a2e36'], [1, '#1c222a']], '#6a5038'); T(c, '공깃밥 · 반찬 리필 무료', 580, RT + 149, 11, '#f2e6cc', 700);
    // kitchen pass: a cased opening onto a tiled kitchen; hood with its light, a range with earthen pots on the boil, shelves, ladles, order slips
    const kx = 800, kw = 300, o0 = kx + 10, o1 = kx + kw - 10, oy = RT + 44, oh = 116;
    inset(c, o0, oy, o1 - o0, oh, [[0, '#f4f2ec'], [0.7, '#e2ded4'], [1, '#c8c2b4']], '#6a5038', { f: 7 });
    c.fillStyle = 'rgba(80,70,60,0.12)'; for (let y = oy + 8, r = 0; y < oy + oh; y += 10, r++) { c.fillRect(o0, y, o1 - o0, 1); for (let x = o0 + (r % 2) * 10; x < o1; x += 20) c.fillRect(x, y - 10, 1, 10); } // subway tile
    PG(c, [kx + 80, oy, kx + 220, oy, kx + 246, oy + 34, kx + 54, oy + 34], lin(c, kx + 54, 0, kx + 246, 0, [[0, '#8a8e96'], [0.45, '#c8ccd2'], [1, '#7a7e86']])); for (let x = kx + 70; x < kx + 232; x += 8) R(c, x, oy + 26, 4, 6, 'rgba(0,0,16,0.15)');
    R(c, kx + 54, oy + 34, 192, 4, '#6a6e76'); R(c, kx + 60, oy + 38, 180, 2, '#fff0c8'); Lights.rect(kx + 60, oy + 38, 180, 60, '#ffe8c0', 0.1); // hood, its lamp strip
    R(c, kx + 14, oy + 52, 50, 3, '#a8acb4'); R(c, kx + 14, oy + 55, 50, 2, 'rgba(0,0,16,0.2)'); for (let k = 0; k < 3; k++) { E(c, kx + 24 + k * 14, oy + 50, 6, 2, '#f4f2ee'); R(c, kx + 18 + k * 14, oy + 44, 12, 6, '#f4f2ee'); } // shelf of bowls
    for (let k = 0; k < 3; k++) { R(c, kx + 16 + k * 16, oy + 4, 12, 16, '#f8f4e8'); R(c, kx + 18 + k * 16, oy + 8, 8, 1, '#8a8478'); R(c, kx + 18 + k * 16, oy + 11, 6, 1, '#8a8478'); } R(c, kx + 14, oy + 3, 50, 2, '#5a5e66'); // order slips on their rail
    R(c, kx + 248, oy + 14, 40, 2, '#5a5e66'); for (let k = 0; k < 4; k++) { const lx = kx + 252 + k * 9; R(c, lx, oy + 16, 1.2, 18 + (k % 2) * 6, '#8a8e96'); E(c, lx, oy + 36 + (k % 2) * 6, 3.5, 2.4, '#8a8e96'); } // hanging ladles
    R(c, kx + 30, oy + 92, 240, 8, '#3a3a40'); R(c, kx + 30, oy + 100, 240, 16, lin(c, kx + 30, 0, kx + 270, 0, [[0, '#8a8e96'], [0.5, '#b8bcc4'], [1, '#7a7e86']])); for (let k = 0; k < 5; k++) E(c, kx + 50 + k * 50, oy + 108, 3, 3, '#2a2a30'); // range and its knobs
    for (const [px, col] of [[kx + 80, '#c8402a'], [kx + 128, '#b8783a']]) { PG(c, [px - 18, oy + 74, px + 18, oy + 74, px + 14, oy + 92, px - 14, oy + 92], '#4a2e22'); E(c, px, oy + 74, 18, 4, '#6a4030'); E(c, px, oy + 74, 15, 3, col); for (let k = 0; k < 4; k++) E(c, px - 8 + k * 5, oy + 74, 1.4, 1, rgba('#ffffff', 0.4)); Lights.glow(px, oy + 88, 22, '#ff8040', 0.12); } // earthen pots on the boil
    R(c, kx + 168, oy + 58, 44, 34, lin(c, kx + 168, 0, kx + 212, 0, [[0, '#9aa0a8'], [0.4, '#d8dce2'], [1, '#8a9098']])); E(c, kx + 190, oy + 58, 22, 4, '#c8ccd2'); R(c, kx + 186, oy + 50, 8, 5, '#5a5e66'); // stock pot
    RR(c, kx + 226, oy + 66, 30, 26, 8, '#f2f0ec'); R(c, kx + 226, oy + 66, 30, 6, '#3a3a40'); R(c, kx + 234, oy + 78, 14, 6, '#c8302a'); // rice cooker
    for (let k = 0; k < 3; k++) { c.strokeStyle = rgba('#ffffff', 0.28); c.lineWidth = 2.5; c.beginPath(); const sx = kx + 72 + k * 22; c.moveTo(sx, oy + 70); c.bezierCurveTo(sx - 8, oy + 56, sx + 8, oy + 50, sx, oy + 38); c.stroke(); }
    R(c, kx - 4, oy + oh + 6, kw + 8, 8, lin(c, kx, 0, kx + kw, 0, [[0, '#a8acb4'], [0.5, '#d8dce2'], [1, '#9aa0a8']])); R(c, kx - 4, oy + oh + 6, kw + 8, 1.5, rgba('#ffffff', 0.4)); R(c, kx - 4, oy + oh + 14, kw + 8, 3, 'rgba(0,0,16,0.25)'); // steel ledge on the wainscot cap
    for (let k = 0; k < 5; k++) { const bx = kx + 150 + k * 28; E(c, bx, oy + oh + 5, 11, 3.5, '#f0ece4'); E(c, bx, oy + oh + 3, 8, 2.4, ['#c8402a', '#5a7a3a', '#a87a3a', '#d8b860', '#c8402a'][k]); } // side dishes waiting
    plate(c, kx + 100, RT + 12, 100, '주방', '#1c222a', '#f2f2ee', 11);
    // window onto the street with a TV hung from the ceiling over it
    streetWindow(c, st, 1132, 146, '#6a5038', RT + 70, 86);
    R(c, 1205, 0, 6, RT + 4, '#2a2a30'); R(c, 1196, RT, 24, 6, '#2a2a30'); RR(c, 1150, RT + 6, 116, 56, 3, '#18161e'); R(c, 1153, RT + 8, 110, 1, rgba('#ffffff', 0.15)); R(c, 1154, RT + 10, 108, 48, vg(c, RT + 10, RT + 58, [[0, '#6a8aa8'], [0.6, '#4a6a88'], [1, '#3a5a78']])); R(c, 1154, RT + 10, 108, 14, rgba('#ffffff', 0.05)); Lights.rect(1154, RT + 10, 108, 48, '#8ab8e8', 0.05); E(c, 1208, RT + 66, 40, 4, 'rgba(0,0,16,0.12)');
    // room for sitting on the floor: a beam and posts framing lattice sliding doors behind the raised platform
    const r0 = 1300, r1 = 1720, ly = RT + 58, lh = RF - RT - 118;
    R(c, r0 - 2, RT + 36, r1 - r0 + 4, RF - RT - 36, '#5a3a24');
    R(c, r0 - 14, RT + 32, r1 - r0 + 28, 18, lin(c, 0, RT + 32, 0, RT + 50, [[0, '#8a6440'], [1, '#5a3c24']])); R(c, r0 - 14, RT + 32, r1 - r0 + 28, 1.5, rgba('#ffffff', 0.22)); R(c, r0 - 14, RT + 50, r1 - r0 + 28, 3, 'rgba(0,0,16,0.3)'); // lintel beam
    for (const px of [r0 - 12, r1 - 2]) { R(c, px, RT + 50, 14, RF - RT - 50, lin(c, px, 0, px + 14, 0, [[0, '#8a6440'], [0.4, '#7a5434'], [1, '#4a3020']])); R(c, px, RT + 50, 1.5, RF - RT - 50, rgba('#ffffff', 0.18)); } // posts
    for (let k = 0; k < 3; k++) { const dx = r0 + 10 + k * ((r1 - r0 - 20) / 3), dw = (r1 - r0 - 20) / 3 - 8;
      inset(c, dx, ly, dw, lh, [[0, '#f8f0dc'], [0.6, '#f0e6cc'], [1, '#e2d4b4']], '#7a5434', { f: 4 });
      for (let gx = 1; gx < 4; gx++) { const x = dx + dw * gx / 4; R(c, x - 1, ly, 2.5, lh, '#8a6440'); R(c, x - 1, ly, 1, lh, rgba('#ffffff', 0.25)); }
      for (let gy = ly + 28; gy < ly + lh; gy += 28) { R(c, dx, gy - 1, dw, 2.5, '#8a6440'); R(c, dx, gy - 1, dw, 1, rgba('#ffffff', 0.25)); }
      R(c, dx + dw - 14, ly + lh * 0.5, 6, 18, 'rgba(60,30,10,0.35)'); Lights.rect(dx, ly, dw, lh, '#ffe8c0', 0.08); }
  },
  floor(c, RM, st, p, vx) {
    const wood = { front: '#8a6440', top: '#b88a5a', side: '#6a4a30' }, oak = { front: [[0, '#a8805a'], [1, '#86603e']], top: '#c49a6c', side: '#6a4a30' };
    const setK = (x0, x1) => { // spoon box, tissues, steel cups, a water bottle
      const a = p(x0 + 14, 508, 70), sc = a[2]; R(c, a[0], a[1] - 12 * sc, 22 * sc, 12 * sc, '#b8bcc4'); R(c, a[0], a[1] - 14 * sc, 22 * sc, 3 * sc, '#d8dce2'); R(c, a[0] + 2, a[1] - 7 * sc, 18 * sc, 1, 'rgba(0,0,0,0.2)');
      const b = p(x0 + 42, 506, 70); R(c, b[0], b[1] - 9 * sc, 18 * sc, 9 * sc, '#f4f2ee'); E(c, b[0] + 9 * sc, b[1] - 10 * sc, 4 * sc, 2 * sc, '#ffffff');
      for (const k of [0, 1]) { const q = p(x0 + 66 + k * 14, 520, 70); R(c, q[0], q[1] - 10 * sc, 8 * sc, 10 * sc, '#c8ccd4'); R(c, q[0] + 1, q[1] - 9 * sc, 2, 8 * sc, rgba('#ffffff', 0.5)); }
      const w = p(x1 - 18, 510, 70); R(c, w[0], w[1] - 20 * sc, 9 * sc, 20 * sc, rgba('#c8e0f0', 0.7)); R(c, w[0] + 2 * sc, w[1] - 24 * sc, 5 * sc, 4 * sc, '#4a8ac8');
    };
    return [mat(c, p, rgba('#3a3a40', 0.4)), { y: 534, draw: () => {
      for (const tx of [560, 860, 1060]) tableSet(c, p, vx, tx, tx + 110, wood, '#4a4e56', '#9a6a42', { slats: 1, wood: 1, set: setK });
      // water dispenser: hot and cold taps over a grilled drip tray, a cup tube on the side, the bottle on top
      { const m = p(780, 526); softShadow(c, m[0], m[1], 30, 6, 0.3);
        floorBox(c, p, vx, 760, 800, 500, 526, 0, 112, { front: [[0, '#f2f4f4'], [0.6, '#dfe3e4'], [1, '#c4c8cc']], top: '#e8eaec', side: '#aeb2b8' });
        const f = p(760, 526, 0), sc = f[2], X = x => f[0] + x * sc, Y = z => f[1] - z * sc;
        R(c, X(4), Y(104), 32 * sc, 16 * sc, '#3a4250'); R(c, X(8), Y(99), 10 * sc, 4 * sc, '#c8302a'); R(c, X(22), Y(99), 10 * sc, 4 * sc, '#4a8ac8'); // control panel
        R(c, X(6), Y(84), 28 * sc, 30 * sc, '#8a9098'); R(c, X(8), Y(82), 24 * sc, 26 * sc, '#3a3e46'); // tap recess
        R(c, X(12), Y(82), 3 * sc, 6 * sc, '#c8302a'); R(c, X(25), Y(82), 3 * sc, 6 * sc, '#4a8ac8');
        R(c, X(8), Y(58), 24 * sc, 3 * sc, '#5a6068'); for (let k = 0; k < 5; k++) R(c, X(10 + k * 5), Y(58), 1, 3 * sc, '#2a2e36'); // drip grille
        R(c, X(38), Y(92), 6 * sc, 40 * sc, rgba('#e8eef0', 0.8)); R(c, X(38), Y(92), 6 * sc, 3 * sc, '#a8b4c0'); // cup tube
        R(c, X(6), Y(30), 28 * sc, 1.5, 'rgba(0,0,0,0.12)');
        const t = p(764, 512, 112); RR(c, t[0], t[1] - 38 * sc, 32 * sc, 38 * sc, 6, rgba('#a8d0e8', 0.6)); R(c, t[0] + 4, t[1] - 34 * sc, 4 * sc, 30 * sc, rgba('#ffffff', 0.35)); for (const yy of [12, 24]) R(c, t[0], t[1] - yy * sc, 32 * sc, 1.5, rgba('#6a9ab8', 0.5)); }
      // raised floor: planks, a darker nosing, a stone step where the shoes come off
      floorBox(c, p, vx, 1290, 1730, 478, 540, 0, 30, oak);
      for (let k = 1; k < 8; k++) { const y = 478 + k * 7.7, a = p(1292, y, 30), b = p(1728, y, 30); R(c, a[0], a[1], b[0] - a[0], 1, 'rgba(60,30,10,0.18)'); }
      { const a = p(1290, 540, 30), b = p(1730, 540, 30); R(c, a[0], a[1], b[0] - a[0], 5, '#6a4628'); R(c, a[0], a[1], b[0] - a[0], 1.2, rgba('#ffffff', 0.25)); }
      floorBox(c, p, vx, 1300, 1720, 540, 556, 0, 10, { front: '#8a8a84', top: '#a8a8a0', side: '#6a6a64' });
      for (const tx of [1340, 1540]) { // low tables on the raised floor: legs, a thick top, cushions either side
        for (const [lx, ly] of [[tx + 8, 496], [tx + 136, 496], [tx + 8, 520], [tx + 136, 520]]) floorBox(c, p, vx, lx, lx + 6, ly, ly + 6, 30, 26, { front: '#3a2414', top: '#3a2414', flat: 1 });
        floorBox(c, p, vx, tx, tx + 150, 492, 528, 56, 7, { front: '#5a3a24', top: '#7a5434', side: '#4a2e1c' });
        for (let k = 1; k < 5; k++) { const y = 492 + k * 7, a = p(tx + 4, y, 63), b = p(tx + 146, y, 63); R(c, a[0], a[1], b[0] - a[0], 0.8, 'rgba(30,15,5,0.18)'); }
        for (const k of [0, 1, 2, 3]) { const q = p(tx + 24 + k * 34, 506 + (k % 2) * 8, 63); E(c, q[0], q[1], 9, 3.5, '#f0ece4'); E(c, q[0], q[1] - 1, 6, 2, ['#c8402a', '#5a7a3a', '#a87a3a', '#d8b860'][k]); }
        for (const cx of [tx + 18, tx + 92]) { floorBox(c, p, vx, cx, cx + 42, 530, 540, 30, 5, { front: '#7a2e2e', top: '#a84444', side: '#5a2020' }); const a = p(cx + 3, 532, 35), b = p(cx + 39, 538, 35); quad(c, a, [b[0], a[1]], b, [a[0], b[1]], 'rgba(0,0,0,0)'); R(c, a[0], a[1], b[0] - a[0], 1, rgba('#e8c8a0', 0.5)); R(c, a[0], b[1], b[0] - a[0], 1, rgba('#e8c8a0', 0.5)); }
      }
      for (const [sx, col] of [[1320, '#2a2a30'], [1366, '#6a4a3a'], [1590, '#e8e4dc'], [1640, '#2a3a5a']]) for (const d of [0, 14]) { const q = p(sx + d, 548, 10), sc = q[2]; RR(c, q[0] - 5 * sc, q[1] - 7 * sc, 10 * sc, 13 * sc, 4, col); E(c, q[0], q[1] - 3 * sc, 3.2 * sc, 3.4 * sc, okMix(col, '#000010', 0.5)); R(c, q[0] - 4 * sc, q[1] - 7 * sc, 8 * sc, 1.2, rgba('#ffffff', 0.2)); } // pairs of shoes on the step
    } }];
  },
};

// ================= 초아 키친 (양식) =================
ROOMS.western = room({
  name: '초아 키친', w: 1800, refl: 0.06, ceil: ['#1e2420', '#3e463e'], wall: ['#3e5a4c', '#2e463a'], dado: ['#5e4230', '#3e2a1e'], dadoH: 150, panels: 96, paper: 'stripe', sideW: ['#2a3a32', '#46584c'],
  floor: [[0, '#7a5a42'], [0.3, '#5e4432'], [1, '#2a1e16']], lamps: [{ x: 560, kind: 'pendant' }, { x: 820, kind: 'pendant' }, { x: 1240, kind: 'pendant' }, { x: 1460, kind: 'pendant' }], lampCol: '#ffcf90',
  acts: [{ x: 282, id: 'exit', label: '나가기' }, { x: 620, id: 'order', shop: 'western', label: '자리 잡고 주문하기' }, { x: 1300, id: 'order', shop: 'western', label: '창가 자리에서 주문하기' }],
});
ROOM_ART.western = {
  wall(c, RM, st, p, vx) {
    glassEntrance(c, st, '#1e2c26');
    R(c, RM.side, RT + 30, RM.w - 2 * RM.side, 3, '#6a5030'); R(c, RM.side, RT + 30, RM.w - 2 * RM.side, 1, rgba('#ffffff', 0.15)); R(c, RM.side, RT + 33, RM.w - 2 * RM.side, 2, 'rgba(0,0,16,0.25)'); // picture rail
    for (const [fx, fy, fw, fh, k] of [[404, RT + 56, 84, 100, 0], [512, RT + 72, 64, 70, 1]]) { // landscapes in gilt frames, a brass picture light over each
      plaque(c, fx, fy, fw, fh, k ? [[0, '#8a6a5a'], [0.5, '#d8a878'], [1, '#6a5a48']] : [[0, '#6a7a8a'], [0.6, '#c8a878'], [1, '#5a6a4a']], '#a8844a', 6);
      R(c, fx + 2, fy + 2, fw - 4, fh - 4, 'rgba(0,0,0,0)'); PG(c, [fx, fy + fh * 0.7, fx + fw * 0.4, fy + fh * 0.5, fx + fw, fy + fh * 0.66, fx + fw, fy + fh, fx, fy + fh], k ? 'rgba(70,50,40,0.45)' : 'rgba(50,70,50,0.45)');
      R(c, fx + fw / 2 - 1, fy - 18, 2, 10, '#8a6a3a'); R(c, fx + fw / 2 - 16, fy - 10, 32, 5, '#a8844a'); Lights.rect(fx, fy - 4, fw, fh * 0.6, '#ffcf90', 0.06); }
    for (const sx of [590, 1236]) { R(c, sx - 4, RT + 120, 8, 14, '#8a6a3a'); PG(c, [sx - 10, RT + 104, sx + 10, RT + 104, sx + 6, RT + 120, sx - 6, RT + 120], '#e8d4a8'); Lights.glow(sx, RT + 108, 50, '#ffcf90', 0.16); } // sconces
    // wine wall: a lattice of cells, bottle ends facing out
    const wx = 620, ww = 200; inset(c, wx + 6, RT + 44, ww - 12, RF - RT - 64, [[0, '#1a120b'], [0.5, '#24180f'], [1, '#2e1f14']], '#4a3222', { f: 8 }); R(c, wx - 2, RF - 12, ww + 4, 12, '#2a1c12'); // floor-standing wine cabinet on a plinth
    for (let r = 0; r < 6; r++) { const by = RT + 96 + r * 37; R(c, wx + 6, by, ww - 12, 5, '#6a4a30'); R(c, wx + 6, by + 5, ww - 12, 2, 'rgba(0,0,0,0.4)'); // shelf
      for (let k = 0; k < 9; k++) { if (hash01(r * 13 + k) < 0.12) continue; const bx = wx + 14 + k * 20, col = ['#1e2a1e', '#3a1418', '#2a2416', '#d8d0b0'][(r * 3 + k) % 4], lab = ['#e8dcc0', '#c8a040', '#f0ece4'][(r + k) % 3];
        RR(c, bx, by - 22, 12, 22, 3, col); R(c, bx + 4, by - 30, 4, 9, col); R(c, bx + 3.5, by - 32, 5, 3, ['#8a2a2a', '#c8a040', '#2a2a30'][k % 3]); R(c, bx + 1, by - 15, 10, 7, lab); R(c, bx + 2, by - 20, 2, 14, rgba('#ffffff', 0.12)); } }
    T(c, 'WINE', wx + ww / 2, RT + 48, 11, '#c8a878', 800); Lights.rect(wx + 6, RT + 36, ww - 12, 208, '#ffcf90', 0.05);
    // open kitchen: tiled back, a pass with heat lamps, pans hanging
    const kx = 880, kw = 340, oy = RT + 44, oh = 118;
    inset(c, kx, oy, kw, oh, [[0, '#f0ede6'], [0.7, '#dcd8ce'], [1, '#bcb6a8']], '#3a2a1e', { f: 8 });
    c.fillStyle = 'rgba(60,50,40,0.1)'; for (let y = oy + 12; y < oy + oh; y += 12) c.fillRect(kx, y, kw, 1); for (let x = kx + 12; x < kx + kw; x += 24) c.fillRect(x, oy, 1, oh); // square tile
    R(c, kx + 20, oy + 6, kw - 40, 3, '#5a5e66'); R(c, kx + 20, oy + 9, kw - 40, 1.5, 'rgba(0,0,16,0.25)');
    for (let k = 0; k < 6; k++) { const hx = kx + 40 + k * 50, d = (k % 2) * 8; R(c, hx, oy + 9, 1.5, 12 + d, '#5a5e66'); R(c, hx - 1.5, oy + 20 + d, 4, 10, '#2a2a30'); E(c, hx, oy + 40 + d, 12, 12, '#2e2e34'); E(c, hx - 3, oy + 36 + d, 6, 5, rgba('#ffffff', 0.08)); E(c, hx, oy + 40 + d, 9, 9, '#3a3a42'); } // pans hanging from a rail
    R(c, kx + 24, oy + 82, kw - 48, 36, lin(c, kx + 24, 0, kx + kw - 24, 0, [[0, '#7a7e86'], [0.5, '#b8bcc4'], [1, '#7a7e86']])); R(c, kx + 24, oy + 82, kw - 48, 2, rgba('#ffffff', 0.4)); for (let k = 0; k < 4; k++) { R(c, kx + 44 + k * 68, oy + 92, 46, 20, '#26262c'); R(c, kx + 48 + k * 68, oy + 96, 38, 8, rgba('#ff9a50', 0.12)); R(c, kx + 52 + k * 68, oy + 89, 30, 2, '#c8ccd4'); } // range, oven doors with handles
    for (const [k, pan] of [[0, 1], [1, 0], [2, 1]]) { const px = kx + 70 + k * 80; R(c, px - 20, oy + 74, 40, 8, '#26262c'); E(c, px, oy + 74, 20, 3, '#3a3a40'); R(c, px + 20, oy + 76, 22, 3, '#26262c'); if (pan) { E(c, px, oy + 74, 14, 2, '#c8903a'); Lights.glow(px, oy + 80, 26, '#ff8a40', 0.16); } } // pans on the burners
    R(c, kx - 6, oy + oh + 8, kw + 12, 8, lin(c, kx, 0, kx + kw, 0, [[0, '#a8acb4'], [0.5, '#d8dce2'], [1, '#9aa0a8']])); R(c, kx - 6, oy + oh + 8, kw + 12, 1.5, rgba('#ffffff', 0.4)); R(c, kx - 6, oy + oh + 16, kw + 12, 3, 'rgba(0,0,16,0.3)'); // the pass on the panelling cap
    for (let k = 0; k < 3; k++) { const px = kx + 70 + k * 100; E(c, px, oy + oh + 7, 18, 5, '#f4f0e8'); E(c, px, oy + oh + 4, 10, 3, ['#c8903a', '#e8dcb8', '#6a3a2a'][k]); Lights.glow(px, oy + oh - 10, 40, '#ffa050', 0.16); } R(c, kx + 20, oy + oh - 30, kw - 40, 4, '#3a3a40'); R(c, kx + 24, oy + oh - 26, kw - 48, 2, rgba('#ffb060', 0.6)); // plates under the heat lamp bar
    // chalkboard and the window booths
    plaque(c, 1254, RT + 44, 142, 102, [[0, '#262a24'], [1, '#1a1e1a']], '#6a4a30', 5); T(c, '오늘의 추천', 1325, RT + 60, 13, '#e8e0c8', 800); R(c, 1270, RT + 70, 110, 1, rgba('#e8e0c8', 0.3));
    SHOPS.western.items.forEach((id, i) => { T(c, ITEMS[id].name, 1268, RT + 86 + i * 20, 11, '#d8d0b8', 600, 'left'); T(c, (ITEMS[id].price / 1000) + 'k', 1384, RT + 86 + i * 20, 11, '#e8c070', 700, 'right'); });
    streetWindow(c, st, 1424, 212, '#1e2c26', RT + 44, 112);
  },
  floor(c, RM, st, p, vx) {
    const cloth = { front: '#ece8e0', top: '#f6f2ea', side: '#d0ccc4' };
    const setW = (x0, x1) => { // a candle in a glass, two wine glasses, folded napkins
      const q = p((x0 + x1) / 2, 514, 70), sc = q[2]; R(c, q[0] - 5 * sc, q[1] - 12 * sc, 10 * sc, 12 * sc, rgba('#e8d8b0', 0.5)); R(c, q[0] - 2.5 * sc, q[1] - 10 * sc, 5 * sc, 8 * sc, '#f4ecd8'); E(c, q[0], q[1] - 13 * sc, 1.6 * sc, 3.4 * sc, '#ffd890'); Lights.glow(q[0], q[1] - 13 * sc, 34, '#ffc870', 0.32);
      for (const gx of [x0 + 18, x1 - 24]) { const g = p(gx, 506, 70); R(c, g[0] + 2.5 * sc, g[1] - 8 * sc, 1, 8 * sc, rgba('#ffffff', 0.7)); PG(c, [g[0], g[1] - 8 * sc, g[0] + 6 * sc, g[1] - 8 * sc, g[0] + 6.5 * sc, g[1] - 16 * sc, g[0] - 0.5 * sc, g[1] - 16 * sc], rgba('#e8f0f4', 0.55)); R(c, g[0], g[1] - 12 * sc, 6 * sc, 4 * sc, rgba('#7a1a24', 0.6)); }
      for (const nx of [x0 + 30, x1 - 44]) { const n = p(nx, 524, 70); PG(c, [n[0], n[1], n[0] + 14 * sc, n[1], n[0] + 10 * sc, n[1] - 6 * sc, n[0] + 4 * sc, n[1] - 6 * sc], '#8a2a24'); }
    };
    return [mat(c, p, rgba('#2a1e16', 0.5)), { y: 534, draw: () => {
      for (const tx of [520, 720]) tableSet(c, p, vx, tx, tx + 110, cloth, '#2a1e16', '#4a2e20', { cloth: '#f2eee6', cushion: '#6a2a24', set: setW });
      // banquette along the window: a wooden plinth, buttoned leather back in channels, a seat cushion per place, a wood cap
      { const x0 = 1180, x1 = 1640, m = p((x0 + x1) / 2, 510); softShadow(c, m[0], m[1], 260, 10, 0.3);
        floorBox(c, p, vx, x0, x1, 478, 512, 0, 14, { front: '#3a2418', top: '#3a2418', side: '#2a1810' });
        floorBox(c, p, vx, x0, x1, 478, 490, 14, 86, { front: [[0, '#7a3430'], [1, '#5a201c']], top: '#4a2418', side: '#3a1612' });
        const a = p(x0, 490, 14), b = p(x1, 490, 100), sc = a[2];
        for (let x = a[0] + 23 * sc; x < b[0] - 4; x += 23 * sc) { R(c, x, b[1] + 4, 1.4, a[1] - b[1] - 8, 'rgba(0,0,0,0.28)'); R(c, x + 1.4, b[1] + 4, 1, a[1] - b[1] - 8, rgba('#ffffff', 0.1)); }
        for (let r = 0; r < 3; r++) for (let x = a[0] + 11.5 * sc; x < b[0]; x += 23 * sc) { const y = b[1] + 18 + r * 20; E(c, x, y, 2, 2, '#3a1210'); E(c, x - 0.5, y - 0.6, 0.9, 0.9, rgba('#ffffff', 0.25)); }
        floorBox(c, p, vx, x0 - 4, x1 + 4, 476, 492, 100, 6, { front: '#4a2e1e', top: '#6a4430', side: '#3a2418' });
        for (let k = 0; k < 6; k++) { const sx = x0 + k * (x1 - x0) / 6; floorBox(c, p, vx, sx + 2, sx + (x1 - x0) / 6 - 2, 490, 512, 14, 26, { front: [[0, '#8a3a34'], [1, '#6a2620']], top: '#8a3e36', side: '#4a1a16' }); }
      }
      for (const tx of [1240, 1450]) { // pedestal tables at the banquette with chairs on our side
        const m = p(tx + 60, 530); softShadow(c, m[0], m[1], 80, 8, 0.3);
        floorBox(c, p, vx, tx + 40, tx + 80, 516, 528, 0, 4, { front: '#2a1e16', top: '#3a2a20', flat: 1 }); floorBox(c, p, vx, tx + 56, tx + 64, 518, 524, 4, 60, { front: '#2a1e16', top: '#2a1e16', flat: 1 });
        floorBox(c, p, vx, tx, tx + 120, 506, 530, 50, 20, { front: '#f2eee6', top: '#f6f2ea', side: '#d8d2c8' }); floorBox(c, p, vx, tx, tx + 120, 506, 530, 64, 6, cloth);
        setW(tx, tx + 120); chairBack(c, p, vx, tx + 44, 534, '#4a2e20', { cushion: '#6a2a24' });
      }
      pottedPlant(c, p, vx, 1110, 522, 1.1, '#a89a84'); pottedPlant(c, p, vx, 1612, 530, 1, '#a89a84');
    } }];
  },
};

// ================= 골든 슬롯 라운지 (카지노 실내) =================
ROOMS.casino = room({
  name: '골든 슬롯 라운지', w: 1850, refl: 0.14, tile: 84,
  ceil: ['#140d1c', '#261830'], wall: ['#2b1a34', '#1d1126'], dado: ['#462436', '#2e1624'], dadoH: 132, panels: 104, paper: 'stripe', sideW: ['#1c1126', '#321e3c'],
  floor: [[0, '#5a2232'], [0.35, '#401624'], [1, '#1c0a12']],
  lamps: [{ x: 480, kind: 'pendant' }, { x: 760, kind: 'pendant' }, { x: 1120, kind: 'pendant' }, { x: 1460, kind: 'pendant' }], lampCol: '#ffd088',
  blocks: [{ x0: 500, x1: 900, y1: 572 }],
  acts: [
    { x: 282, id: 'exit', label: '나가기' },
    { x: 700, id: 'bunny', label: '바니걸 딜러와 이야기 · 게임' },
    { x: 1160, id: 'slot', label: '슬롯머신 돌리기' },
    { x: 1480, id: 'slot', label: '슬롯머신 돌리기' },
  ],
});
ROOM_ART.casino = {
  wall(c, RM, st, p, vx) {
    glassEntrance(c, st, '#462c3a');
    // Ornate matte gold molding band along top wall
    R(c, RM.side, RT + 24, RM.w - 2 * RM.side, 4, '#c89e4c');
    R(c, RM.side, RT + 28, RM.w - 2 * RM.side, 2, 'rgba(0,0,16,0.35)');
    // Main illuminated marquee plaque behind the VIP bunny-girl counter
    plaque(c, 480, RT + 48, 440, 86, [[0, '#22142c'], [0.5, '#190e22'], [1, '#120a18']], '#c89e4c', 4);
    T(c, '★ GOLDEN SLOT LOUNGE ★', 700, RT + 78, 19, '#f2cf78', 800);
    T(c, 'VIP DICE · ROULETTE · 777 JACKPOT', 700, RT + 108, 11, '#d8c298', 600);
    Lights.rect(484, RT + 52, 432, 78, '#f0be64', 0.12);
    // Back bar bottle display behind the VIP counter
    R(c, 504, RT + 150, 392, 108, '#1a1022');
    R(c, 504, RT + 150, 392, 3, '#c89e4c');
    for (let r = 0; r < 2; r++) {
      const sy = RT + 202 + r * 46;
      R(c, 512, sy, 376, 4, '#6e4e38');
      Lights.rect(512, sy - 28, 376, 26, '#ffd280', 0.08);
      for (let k = 0; k < 16; k++) {
        const bx = 524 + k * 22.5, bh = 18 + (k % 3) * 5;
        const col = ['#3c6a58', '#8a3236', '#c88c38', '#42527a', '#6e3a5c'][(k + r * 2) % 5];
        RR(c, bx, sy - bh, 11, bh, 2, col);
        R(c, bx + 3.5, sy - bh - 6, 4, 6, col);
        R(c, bx + 2, sy - bh + 5, 7, 5, '#ede4d0');
      }
    }
    // Wall sconces & decorative framed card-suit medallions
    for (const sx of [424, 960, 1660]) {
      R(c, sx - 4, RT + 114, 8, 16, '#b88e42');
      PG(c, [sx - 12, RT + 94, sx + 12, RT + 94, sx + 7, RT + 114, sx - 7, RT + 114], '#f2ddb0');
      Lights.glow(sx, RT + 102, 60, '#ffd080', 0.2);
    }
    // Jackpot ticker board above the slot machine row
    plaque(c, 1040, RT + 48, 560, 56, [[0, '#181020'], [1, '#100a16']], '#c89e4c', 4);
    T(c, 'TODAY JACKPOT', 1170, RT + 76, 12, '#d8c298', 700);
    T(c, '₩ 55,000,000', 1430, RT + 76, 20, '#ffd870', 900);
    Lights.rect(1044, RT + 52, 552, 48, '#ffd070', 0.10);
    // Decorative framed velvet wall panels behind slots
    for (let k = 0; k < 4; k++) {
      const px = 1044 + k * 144;
      plaque(c, px, RT + 124, 124, 128, [[0, '#3a1b2e'], [1, '#26101e']], '#967238', 3);
      T(c, ['♠', '♥', '♦', '♣'][k], px + 62, RT + 188, 36, k === 1 || k === 2 ? 'rgba(218,90,96,0.28)' : 'rgba(240,210,130,0.22)', 800);
    }
  },
  floor(c, RM, st, p, vx) {
    const slotMachine = (x0, seed) => {
      const x1 = x0 + 106, m = p((x0 + x1) / 2, 538);
      softShadow(c, m[0], m[1], 76, 12, 0.38);
      // Cabinet base + body + marquee crown
      floorBox(c, p, vx, x0, x1, 496, 536, 0, 54, { front: [[0, '#30203a'], [1, '#1c1224']], top: '#4a3254', side: '#180e20' });
      floorBox(c, p, vx, x0 + 4, x1 - 4, 498, 534, 54, 86, { front: [[0, '#442648'], [1, '#2a1630']], top: '#c89e4c', side: '#201026' });
      const f = p(x0 + 4, 534, 54), f1 = p(x1 - 4, 534, 140), sc = f[2];
      const fw = f1[0] - f[0], fh = f[1] - f1[1];
      // Gold bezel + glowing 3-reel display
      R(c, f[0] + 6 * sc, f1[1] + 10 * sc, fw - 12 * sc, 16 * sc, '#b82e46');
      T(c, '777', f[0] + fw / 2, f1[1] + 18 * sc, Math.max(8, 11 * sc), '#ffe89c', 900);
      R(c, f[0] + 8 * sc, f1[1] + 30 * sc, fw - 16 * sc, 34 * sc, '#16121e');
      for (let r = 0; r < 3; r++) {
        const rw = (fw - 24 * sc) / 3, rx = f[0] + 10 * sc + r * (rw + 2 * sc);
        R(c, rx, f1[1] + 33 * sc, rw, 28 * sc, '#f4ecd8');
        const sym = ['7', '💎', '🍒', '🔔'][(seed + r) % 4];
        T(c, sym, rx + rw / 2, f1[1] + 47 * sc, Math.max(8, 12 * sc), sym === '7' ? '#c8302a' : '#2a2a34', 900);
      }
      R(c, f[0] + 8 * sc, f1[1] + 30 * sc, fw - 16 * sc, 34 * sc, 'rgba(255,228,150,0.12)');
      // Spin buttons ledge + coin tray
      R(c, f[0] + 10 * sc, f1[1] + 68 * sc, fw - 20 * sc, 8 * sc, '#c89e4c');
      R(c, f[0] + 14 * sc, f[1] - 18 * sc, fw - 28 * sc, 12 * sc, '#16101c');
      // Pull lever on right side
      const lv = p(x1, 518, 92);
      R(c, lv[0], lv[1] - 32 * sc, 3 * sc, 32 * sc, '#c8ccd4');
      E(c, lv[0] + 1.5 * sc, lv[1] - 34 * sc, 6 * sc, 6 * sc, '#c8343a');
      // Plush casino barstool in front of each machine
      const sx = (x0 + x1) / 2;
      floorBox(c, p, vx, sx - 12, sx + 12, 546, 560, 0, 4, { front: '#9a7a3a', top: '#c89e4c', flat: 1 });
      floorBox(c, p, vx, sx - 3, sx + 3, 550, 556, 4, 38, { front: '#6a542c', top: '#9a7a3a', flat: 1 });
      floorBox(c, p, vx, sx - 18, sx + 18, 542, 564, 42, 10, { front: '#7a2034', top: '#9c2c44', side: '#5a1626' });
    };
    return [
      mat(c, p, rgba('#7a1e30', 0.65)),
      { y: 0, draw: () => { // Gold runner carpet stripe down the lounge aisle
        quad(c, p(220, 586), p(1650, 586), p(1650, 636), p(220, 636), rgba('#7a2234', 0.42));
        quad(c, p(220, 588), p(1650, 588), p(1650, 591), p(220, 591), rgba('#d8b060', 0.35));
        quad(c, p(220, 631), p(1650, 631), p(1650, 634), p(220, 634), rgba('#d8b060', 0.35));
      } },
      { y: 568, draw: () => {
        // VIP Bunny-Girl Reception & Table Games Counter (x: 500..900, y: 526..568, h: 88)
        const m = p(700, 568); softShadow(c, m[0], m[1], 220, 16, 0.42);
        floorBox(c, p, vx, 500, 900, 526, 568, 0, 88, { front: [[0, '#3a1e2e'], [1, '#22101c']], top: '#1e5c44', side: '#1a0c16' });
        const a = p(506, 568, 8), b = p(894, 568, 80), sc = a[2];
        R(c, a[0], b[1] + 4, b[0] - a[0], 2.5, '#d4aa58');
        R(c, a[0], a[1] - 4, b[0] - a[0], 4, '#140a10');
        for (let k = 1; k < 4; k++) { const sx = a[0] + (b[0] - a[0]) * k / 4; R(c, sx, b[1] + 10, 1.5, a[1] - b[1] - 18, 'rgba(212,170,88,0.28)'); }
        T(c, 'VIP LOUNGE · DICE & ROULETTE', (a[0] + b[0]) / 2, b[1] + 28 * sc, 11, '#f2cf78', 700);
        // Emerald felt trim, stacked chips & card shoe on counter top
        floorBox(c, p, vx, 514, 886, 532, 562, 88, 2, { front: '#164432', top: '#246e52' });
        for (const [cx, col, h] of [[552, '#c8343a', 14], [568, '#3a6ec8', 10], [584, '#e0b848', 18], [826, '#e8e4dc', 12], [842, '#c8343a', 16]]) {
          const q = p(cx, 548, 90);
          R(c, q[0] - 6 * sc, q[1] - h * sc, 12 * sc, h * sc, col);
          E(c, q[0], q[1] - h * sc, 6 * sc, 2.2 * sc, okMix(col, '#ffffff', 0.25));
        }
        floorBox(c, p, vx, 754, 796, 536, 556, 90, 14, { front: '#1e1c24', top: '#34303e', side: '#141218' }); // card shoe
        // Velvet VIP chairs in front of counter
        pottedPlant(c, p, vx, 434, 544, 1.05, '#3a2432');
        pottedPlant(c, p, vx, 964, 544, 1.05, '#3a2432');
      } },
      { y: 564, draw: () => {
        for (let k = 0; k < 4; k++) slotMachine(1046 + k * 144, k * 3 + 1);
      } },
    ];
  },
};
for (const k of ['library', 'dept', 'hospital', 'korean', 'western', 'casino']) ROOMS[k].id = k;
