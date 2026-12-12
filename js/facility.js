'use strict';
// Two places off the national road (highway.js) that open up from their gates:
// - 군부대 (base): the compound behind the 위병소. You can only slip in while the sentry dozes (0-5시) and have to be
//   out by 6시 reveille, or the military police throw you out and take back what you carried off. The 무기고 room has
//   lockers with a rifle, bayonet, grenades, a helmet and rations (each taken once, see G.baseLoot).
// - 원자력발전소 (plant): indoor visitor route through the main building, 9-18시 with a visitor pass: lobby, offices,
//   main control room, turbine hall, reactor containment, spent fuel pool. Every stop has someone or a plaque to read.

// ================= 군부대 =================
AREAS.base = {
  id: 'base', name: '1203부대', w: 6400, far: 'country', refl: 0.04, noCar: true,
  exits: { left: { area: 'highway', x: 73370 } },
  segments: [
    { id: 'bentry', name: '위병소 안쪽', x0: 0, x1: 1300, color: '#6a7a4a', back: 'bcamp' },
    { id: 'parade', name: '연병장', x0: 1300, x1: 3300, color: '#8a8a5a', back: 'bcamp' },
    { id: 'quarters', name: '생활관 구역', x0: 3300, x1: 5000, color: '#5a7a5a', back: 'bcamp' },
    { id: 'armory', name: '무기고 구역', x0: 5000, x1: 6400, color: '#7a5a4a', back: 'bcamp' },
  ],
  buildings: [
    { id: 'barrack1', kind: 'barrack', x: 3420, w: 700, name: '생활관 1동', door: 3770 },
    { id: 'mess', kind: 'mess', x: 4300, w: 520, name: '취사장', door: 4560 },
    { id: 'armory', kind: 'armory', x: 5240, w: 440, name: '무기고', door: 5460, inside: 'armory' },
    { id: 'ammo', kind: 'ammo', x: 5860, w: 420, name: '탄약고', door: 6070 },
  ],
  props: [
    { kind: 'bstone', x: 640 }, { kind: 'flagpole', x: 980 }, { kind: 'review', x: 2300 },
    ...[300, 1500, 2700, 3300, 4200, 5100, 5800].map(x => ({ kind: 'hlamp', x })),
  ],
};
AREAS.base.ground = (c, cam) => { R(c, 0, GY, W, 6, '#6a6a62'); R(c, 0, GY + 6, W, 2, rgba('#000818', 0.2)); };

// behind the buildings: a band of pines, the perimeter fence with coiled wire, watch towers sweeping a light at night
SEG_BACK.bcamp = (c, s, cam, st, P) => {
  const X = segX(s, cam), len = s.x1 - s.x0, x0 = Math.max(-20, X(0)), x1 = Math.min(W + 20, X(len)); if (x1 <= x0) return;
  const pine = nk(P, '#3e4e3a', '#141c24');
  c.beginPath(); c.moveTo(x0, GY - 40); for (let x = x0; x <= x1; x += 10) { const u = x + cam; c.lineTo(x, GY - 96 - 18 * Math.sin(u * 0.004) - 14 * Math.abs(Math.sin(u * 0.031))); } c.lineTo(x1, GY - 40); c.closePath(); c.fillStyle = pine; c.fill();
  const fy = GY - 40, ft = GY - 120, pc = nk(P, '#6a6e66', '#262c3a');
  R(c, x0, ft, x1 - x0, fy - ft, rgba(nk(P, '#5a6058', '#1a2030'), 0.22));
  c.strokeStyle = rgba(nk(P, '#8a8e86', '#3a4258'), 0.4); c.lineWidth = 1; c.beginPath();
  for (let x = x0 - ((x0 + cam) % 14 + 14) % 14; x < x1; x += 14) { c.moveTo(x, ft); c.lineTo(x + 30, fy); c.moveTo(x + 30, ft); c.lineTo(x, fy); }
  c.stroke();
  for (let x = x0 - ((x0 + cam) % 110 + 110) % 110; x < x1; x += 110) { R(c, x, ft - 10, 4, fy - ft + 10, pc); PG(c, [x, ft - 10, x + 4, ft - 10, x - 10, ft - 24, x - 14, ft - 22], pc); }
  c.strokeStyle = rgba(pc, 0.8); c.lineWidth = 1.2; c.beginPath(); // coiled wire on the outrigger
  for (let x = x0 - ((x0 + cam) % 18 + 18) % 18; x < x1; x += 18) c.ellipse(x, ft - 22, 9, 7, 0, 0, Math.PI * 2);
  c.stroke();
  for (let tv = 1000; tv < len; tv += 1800) { // watch tower
    const tx = X(tv); if (tx < -80 || tx > W + 80) continue;
    const leg = nk(P, '#5a5e56', '#22283a');
    for (const dx of [-22, 18]) R(c, tx + dx, GY - 240, 4, 200, leg);
    for (let y = GY - 220; y < GY - 50; y += 44) { c.strokeStyle = leg; c.lineWidth = 2; c.beginPath(); c.moveTo(tx - 20, y); c.lineTo(tx + 20, y + 44); c.moveTo(tx + 20, y); c.lineTo(tx - 20, y + 44); c.stroke(); }
    R(c, tx - 32, GY - 286, 64, 46, nk(P, '#6a7262', '#283040')); PG(c, [tx - 40, GY - 286, tx + 40, GY - 286, tx + 30, GY - 300, tx - 30, GY - 300], nk(P, '#3e4a3c', '#1a2230'));
    R(c, tx - 24, GY - 278, 48, 16, P.k > 0.3 ? rgba('#e8d8a8', 0.6) : '#1a2034');
    if (P.k > 0.4) { // searchlight sweeping the yard, faint
      const a = Math.sin(st.t * 0.5 + tv) * 0.5, bx = tx + Math.sin(a) * 600;
      PG(c, [tx - 4, GY - 270, tx + 4, GY - 270, bx + 80, GY, bx - 80, GY], rgba('#e8f0ff', 0.05 * P.k));
      Lights.glow(tx, GY - 270, 20, '#f0f4ff', 0.5 * P.k);
    }
  }
};

// ---- props: slogan stone, flagpole, reviewing stand ----
PROP_ART.bstone = (c, x) => {
  E(c, x, GY + 2, 120, 8, 'rgba(0,4,16,0.3)');
  PG(c, [x - 110, GY, x + 110, GY, x + 96, GY - 90, x + 40, GY - 120, x - 70, GY - 108, x - 104, GY - 60], '#8a8678');
  PG(c, [x - 110, GY, x - 104, GY - 60, x - 70, GY - 108, x - 60, GY - 100, x - 90, GY - 50, x - 96, GY], '#a8a496');
  R(c, x - 120, GY - 14, 240, 14, '#5a5a52');
  T(c, '필 승', x, GY - 64, 34, '#2a2e28', 800);
  T(c, '1203부대', x + 4, GY - 30, 12, '#3a3e36', 700);
};
PROP_ART.flagpole = (c, x, p, st) => {
  R(c, x - 40, GY - 12, 80, 12, '#7a786e'); R(c, x - 3, GY - 300, 6, 288, '#c8ccd0'); E(c, x, GY - 302, 5, 5, '#d8c070');
  const wv = t => Math.sin(st.t * 2 + t * 4) * 6;
  c.beginPath(); c.moveTo(x + 3, GY - 296); for (let i = 0; i <= 10; i++) c.lineTo(x + 3 + i * 11, GY - 296 + wv(i / 10) * i / 10);
  for (let i = 10; i >= 0; i--) c.lineTo(x + 3 + i * 11, GY - 226 + wv(i / 10) * i / 10); c.closePath(); c.fillStyle = '#3e5a3a'; c.fill(); // unit flag
  E(c, x + 58, GY - 261 + wv(0.5) * 0.5, 14, 14, '#d8c070'); E(c, x + 58, GY - 261 + wv(0.5) * 0.5, 9, 9, '#3e5a3a');
};
PROP_ART.review = (c, x) => { // concrete reviewing stand with a roof and steps
  E(c, x, GY + 2, 200, 9, 'rgba(0,4,16,0.3)');
  R(c, x - 180, GY - 70, 360, 70, vg(c, GY - 70, GY, [[0, '#b0aa9c'], [1, '#8a8478']])); R(c, x - 180, GY - 70, 360, 4, '#c8c2b4');
  for (let i = 0; i < 5; i++) R(c, x + 180 + i * 0, GY - 70 + i * 14, 60 - i * 12, 14, '#9a9488'); // steps down the right side
  for (const dx of [-170, 160]) R(c, x + dx, GY - 210, 10, 140, '#6a665e');
  PG(c, [x - 200, GY - 210, x + 200, GY - 210, x + 186, GY - 228, x - 186, GY - 228], '#3e4a3a');
  R(c, x - 60, GY - 120, 120, 50, '#5a5a52'); R(c, x - 56, GY - 116, 112, 4, '#7a786e'); // lectern
  sign(c, x - 70, GY - 200, 140, 24, '구령대', 'green', 13);
};

// ---- buildings ----
BUILD_ART.barrack = (c, b, st, x, cam, open) => {
  const w = b.w, top = GY - 260, ex = b.door - cam, P = { k: st.k };
  R(c, x, top, w, 260, vg(c, top, GY, [[0, '#d0c8b0'], [1, '#b0a890']]));
  R(c, x - 6, top - 10, w + 12, 12, '#4e6248'); R(c, x, top + 2, w, 3, 'rgba(0,0,0,0.12)');
  for (let f = 0; f < 3; f++) {
    const fy = top + 22 + f * 76;
    R(c, x, fy + 58, w, 5, '#a09880');
    for (let i = 0; i < 10; i++) {
      const wx = x + 24 + i * ((w - 48) / 10), ww = (w - 48) / 10 - 18, hall = f < 3 && (i === 4 || i === 5) && f >= 0;
      if (hall && f === 2) continue;
      R(c, wx, fy, ww, 44, '#1c2234');
      const lit = hall ? P.k > 0.2 : LIT(f * 10 + i + 300, P.k, 0.15) && P.k > 0.3 && P.k < 0.8; // lights out after taps
      if (lit) { R(c, wx, fy, ww, 44, hall ? '#9ad8b0' : '#e8d0a0'); R(c, wx, fy + 30, ww, 14, rgba('#000818', 0.25)); Lights.rect(wx, fy, ww, 44, hall ? '#a8f0c0' : '#f0d8a8', 0.3); }
      R(c, wx + ww / 2 - 1, fy, 2, 44, '#8a8478'); R(c, wx - 2, fy + 44, ww + 4, 3, '#8a8478');
    }
  }
  R(c, ex - 60, GY - 110, 120, 110, '#8a8270'); R(c, ex - 80, GY - 134, 160, 26, '#4e6248'); R(c, ex - 80, GY - 108, 160, 3, 'rgba(0,0,0,0.25)'); // entrance and its canopy
  door(c, ex - 44, GY - 96, 88, 96, 0.3);
  sign(c, ex - 64, GY - 131, 128, 20, b.name, 'green', 11);
  RR(c, ex - 15, GY - 106, 30, 9, 2, '#1e8a5a'); Lights.rect(ex - 15, GY - 106, 30, 9, '#5ad08a', 0.3); // exit light over the door
};
BUILD_ART.mess = (c, b, st, x, cam, open) => {
  const w = b.w, top = GY - 170, ex = b.door - cam;
  R(c, x, top, w, 170, vg(c, top, GY, [[0, '#c8c0a8'], [1, '#a8a088']]));
  PG(c, [x - 12, top, x + w + 12, top, x + w - 20, top - 40, x + 20, top - 40], '#4e6248');
  for (const vx of [x + 90, x + w - 120]) { R(c, vx, top - 80, 30, 50, '#8a8a86'); R(c, vx - 4, top - 84, 38, 6, '#6a6a66'); }
  windowsGrid(c, x + 20, top + 40, w - 40, 60, 5, 1, 140, 0.3, st, 0.7, 0.72, { frame: '#a8aab0', kind: 'slide', lintel: true });
  R(c, ex - 40, GY - 100, 80, 100, '#6a6658'); door(c, ex - 34, GY - 94, 68, 94, 0);
  sign(c, ex - 60, top + 12, 120, 22, b.name, 'green', 12);
};
BUILD_ART.armory = (c, b, st, x, cam, open) => {
  const w = b.w, top = GY - 190, ex = b.door - cam;
  R(c, x, top, w, 190, vg(c, top, GY, [[0, '#8a8e84'], [1, '#6a6e64']]));
  c.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = top + 30; y < GY; y += 30) c.fillRect(x, y, w, 1.5);
  R(c, x - 8, top - 14, w + 16, 16, '#4a4e46'); R(c, x - 8, top - 14, w + 16, 2, rgba('#d8d8c8', 0.2));
  for (const wx of [x + 40, x + w - 100]) { R(c, wx, top + 40, 60, 30, '#141a24'); for (let i = 0; i < 6; i++) R(c, wx + 4 + i * 10, top + 40, 3, 30, '#4a4e48'); } // barred slits
  R(c, ex - 74, GY - 130, 148, 130, '#4a4e48'); // heavy double door
  for (const dx of [-68, 2]) { R(c, ex + dx, GY - 124, 66, 124, vg(c, GY - 124, GY, [[0, '#5a6a5a'], [1, '#46544a']])); for (let k = 0; k < 4; k++) R(c, ex + dx + 4, GY - 116 + k * 30, 58, 2, 'rgba(0,0,0,0.2)'); }
  R(c, ex - 2, GY - 124, 4, 124, '#2a2e2a'); R(c, ex - 16, GY - 70, 32, 18, '#c8b040'); R(c, ex - 4, GY - 66, 8, 10, '#3a3020'); // hasp and padlock
  sign(c, ex - 60, top + 10, 120, 24, b.name, 'red', 14);
  R(c, x + w - 30, top + 10, 18, 10, '#2a2e34'); E(c, x + w - 12, top + 15, 4, 4, '#1a1e24'); if (Math.sin(st.t * 3) > 0) E(c, x + w - 26, top + 13, 1.5, 1.5, '#ff4a3a'); // camera
  RR(c, x + 30, GY - 110, 120, 70, 2, '#e8e4d8'); T(c, '경 고', x + 90, GY - 96, 14, '#b8342c', 800); for (let i = 0; i < 3; i++) R(c, x + 42, GY - 80 + i * 12, 96, 2, '#6a665e'); // warning board
};
BUILD_ART.ammo = (c, b, st, x, cam, open) => { // earth-covered igloo bunker
  const w = b.w, ex = b.door - cam;
  c.beginPath(); c.moveTo(x, GY); c.bezierCurveTo(x + 20, GY - 200, x + w - 20, GY - 200, x + w, GY); c.closePath(); c.fillStyle = vg(c, GY - 160, GY, [[0, '#5a6a44'], [1, '#3e4a32']]); c.fill();
  c.fillStyle = 'rgba(30,40,20,0.35)'; for (let i = 0; i < 40; i++) { const gx = x + 30 + hash01(i + 60) * (w - 60), gy = GY - 20 - hash01(i + 70) * 110; c.fillRect(gx, gy, 2, 6); }
  R(c, ex - 90, GY - 120, 180, 120, '#9a968a'); R(c, ex - 96, GY - 126, 192, 10, '#8a867a');
  for (const dx of [-80, 2]) R(c, ex + dx, GY - 110, 78, 110, vg(c, GY - 110, GY, [[0, '#6a6e66'], [1, '#52564e']]));
  R(c, ex - 2, GY - 110, 4, 110, '#2a2e2a'); for (const dy of [70, 40]) { R(c, ex - 12, GY - dy, 24, 14, '#c8b040'); }
  sign(c, ex - 50, GY - 152, 100, 22, b.name, 'red', 12);
};

// ---- the armory room ----
ROOMS.armory = room({
  name: '무기고', w: 1400, refl: 0.06, tile: 70, door: 282,
  ceil: ['#2a2e2a', '#4a504a'], wall: ['#b8c0b0', '#9aa492'], dado: ['#4e5e4a', '#3e4c3a'], sideW: ['#6a7464', '#8e9886'],
  floor: [[0, '#8a9086'], [0.3, '#6e746a'], [1, '#30342e']], lamps: [{ x: 560, kind: 'bare' }, { x: 900, kind: 'bare' }, { x: 1160, kind: 'bare' }], lampCol: '#fff0d0',
  acts: [{ x: 282, id: 'exit', label: '밖으로 나가기' }, { x: 640, id: 'locker', box: 'guns', label: '총기 보관함 열기' }, { x: 970, id: 'locker', box: 'gear', label: '탄약·장구류 보관함 열기' }, { x: 1180, id: 'intelbox', label: '지휘부 기밀 금고 털기', when: () => G.quests && G.quests.q_intel === 'active' && !countItem('secret_doc') }],
});
ROOMS.armory.id = 'armory';
ROOM_ART.armory = {
  wall(c, RM, st) {
    panelDoor(c, 226, RF - 244, 112, 244, '#52605a', { casing: '#3a3e38', kick: 1 }); for (let k = 0; k < 5; k++) { R(c, 232, RF - 232 + k * 44, 100, 2, 'rgba(0,0,0,0.22)'); R(c, 232, RF - 230 + k * 44, 100, 1, rgba('#ffffff', 0.08)); } // steel door, ribbed
    // rifle rack behind a wire cage
    R(c, 480, RT + 70, 320, 230, '#4a4e46'); R(c, 488, RT + 78, 304, 214, '#3a3e38');
    for (let i = 0; i < 9; i++) { const gx = 506 + i * 32; R(c, gx, RT + 96, 6, 170, '#1e2024'); R(c, gx - 3, RT + 200, 12, 40, '#2a2620'); R(c, gx + 6, RT + 150, 6, 20, '#1e2024'); } // rifles standing in the rack
    R(c, 488, RT + 262, 304, 8, '#5a5e56');
    c.strokeStyle = 'rgba(170,180,160,0.35)'; c.lineWidth = 1; c.beginPath();
    for (let gx = 488; gx < 792; gx += 12) { c.moveTo(gx, RT + 78); c.lineTo(gx + 20, RT + 292); } for (let gx = 508; gx <= 812; gx += 12) { c.moveTo(gx, RT + 78); c.lineTo(gx - 20, RT + 292); }
    c.stroke(); R(c, 760, RT + 170, 20, 26, '#c8b040');
    sign(c, 520, RT + 30, 240, 26, '총기 보관함', 'red', 13);
    // grey steel lockers
    for (let i = 0; i < 5; i++) {
      const lx = 840 + i * 52; R(c, lx, RF - 230, 50, 230, vg(c, RF - 230, RF, [[0, '#8a9294'], [1, '#6a7274']])); R(c, lx, RF - 230, 1.5, 230, 'rgba(0,0,0,0.3)');
      for (let k = 0; k < 4; k++) R(c, lx + 12, RF - 216 + k * 5, 26, 2, '#4a5254');
      R(c, lx + 38, RF - 130, 4, 20, '#3a4244'); RR(c, lx + 10, RF - 190, 30, 12, 1, '#e8e4d8'); T(c, String(i + 1), lx + 25, RF - 184, 8, '#2a2e30', 800);
    }
    sign(c, 860, RT + 30, 220, 26, '탄약 · 장구류', 'ochre', 13);
    // rules poster and a clock
    plaque(c, 1126, RT + 62, 108, 166, [[0, '#ece8dc'], [1, '#d8d4c6']], '#8a8e84', 2); T(c, '총기 관리 수칙', 1180, RT + 80, 11, '#2a2e28', 800);
    for (let i = 0; i < 8; i++) R(c, 1136, RT + 100 + i * 15, 88 - (i % 3) * 12, 2, '#7a766a');
    E(c, 412, RT + 80, 22, 22, '#e8e4d8'); E(c, 412, RT + 80, 19, 19, '#f4f2ea'); R(c, 411, RT + 66, 2, 14, '#2a2a2a'); R(c, 411, RT + 79, 10, 2, '#2a2a2a');
  },
  floor(c, RM, st, p, vx) {
    const crate = { front: [[0, '#6a7048'], [1, '#4e5434']], top: '#7e8456', side: '#3e4228' };
    return [mat(c, p, rgba('#3a3e30', 0.3)), { y: 540, draw: () => {
      floorBox(c, p, vx, 1120, 1240, 490, 530, 0, 50, crate); floorBox(c, p, vx, 1130, 1230, 495, 525, 50, 40, crate);
      for (const [x0, x1, y, z0, z1, tx] of [[1120, 1240, 530, 0, 50, '탄약 7.62'], [1130, 1230, 525, 50, 90, '정비 공구']]) { const a = p(x0, y, z0), b = p(x1, y, z1); for (const cx of [a[0] + 3, b[0] - 9]) R(c, cx, b[1] + 2, 6, a[1] - b[1] - 4, 'rgba(0,0,16,0.2)'); R(c, a[0] + 2, (a[1] + b[1]) / 2, b[0] - a[0] - 4, 1.5, 'rgba(0,0,16,0.25)'); T(c, tx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8, 9, 'rgba(230,230,200,0.55)', 800); for (const hx of [a[0] + 14, b[0] - 22]) R(c, hx, (a[1] + b[1]) / 2 + 6, 8, 3, '#2a2e1e'); } // battens, a seam, stencils, handles
      floorBox(c, p, vx, 1150, 1196, 500, 518, 90, 18, { front: '#4a5236', top: '#5e6644', side: '#363c26' }); { const q = p(1162, 518, 108); R(c, q[0], q[1] - 4, 22, 3, '#2a2e1e'); } // ammo can on top of the stack, kept inside the room
      floorBox(c, p, vx, 470, 620, 500, 530, 0, 76, { front: [[0, '#6a6e66'], [1, '#4a4e48']], top: '#8a8e86', side: '#3a3e38' }); // issue desk
      fronts(c, p, 540, 616, 530, 6, 72, 1, 3, '#2a2e28'); { const k = p(474, 530, 6), t = p(536, 530, 72); R(c, k[0] + 4, t[1] + 4, t[0] - k[0] - 4, k[1] - t[1] - 8, 'rgba(0,0,0,0.12)'); E(c, t[0] - 10, (k[1] + t[1]) / 2, 2.4, 2.4, '#2a2e28'); } // drawers, a locked cupboard
      { const q = p(590, 510, 76), sc = q[2]; R(c, q[0], q[1] - 12 * sc, 6 * sc, 12 * sc, '#2a2e36'); R(c, q[0] - 3, q[1] - 3, 16 * sc, 3, '#2a2e36'); } // pen holder
      floorBox(c, p, vx, 490, 580, 506, 524, 76, 4, { front: '#e8e4d8', top: '#f4f2ea' }); // logbook
    } }];
  },
};
// what is still in the lockers (each taken once; restocked on confiscation or weekly military resupply)
const BASE_LOOT = { guns: ['rifle', 'bayonet'], gear: ['ammo_pack_rifle', 'ammo_pack_pistol', 'helmet', 'ration', 'grenade'] };
const BASE_STOCK = { rifle: 1, bayonet: 1, ammo_pack_rifle: 2, ammo_pack_pistol: 1, grenade: 3, helmet: 1, ration: 4 };
function restockBaseMil(id, n = 1) {
  if (!G.baseLoot || BASE_STOCK[id] == null) return;
  G.baseLoot[id] = Math.min(BASE_STOCK[id], (G.baseLoot[id] || 0) + n);
}
function weeklyBaseResupply() {
  if (!G.baseLoot) return;
  for (const [id, cap] of Object.entries(BASE_STOCK)) {
    if ((G.baseLoot[id] || 0) < cap) G.baseLoot[id] = cap;
  }
}
function baseLocker(box) {
  const left = BASE_LOOT[box].filter(id => G.baseLoot[id] > 0);
  if (!left.length) return say('보관함이 비어 있다.', 2);
  choose(box === 'guns' ? '총기 보관함' : '탄약·장구류 보관함', left.map(id => ({
    label: `${ITEMS[id].name} (${G.baseLoot[id]}개)`, sub: ITEMS[id].desc, price: 0,
    run: () => { if (!bagRoom(id)) return say('가방이 꽉 찼다.', 2); addItem(id); G.baseLoot[id]--; say(`${ITEMS[id].name}${josa(ITEMS[id].name, '을', '를')} 챙겼다.`, 2); },
  })));
}
// reveille: anyone still inside at 6시 is caught; military kit on you is taken back
function baseTick() {
  if (G.fade || !(AREA.id === 'base') || G.baseRaid || G.minutes < 6 * 60 || G.minutes >= 23 * 60) return;
  fade(() => {
    let lost = 0;
    const restock = id => { if (BASE_STOCK[id] != null) G.baseLoot[id] = Math.min(BASE_STOCK[id], (G.baseLoot[id] || 0) + 1); };
    G.bag.slots = G.bag.slots.map(sl => (sl && ITEMS[sl.id].mil ? (lost += sl.n, restock(sl.id), null) : sl));
    for (const k in G.equip) if (G.equip[k] && ITEMS[G.equip[k]].mil) { restock(G.equip[k]); G.equip[k] = null; lost++; }
    if (lost > 0 && typeof sendToPrison === 'function') {
      return sendToPrison('군사보호구역 무단 침입·군용품 절도', 240, 2000000);
    }
    goArea('highway', 73370); G.minutes += 60; addStress(15);
    dialog('헌병', ['거기 누구야! 손 들어!', '민간인이 부대 안에서 뭐 하는 겁니까.', '이번 한 번은 그냥 내보냅니다. 군용품에 손대면 바로 경찰에 인계합니다.']);
  });
}

// ================= 원자력발전소 =================
AREAS.plant = {
  id: 'plant', name: '바람곶 원자력발전소', w: 8600, under: true, fixedK: 0.45, refl: 0.16,
  pal: { dusk: { ground: [[0, '#b8bcbc'], [0.25, '#9aa0a2'], [0.7, '#626a70'], [1, '#30363e']], groundTint: ['#1a2030', 0.08, '#06080e', 0.25], near: ['#101830', 0.1], warm: 0 },
         night: { ground: [[0, '#b8bcbc'], [0.25, '#9aa0a2'], [0.7, '#626a70'], [1, '#30363e']], groundTint: ['#1a2030', 0.08, '#06080e', 0.25], near: ['#101830', 0.1], warm: 0 } },
  exits: { left: { area: 'highway', x: 99480 } },
  segments: [
    { id: 'plobby', name: '본관 로비', x0: 0, x1: 1400, color: '#4a8a9a', back: 'plobby' },
    { id: 'poffice', name: '사무동', x0: 1400, x1: 2800, color: '#6a7a9a', back: 'poffice' },
    { id: 'pcontrol', name: '주제어실', x0: 2800, x1: 4200, color: '#3a6ad0', back: 'pcontrol' },
    { id: 'pturbine', name: '터빈 건물', x0: 4200, x1: 5800, color: '#5a8a6a', back: 'pturbine' },
    { id: 'preactor', name: '원자로 격납건물', x0: 5800, x1: 7400, color: '#b8904a', back: 'preactor' },
    { id: 'ppool', name: '사용후핵연료 저장조', x0: 7400, x1: 8600, color: '#2e8aa8', back: 'ppool' },
  ],
  buildings: [
    { id: 'pdesk', kind: 'pdesk', x: 400, w: 320, name: '안내 데스크', door: 550, label: '안내 데스크에 묻기', who: '안내 직원',
      lines: ['견학 오셨어요? 여기 방문증 목에 걸고 들어가시면 돼요.', '동선은 사무동에서 주제어실, 터빈, 격납건물, 저장조 순서로 쭉 이어져 있어요.', '노란 안전선 안쪽은 촬영이랑 출입 금지니까 그것만 꼭 지켜 주세요!'] },
    { id: 'pmodel', kind: 'pmodel', x: 890, w: 280, name: '발전소 모형', door: 1030, label: '발전소 모형 보기', who: '설명판',
      lines: ['가압경수로 2기. 원자로에서 데운 물이 증기발생기를 지나며 2차 쪽 물을 끓인다.', '그 증기가 터빈을 돌리고, 바닷물로 식혀 다시 물로 돌아간다.', '원자로 쪽 물과 터빈 쪽 물은 서로 섞이지 않는다.'] },
    { id: 'pboard', kind: 'pboard', x: 2600, w: 180, name: '게시판', door: 2690, label: '게시판 보기', who: '게시판',
      lines: ['[채용] 발전 운전원 · 정비원 · 방사선 관리원 (올해 접수 마감)', '[교육] 신입 운전원 시뮬레이터 교육 12주 과정 진행 중', '[안내] 계획예방정비 기간 중 관리구역 출입 통제가 강화됩니다.'] },
    { id: 'pconsole', kind: 'pconsole', x: 3300, w: 460, name: '운전 콘솔', door: 3530, label: '운전원에게 말 걸기', who: '운전원',
      lines: () => [`지금 ${clockStr(G.minutes)} 기준, 출력 100%로 조용히 잘 돌고 있어요.`, '여긴 24시간 3교대라 밤낮이 없죠. 경고등 하나만 깜빡여도 다들 커피 내려놓고 절차서부터 폅니다.', '구경하시는 건 괜찮은데 저 노란 선은 넘지 말아 주세요.'] },
    { id: 'pturb', kind: 'pinfo', x: 5640, w: 120, name: '설명판', door: 5700, label: '설명판 읽기', who: '설명판',
      lines: ['고압 터빈 1대, 저압 터빈 3대, 그 끝에 발전기.', '1분에 1,800번 돈다. 귀마개 없이 오래 있으면 귀가 먹먹하다.'] },
    { id: 'plock', kind: 'plock', x: 5830, w: 200, name: '관리구역 출입구', door: 5930, label: '관리구역 들어가기', who: '방사선 관리원',
      lines: ['여기서부터 방사선 관리구역입니다. 선량계 받으세요.', '견학 동선 안에서는 받는 양이 엑스레이 한 번보다 훨씬 적어요.', '나갈 때 오염 검사기를 꼭 통과하세요.'] },
    { id: 'preactor', kind: 'pinfo', x: 6280, w: 120, name: '설명판', door: 6340, label: '원자로 살펴보기', who: '설명판',
      lines: ['가운데 둥근 뚜껑 아래가 원자로다. 위로 솟은 관들은 제어봉 구동장치.', '양옆 큰 통은 증기발생기, 가늘고 긴 통은 가압기.', '1년 반마다 뚜껑을 열고 연료 일부를 바꾼다. 위의 노란 크레인이 그때 쓰인다.'] },
    { id: 'ppool', kind: 'pinfo', x: 8410, w: 120, name: '설명판', door: 8470, label: '저장조 들여다보기', who: '설명판',
      lines: ['다 쓴 연료는 물속 12m 깊이에 세워 둔다. 물이 열과 방사선을 막는다.', '물이 파랗게 빛나는 건 체렌코프 빛. 전등 색이 아니다.'] },
  ],
  props: [],
};
AREAS.plant.backdrop = c => { R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#1a1e26'], [1, '#2a3038']])); };
// shared pieces: a run of wall between screen a..b, ceiling with light panels, a doorway at a segment's start
function plantWall(c, a, b, cam, col, top = 96) {
  R(c, a, top, b - a, GY - top, vg(c, top, GY, col));
  R(c, a, 0, b - a, top, '#22262e'); R(c, a, top - 4, b - a, 4, '#3a3e46');
  for (let x = a - ((a + cam) % 300 + 300) % 300; x < b; x += 300) { R(c, x + 80, top - 20, 140, 8, '#eef2f4'); Lights.glow(x + 150, top - 10, 160, '#eef4f8', 0.12); }
  R(c, a, GY - 14, b - a, 14, '#3a3e46');
}
function plantDoorway(c, x, label) { // the thick wall between two parts of the route, open in the middle
  R(c, x - 30, 0, 60, GY, '#4a4e56'); R(c, x - 30, 0, 4, GY, 'rgba(255,255,255,0.08)');
  R(c, x - 22, GY - 220, 44, 220, '#141820'); R(c, x - 22, GY - 220, 44, 6, '#5a5e66');
  if (label) { RR(c, x - 50, GY - 262, 100, 22, 3, '#1c222a'); T(c, label, x, GY - 251, 11, '#f2f2ee', 700); }
}
const segClip = (c, s, cam) => { const a = Math.max(-10, s.x0 - cam), b = Math.min(W + 10, s.x1 - cam); if (b <= a) return null; c.save(); c.beginPath(); c.rect(a, 0, b - a, GY); c.clip(); return [a, b]; };
const STONE = [[0, '#d8d4cc'], [1, '#b0aca4']];

SEG_BACK.plobby = (c, s, cam, st) => {
  const ab = segClip(c, s, cam); if (!ab) return; const [a, b] = ab, X = segX(s, cam);
  plantWall(c, a, b, cam, STONE);
  c.fillStyle = 'rgba(80,70,60,0.08)'; for (let y = 156; y < GY - 14; y += 60) c.fillRect(a, y, b - a, 1); // stone panel joints
  for (let x = a - ((a + cam) % 120 + 120) % 120; x < b; x += 120) c.fillRect(x, 96, 1, GY - 110);
  const gx = X(0); R(c, gx, 96, 300, GY - 96, '#3a4654'); // glass front onto the forecourt
  R(c, gx + 6, 102, 288, GY - 116, vg(c, 102, GY, [[0, '#6a8aa8'], [0.62, '#a8bccb'], [0.66, '#7a8a6a'], [1, '#6a7464']]));
  R(c, gx + 6, GY - 150, 288, 2, rgba('#ffffff', 0.25));
  for (const mx of [gx + 100, gx + 200]) R(c, mx - 2, 102, 4, GY - 116, '#3a4654'); R(c, gx + 6, GY - 150, 288, 4, '#3a4654');
  RR(c, gx + 120, 130, 70, 22, 3, '#1e8a5a'); T(c, '출구 ←', gx + 155, 141, 11, '#eaf4ea', 700); Lights.rect(gx + 120, 130, 70, 22, '#5ad08a', 0.2);
  for (const v of [340, 800, 1260]) { R(c, X(v) - 22, 96, 44, GY - 110, '#c8c4bc'); R(c, X(v) - 22, 96, 3, GY - 110, 'rgba(255,255,255,0.3)'); R(c, X(v) + 19, 96, 3, GY - 110, 'rgba(0,0,0,0.08)'); }
  const lx = X(560);
  c.strokeStyle = '#3a8a9a'; c.lineWidth = 3; c.beginPath(); for (const r of [0, 1.05, 2.1]) c.ellipse(lx, 140, 26, 9, r, 0, Math.PI * 2); c.stroke(); E(c, lx, 140, 4, 4, '#3a8a9a');
  T(c, '바람곶 원자력발전소', lx, 190, 30, '#2a4a56', 800); R(c, lx - 160, 216, 320, 2, '#2a4a56');
  const sx = X(920); R(c, sx, 190, 220, 110, '#14181e'); R(c, sx + 6, 196, 208, 98, '#1a2a38');
  T(c, '현재 출력', sx + 110, 214, 12, '#8ab0c0', 600); T(c, '1,000 MW', sx + 110, 246, 28, '#e8f4f8', 800); T(c, '무사고 2,418일', sx + 110, 278, 12, '#5ad0a0', 700);
  Lights.rect(sx + 6, 196, 208, 98, '#8ac8e8', 0.08);
  c.restore();
};
SEG_BACK.poffice = (c, s, cam, st) => {
  const ab = segClip(c, s, cam); if (!ab) return; const [a, b] = ab, X = segX(s, cam);
  plantWall(c, a, b, cam, [[0, '#d0d4d8'], [1, '#aab0b6']]);
  ['발전팀', '정비팀', '방사선관리팀'].forEach((name, i) => {
    const wx = X(110 + i * 360); if (wx > W + 20 || wx + 330 < -20) return;
    R(c, wx, 180, 240, GY - 220, '#5a6068'); R(c, wx + 4, 184, 232, GY - 228, vg(c, 184, GY, [[0, '#c8d8e0'], [1, '#98a8b0']])); // glass into an office
    for (let k = 0; k < 6; k++) R(c, wx + 4, 184 + k * 9, 232, 4, '#e8ecee'); // blinds half down
    R(c, wx + 4, GY - 120, 232, 1.5, rgba('#5a6068', 0.4)); // the far wall of the office meets its floor
    for (let d = 0; d < 3; d++) { const dx = wx + 20 + d * 74; R(c, dx, GY - 92, 60, 6, '#8a7a64'); R(c, dx + 4, GY - 86, 3, 40, '#5a5248'); R(c, dx + 53, GY - 86, 3, 40, '#5a5248'); R(c, dx + 16, GY - 118, 30, 22, '#2a2e36'); R(c, dx + 18, GY - 116, 26, 17, '#5a8ab0'); R(c, dx + 29, GY - 96, 4, 4, '#2a2e36'); R(c, dx + 22, GY - 70, 16, 24, '#3a3e46'); }
    R(c, wx + 6, 250, 70, 46, '#f4f4f2'); for (let k = 0; k < 3; k++) R(c, wx + 12, 260 + k * 10, 50, 2, '#5a8ab0'); // whiteboard
    R(c, wx + 252, GY - 210, 56, 196, '#6a6e76'); R(c, wx + 256, GY - 206, 48, 192, '#8a8e96'); R(c, wx + 294, GY - 110, 4, 16, '#3a3e46'); // door
    RR(c, wx + 246, 150, 70, 20, 2, '#1c222a'); T(c, name, wx + 281, 160, 10, '#f2f2ee', 700);
  });
  E(c, X(1300), 150, 18, 18, '#e8e4dc'); E(c, X(1300), 150, 15, 15, '#f8f6f0'); R(c, X(1300) - 1, 139, 2, 11, '#2a2a2a'); R(c, X(1300) - 1, 149, 8, 2, '#2a2a2a'); // wall clock over the board
  plantDoorway(c, X(0), '사무동');
  c.restore();
};
SEG_BACK.pcontrol = (c, s, cam, st) => {
  const ab = segClip(c, s, cam); if (!ab) return; const [a, b] = ab, X = segX(s, cam);
  plantWall(c, a, b, cam, [[0, '#4a5058'], [1, '#3a4048']], 90);
  const px = X(120), pw = 1160; // modern mimic panel wall with dark backlit reactor schematic board
  R(c, px, 200, pw, GY - 290, '#4e5560'); R(c, px, 200, pw, 3, '#7e8694');
  for (let i = 0; i < 8; i++) R(c, px + i * 145, 200, 2, GY - 290, '#3a404a');
  // Recessed dark schematic display board
  RR(c, px + 26, 214, pw - 52, 134, 4, '#18222c');
  c.strokeStyle = '#334658'; c.lineWidth = 1.5; c.strokeRect(px + 26.5, 214.5, pw - 53, 133);
  // Subtle schematic grid
  c.fillStyle = 'rgba(120,170,210,0.06)';
  for (let gx = px + 46; gx < px + pw - 36; gx += 32) c.fillRect(gx, 216, 1, 130);
  for (let gy = 234; gy < 344; gy += 24) c.fillRect(px + 28, gy, pw - 56, 1);
  // Reactor pressure vessel + control rods (left)
  RR(c, px + 76, 242, 68, 86, 24, '#2d2428');
  c.strokeStyle = '#e05848'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(px + 76, 242, 68, 86, 24); c.stroke();
  for (let r = 0; r < 5; r++) R(c, px + 90 + r * 10, 224, 3, 46, '#e89068');
  T(c, 'REACTOR', px + 110, 308, 9, '#f0a898', 800);
  // Steam generator (center-left)
  RR(c, px + 340, 232, 46, 98, 12, '#1e2c3a');
  c.strokeStyle = '#5aa0e8'; c.lineWidth = 2; c.beginPath(); c.roundRect(px + 340, 232, 46, 98, 12); c.stroke();
  T(c, 'SG-1', px + 363, 282, 9.5, '#9cd0ff', 800);
  // Turbine & Generator (center-right)
  PG(c, [px + 650, 260, px + 736, 244, px + 736, 314, px + 650, 298], '#203242');
  c.strokeStyle = '#52c896'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 650, 260); c.lineTo(px + 736, 244); c.lineTo(px + 736, 314); c.lineTo(px + 650, 298); c.closePath(); c.stroke();
  T(c, 'TURBINE', px + 695, 280, 9.5, '#8ee8c0', 800);
  RR(c, px + 786, 252, 96, 56, 6, '#1c3234');
  c.strokeStyle = '#4ad098'; c.lineWidth = 2; c.strokeRect(px + 786, 252, 96, 56);
  T(c, 'GEN 1012MW', px + 834, 280, 9.5, '#8ee8c0', 800);
  // Grid transformer / transmission line (far right)
  RR(c, px + 952, 254, 72, 52, 4, '#242e38');
  c.strokeStyle = '#e8c058'; c.lineWidth = 2; c.strokeRect(px + 952, 254, 72, 52);
  T(c, 'GRID OUT', px + 988, 280, 9, '#f6d884', 800);
  // Illuminated piping loops connecting all units
  c.lineWidth = 3.2;
  const line = (col, pts) => { c.strokeStyle = col; c.beginPath(); pts.forEach(([u, v], k) => (k ? c.lineTo(px + u, v) : c.moveTo(px + u, v))); c.stroke(); };
  line('#e05848', [[144, 264], [340, 264]]);
  line('#c86852', [[340, 306], [144, 306]]);
  line('#5aa0e8', [[386, 256], [650, 270]]);
  line('#3a7ac8', [[650, 292], [530, 292], [530, 322], [386, 322]]);
  line('#4ad098', [[736, 280], [786, 280]]);
  line('#e8c058', [[882, 280], [952, 280]]);
  line('#e8c058', [[1024, 280], [1104, 280]]);
  for (let i = 0; i < 60; i++) { const lx = px + 20 + (i % 30) * 38, ly = 356 + Math.floor(i / 30) * 20; const on = hash01(i + 900) < 0.7; R(c, lx, ly, 14, 10, on ? (hash01(i + 950) < 0.85 ? '#3ac878' : '#e8a040') : '#2a2e34'); if (on) Lights.rect(lx, ly, 14, 10, '#5ae898', 0.06); }
  for (let i = 0; i < 12; i++) { const mx = px + 40 + i * 92; R(c, mx, 400, 50, 8, '#2a2e34'); R(c, mx, 400, 18 + hash01(i + 70) * 30, 8, '#e8c040'); }
  R(c, px, 418, pw, GY - 90 - 418, '#4a5058'); R(c, px, 418, pw, 3, '#8a9098'); for (let i = 0; i < 40; i++) R(c, px + 14 + i * 29, 426, 10, 6, i % 7 ? '#2a2e34' : '#c84a3a'); // bench board with switches
  [['원자로 출력', '100.0 %'], ['발전기 출력', '1,012 MWe'], ['가압기 압력', '15.5 MPa'], ['냉각재 온도', '309 °C']].forEach(([k, v], i) => {
    const sx = px + 40 + i * 285; R(c, sx, 110, 250, 74, '#101418'); R(c, sx + 4, 114, 242, 66, '#16222c');
    T(c, k, sx + 125, 132, 12, '#8ab0c0', 600); T(c, v, sx + 125, 160, 24, '#e8f4f8', 800); Lights.rect(sx + 4, 114, 242, 66, '#8ac8e8', 0.06);
  });
  plantDoorway(c, X(0), '주제어실');
  c.restore();
};
SEG_BACK.pturbine = (c, s, cam, st) => {
  const ab = segClip(c, s, cam); if (!ab) return; const [a, b] = ab, X = segX(s, cam);
  R(c, a, 0, b - a, GY, vg(c, 0, GY, [[0, '#4a5658'], [1, '#6a7676']]));
  c.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = a - ((a + cam) % 16 + 16) % 16; x < b; x += 16) c.fillRect(x, 60, 2, GY - 60); // corrugated wall
  for (let x = a - ((a + cam) % 400 + 400) % 400; x < b; x += 400) { R(c, x, 60, 26, GY - 60, '#3e484a'); R(c, x, 60, 3, GY - 60, 'rgba(255,255,255,0.06)'); } // steel columns
  R(c, a, 60, b - a, 36, '#1a2028'); for (let x = a - ((a + cam) % 120 + 120) % 120; x < b; x += 120) R(c, x, 60, 4, 36, '#4a5658'); // clerestory
  for (let x = a - ((a + cam) % 400 + 400) % 400; x < b; x += 400) { E(c, x + 200, 100, 26, 6, '#e8eef0'); Lights.glow(x + 200, 108, 180, '#eef4f8', 0.14); } // high-bay lamps
  R(c, a, 110, b - a, 18, '#c8a030'); R(c, a, 110, b - a, 3, '#e8c050'); // crane rail
  const cx = X(820); R(c, cx - 70, 96, 140, 40, '#d8b038'); R(c, cx - 70, 96, 140, 3, '#f0d060'); R(c, cx - 4, 136, 3, 60, '#2a2a2a'); R(c, cx - 12, 196, 24, 14, '#3a3a3a'); // crane trolley and hook
  const base = GY - 74;
  R(c, X(110), base, 1320, 60, '#8a8e8a'); R(c, X(110), base, 1320, 3, '#a8aca8'); for (let u = 150; u < 1430; u += 120) R(c, X(u), base + 8, 34, 52, '#6e726e'); // pedestal deck
  const casing = (u, w, h, col) => { // turbine casing: rounded hood split at a bolted flange
    const hx = X(u), top = base - h; if (hx > W + 20 || hx + w < -20) return;
    c.beginPath(); c.moveTo(hx, base); c.lineTo(hx, top + h * 0.45); c.bezierCurveTo(hx, top, hx + w, top, hx + w, top + h * 0.45); c.lineTo(hx + w, base); c.closePath();
    c.fillStyle = lin(c, 0, top, 0, base, [[0, col[0]], [0.5, col[1]], [1, col[2]]]); c.fill();
    const fy = top + h * 0.5; R(c, hx - 4, fy - 3, w + 8, 7, col[2]); R(c, hx - 4, fy - 3, w + 8, 1.5, rgba('#ffffff', 0.18));
    for (let k = hx + 8; k < hx + w - 4; k += 14) E(c, k, fy, 1.6, 1.6, '#2a3430');
    R(c, hx + w * 0.2, top + h * 0.12, w * 0.6, 2, rgba('#ffffff', 0.12));
  };
  const gr = ['#8aa89a', '#6a8a7a', '#4a6454'];
  R(c, X(130), base - 26, 1240, 12, '#5a6a62'); // shaft line
  casing(140, 190, 120, gr); for (const u of [380, 640, 900]) casing(u, 230, 176, gr);
  const gx = X(1170); // generator: a long drum with end shields and a terminal box
  R(c, gx, base - 150, 230, 150, lin(c, 0, base - 150, 0, base, [[0, '#7a8aa0'], [0.5, '#5a6a80'], [1, '#3a4658']]));
  for (const ex of [gx - 10, gx + 230]) { c.beginPath(); c.ellipse(ex + 5, base - 75, 10, 75, 0, 0, Math.PI * 2); c.fillStyle = '#4a586a'; c.fill(); }
  R(c, gx + 150, base - 176, 60, 26, '#4a586a'); R(c, gx, base - 150, 230, 2, rgba('#ffffff', 0.2)); T(c, '발전기', gx + 80, base - 80, 13, '#e8eef4', 700);
  const pipe = '#9aa4a4', pipeD = '#6a7474'; // crossover pipes from the HP casing over the LP casings
  R(c, X(220), 214, 920, 26, lin(c, 0, 214, 0, 240, [[0, '#b8c0c0'], [0.5, pipe], [1, pipeD]]));
  for (const u of [235, 495, 755, 1015]) R(c, X(u) - 12, 240, 24, (u === 235 ? base - 120 : base - 176) - 240 + 30, lin(c, X(u) - 12, 0, X(u) + 12, 0, [[0, '#b8c0c0'], [1, pipeD]]));
  R(c, a, GY - 40, b - a, 3, '#e8c040'); for (let x = a - ((a + cam) % 90 + 90) % 90; x < b; x += 90) R(c, x, GY - 40, 3, 26, '#e8c040'); // yellow railing
  plantDoorway(c, X(0), '터빈 건물');
  c.restore();
};
SEG_BACK.preactor = (c, s, cam, st) => {
  const ab = segClip(c, s, cam); if (!ab) return; const [a, b] = ab, X = segX(s, cam);
  R(c, a, 0, b - a, GY, vg(c, 0, GY, [[0, '#3a4048'], [1, '#6a7078']]));
  c.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = 60; y < GY; y += 40) c.fillRect(a, y, b - a, 1.5); for (let x = a - ((a + cam) % 160 + 160) % 160; x < b; x += 160) c.fillRect(x, 0, 1.5, GY); // steel liner plates
  c.beginPath(); c.moveTo(X(60), 130); c.quadraticCurveTo(X(800), -90, X(1560), 130); c.lineTo(X(1600), 0); c.lineTo(X(0), 0); c.closePath(); c.fillStyle = '#22262c'; c.fill(); // dome curve
  for (let x = a - ((a + cam) % 400 + 400) % 400; x < b; x += 400) { E(c, x + 200, 150, 20, 5, '#e8eef0'); Lights.glow(x + 200, 156, 160, '#eef4f8', 0.12); }
  R(c, X(60), 112, 1500, 24, '#d8a830'); R(c, X(60), 112, 1500, 4, '#f0c850'); for (let u = 80; u < 1560; u += 60) R(c, X(u), 116, 3, 20, '#b08820'); // polar crane girder
  R(c, X(760), 96, 90, 22, '#c89828'); R(c, X(800), 136, 3, 40, '#2a2a2a'); // its trolley
  const steel = (x0, x1) => lin(c, x0, 0, x1, 0, [[0, '#c8ccd0'], [0.45, '#aab0b6'], [1, '#727880']]);
  const sg = u => { // steam generator: narrow lower shell, cone, wider steam drum, round head
    const gx = X(u); if (gx < -90 || gx > W + 90) return;
    R(c, gx - 40, 300, 80, GY - 70 - 300, steel(gx - 40, gx + 40));
    PG(c, [gx - 40, 300, gx + 40, 300, gx + 56, 262, gx - 56, 262], steel(gx - 56, gx + 56));
    R(c, gx - 56, 186, 112, 76, steel(gx - 56, gx + 56)); c.beginPath(); c.ellipse(gx, 186, 56, 26, 0, Math.PI, 0); c.fillStyle = '#b8bcc0'; c.fill();
    for (const y of [230, 330, 400]) R(c, gx - (y < 262 ? 56 : 40), y, y < 262 ? 112 : 80, 3, 'rgba(0,0,0,0.12)');
    R(c, gx - 8, 150, 16, 12, '#8a9096'); // steam outlet nozzle
  };
  sg(330); sg(1470);
  const pz = X(1180); R(c, pz - 22, 190, 44, GY - 70 - 190, steel(pz - 22, pz + 22)); c.beginPath(); c.ellipse(pz, 190, 22, 12, 0, Math.PI, 0); c.fillStyle = '#b8bcc0'; c.fill(); // pressurizer
  const rv = X(800);
  R(c, X(440), GY - 70, 760, 70, vg(c, GY - 70, GY, [[0, '#a8a49c'], [1, '#8a867e']])); R(c, X(440), GY - 70, 760, 4, '#c8c4bc'); // operating deck
  R(c, X(370), GY - 64, 70, 16, '#8a9096'); R(c, X(1200), GY - 64, 80, 16, '#8a9096'); R(c, X(1400), GY - 64, 40, 16, '#8a9096'); // hot legs running into the deck
  c.beginPath(); c.ellipse(rv, GY - 70, 130, 64, 0, Math.PI, 0); c.fillStyle = lin(c, rv - 130, 0, rv + 130, 0, [[0, '#9aa0a6'], [0.4, '#c8ccd0'], [1, '#6a7076']]); c.fill(); // vessel head
  for (let k = -5; k <= 5; k++) E(c, rv + k * 22, GY - 72, 3, 3, '#5a6066'); // stud nuts round the flange
  for (let i = 0; i < 17; i++) { const tx = rv - 96 + i * 12, h = 180 - Math.abs(i - 8) * 4; R(c, tx, GY - 250, 5, h, lin(c, tx, 0, tx + 5, 0, [[0, '#a8aeb4'], [1, '#6a7076']])); } // control rod drive mechanisms
  R(c, rv - 120, GY - 266, 240, 18, '#6a7076'); R(c, rv - 120, GY - 266, 240, 3, '#8a9096'); for (const dx of [-110, 104]) R(c, rv + dx, GY - 248, 6, 178, '#5a6066'); // missile shield on legs
  R(c, rv - 100, GY - 296, 200, 10, '#4a5058'); for (let i = 0; i < 9; i++) R(c, rv - 92 + i * 22, GY - 286, 3, 20, '#3a3e46'); // cable tray over the shield
  R(c, a, GY - 40, b - a, 3, '#e8c040'); for (let x = a - ((a + cam) % 90 + 90) % 90; x < b; x += 90) R(c, x, GY - 40, 3, 26, '#e8c040');
  for (const u of [560, 1300]) { const tx = X(u); RR(c, tx - 44, 330, 88, 54, 3, '#e8c040'); const ty = 350; c.fillStyle = '#1a1a1a'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(tx, ty); c.arc(tx, ty, 14, k * 2.094 - 0.52, k * 2.094 + 0.52); c.closePath(); c.fill(); } E(c, tx, ty, 5, 5, '#e8c040'); E(c, tx, ty, 3.5, 3.5, '#1a1a1a'); T(c, '방사선 관리구역', tx, 374, 9, '#1a1a1a', 800); }
  R(c, X(0) - 30, 0, 60, GY, '#4a4e56'); R(c, X(0) - 30, 0, 4, GY, 'rgba(255,255,255,0.08)'); // containment wall at the airlock
  c.restore();
};
SEG_BACK.ppool = (c, s, cam, st) => {
  const ab = segClip(c, s, cam); if (!ab) return; const [a, b] = ab, X = segX(s, cam);
  plantWall(c, a, b, cam, [[0, '#c8ccd0'], [1, '#a0a6ac']]);
  const wx = X(160), ww = 760, wy = 140, wh = GY - 200; // observation window into the pool hall
  R(c, wx - 12, wy - 12, ww + 24, wh + 24, '#4a5058'); R(c, wx - 12, wy - 12, ww + 24, 3, '#6a7078');
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  R(c, wx, wy, ww, wh, vg(c, wy, wy + wh, [[0, '#4a5660'], [1, '#6a767e']])); // far wall of the hall
  c.fillStyle = 'rgba(0,0,0,0.1)'; for (let k = 1; k < 6; k++) c.fillRect(wx + k * ww / 6, wy, 1.5, wh);
  R(c, wx, wy + 22, ww, 14, '#c8a030'); R(c, wx, wy + 22, ww, 2, '#e8c050'); // bridge crane rails
  R(c, wx + 250, wy + 36, 200, 18, '#d8b038'); R(c, wx + 340, wy + 54, 30, 16, '#b08820'); R(c, wx + 354, wy + 70, 3, 80, '#2a2a2a'); // bridge and mast
  const py = wy + wh - 120, near = wy + wh - 14, inset = 70;
  R(c, wx, py - 8, ww, 8, '#8a9096'); for (let x = wx + 10; x < wx + ww; x += 40) R(c, x, py - 34, 3, 26, '#e8c040'); R(c, wx, py - 34, ww, 3, '#e8c040'); // far rim and its railing
  PG(c, [wx + inset, py, wx + ww - inset, py, wx + ww, near, wx, near], vg(c, py, near, [[0, '#1a5a8a'], [0.5, '#2a8ac0'], [1, '#5ac0e8']])); // water at a slant
  const cell = (u, t) => [wx + inset * (1 - t) + u * (ww - 2 * inset * (1 - t)), py + t * (near - py)];
  for (let r = 0; r < 6; r++) for (let q = 0; q < 14; q++) { // fuel racks under the water: cells with a bright top
    const t0 = 0.12 + r * 0.14, t1 = t0 + 0.1, u0 = 0.04 + q * 0.0686, u1 = u0 + 0.055;
    const A = cell(u0, t0), B = cell(u1, t0), C = cell(u1, t1), D = cell(u0, t1);
    PG(c, [A[0], A[1], B[0], B[1], C[0], C[1], D[0], D[1]], rgba('#0a3050', 0.45));
    const m = cell((u0 + u1) / 2, (t0 + t1) / 2); E(c, m[0], m[1], 5 + r * 0.6, 2 + r * 0.3, rgba('#a8f0ff', 0.55));
  }
  for (let i = 0; i < 9; i++) { const t = 0.1 + hash01(i + 40) * 0.85, w0 = 40 + hash01(i + 50) * 80, m = cell(hash01(i + 60), t); R(c, m[0] - w0 / 2, m[1], w0, 1.2, rgba('#e8fcff', 0.25 + 0.15 * Math.sin(st.t * 1.5 + i))); } // ripples
  Lights.glow(wx + ww / 2, near - 30, 300, '#5ac8ff', 0.2);
  R(c, wx, near, ww, wh, '#8a9096'); R(c, wx, near, ww, 2, '#b8bcc0'); // near rim
  c.restore();
  R(c, wx + ww / 2 - 3, wy, 6, wh, '#4a5058'); R(c, wx, wy, ww, wh, rgba('#c8e0f0', 0.06)); R(c, wx + 30, wy + 10, 120, 2, rgba('#ffffff', 0.18)); // mullion, glass sheen
  RR(c, X(1000), 180, 140, 60, 3, '#e8c040'); T(c, '방사선 관리구역', X(1070), 210, 11, '#1a1a1a', 800);
  R(c, X(s.x1 - s.x0) - 40, 0, 40, GY, '#4a4e56'); // end of the route
  plantDoorway(c, X(0), '저장조');
  c.restore();
};

// ---- buildings on the route (desks, consoles, plaques) ----
BUILD_ART.pdesk = (c, b, st, x) => {
  
  R(c, x, GY - 90, b.w, 90, vg(c, GY - 90, GY, [[0, '#e8e4dc'], [1, '#c4c0b8']])); R(c, x - 6, GY - 96, b.w + 12, 8, '#8a8478'); R(c, x, GY - 60, b.w, 4, '#3a8a9a'); T(c, '안내 · 방문 접수', x + b.w / 2, GY - 34, 14, '#2a4a56', 800);
  R(c, x + 60, GY - 120, 40, 26, '#1a1e28'); R(c, x + 62, GY - 118, 36, 20, '#5a8ab0'); R(c, x + 78, GY - 96, 4, 4, '#1a1e28');
};
BUILD_ART.pmodel = (c, b, st, x) => {
  R(c, x + 20, GY - 70, b.w - 40, 70, '#5a5650'); R(c, x + 14, GY - 74, b.w - 28, 6, '#7a766e');
  R(c, x + 20, GY - 190, b.w - 40, 120, rgba('#c8dce8', 0.18)); R(c, x + 20, GY - 190, b.w - 40, 2, '#c8d8e0'); for (const ex of [x + 20, x + b.w - 22]) R(c, ex, GY - 190, 2, 120, '#c8d8e0');
  R(c, x + 30, GY - 86, b.w - 60, 12, '#6a8a5a'); R(c, x + 30, GY - 80, 70, 6, '#3a6a9a'); // ground and sea
  for (const dx of [80, 150]) { R(c, x + dx, GY - 118, 44, 32, '#e8e4dc'); c.beginPath(); c.ellipse(x + dx + 22, GY - 118, 22, 16, 0, Math.PI, 0); c.fillStyle = '#e8e4dc'; c.fill(); }
  R(c, x + 200, GY - 110, 50, 24, '#c8c4bc'); R(c, x + 220, GY - 160, 6, 74, '#e8e4dc'); R(c, x + 220, GY - 160, 6, 6, '#c84a3a');
};
BUILD_ART.pboard = (c, b, st, x) => {
  R(c, x, GY - 230, b.w, 130, '#7a6248'); R(c, x + 6, GY - 224, b.w - 12, 118, '#a88a64');
  for (let i = 0; i < 5; i++) R(c, x + 16 + (i % 3) * 58, GY - 214 + ((i / 3) | 0) * 56, 46, 48, ['#f2eee4', '#e8e0c8', '#e4e8f0', '#f0e8d8', '#f2eee4'][i]);
  T(c, '채용', x + 39, GY - 200, 10, '#2a3a6a', 800);
};
BUILD_ART.pconsole = (c, b, st, x) => {
  const w = b.w;
  PG(c, [x, GY - 60, x + w, GY - 60, x + w - 20, GY - 96, x + 20, GY - 96], '#5a6068'); R(c, x, GY - 60, w, 60, vg(c, GY - 60, GY, [[0, '#6a7078'], [1, '#4a5058']]));
  for (let i = 0; i < 5; i++) { const mx = x + 30 + i * ((w - 60) / 5); R(c, mx, GY - 156, 70, 56, '#1a1e24'); R(c, mx + 4, GY - 152, 62, 46, i % 2 ? '#2a5a7a' : '#1a3a4a'); for (let k = 0; k < 4; k++) R(c, mx + 10, GY - 144 + k * 10, 20 + hash01(i * 4 + k) * 30, 3, k === 2 && i === 3 ? '#e8a040' : '#5ad0a0'); Lights.rect(mx + 4, GY - 152, 62, 46, '#5ab0e0', 0.08); }
  for (const dx of [90, w - 130]) { R(c, x + dx, GY - 44, 40, 8, '#2a2e36'); R(c, x + dx + 4, GY - 84, 32, 40, '#2a2e36'); R(c, x + dx + 18, GY - 36, 4, 36, '#1a1e24'); } // chairs
};
BUILD_ART.pinfo = (c, b, st, x) => {
  const cx = x + b.w / 2; R(c, cx - 3, GY - 70, 6, 70, '#3a3e46');
  PG(c, [cx - 44, GY - 70, cx + 44, GY - 70, cx + 40, GY - 120, cx - 40, GY - 120], '#2a4a56'); for (let i = 0; i < 4; i++) R(c, cx - 30, GY - 110 + i * 9, 60 - (i % 2) * 14, 2, '#c8dce4');
};
BUILD_ART.plock = (c, b, st, x) => {
  R(c, x, GY - 260, b.w, 260, '#4a4e56'); R(c, x + 24, GY - 220, b.w - 48, 220, '#6a7078');
  R(c, x + 30, GY - 214, b.w - 60, 214, vg(c, GY - 214, GY, [[0, '#a8aeb4'], [1, '#868c92']])); E(c, x + b.w / 2, GY - 120, 30, 30, '#7a8086'); E(c, x + b.w / 2, GY - 120, 24, 24, '#9aa0a6'); R(c, x + b.w / 2 - 24, GY - 122, 48, 4, '#6a7076'); // airlock hatch wheel
  RR(c, x + 20, GY - 250, b.w - 40, 22, 3, '#e8c040'); T(c, '관리구역 출입', x + b.w / 2, GY - 239, 11, '#1a1a1a', 800);
};
const FAC_ACT = {}; // merged into BUILD_ACT by main.js
for (const k of ['pdesk', 'pmodel', 'pboard', 'pinfo', 'plock']) FAC_ACT[k] = b => [b.label, () => dialog(b.who, typeof b.lines === 'function' ? b.lines() : b.lines)];
FAC_ACT.pconsole = b => [G.quests && G.quests.q_plant === 'active' ? '제어 콘솔 조작 (사보타주)' : b.label, () => {
  if (G.quests && G.quests.q_plant === 'active') {
    const guardsLeft = typeof Combat !== 'undefined' && Combat.aliveNear ? Combat.aliveNear(3530, 1900) : 0;
    if (guardsLeft > 0) return say(`주제어실 근처에 무장 경비 ${guardsLeft}명이 남아 있다! 먼저 제압하자.`, 3);
    choose('주제어실 · 비상 안전 차단 콘솔', [
      { label: '⚡ 냉각·터빈 안전 차단기 강제 트립 (사보타주)', sub: '멜트다운 없이 발전만 깔끔하게 중단 · 의뢰 완료', price: 0, run: () => fade(() => {
        G.quests.q_plant = 'sabotaged'; G.minutes += 20; addStress(8);
        dialog('', [
          '찰칵— 철컥! 비상 안전 차단 밸브를 내리고 터빈 제어 회로를 깔끔하게 끊어 냈다.',
          '원자로는 자동 정지 모드로 안전하게 내려갔고, 발전소 전체 터빈이 묵직하게 멈춰 선다.',
          '경보가 울리기 전에 빠져나가 바람곶 해수욕장의 하얀 치어에게 보고하자!',
        ]);
      }) },
      { label: '운전원에게 말만 걸기', sub: '평소 대화', price: 0, run: () => dialog(b.who, b.lines()) },
    ]);
    return;
  }
  dialog(b.who, typeof b.lines === 'function' ? b.lines() : b.lines);
}];
