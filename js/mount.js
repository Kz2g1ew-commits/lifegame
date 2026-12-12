'use strict';
// ================= 매봉산 =================
// Past the reservoir at the end of 들녘마을. Trailhead (parking, ranger office, a mountain-vegetable restaurant),
// a valley with a stream and a spring, the deep forest off the trail (no entry: animal signs, a poacher's shack),
// and the summit (summit stone, a fire lookout, a viewing deck).
// Poaching will be pure combat (no traps); until the combat system exists the animal signs can only be looked at.
// Kept ready for it: what each spot holds (gun tables), loot, the rangers (rangerCheck after shots) and selling. Meat goes to the old man in the shack, bile and musk to the fence.
AREAS.mount = {
  id: 'mount', name: '매봉산', w: 12000, far: 'mount', refl: 0.02,
  exits: { left: { area: 'farm', x: 21760 } },
  pal: { // packed earth and leaf litter
    dusk: { ground: [[0, '#8a7a62'], [0.25, '#6e604e'], [0.7, '#4a4038'], [1, '#262024']] },
    night: { ground: [[0, '#5e6a70'], [0.25, '#4a5660'], [0.7, '#323c4a'], [1, '#1c222e']] },
  },
  segments: [
    { id: 'trailhead', name: '등산로 입구', x0: 0, x1: 2600, color: '#7a8a5a', back: 'mslope' },
    { id: 'valley', name: '매봉 계곡', x0: 2600, x1: 5600, color: '#3a8a8a', back: 'valley' },
    { id: 'deep', name: '깊은 숲', x0: 5600, x1: 9400, color: '#3a5a3a', back: 'deepwood' },
    { id: 'summit', name: '매봉 정상', x0: 9400, x1: 12000, color: '#9a8a6a', back: 'summit' },
  ],
  buildings: [
    { id: 'ranger', kind: 'ranger', x: 820, w: 320, name: '매봉산 관리사무소', door: 980, open: [9, 18] },
    { id: 'sanchae', kind: 'sanchae', x: 1500, w: 380, name: '매봉 산채식당', door: 1690, open: [10, 20] },
    { id: 'phut', kind: 'phut', x: 7560, w: 320, name: '외딴 움막', door: 7720, hidden: true }, // not on the map
    { id: 'lookout', kind: 'lookout', x: 10560, w: 170, name: '산불감시초소', door: 10645 },
  ],
  props: [
    { kind: 'busstop', x: 210 }, { kind: 'trailmap', x: 380 }, { kind: 'airgun', x: 2410 },
    { kind: 'spring', x: 3500 }, { kind: 'herbpath', x: 4250 }, { kind: 'mbench', x: 4850 },
    { kind: 'nogo', x: 5760 }, { kind: 'tcam', x: 6160 }, { kind: 'huntpath', x: 6480 },
    { kind: 'peak', x: 10100 }, { kind: 'mbench', x: 11300 },
  ],
};
(A => { // trees along the trail; dense in the deep forest
  for (let x = 2700; x < 9300; x += 420 + Math.floor(hash01(x + 3) * 380)) if (Math.abs(x - 7720) > 260 && !A.props.some(p => Math.abs(p.x - x) < 160)) A.props.push({ kind: 'mtree', x, pine: hash01(x) < 0.5, deep: x > 5600 });
})(AREAS.mount);

// ================= 매봉 약초 골짜기 (전용 채집 구역) =================
AREAS.herbvalley = {
  id: 'herbvalley', name: '매봉 약초 골짜기', w: 7600, far: 'mount', refl: 0.02, noCar: true,
  exits: { left: { area: 'mount', x: 4250 } },
  pal: AREAS.mount.pal,
  segments: [
    { id: 'hv_moss',   name: '이끼 계곡',     x0: 0,    x1: 2500, color: '#3a8a78', back: 'valley' },
    { id: 'hv_slope',  name: '양지 약초 비탈', x0: 2500, x1: 5200, color: '#64884a', back: 'mslope' },
    { id: 'hv_shrine', name: '음지 심마니 터', x0: 5200, x1: 7600, color: '#2e5840', back: 'deepwood' },
  ],
  buildings: [],
  props: [
    { kind: 'trailback', x: 220, label: '← 매봉 계곡 등산로', toArea: 'mount', toX: 4250 },
    { kind: 'mbench', x: 3820 },
    { kind: 'cairn', x: 7180 },
    // 14 spacious herb patches across 3 zones (no wildlife interruption)
    ...[680, 1140, 1620, 2060, 2360].map(x => ({ kind: 'herb', x, deep: false })),
    ...[2860, 3360, 4180, 4640, 5020].map(x => ({ kind: 'herb', x, deep: true })),
    ...[5560, 6080, 6540, 6900].map(x => ({ kind: 'herb', x, deep: true, prime: true })),
  ],
};
(A => {
  for (let x = 420; x < 7400; x += 380 + Math.floor(hash01(x + 19) * 340))
    if (!A.props.some(p => Math.abs(p.x - x) < 150)) A.props.push({ kind: 'mtree', x, pine: hash01(x + 7) < 0.45, deep: x > 5000 });
})(AREAS.herbvalley);

// ================= 매봉 깊은 사냥터 (광활 격리 사냥 구역 · 1~2마리 랜덤 출몰) =================
AREAS.huntground = {
  id: 'huntground', name: '매봉 깊은 사냥터', w: 11200, far: 'mount', refl: 0.02, noCar: true,
  exits: { left: { area: 'mount', x: 6480 } },
  pal: AREAS.mount.pal,
  segments: [
    { id: 'hg_deer',   name: '고라니 숲길',  x0: 0,    x1: 3800,  color: '#3e5e3c', back: 'deepwood' },
    { id: 'hg_wallow', name: '진흙 목욕터',  x0: 3800, x1: 7600,  color: '#4e5842', back: 'valley' },
    { id: 'hg_canyon', name: '바위 협곡',    x0: 7600, x1: 11200, color: '#384640', back: 'deepwood' },
  ],
  buildings: [],
  props: [
    { kind: 'trailback', x: 220, label: '← 매봉산 깊은 숲', toArea: 'mount', toX: 6480 },
    { kind: 'hunttrack', x: 520 },
    { kind: 'spot', x: 2150, id: 's1' },
    { kind: 'spot', x: 5750, id: 's2' },
    { kind: 'spot', x: 9650, id: 's3' },
  ],
};
(A => {
  for (let x = 720; x < 11000; x += 420 + Math.floor(hash01(x + 41) * 380))
    if (!A.props.some(p => Math.abs(p.x - x) < 160)) A.props.push({ kind: 'mtree', x, pine: hash01(x + 11) < 0.55, deep: true });
})(AREAS.huntground);
// the farm's far end leads here
AREAS.farm.exits.right = { area: 'mount', x: 240 };
AREAS.farm.props.push({ kind: 'roadsign', x: 21500, lines: ['매봉산 등산로 →'], col: '#5a4a2e' });

// ---------- ground (shared across mount, herbvalley, huntground) ----------
AREAS.mount.ground = (c, cam, st, P) => {
  for (const s of SEGMENTS) {
    const a = Math.max(0, s.x0 - cam), b = Math.min(W, s.x1 - cam); if (b <= a) continue;
    c.save(); c.beginPath(); c.rect(a, GY, b - a, H - GY); c.clip();
    if (s.id === 'trailhead') { // asphalt car park up to the gate, then a dirt path
      const g = Math.min(b, Math.max(a, 2100 - cam));
      if (g > a) { R(c, a, GY, g - a, H - GY, vg(c, GY, H, [[0, nk(P, '#6a6c70', '#3a4252')], [1, nk(P, '#3a3c42', '#1c222e')]])); for (let u = 160; u < 2100; u += 180) { const x = u - cam; if (x > a - 4 && x < g) PG(c, [x, GY + 20, x + 3, GY + 20, x + 18, H, x + 15, H], rgba('#e8e4dc', 0.5)); } }
    } else if (s.id === 'summit') { // bare rock with cracks
      const rock = vg(c, GY, H, [[0, nk(P, '#8a8478', '#4a5262')], [1, nk(P, '#4e4a44', '#242a36')]]), e0 = s.x0 - cam; // the dirt path gives way to rock over 240px
      for (let x = a; x < b; x += 8) { c.globalAlpha = clamp((x - e0) / 240, 0, 1); R(c, x, GY, 8.5, H - GY, rock); } c.globalAlpha = 1;
      for (let k = 0; k < 24; k++) { const x = s.x0 + hash01(k + 600) * (s.x1 - s.x0) - cam; if (x < a - 60 || x > b + 60) continue; const y = GY + 14 + hash01(k + 610) * 150; c.strokeStyle = 'rgba(0,0,16,0.22)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y + 6); c.lineTo(x + 52, y + 2); c.stroke(); }
    }
    if (s.id !== 'summit') {
      // Soft dappled canopy leaf shadows & warm sunlit patches across the forest trail
      const pStart = s.id === 'trailhead' ? Math.max(a, 2100 - cam) : a;
      if (b > pStart) {
        for (let u = Math.floor((pStart + cam) / 180) * 180; u < b + cam + 180; u += 180) {
          const sx = u + hash01(u + 91) * 90 - cam, sy = GY + 28 + hash01(u + 93) * 108;
          const rw = 48 + hash01(u + 95) * 60, rh = 11 + hash01(u + 97) * 13;
          c.save(); c.translate(sx, sy); c.scale(1, rh / rw);
          const sg = c.createRadialGradient(0, 0, 0, 0, 0, rw);
          sg.addColorStop(0, P.k < 0.55 ? 'rgba(18,28,20,0.12)' : 'rgba(6,10,20,0.16)');
          sg.addColorStop(1, 'rgba(18,28,20,0)');
          c.fillStyle = sg; c.fillRect(-rw, -rw, rw * 2, rw * 2); c.restore();
          if (P.k < 0.5 && hash01(u + 99) < 0.45) {
            c.save(); c.translate(sx + 34, sy - 6); c.scale(1, (rh * 0.6) / (rw * 0.55));
            const lg = c.createRadialGradient(0, 0, 0, 0, 0, rw * 0.55);
            lg.addColorStop(0, 'rgba(246,222,164,0.09)'); lg.addColorStop(1, 'rgba(246,222,164,0)');
            c.fillStyle = lg; c.fillRect(-rw, -rw, rw * 2, rw * 2); c.restore();
          }
        }
      }
      // Verge grass tufts along top dirt seam + scattered fallen leaves, mossy stones & surface roots
      for (let u = Math.floor((pStart + cam) / 48) * 48; u < b + cam + 48; u += 48) {
        if (s.id === 'trailhead' && u < 2100) continue;
        const gx = u + hash01(u + 31) * 28 - cam;
        E(c, gx, GY + 3, 12 + hash01(u + 33) * 12, 4.5, rgba(nk(P, '#3a5436', '#141e26'), 0.65));
      }
      for (let k = 0; k < 96; k++) {
        const x = s.x0 + hash01(k + 700 + s.x0) * (s.x1 - s.x0) - cam; if (x < a - 24 || x > b + 24 || (s.id === 'trailhead' && x + cam < 2100)) continue;
        const y = GY + 12 + hash01(k + 710) * 160, r = hash01(k + 720);
        if (r < 0.52) E(c, x, y, 3.2 + r * 4, 1.5, rgba(nk(P, ['#a66b3a', '#8c7a3e', '#6c4d2e', '#586a3a'][k % 4], '#303848'), 0.58));
        else if (r < 0.78) { E(c, x, y, 6, 3.2, nk(P, '#7e7a70', '#384050')); E(c, x - 1.5, y - 1, 3.5, 1.5, nk(P, '#9e9a90', '#485264')); }
        else { c.strokeStyle = nk(P, '#4a3828', '#1c222e'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 26, y); c.quadraticCurveTo(x, y - 5, x + 28, y + 2); c.stroke(); }
      }
    }
    c.restore();
  }
};
AREAS.herbvalley.ground = AREAS.huntground.ground = AREAS.mount.ground;

// ---------- far: layered misty Korean mountain ranges with valley fog ----------
function mRidgeCurve(w, base, amp, seed, bumps = 0) {
  const r = rng(seed), q = f => (Math.max(1, Math.round(f * w / (Math.PI * 2))) * Math.PI * 2) / w;
  const ph = [r() * 6, r() * 6, r() * 6], f = [q(0.0013 + r() * 0.0006), q(0.0041 + r() * 0.001), q(0.011)], fb = q(0.09);
  return x => base - amp * (0.55 * Math.sin(x * f[0] + ph[0]) + 0.3 * Math.sin(x * f[1] + ph[1]) + 0.15 * Math.sin(x * f[2] + ph[2])) - (bumps ? bumps * Math.abs(Math.sin(x * fb + ph[2])) : 0);
}
function drawFarRidge(c, w, yFn, base, amp, stops, litCol, shadeCol, step = 6) {
  c.beginPath(); c.moveTo(-10, GY + 2);
  for (let x = -10; x <= w + 10; x += step) c.lineTo(x, yFn(x));
  c.lineTo(w + 10, GY + 2); c.closePath();
  c.fillStyle = vg(c, base - amp - 12, GY, stops); c.fill();
  // Sunlit left-facing slopes & shaded right-facing valley wedges (sun is on left)
  c.save(); c.clip();
  for (let x = 0; x < w; x += 28) {
    const y0 = yFn(x), y1 = yFn(x + 28), slope = y1 - y0;
    if (slope < -2.2) { // rising left-facing flank catches light
      for (const ox of [-w, 0, w]) PG(c, [x + ox, y0, x + ox + 28, y1, x + ox + 16, GY, x + ox - 18, GY], litCol);
    } else if (slope > 2.4) { // descending right-facing valley wedge in cool shadow
      for (const ox of [-w, 0, w]) PG(c, [x + ox, y0, x + ox + 28, y1, x + ox + 46, GY, x + ox + 10, GY], shadeCol);
    }
  }
  c.restore();
}
function drawValleyMistPockets(c, w, yFn, col, maxAlpha) {
  for (let x = 0; x < w; x += 48) {
    const yc = yFn(x), yl = yFn(x - 64), yr = yFn(x + 64);
    if (yc >= yl - 4 && yc >= yr - 4) { // valley trough
      const rx = 95 + hash01(x + 71) * 85, ry = 22 + hash01(x + 73) * 16;
      for (const ox of [-w, 0, w]) {
        const mg = c.createRadialGradient(x + ox, yc + 18, 4, x + ox, yc + 18, rx);
        mg.addColorStop(0, rgba(col, maxAlpha));
        mg.addColorStop(0.65, rgba(col, maxAlpha * 0.45));
        mg.addColorStop(1, rgba(col, 0));
        c.save(); c.translate(x + ox, yc + 18); c.scale(1, ry / rx);
        c.fillStyle = mg; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
  }
}
FAR_ART.mount = (ca, cb, night, wA, wB) => {
  farClouds(ca, night, wA, 53);
  // 1st distant misty mountain range
  const y1 = mRidgeCurve(wA, GY - 252, 112, 11);
  drawFarRidge(ca, wA, y1, GY - 252, 112,
    okStops(night ? [[0, '#2a386e'], [1, '#3c487c']] : [[0, '#5a648a'], [1, '#8b7f98']], 12),
    rgba(night ? '#465896' : '#a8a2bc', 0.16), rgba(night ? '#162044' : '#3e4668', 0.18));
  drawValleyMistPockets(ca, wA, y1, night ? '#3a4a82' : '#cfc2ce', night ? 0.24 : 0.30);

  // 2nd mid-far layered range (cool blue-green Korean mountain ridge)
  const y2 = mRidgeCurve(wA, GY - 182, 82, 17);
  drawFarRidge(ca, wA, y2, GY - 182, 82,
    okStops(night ? [[0, '#202d5a'], [1, '#34406a']] : [[0, '#445a6e'], [1, '#6a6f80']], 12),
    rgba(night ? '#364a82' : '#7892a4', 0.15), rgba(night ? '#121c3c' : '#2d3d4e', 0.20));
  drawValleyMistPockets(ca, wA, y2, night ? '#2c3c68' : '#d6dcd8', night ? 0.26 : 0.34);
  farHaze(ca, night, wA, 50);

  // 3rd closer forested shoulder with organic serrated pines & broadleaf clusters anchored ON y3(x)
  const y3 = mRidgeCurve(wB, GY - 124, 58, 19, 3);
  drawFarRidge(cb, wB, y3, GY - 124, 58,
    okStops(night ? [[0, '#162244'], [1, '#222e52']] : [[0, '#2f4450'], [1, '#46545e']], 12),
    rgba(night ? '#243662' : '#4a686e', 0.14), rgba(night ? '#0d152e' : '#1e2e38', 0.22), 4);
  const tr = rng(407);
  const silPine = night ? '#111b36' : '#263a42';
  const silLeaf = night ? '#152140' : '#2f454b';
  for (let x = 0; x < wB; x += 15 + tr() * 14) {
    const sy = y3(x) + 3; // firmly rooted INTO the ridge
    const h = 16 + tr() * 24, w = 7 + tr() * 8;
    const isPine = tr() < 0.62;
    for (const ox of [-wB, 0, wB]) {
      const tx = x + ox;
      if (tx < -40 || tx > wB + 40) continue;
      if (isPine) {
        // Asymmetric 9-point serrated pine silhouette
        PG(cb, [
          tx, sy - h,
          tx - w * 0.42, sy - h * 0.62, tx - w * 0.22, sy - h * 0.58,
          tx - w * 0.78, sy - h * 0.26, tx - w * 0.48, sy - h * 0.22,
          tx - w * 1.02, sy + 6, tx + w * 0.96, sy + 6,
          tx + w * 0.46, sy - h * 0.26, tx + w * 0.74, sy - h * 0.30,
          tx + w * 0.24, sy - h * 0.62, tx + w * 0.44, sy - h * 0.65,
        ], silPine);
      } else {
        // Clustered 3-lobe broadleaf bezier woodland mound
        cb.fillStyle = silLeaf;
        cb.beginPath();
        cb.moveTo(tx - w * 1.35, sy + 6);
        cb.quadraticCurveTo(tx - w * 1.25, sy - h * 0.52, tx - w * 0.48, sy - h * 0.66);
        cb.quadraticCurveTo(tx - w * 0.05, sy - h * 0.98, tx + w * 0.45, sy - h * 0.72);
        cb.quadraticCurveTo(tx + w * 1.28, sy - h * 0.55, tx + w * 1.32, sy + 6);
        cb.closePath(); cb.fill();
      }
    }
  }
  drawValleyMistPockets(cb, wB, y3, night ? '#1e2e52' : '#aebfb8', night ? 0.20 : 0.26);
  R(cb, 0, GY - 82, wB, 82, vg(cb, GY - 82, GY, [[0, rgba(night ? '#203054' : '#9cb4b2', 0)], [1, rgba(night ? '#203054' : '#b4c6be', night ? 0.18 : 0.24)]]));
};

// ---------- near backs: deep atmospheric forest layers, organic trees, god-rays & environmental storytelling ----------
const mSpan = (s, cam) => { const X = segX(s, cam); return [X, Math.max(-20, X(0)), Math.min(W + 20, X(s.x1 - s.x0))]; };
const edgeH = s => { const i = SEGMENTS.indexOf(s), nb = j => SEGMENTS[j] && SEGMENTS[j].back !== 'summit'; return [nb(i - 1) ? GY - 110 : GY - 30, nb(i + 1) ? GY - 110 : GY - 30]; };

function hillside(c, a, b, cam, base, amp, col, top, seed, s) {
  const [hl, hr] = edgeH(s), ease = t => t * t * (3 - 2 * t);
  const yAt = u => {
    const y = base - amp * (0.58 + 0.42 * Math.sin(u * 0.0021 + seed)) - 12 * Math.sin(u * 0.013 + seed * 2) - 4.5 * Math.cos(u * 0.036 + seed);
    const tl = ease(clamp((u - s.x0) / 500, 0, 1)), tr = ease(clamp((s.x1 - u) / 500, 0, 1));
    return tl < 1 ? hl + (y - hl) * tl : hr + (y - hr) * tr;
  };
  c.beginPath(); c.moveTo(a, GY); c.lineTo(a, yAt(a + cam));
  const u0 = Math.ceil((a + cam) / 6) * 6, u1 = b + cam;
  for (let u = u0; u < u1; u += 6) c.lineTo(u - cam, yAt(u));
  c.lineTo(b, yAt(u1)); c.lineTo(b, GY); c.closePath();
  c.fillStyle = vg(c, base - amp, GY, [[0, top], [1, col]]); c.fill();
}

// Mid-ground dense silhouetted forest tree wall (0.88 subtle depth parallax + varied bases + tapered mist)
function midForestWall(c, a, b, cam, s, P, dark, seed) {
  const [hl, hr] = edgeH(s);
  const wallCol = nk(P, dark ? '#1d2d28' : '#2a4038', '#0e1624');
  const wallHi  = nk(P, dark ? '#253a32' : '#355045', '#131d2e');
  const mistCol = nk(P, dark ? '#4d665c' : '#8aa89c', '#223250');
  const pCam = cam * 0.90 + s.x0 * 0.10;
  const step = 44;
  c.save(); c.beginPath(); c.rect(a, 0, b - a, GY + 2); c.clip();
  for (let u = Math.floor((a + pCam - 70) / step) * step; u < b + pCam + 70; u += step) {
    if (u < s.x0 + 36 || u > s.x1 - 36) continue;
    if ((hr > GY - 60 && s.x1 - u < 240) || (hl > GY - 60 && u - s.x0 < 240)) continue;
    const x = u + (hash01(u + seed) - 0.5) * 26 - pCam;
    const h = (dark ? 172 : 144) + hash01(u + seed + 3) * 86;
    const baseY = GY - 18 - hash01(u + seed + 5) * 14, topY = baseY - h;
    // Tapered trunk
    PG(c, [x - 4.5, baseY, x + 4.5, baseY, x + 1.8, topY + 12, x - 1.8, topY + 12], wallCol);
    if (hash01(u + seed + 7) < 0.58) {
      // Serrated conifer silhouette
      const w = 22 + hash01(u + seed + 9) * 14;
      PG(c, [
        x, topY,
        x - w * 0.44, topY + h * 0.24, x - w * 0.24, topY + h * 0.27,
        x - w * 0.78, topY + h * 0.52, x - w * 0.52, topY + h * 0.56,
        x - w * 1.06, topY + h * 0.80, x + w * 0.98, topY + h * 0.78,
        x + w * 0.50, topY + h * 0.54, x + w * 0.74, topY + h * 0.50,
        x + w * 0.22, topY + h * 0.26, x + w * 0.42, topY + h * 0.22,
      ], wallCol);
      // Left sunlit plane on conifer
      PG(c, [x, topY, x - w * 0.44, topY + h * 0.24, x - w * 0.24, topY + h * 0.27, x - w * 0.78, topY + h * 0.52, x - 2, topY + h * 0.50], wallHi);
    } else {
      // Organic bezier broadleaf cluster
      const r = 26 + hash01(u + seed + 11) * 18, cy = topY + r * 0.95;
      c.fillStyle = wallCol;
      c.beginPath();
      c.moveTo(x - r * 1.15, cy + r * 0.45);
      c.bezierCurveTo(x - r * 1.25, cy - r * 0.35, x - r * 0.65, cy - r * 0.95, x, cy - r * 0.88);
      c.bezierCurveTo(x + r * 0.72, cy - r * 0.92, x + r * 1.22, cy - r * 0.25, x + r * 1.12, cy + r * 0.45);
      c.closePath(); c.fill();
      c.fillStyle = wallHi;
      c.beginPath();
      c.moveTo(x - r * 1.02, cy + r * 0.12);
      c.bezierCurveTo(x - r * 1.08, cy - r * 0.42, x - r * 0.55, cy - r * 0.88, x + r * 0.10, cy - r * 0.80);
      c.quadraticCurveTo(x - r * 0.18, cy - r * 0.18, x - r * 1.02, cy + r * 0.12);
      c.closePath(); c.fill();
    }
  }
  c.restore();
  // Soft edge-faded mist veil (no hard vertical segment seam!)
  const mistG = vg(c, GY - 178, GY - 12, [
    [0, rgba(mistCol, 0)],
    [0.55, rgba(mistCol, dark ? 0.15 : 0.20)],
    [1, rgba(mistCol, dark ? 0.24 : 0.28)],
  ]);
  bandFade(c, a, b, GY - 178, 166, mistG, 180);
}

// Subtle slanting forest canopy light shafts (sunlit day, golden sunset, cool silver-indigo moonlight)
function forestRays(c, a, b, cam, s, P, intensity = 1) {
  const day = P.k < 0.45, dusk = P.k >= 0.45 && P.k < 0.75;
  const col = day ? '#fff4d4' : dusk ? '#ffc682' : '#96b4ec';
  const alpha = (day ? 0.085 : dusk ? 0.095 : 0.065) * intensity;
  c.save();
  c.beginPath(); c.rect(a, 0, b - a, GY + 8); c.clip();
  for (let u = Math.floor((a + cam - 220) / 360) * 360; u < b + cam + 260; u += 360) {
    if (u < s.x0 + 80 || u > s.x1 - 80) continue;
    if (hash01(u + 503) < 0.32) continue;
    const x = u + hash01(u + 509) * 140 - cam;
    const bw = 38 + hash01(u + 517) * 56;
    const grad = vg(c, 40, GY, [[0, rgba(col, 0)], [0.25, rgba(col, alpha)], [0.85, rgba(col, alpha * 0.65)], [1, rgba(col, 0)]]);
    PG(c, [x + 95, 20, x + 95 + bw, 20, x - 35 + bw * 1.35, GY, x - 35, GY], grad);
  }
  c.restore();
}

// Unified organic flat-plane tree renderer (Korean red pine / mossy oak / pale birch / maple accent)
// Uses single parametric trunkAt(t) so trunk, left sunlit bark plane, birch markings, branches & crown align 100%.
function drawOrganicTree(c, x, baseY, h, kind, seed, P, dark, swayRad = 0, isFore = false) {
  const isBirch = kind === 'birch', isMaple = kind === 'maple', isPine = kind === 'pine';
  const trDark = isBirch ? nk(P, '#c2beb6', '#505a6c') : isPine ? nk(P, dark ? '#462d24' : '#653f2f', '#1c1b26') : nk(P, dark ? '#29211c' : '#403228', '#141822');
  const trHi   = isBirch ? nk(P, '#e8e4dc', '#727d92') : isPine ? nk(P, dark ? '#6c4434' : '#965e44', '#2a2838') : nk(P, dark ? '#42352c' : '#624d3c', '#222838');
  const lean   = (hash01(seed + 3) - 0.5) * 26;
  const bend   = (hash01(seed + 5) - 0.5) * 18;
  const topY   = baseY - h;
  const tw0    = Math.max(6, h * (isFore ? 0.048 : 0.043)), tw1 = Math.max(2.6, h * 0.017);
  const trTopY = topY + h * (isPine ? 0.10 : 0.18);

  // Single quadratic Bezier centerline for the entire trunk: t in [0, 1] from base to crown attachment
  const p0x = x, p0y = baseY;
  const p1x = x + lean * 0.45 + bend, p1y = baseY - h * 0.50;
  const p2x = x + lean, p2y = trTopY;
  const trunkAt = t => {
    const it = 1 - t;
    return [
      it * it * p0x + 2 * it * t * p1x + t * t * p2x,
      it * it * p0y + 2 * it * t * p1y + t * t * p2y,
      tw0 * (1 - t) + tw1 * t,
    ];
  };

  // Root flare (3 organic prongs) + tapered curved trunk built directly from trunkAt(t)
  const N = 8, Lpts = [], Rpts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [cx, cy, w] = trunkAt(t);
    const flare = i === 0 ? 1.55 : i === 1 ? 1.12 : 1;
    Lpts.push([cx - w * flare, cy]);
    Rpts.push([cx + w * flare, cy]);
  }
  c.fillStyle = trDark;
  c.beginPath();
  c.moveTo(Lpts[0][0], Lpts[0][1] + 2);
  for (let i = 1; i <= N; i++) c.lineTo(Lpts[i][0], Lpts[i][1]);
  for (let i = N; i >= 0; i--) c.lineTo(Rpts[i][0], Rpts[i][1] + (i === 0 ? 2 : 0));
  c.closePath(); c.fill();
  if (isFore) {
    // Grounded 3-prong root buttress on foreground trees
    PG(c, [x - tw0 * 1.1, baseY - 12, x - tw0 * 2.25, baseY + 3, x - tw0 * 0.7, baseY + 3], trDark);
    PG(c, [x + tw0 * 0.9, baseY - 10, x + tw0 * 2.05, baseY + 3, x + tw0 * 0.5, baseY + 3], trDark);
    PG(c, [x - tw0 * 0.45, baseY - 8, x - tw0 * 0.15, baseY + 4, x + tw0 * 0.55, baseY + 4], trHi);
  }

  // Sunlit LEFT half of bark (sun is on left) — never a center pipe stripe
  c.fillStyle = trHi;
  c.beginPath();
  c.moveTo(Lpts[0][0] + tw0 * 0.18, Lpts[0][1] + 1);
  for (let i = 1; i <= N; i++) c.lineTo(Lpts[i][0] + (i < N ? 1 : 0), Lpts[i][1]);
  for (let i = N; i >= 0; i--) {
    const t = i / N, [cx, cy, w] = trunkAt(t);
    c.lineTo(cx - w * 0.08, cy + (i === 0 ? 1 : 0));
  }
  c.closePath(); c.fill();

  if (isBirch) {
    const dashCol = nk(P, '#4a484c', '#1e2430');
    for (let k = 0; k < 7; k++) {
      const f = 0.14 + k * 0.11, [bx, by, bw] = trunkAt(f);
      const off = (hash01(seed + k * 7) - 0.5) * bw * 0.6;
      R(c, bx - bw * 0.55 + off, by, bw * 1.05, 1.6, dashCol);
    }
  }

  // Foliage palette (slightly richer for foreground mtree so front/back clearly separate)
  const c0 = isMaple ? nk(P, '#5a2d26', '#1c1422') : nk(P, isFore ? (dark ? '#13241c' : '#1b3326') : (dark ? '#172922' : '#223b2f'), '#0c121e');
  const c1 = isMaple ? nk(P, '#8d4533', '#2a1d2e') : isBirch ? nk(P, '#4e6e43', '#162430') : nk(P, isFore ? (dark ? '#1f3829' : '#2b4c36') : (dark ? '#253f31' : '#32543d'), '#131d2c');
  const c2 = isMaple ? nk(P, '#bc6b43', '#3c293a') : isBirch ? nk(P, '#7c9a55', '#223442') : nk(P, isFore ? (dark ? '#31543a' : '#466f48') : (dark ? '#375941' : '#4c744e'), '#1c2b3e');

  // Optional gentle breeze sway around top crown pivot
  const [tx, ty] = trunkAt(1);
  c.save();
  if (swayRad) { c.translate(tx, ty + h * 0.18); c.rotate(swayRad); c.translate(-tx, -(ty + h * 0.18)); }

  if (isPine) {
    // Gnarled Korean red pine (소나무): tapered branches anchored directly to trunkAt(t) + notched 3-tone cloud needle pads
    const flip = hash01(seed + 19) < 0.5 ? 1 : -1;
    const specs = [
      [1.00, 0.04 * flip, -h * 0.05, h * 0.23, h * 0.078],
      [0.86, -0.17 * flip, h * 0.01, h * 0.21, h * 0.070],
      [0.77,  0.19 * flip, h * 0.03, h * 0.22, h * 0.072],
      [0.62, -0.18 * flip, h * 0.02, h * 0.19, h * 0.064],
      [0.52,  0.16 * flip, h * 0.03, h * 0.17, h * 0.058],
    ];
    // Branches drawn first from exact trunkAt(t)
    for (let i = 1; i < specs.length; i++) {
      const [tf, dxF, dyOff] = specs[i];
      const [bx, by] = trunkAt(tf);
      const px = bx + dxF * h, py = by + dyOff;
      const bw0 = Math.max(2.6, h * 0.017), bw1 = Math.max(1.2, h * 0.007);
      const midx = (bx + px) * 0.5, midy = (by + py) * 0.5 + 5;
      c.fillStyle = trDark;
      c.beginPath();
      c.moveTo(bx, by + bw0 * 0.8);
      c.quadraticCurveTo(midx, midy + bw0 * 0.5, px, py + bw1);
      c.lineTo(px, py - bw1);
      c.quadraticCurveTo(midx, midy - bw0 * 0.4, bx, by - bw0 * 0.6);
      c.closePath(); c.fill();
    }
    // Irregular multi-lobe cloud needle pads (3-tone: base shadow, mid, upper-left sunlit crown)
    for (let i = specs.length - 1; i >= 0; i--) {
      const [tf, dxF, dyOff, rx, ry] = specs[i];
      const [bx, by] = trunkAt(tf);
      const px = bx + dxF * h, py = by + dyOff;
      const skew = (hash01(seed + i * 13) - 0.5) * rx * 0.24;
      // Underside deep shadow silhouette
      c.fillStyle = c0;
      c.beginPath();
      c.moveTo(px - rx * 1.05, py + ry * 0.42);
      c.quadraticCurveTo(px - rx * 0.72, py - ry * 0.78, px - rx * 0.12 + skew, py - ry * 0.92);
      c.quadraticCurveTo(px + rx * 0.58, py - ry * 0.96, px + rx * 1.04, py + ry * 0.34);
      c.quadraticCurveTo(px + rx * 0.35, py + ry * 0.76, px - rx * 0.25, py + ry * 0.68);
      c.closePath(); c.fill();
      // Mid-tone crown mass
      c.fillStyle = c1;
      c.beginPath();
      c.moveTo(px - rx * 0.96, py + ry * 0.12);
      c.quadraticCurveTo(px - rx * 0.68, py - ry * 0.82, px - rx * 0.08 + skew, py - ry * 0.96);
      c.quadraticCurveTo(px + rx * 0.52, py - ry * 0.86, px + rx * 0.88, py + ry * 0.08);
      c.quadraticCurveTo(px + rx * 0.18, py + ry * 0.32, px - rx * 0.96, py + ry * 0.12);
      c.closePath(); c.fill();
      // Sunlit upper-left cap
      c.fillStyle = c2;
      c.beginPath();
      c.moveTo(px - rx * 0.82, py - ry * 0.08);
      c.quadraticCurveTo(px - rx * 0.48, py - ry * 0.90, px + rx * 0.12 + skew, py - ry * 0.88);
      c.quadraticCurveTo(px + rx * 0.42, py - ry * 0.58, px + rx * 0.24, py - ry * 0.18);
      c.quadraticCurveTo(px - rx * 0.28, py - ry * 0.04, px - rx * 0.82, py - ry * 0.08);
      c.closePath(); c.fill();
    }
  } else {
    // Organic asymmetric multi-lobe broadleaf canopy (3 irregular bezier masses + sunlit left planes + sky peek holes)
    const r = h * (0.21 + hash01(seed + 13) * 0.05);
    const [bx, by] = trunkAt(0.68);
    // Tapered Y-branches anchored on trunkAt
    c.strokeStyle = trDark; c.lineWidth = Math.max(2.6, h * 0.018); c.lineCap = 'round';
    c.beginPath();
    c.moveTo(bx, by); c.quadraticCurveTo(tx - r * 0.36, ty + 14, tx - r * 0.72, ty - 6);
    c.moveTo(bx, by - 4); c.quadraticCurveTo(tx + r * 0.38, ty + 16, tx + r * 0.76, ty - 4);
    c.stroke();

    const cy = topY + r * 0.90;
    const asym = (hash01(seed + 17) - 0.5) * r * 0.32;
    const drawCloud = (ox, oy, rx, ry, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(ox - rx, oy + ry * 0.28);
      c.bezierCurveTo(ox - rx * 1.08, oy - ry * 0.56, ox - rx * 0.42, oy - ry * 1.06, ox + rx * 0.08, oy - ry * 0.94);
      c.bezierCurveTo(ox + rx * 0.64, oy - ry * 1.04, ox + rx * 1.12, oy - ry * 0.42, ox + rx * 0.96, oy + ry * 0.34);
      c.bezierCurveTo(ox + rx * 0.54, oy + ry * 0.82, ox - rx * 0.56, oy + ry * 0.78, ox - rx, oy + ry * 0.28);
      c.closePath(); c.fill();
    };
    // Deep shadow base clusters (asymmetric)
    drawCloud(tx - r * 0.68, cy + r * 0.14, r * 0.86, r * 0.66, c0);
    drawCloud(tx + r * 0.72, cy + r * 0.20, r * 0.82, r * 0.64, c0);
    drawCloud(tx + asym * 0.4, cy + r * 0.30, r * 1.02, r * 0.64, c0);
    // Mid foliage planes shifted slightly up-left
    drawCloud(tx - r * 0.52, cy - r * 0.14, r * 0.88, r * 0.68, c1);
    drawCloud(tx + r * 0.48, cy - r * 0.04, r * 0.82, r * 0.66, c1);
    drawCloud(tx + asym * 0.5, cy - r * 0.38, r * 0.94, r * 0.70, c1);
    // Sunlit upper-left foliage crowns
    drawCloud(tx - r * 0.46, cy - r * 0.50, r * 0.64, r * 0.46, c2);
    drawCloud(tx + r * 0.16 + asym * 0.4, cy - r * 0.58, r * 0.54, r * 0.38, c2);
    // Subtle leaf-tuft edge clusters & tiny depth pocket
    E(c, tx - r * 1.16, cy - r * 0.04, r * 0.26, r * 0.20, c1);
    E(c, tx + r * 1.12, cy + r * 0.08, r * 0.24, r * 0.19, c0);
    E(c, tx + r * 0.24, cy + r * 0.18, r * 0.16, r * 0.12, c0);
  }
  c.restore();
}

// Forest floor environmental storytelling: clustered mossy boulders, arched ferns, growth-ring fallen logs & wildflowers
function forestFloorDetails(c, a, b, cam, s, P, dark, seed) {
  const fern0 = nk(P, dark ? '#1b3323' : '#284a30', '#0e1822');
  const fern1 = nk(P, dark ? '#2b4d33' : '#3d6941', '#162432');
  const rock0 = nk(P, '#5a5852', '#222a3a'), rock1 = nk(P, '#7e7c74', '#343e52'), rock2 = nk(P, '#44423e', '#181e2c');
  const moss  = nk(P, '#44683a', '#182834');
  for (let u = Math.floor((a + cam - 90) / 155) * 155; u < b + cam + 90; u += 155) {
    if (u < s.x0 + 60 || u > s.x1 - 60) continue;
    const x = u + hash01(u + seed) * 96 - cam, r = hash01(u + seed + 3);
    const dy = (hash01(u + seed + 4) - 0.5) * 6; // organic +-3px Y scatter
    const by = GY - 2 + dy;
    if (r < 0.34) {
      // Faceted mossy boulder + companion pebble + ground contact shadow
      const bw = 18 + hash01(u + seed + 5) * 20, bh = 12 + hash01(u + seed + 7) * 14;
      const v = Math.floor(hash01(u + seed + 6) * 3);
      E(c, x + 4, by + 2, bw * 1.05, 3.6, 'rgba(0,6,14,0.22)');
      if (v === 0) {
        PG(c, [x - bw, by, x - bw * 0.72, by - bh, x + bw * 0.12, by - bh * 1.15, x + bw * 0.85, by - bh * 0.62, x + bw, by], rock0);
        PG(c, [x - bw * 0.72, by - bh, x + bw * 0.12, by - bh * 1.15, x + bw * 0.36, by - bh * 0.50, x - bw * 0.42, by - bh * 0.44], rock1);
        PG(c, [x + bw * 0.12, by - bh * 1.15, x + bw * 0.85, by - bh * 0.62, x + bw, by, x + bw * 0.36, by], rock2);
      } else if (v === 1) {
        PG(c, [x - bw * 0.95, by, x - bw * 0.52, by - bh * 1.12, x + bw * 0.48, by - bh * 0.92, x + bw * 0.98, by], rock0);
        PG(c, [x - bw * 0.95, by, x - bw * 0.52, by - bh * 1.12, x + bw * 0.08, by - bh * 0.58, x - bw * 0.25, by], rock1);
      } else {
        PG(c, [x - bw, by, x - bw * 0.84, by - bh * 0.68, x - bw * 0.12, by - bh * 1.10, x + bw * 0.72, by - bh * 0.76, x + bw * 0.96, by], rock0);
        PG(c, [x - bw * 0.84, by - bh * 0.68, x - bw * 0.12, by - bh * 1.10, x + bw * 0.28, by - bh * 0.54, x - bw * 0.50, by - bh * 0.34], rock1);
      }
      // Top-hugging polygonal moss cap
      PG(c, [x - bw * 0.68, by - bh * 0.78, x - bw * 0.18, by - bh * 1.12, x + bw * 0.28, by - bh * 0.96, x + bw * 0.10, by - bh * 0.70, x - bw * 0.44, by - bh * 0.64], moss);
      // Companion side rock
      PG(c, [x + bw * 0.85, by + 1, x + bw * 1.05, by - bh * 0.38, x + bw * 1.38, by - bh * 0.28, x + bw * 1.48, by + 1], rock0);
    } else if (r < 0.74) {
      // Arched fern cluster (2-3 fronds with central rachis + paired pinnae)
      E(c, x, by + 1, 18, 3, 'rgba(0,8,12,0.16)');
      for (let f = -2; f <= 2; f++) {
        const dir = f === 0 ? 0.12 : f * 0.42;
        const len = 18 + (2 - Math.abs(f)) * 4;
        const col = Math.abs(f) === 2 ? fern0 : fern1;
        c.strokeStyle = col; c.lineWidth = 1.4; c.beginPath();
        c.moveTo(x, by);
        const ex = x + dir * len * 1.15, ey = by - len * 0.85;
        const cx = x + dir * len * 0.45, cy = by - len * 0.72;
        c.quadraticCurveTo(cx, cy, ex, ey); c.stroke();
        // Paired leaflets along the arched rachis
        for (let p = 1; p <= 5; p++) {
          const t = p / 5.6, it = 1 - t;
          const lx = it * it * x + 2 * it * t * cx + t * t * ex;
          const ly = it * it * by + 2 * it * t * cy + t * t * ey;
          const lw = (1 - t * 0.65) * 4.4;
          E(c, lx - lw * 0.55, ly, lw * 0.65, 1.5, col);
          E(c, lx + lw * 0.55, ly + 0.5, lw * 0.65, 1.5, col);
        }
      }
      if (!dark && hash01(u + seed + 9) < 0.42) {
        // Stemmed 4-petal wildflowers
        const fc = nk(P, ['#ecd876', '#dba6c6', '#f2f4ea'][Math.floor(hash01(u + 17) * 3)], '#586682');
        for (const [fx, fh] of [[x - 8, 16], [x + 6, 13]]) {
          c.strokeStyle = fern0; c.lineWidth = 1.1; c.beginPath(); c.moveTo(fx, by); c.quadraticCurveTo(fx + 2, by - fh * 0.5, fx, by - fh); c.stroke();
          for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; E(c, fx + Math.cos(a) * 2.1, by - fh + Math.sin(a) * 2.1, 1.6, 1.6, fc); }
          E(c, fx, by - fh, 1.1, 1.1, nk(P, '#e6b848', '#6a6246'));
        }
      }
    } else if (r < 0.90) {
      // Fallen mossy log with exposed oval growth-ring cut face & bark furrows
      const lw = 48 + hash01(u + seed + 11) * 32;
      E(c, x + 2, by + 2, lw * 0.56, 3.6, 'rgba(0,6,14,0.22)');
      RR(c, x - lw / 2, by - 11, lw, 11, 5, nk(P, '#4a382a', '#1b202c'));
      R(c, x - lw / 2 + 4, by - 10, lw - 10, 3.5, nk(P, '#684f3a', '#282f3e'));
      R(c, x - lw / 2 + 8, by - 5, lw * 0.42, 1.2, nk(P, '#32241a', '#121620'));
      // Exposed cut end-grain with concentric ring
      E(c, x + lw / 2 - 4, by - 5.5, 4.2, 5.2, nk(P, '#9e8260', '#3d3e4a'));
      E(c, x + lw / 2 - 4, by - 5.5, 2.2, 2.8, nk(P, '#7a5e42', '#2b2d3a'));
      // Irregular moss blanket
      PG(c, [x - lw * 0.28, by - 10, x - lw * 0.12, by - 13, x + lw * 0.10, by - 11.5, x + lw * 0.04, by - 8, x - lw * 0.22, by - 8], moss);
      E(c, x + lw * 0.22, by - 10, lw * 0.13, 2.6, moss);
    }
  }
}

// Foreground varied woods standing on the hillside
function woods(c, a, b, cam, s, P, step, dark, seed) {
  midForestWall(c, a, b, cam, s, P, dark, seed + 100);
  const [hl, hr] = edgeH(s);
  for (let u = s.x0 - (s.x0 % step); u < s.x1; u += step) {
    const x = u + hash01(u + seed) * step * 0.62 - cam; if (x < a - 110 || x > b + 110) continue;
    if ((hr > GY - 60 && s.x1 - u < 260) || (hl > GY - 60 && u - s.x0 < 260)) continue;
    const h = 162 + hash01(u + seed + 1) * 104;
    const rv = hash01(u + seed + 2);
    const kind = rv < 0.48 ? 'pine' : rv < 0.84 ? 'oak' : rv < 0.93 ? 'birch' : 'maple';
    drawOrganicTree(c, x, GY - 20 - (hash01(u + seed + 8) * 6), h, kind, u + seed, P, dark);
  }
}

SEG_BACK.mslope = (c, s, cam, st, P) => { // the car park under a wooded slope; stone steps going up past the gate
  const [X, a, b] = mSpan(s, cam); if (b <= a) return;
  hillside(c, a, b, cam, GY - 62, 126, nk(P, '#364636', '#141b26'), nk(P, '#485c44', '#1c2634'), 1, s);
  woods(c, a, b, cam, s, P, 142, false, 5);
  forestRays(c, a, b, cam, s, P, 0.85);
  bandFade(c, a, b, GY - 28, 28, vg(c, GY - 28, GY, [[0, nk(P, '#48543e', '#18202c')], [1, nk(P, '#364030', '#121822')]]), 140);
  forestFloorDetails(c, a, b, cam, s, P, false, 19);
  const gx = X(2140); if (gx > -140 && gx < W + 160) { // horizontal trailhead transition: granite curb + vehicle bollards + arched log entrance + directional signpost -> right!
    const tw0 = nk(P, '#5a3d28', '#222432'), tw1 = nk(P, '#7a5538', '#303446'), stn = nk(P, '#807d74', '#343c4c');
    RR(c, gx - 58, GY - 8, 18, 10, 2, stn); RR(c, gx - 38, GY - 7, 16, 9, 2, nk(P, '#98948a', '#444e62'));
    for (const bx2 of [gx - 94, gx - 78]) { RR(c, bx2, GY - 34, 7, 34, 2, tw0); R(c, bx2, GY - 28, 7, 4, '#e6c864'); }
    RR(c, gx - 74, GY - 14, 20, 14, 3, stn); RR(c, gx + 54, GY - 14, 20, 14, 3, stn);
    RR(c, gx - 70, GY - 152, 12, 142, 4, tw0); R(c, gx - 69, GY - 150, 4, 138, tw1);
    RR(c, gx + 58, GY - 152, 12, 142, 4, tw0); R(c, gx + 59, GY - 150, 4, 138, tw1);
    c.fillStyle = tw0;
    c.beginPath(); c.moveTo(gx - 88, GY - 152); c.quadraticCurveTo(gx, GY - 166, gx + 88, GY - 152);
    c.lineTo(gx + 84, GY - 140); c.quadraticCurveTo(gx, GY - 152, gx - 84, GY - 140); c.closePath(); c.fill();
    c.fillStyle = tw1;
    c.beginPath(); c.moveTo(gx - 88, GY - 152); c.quadraticCurveTo(gx, GY - 166, gx + 88, GY - 152);
    c.lineTo(gx + 86, GY - 148); c.quadraticCurveTo(gx, GY - 161, gx - 86, GY - 148); c.closePath(); c.fill();
    RR(c, gx - 64, GY - 155, 128, 18, 3, nk(P, '#2a382d', '#141c24'));
    T(c, '매봉산 등산로 →', gx, GY - 146, 10.5, nk(P, '#f4e9cf', '#adb2a4'), 800);
    const px = gx + 104;
    R(c, px - 3, GY - 102, 6, 102, tw0); R(c, px - 3, GY - 102, 2, 102, tw1);
    PG(c, [px - 4, GY - 96, px + 68, GY - 96, px + 78, GY - 87, px + 68, GY - 78, px - 4, GY - 78], nk(P, '#3a563c', '#1c2a24'));
    T(c, '계곡 1.4km →', px + 34, GY - 87, 8.5, '#f2eee0', 800);
    PG(c, [px - 4, GY - 73, px + 68, GY - 73, px + 78, GY - 64, px + 68, GY - 55, px - 4, GY - 55], nk(P, '#5a4430', '#24222c'));
    T(c, '정상 812m →', px + 34, GY - 64, 8.5, '#f2eee0', 800);
  }
  const bx = X(1320); if (bx > -200 && bx < W + 200) { // draped fire-prevention cloth banner tied to posts
    const pCol = nk(P, '#5a4230', '#242836');
    R(c, bx - 158, GY - 68, 5, 68, pCol); R(c, bx + 153, GY - 68, 5, 68, pCol);
    // Corner tie cords
    c.strokeStyle = nk(P, '#d8d0c0', '#606878'); c.lineWidth = 1.4; c.beginPath();
    c.moveTo(bx - 155, GY - 60); c.lineTo(bx - 148, GY - 58); c.moveTo(bx - 155, GY - 34); c.lineTo(bx - 148, GY - 32);
    c.moveTo(bx + 155, GY - 60); c.lineTo(bx + 148, GY - 58); c.moveTo(bx + 155, GY - 34); c.lineTo(bx + 148, GY - 32); c.stroke();
    // Gentle catenary cloth sag
    c.fillStyle = nk(P, '#c2342c', '#542632');
    c.beginPath();
    c.moveTo(bx - 148, GY - 60); c.quadraticCurveTo(bx, GY - 55, bx + 148, GY - 60);
    c.lineTo(bx + 148, GY - 30); c.quadraticCurveTo(bx, GY - 25, bx - 148, GY - 30); c.closePath(); c.fill();
    c.fillStyle = rgba('#ffffff', 0.14);
    c.beginPath(); c.moveTo(bx - 148, GY - 60); c.quadraticCurveTo(bx, GY - 55, bx + 148, GY - 60);
    c.lineTo(bx + 148, GY - 56); c.quadraticCurveTo(bx, GY - 51, bx - 148, GY - 56); c.closePath(); c.fill();
    T(c, '산불조심 · 입산 시 화기 소지 금지', bx, GY - 42, 11.5, '#f8f0e0', 800);
  }
};
SEG_BACK.valley = (c, s, cam, st, P) => { // shimmering rocky mountain brook (or muddy boar wallow in hg_wallow)
  const [X, a, b] = mSpan(s, cam); if (b <= a) return;
  const isHerb = AREA.id === 'herbvalley';
  const isWallow = s.id === 'hg_wallow';
  hillside(c, a, b, cam, GY - 76, 148, nk(P, isWallow ? '#2e3a2a' : '#2f4234', '#111824'), nk(P, isWallow ? '#3f4c36' : '#435b44', '#1a2434'), 4, s);
  woods(c, a, b, cam, s, P, 126, isWallow, 9);
  forestRays(c, a, b, cam, s, P, isHerb ? 1.15 : isWallow ? 0.72 : 0.95);

  if (isWallow) {
    // Muddy wild-boar wallow wetlands instead of a clear mountain brook
    bandFade(c, a, b, GY - 40, 40, nk(P, '#3c362a', '#161a24'), 160);
    const mud0 = nk(P, '#4a3d2e', '#1a1e28'), mud1 = nk(P, '#3a3024', '#131720'), sheen = rgba(nk(P, '#7e7664', '#384660'), 0.24);
    for (let u = Math.floor((a + cam - 160) / 340) * 340; u < b + cam + 160; u += 340) {
      if (u < s.x0 + 100 || u > s.x1 - 100) continue;
      const mx = u + hash01(u + 41) * 110 - cam, rx = 74 + hash01(u + 43) * 58, ry = 10 + hash01(u + 45) * 6;
      E(c, mx, GY - 18, rx * 1.12, ry * 1.18, mud0);
      E(c, mx, GY - 17, rx * 0.88, ry * 0.82, mud1);
      E(c, mx - rx * 0.16, GY - 19, rx * 0.52, ry * 0.34, sheen);
      // Cattail reeds along muddy banks
      for (let r = -2; r <= 2; r++) {
        const rx2 = mx - rx * 0.85 + r * 7;
        c.strokeStyle = nk(P, '#4a5a34', '#182228'); c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(rx2, GY - 22); c.quadraticCurveTo(rx2 + r * 2, GY - 38, rx2 + r * 3, GY - 48 - (r % 2) * 6); c.stroke();
      }
    }
    forestFloorDetails(c, a, b, cam, s, P, true, 47);
    return;
  }

  // Organic winding bezier brook banks that narrow smoothly into pebble shoals at segment ends
  const wy = GY - 36;
  const bankTop = u => {
    const taper = clamp(Math.min(u - s.x0, s.x1 - u) / 260, 0, 1);
    return GY - 16 - taper * (26 + Math.sin(u * 0.008) * 5 + Math.cos(u * 0.021) * 2.5);
  };
  const bankBot = u => {
    const taper = clamp(Math.min(u - s.x0, s.x1 - u) / 220, 0, 1);
    return GY - 13 + taper * (7 + Math.sin(u * 0.011 + 2) * 2.5);
  };
  const u0 = Math.floor((a + cam) / 14) * 14, u1 = b + cam + 14;
  // Far mossy bank shelf
  c.fillStyle = nk(P, '#364a34', '#141e28');
  c.beginPath(); c.moveTo(a, GY);
  for (let u = u0; u <= u1; u += 14) c.lineTo(u - cam, bankTop(u) - 8);
  c.lineTo(b, GY); c.closePath(); c.fill();
  // Brook water channel (3 layers: deep water, sky reflection bands, multi-speed current ripples)
  const wTop = isHerb ? nk(P, '#5a969e', '#1e385c') : nk(P, '#5d8a98', '#203456');
  const wMid = isHerb ? nk(P, '#447d88', '#182e4e') : nk(P, '#4a7484', '#1a2c4a');
  const wBot = isHerb ? nk(P, '#2f5d6a', '#12223e') : nk(P, '#365868', '#14223c');
  c.save();
  c.beginPath();
  for (let u = u0; u <= u1; u += 14) { const px = u - cam, py = bankTop(u); if (u === u0) c.moveTo(px, py); else c.lineTo(px, py); }
  for (let u = u1; u >= u0; u -= 14) c.lineTo(u - cam, bankBot(u));
  c.closePath();
  c.fillStyle = vg(c, wy - 8, GY - 4, [[0, wTop], [0.55, wMid], [1, wBot]]); c.fill();
  c.clip();
  // Soft sky reflection ribbon along upper current
  R(c, a, wy - 2, b - a, 8, vg(c, wy - 2, wy + 6, [[0, rgba(nk(P, '#dff2f4', '#7490cc'), 0.28)], [1, rgba(nk(P, '#dff2f4', '#7490cc'), 0)]]));
  // 3 speed tiers of shimmering ripples & highlight lenses
  for (let k = 0; k < 44; k++) {
    const tier = k % 3, spd = (isHerb ? 30 : 24) + tier * 15;
    const x = s.x0 + ((hash01(k + 800) * (s.x1 - s.x0) + st.t * spd) % (s.x1 - s.x0)) - cam;
    if (x > a - 32 && x < b + 32) {
      const rw = 10 + hash01(k + 820) * (tier === 2 ? 24 : 14);
      const ry = wy + 3 + hash01(k + 810) * 24;
      E(c, x, ry, rw * 0.5, tier === 2 ? 1.3 : 1.0, rgba(nk(P, '#f0fafa', '#98b2e2'), 0.24 + tier * 0.10));
    }
  }
  c.restore();

  // Y-sorted stream boulders with 4 distinct faceted shapes + downstream foam wakes
  const rocks = [];
  for (let k = 0; k < 28; k++) {
    const x = s.x0 + hash01(k + 830) * (s.x1 - s.x0) - cam; if (x < a - 45 || x > b + 45) continue;
    rocks.push({ k, x, r: 10 + hash01(k + 840) * 16, by: wy + 12 + hash01(k + 845) * 15 });
  }
  rocks.sort((p, q) => p.by - q.by);
  const rk0 = nk(P, '#64625a', '#262e3e'), rk1 = nk(P, '#929086', '#3e485c'), rk2 = nk(P, '#484640', '#1a202e');
  for (const { k, x, r, by } of rocks) {
    // Whitewater eddy wake wrapping downstream
    E(c, x + r * 0.52, by + 3, r * 0.92, 2.3, rgba(nk(P, '#eff8f8', '#8aa4d4'), 0.36));
    E(c, x - r * 0.15, by + 4, r * 0.85, 2.0, rgba('#0c202a', 0.22));
    if (k % 2 === 0) {
      PG(c, [x - r, by + 4, x - r * 0.65, by - r * 0.55, x + r * 0.24, by - r * 0.64, x + r, by + 4], rk0);
      PG(c, [x - r * 0.65, by - r * 0.55, x + r * 0.24, by - r * 0.64, x + r * 0.42, by - r * 0.14, x - r * 0.35, by - r * 0.10], rk1);
    } else {
      PG(c, [x - r * 0.92, by + 4, x - r * 0.38, by - r * 0.70, x + r * 0.55, by - r * 0.48, x + r * 0.96, by + 4], rk0);
      PG(c, [x - r * 0.92, by + 4, x - r * 0.38, by - r * 0.70, x + r * 0.10, by - r * 0.22, x - r * 0.32, by + 4], rk1);
      PG(c, [x + r * 0.55, by - r * 0.48, x + r * 0.96, by + 4, x + r * 0.35, by + 4], rk2);
    }
    PG(c, [x - r * 0.46, by - r * 0.48, x + r * 0.16, by - r * 0.60, x + r * 0.28, by - r * 0.34, x - r * 0.28, by - r * 0.30], nk(P, '#486c3e', '#1c2c38'));
  }

  bandFade(c, a, b, GY - 7, 7, nk(P, '#524a3c', '#1c222e'), 120); // mossy trail edge
  forestFloorDetails(c, a, b, cam, s, P, false, 47);

  // Timber footbridge with stone piers, deck thickness, water shadow & double handrail
  const fb = X(1700);
  if (fb > -160 && fb < W + 160 && AREA.id === 'mount') {
    const tw0 = nk(P, '#64482e', '#242636'), tw1 = nk(P, '#8a6642', '#36394c'), stn = nk(P, '#706c64', '#2c3242');
    // Water cast shadow under bridge
    R(c, fb - 118, wy + 8, 236, 12, 'rgba(8,18,28,0.28)');
    // Stone piers / abutments
    RR(c, fb - 122, wy - 4, 18, 24, 3, stn); RR(c, fb + 104, wy - 4, 18, 24, 3, stn);
    RR(c, fb - 42, wy + 2, 12, 20, 2, stn); RR(c, fb + 30, wy + 2, 12, 20, 2, stn);
    // Thick deck fascia + sunlit plank top
    R(c, fb - 124, wy - 5, 248, 10, tw0); R(c, fb - 124, wy - 7, 248, 3.5, tw1);
    for (let px = fb - 116; px <= fb + 116; px += 16) R(c, px, wy - 5, 1.2, 10, 'rgba(0,0,0,0.22)');
    // Handrail posts + double rails
    for (let k = -112; k <= 112; k += 44.8) { R(c, fb + k - 2, wy - 33, 5, 28, tw0); R(c, fb + k - 2, wy - 33, 2, 28, tw1); }
    R(c, fb - 122, wy - 34, 244, 4.5, tw1); R(c, fb - 122, wy - 20, 244, 3, tw0);
  }
};
SEG_BACK.deepwood = (c, s, cam, st, P) => { // deep misty woodland; layered jointed cliffs in hg_canyon
  const [X, a, b] = mSpan(s, cam); if (b <= a) return;
  const isCanyon = s.id === 'hg_canyon';
  hillside(c, a, b, cam, GY - 96, 168, nk(P, '#222e28', '#0c111a'), nk(P, '#304032', '#141c28'), 7, s);
  if (isCanyon) {
    // Dramatic vertical-jointed basalt/granite canyon cliff columns & mossy ledges
    const cf0 = nk(P, '#3e4247', '#161c28'), cf1 = nk(P, '#595e64', '#242d3e'), cf2 = nk(P, '#292d32', '#0e131d'), lm = nk(P, '#3d5836', '#15222a');
    for (let u = Math.floor((a + cam - 260) / 260) * 260; u < b + cam + 260; u += 260) {
      if (u < s.x0 + 70 || u > s.x1 - 70) continue;
      const cx = u - cam, cols = 3 + Math.floor(hash01(u + 60) * 3);
      for (let j = 0; j < cols; j++) {
        const px = cx + (j - (cols - 1) / 2) * 44 + (hash01(u + j * 11) - 0.5) * 14;
        const pw = 36 + hash01(u + j * 13) * 26;
        const ph = 165 + hash01(u + j * 17) * 135;
        // Main pillar + sunlit left facet + shaded right joint face + flat ledge cap
        PG(c, [px - pw * 0.58, GY - 10, px - pw * 0.44, GY - ph, px + pw * 0.34, GY - ph * 0.96, px + pw * 0.56, GY - 10], cf0);
        PG(c, [px - pw * 0.58, GY - 10, px - pw * 0.44, GY - ph, px - pw * 0.06, GY - ph * 0.98, px - pw * 0.14, GY - 10], cf1);
        PG(c, [px + pw * 0.34, GY - ph * 0.96, px + pw * 0.56, GY - 10, px + pw * 0.24, GY - 10, px + pw * 0.14, GY - ph * 0.96], cf2);
        // Horizontal rock shelf & moss tuft
        const sy = GY - ph * (0.45 + hash01(u + j * 23) * 0.22);
        PG(c, [px - pw * 0.46, sy, px + pw * 0.36, sy - 3, px + pw * 0.30, sy + 5, px - pw * 0.42, sy + 6], cf2);
        PG(c, [px - pw * 0.44, GY - ph, px + pw * 0.28, GY - ph * 0.96, px + pw * 0.20, GY - ph * 0.91, px - pw * 0.36, GY - ph * 0.93], lm);
      }
    }
  }
  woods(c, a, b, cam, s, P, isCanyon ? 185 : 94, true, 13);
  forestRays(c, a, b, cam, s, P, isCanyon ? 0.65 : 1.05);

  // Irregular 4-shape organic undergrowth foliage clusters (no repeating wave hedge)
  const bush0 = nk(P, '#1e3022', '#0c141c'), bush1 = nk(P, '#2a422e', '#121d28'), bush2 = nk(P, '#365439', '#192836');
  for (let u = Math.floor((a + cam - 60) / 56) * 56; u < b + cam + 60; u += 56) {
    if (u < s.x0 + 16 || u > s.x1 - 16) continue;
    const x = u + (hash01(u + 9) - 0.5) * 28 - cam, r = 18 + hash01(u + 3) * 18, v = Math.floor(hash01(u + 7) * 4);
    c.fillStyle = bush0;
    c.beginPath();
    c.moveTo(x - r * 1.1, GY);
    c.quadraticCurveTo(x - r * 0.85, GY - (12 + v * 3), x - r * 0.15, GY - (15 + (v % 2) * 5));
    c.quadraticCurveTo(x + r * 0.55, GY - (18 - v * 2), x + r * 1.05, GY);
    c.closePath(); c.fill();
    c.fillStyle = v % 2 ? bush1 : bush2;
    c.beginPath();
    c.moveTo(x - r * 0.85, GY - 2);
    c.quadraticCurveTo(x - r * 0.55, GY - (12 + v * 2.5), x + r * 0.15, GY - (11 + (v % 3) * 2.5));
    c.quadraticCurveTo(x + r * 0.35, GY - 4, x - r * 0.85, GY - 2);
    c.closePath(); c.fill();
  }
  forestFloorDetails(c, a, b, cam, s, P, true, 73);

  // Dynamic rising chimney smoke for phut (x=7560, w=320 -> stove pipe at x1-70 = 7810, in deep segment x0=5600 -> local 2210)
  if (AREA.id === 'mount') {
    const sx = X(2210);
    if (sx > -90 && sx < W + 90) {
      const smokeCol = nk(P, '#dcdad2', '#6a7a96');
      for (let i = 0; i < 5; i++) {
        const ph = (st.t * 0.24 + i * 0.2) % 1;
        const px = sx + Math.sin(ph * 5.2 + i) * (6 + ph * 14) + ph * 16;
        const py = GY - 154 - ph * 76;
        const pr = 5 + ph * 13;
        E(c, px, py, pr * 1.15, pr * 0.78, rgba(smokeCol, (1 - ph) * 0.26));
      }
    }
  }

  // Grounded Korean water deer (고라니): fluid bezier body, jointed legs planted at GY-3, belly shadow, alert ears
  const dx = X(3050);
  if (AREA.id === 'mount' && dx > -70 && dx < W + 70 && P.k < 0.85) {
    const col0 = nk(P, '#68503c', '#1f2432'), col1 = nk(P, '#4a3829', '#141824'), colHi = nk(P, '#82674e', '#2c3346');
    const gy = GY - 3;
    E(c, dx + 2, gy + 1, 22, 4, 'rgba(0,6,12,0.28)'); // ground contact shadow
    // Far legs (darker, jointed)
    c.strokeStyle = col1; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(dx - 11, gy - 26); c.lineTo(dx - 15, gy - 13); c.lineTo(dx - 13, gy);
    c.moveTo(dx + 10, gy - 26); c.lineTo(dx + 12, gy - 13); c.lineTo(dx + 11, gy);
    c.stroke();
    // Fluid neck-to-rump body silhouette
    c.fillStyle = col0;
    c.beginPath();
    c.moveTo(dx - 20, gy - 28);
    c.bezierCurveTo(dx - 22, gy - 38, dx - 6, gy - 39, dx + 12, gy - 36);
    c.quadraticCurveTo(dx + 18, gy - 46, dx + 21, gy - 54);
    c.lineTo(dx + 27, gy - 53);
    c.quadraticCurveTo(dx + 24, gy - 40, dx + 19, gy - 27);
    c.bezierCurveTo(dx + 10, gy - 22, dx - 12, gy - 21, dx - 20, gy - 28);
    c.closePath(); c.fill();
    // Sunlit upper back & shaded belly plane
    c.fillStyle = colHi;
    c.beginPath(); c.moveTo(dx - 17, gy - 34); c.quadraticCurveTo(dx - 2, gy - 38, dx + 12, gy - 35);
    c.quadraticCurveTo(dx, gy - 32, dx - 17, gy - 34); c.closePath(); c.fill();
    c.fillStyle = col1;
    c.beginPath(); c.moveTo(dx - 16, gy - 26); c.quadraticCurveTo(dx, gy - 21, dx + 16, gy - 26);
    c.quadraticCurveTo(dx, gy - 25, dx - 16, gy - 26); c.closePath(); c.fill();
    // Near jointed legs grounded at gy
    c.strokeStyle = col0; c.lineWidth = 2.8;
    c.beginPath();
    c.moveTo(dx - 15, gy - 27); c.lineTo(dx - 19, gy - 13); c.lineTo(dx - 17, gy);
    c.moveTo(dx + 14, gy - 27); c.lineTo(dx + 16, gy - 13); c.lineTo(dx + 15, gy);
    c.stroke();
    // Head, snout, large rounded water-deer ears & bright eye
    PG(c, [dx + 20, gy - 55, dx + 34, gy - 52, dx + 32, gy - 47, dx + 21, gy - 48], col0);
    E(c, dx + 21, gy - 61, 2.8, 6.2, col1); E(c, dx + 26, gy - 62, 2.8, 6.4, col0);
    E(c, dx + 26, gy - 61, 1.3, 3.8, nk(P, '#927862', '#363c4e'));
    E(c, dx + 28, gy - 53, 1.2, 1.2, '#f0ece0');
  }
};
SEG_BACK.summit = (c, s, cam, st, P) => { // 812m granite crest: drifting sea of clouds, granite crags, swaying wind-sculpted pines, timber deck
  const [X, a, b] = mSpan(s, cam); if (b <= a) return;
  // 2-layer slow-drifting continuous sea of clouds (운해) below the summit rim — soft billowy cloud horizon, zero oval banding
  c.save(); c.beginPath(); c.rect(a, GY - 140, b - a, 142); c.clip();
  const cFar = nk(P, '#d4dfe8', '#2f3f64'), cNear = nk(P, '#e6eef2', '#3f527c');
  for (let layer = 0; layer < 2; layer++) {
    const par = layer === 0 ? 0.58 : 0.78, drift = st.t * (layer === 0 ? 5 : 9);
    const baseY = GY - (layer === 0 ? 74 : 48), amp = layer === 0 ? 18 : 13;
    const col = layer === 0 ? cFar : cNear;
    c.beginPath(); c.moveTo(a, GY);
    const uStart = Math.floor((a + cam * par - drift) / 14) * 14;
    const uEnd = b + cam * par - drift + 14;
    for (let u = uStart; u <= uEnd; u += 14) {
      const y = baseY - amp * (0.55 * Math.sin(u * 0.006 + layer * 2.1) + 0.30 * Math.cos(u * 0.015 + layer) + 0.15 * Math.sin(u * 0.032));
      c.lineTo(u - cam * par + drift, y);
    }
    c.lineTo(b, GY); c.closePath();
    c.fillStyle = vg(c, baseY - amp - 6, GY, [
      [0, rgba(col, layer === 0 ? 0.44 : 0.56)],
      [0.65, rgba(col, layer === 0 ? 0.24 : 0.32)],
      [1, rgba(col, 0)],
    ]);
    c.fill();
  }
  c.restore();

  // Exposed granite ridge shelf with slab joint planes (판상 절리)
  bandFade(c, a, b, GY - 46, 46, vg(c, GY - 46, GY, [[0, nk(P, '#6c685e', '#262e3e')], [1, nk(P, '#4e4a42', '#1a202c')]]), 200);
  const g0 = nk(P, '#726e65', '#2a3242'), g1 = nk(P, '#989488', '#404a5e'), g2 = nk(P, '#524e47', '#1c222e');
  for (let k = 0; k < 15; k++) {
    const x = s.x0 + hash01(k + 920) * (s.x1 - s.x0) - cam; if (x < a - 60 || x > b + 60) continue;
    const r = 18 + hash01(k + 930) * 26, v = k % 3;
    if (v === 0) {
      PG(c, [x - r * 1.1, GY - 4, x - r * 0.72, GY - r * 0.85, x + r * 0.16, GY - r * 0.94, x + r * 1.05, GY - 4], g0);
      PG(c, [x - r * 1.1, GY - 4, x - r * 0.72, GY - r * 0.85, x + r * 0.16, GY - r * 0.94, x - r * 0.10, GY - r * 0.34, x - r * 0.55, GY - 4], g1);
      PG(c, [x + r * 0.16, GY - r * 0.94, x + r * 1.05, GY - 4, x + r * 0.34, GY - 4, x + r * 0.04, GY - r * 0.38], g2);
    } else if (v === 1) {
      PG(c, [x - r, GY - 4, x - r * 0.45, GY - r * 0.68, x + r * 0.62, GY - r * 0.56, x + r * 1.12, GY - 4], g0);
      PG(c, [x - r * 0.45, GY - r * 0.68, x + r * 0.62, GY - r * 0.56, x + r * 0.35, GY - r * 0.28, x - r * 0.55, GY - r * 0.25], g1);
    } else {
      PG(c, [x - r * 0.9, GY - 4, x - r * 0.65, GY - r * 0.98, x + r * 0.05, GY - r * 1.06, x + r * 0.75, GY - r * 0.55, x + r * 0.95, GY - 4], g0);
      PG(c, [x - r * 0.65, GY - r * 0.98, x + r * 0.05, GY - r * 1.06, x - r * 0.18, GY - r * 0.42, x - r * 0.68, GY - r * 0.32], g1);
    }
  }

  // Wind-sculpted gnarled summit pines (3 variants, tapered trunks, flag-shaped wind pads, +-1.5deg sway)
  const cn0 = nk(P, '#203528', '#0d141e'), cn1 = nk(P, '#33523b', '#162230'), cn2 = nk(P, '#486c4b', '#223244');
  const bk0 = nk(P, '#5a3a2a', '#1c1e2a'), bk1 = nk(P, '#7c523c', '#2a2e3e');
  for (let k = 0; k < 10; k++) {
    const x = s.x0 + 100 + hash01(k + 900) * (s.x1 - s.x0 - 200) - cam; if (x < a - 80 || x > b + 80) continue;
    const sc = 0.80 + hash01(k + 905) * 0.48;
    const flip = k % 3 === 1 ? -1 : 1;
    const sway = Math.sin(st.t * 1.15 + k * 1.7) * 0.025;
    c.save(); c.translate(x, GY - 14); c.scale(flip * sc, sc); c.rotate(sway);
    // Tapered gnarled trunk
    c.fillStyle = bk0;
    c.beginPath(); c.moveTo(-4.5, 2); c.quadraticCurveTo(6, -34, 34, -52); c.lineTo(36, -48); c.quadraticCurveTo(12, -30, 3.5, 2); c.closePath(); c.fill();
    c.fillStyle = bk1;
    c.beginPath(); c.moveTo(-4.5, 2); c.quadraticCurveTo(5, -34, 34, -52); c.lineTo(34, -50); c.quadraticCurveTo(8, -32, -1, 2); c.closePath(); c.fill();
    // Wind-flagged asymmetric foliage pads sweeping right
    const drawFlag = (px, py, rx, ry) => {
      c.fillStyle = cn0;
      c.beginPath(); c.moveTo(px - rx * 0.72, py + ry * 0.4); c.quadraticCurveTo(px - rx * 0.25, py - ry * 0.95, px + rx * 1.15, py - ry * 0.35);
      c.quadraticCurveTo(px + rx * 0.65, py + ry * 0.85, px - rx * 0.72, py + ry * 0.4); c.closePath(); c.fill();
      c.fillStyle = cn1;
      c.beginPath(); c.moveTo(px - rx * 0.62, py + ry * 0.08); c.quadraticCurveTo(px - rx * 0.15, py - ry * 0.92, px + rx * 0.98, py - ry * 0.32);
      c.quadraticCurveTo(px + rx * 0.22, py + ry * 0.28, px - rx * 0.62, py + ry * 0.08); c.closePath(); c.fill();
      c.fillStyle = cn2;
      c.beginPath(); c.moveTo(px - rx * 0.48, py - ry * 0.16); c.quadraticCurveTo(px, py - ry * 0.86, px + rx * 0.55, py - ry * 0.44);
      c.quadraticCurveTo(px + rx * 0.05, py - ry * 0.14, px - rx * 0.48, py - ry * 0.16); c.closePath(); c.fill();
    };
    drawFlag(36, -54, 30, 10);
    drawFlag(12, -41, 21, 8);
    if (k % 2 === 0) drawFlag(52, -44, 18, 7);
    c.restore();
  }

  // Timber viewing deck: deck plank top, shaded fascia, diagonal struts, posts & double rails
  const d0 = Math.max(a, X(1500)), d1 = Math.min(b, X(2500));
  if (d1 > d0) {
    const tw0 = nk(P, '#64482e', '#242636'), tw1 = nk(P, '#8a6642', '#36394c'), tw2 = nk(P, '#483320', '#181a26');
    // Deck floor top + shaded fascia edge
    R(c, d0, GY - 10, d1 - d0, 10, tw0);
    R(c, d0, GY - 13, d1 - d0, 3.5, tw1);
    R(c, d0, GY - 3, d1 - d0, 3, tw2);
    // Support posts + diagonal bracing under deck & vertical rail posts
    for (let u = 1500; u <= 2500; u += 60) {
      const x = X(u);
      if (x >= d0 - 4 && x <= d1 + 4) {
        R(c, x, GY - 50, 5.5, 50, tw0); R(c, x, GY - 50, 2, 50, tw1);
        if (u < 2500) {
          c.strokeStyle = tw2; c.lineWidth = 2; c.beginPath();
          c.moveTo(x + 5, GY - 4); c.lineTo(x + 22, GY - 12); c.stroke();
        }
      }
    }
    R(c, d0, GY - 48, d1 - d0, 5, tw1); R(c, d0, GY - 44, d1 - d0, 1.5, tw2);
    R(c, d0, GY - 27, d1 - d0, 3.5, tw0);
  }
};

// ---------- buildings ----------
BUILD_ART.ranger = (c, b, st, x, cam, open) => { // overhanging eave roof, stone plinth, deep windows, timber notice board
  const top = GY - 140;
  R(c, x + 5, top + 5, b.w, GY - top, 'rgba(0,0,16,0.22)');
  // Stone plinth foundation + matte stucco facade
  R(c, x, top, b.w, GY - top, vg(c, top, GY, [[0, '#ddd9cc'], [0.85, '#b8b2a2'], [1, '#9c9688']]));
  R(c, x - 2, GY - 18, b.w + 4, 18, '#7a766d');
  for (let px = x + 6; px < x + b.w - 8; px += 28) R(c, px, GY - 16, 22, 6, '#8d897f');
  for (let px = x + 16; px < x + b.w - 8; px += 28) R(c, px, GY - 8, 22, 6, '#6e6a62');
  // Pitched eave roof with fascia & underside shadow
  PG(c, [x - 16, top, x + b.w + 16, top, x + b.w + 4, top - 24, x - 4, top - 24], '#36583b');
  PG(c, [x - 16, top, x + b.w * 0.5, top, x + b.w * 0.5, top - 24, x - 4, top - 24], '#446a49'); // sunlit left slope
  R(c, x - 16, top, b.w + 32, 4, '#27402b'); R(c, x, top + 4, b.w, 6, 'rgba(0,0,16,0.18)'); // eave shadow
  sign(c, x + 22, top + 12, b.w - 44, 24, b.name, 'teal', 13);
  mWin(c, x + 22, top + 52, 92, 50, open); glassDoorF(c, x + 158, GY - top - 44, '#4a5248', open);
  // Timber-framed notice board with tiny roof cap
  R(c, x + b.w - 104, top + 46, 90, 5, '#4c3826');
  R(c, x + b.w - 102, top + 51, 86, 62, '#2d3c30'); R(c, x + b.w - 97, top + 56, 76, 52, '#ebe6d8');
  R(c, x + b.w - 93, top + 60, 68, 12, '#c8342e');
  T(c, '밀렵 단속 중', x + b.w - 59, top + 66, 8.5, '#faf4e6', 800);
  T(c, '밀렵 신고 포상', x + b.w - 59, top + 83, 8.5, '#2a3a2e', 800); T(c, '☎ 1588-', x + b.w - 59, top + 98, 8, '#5a5a5a', 700);
  if (open) Lights.rect(x + 22, top + 52, 92, 50, '#fff0d0', 0.12);
};
function mWin(c, x, y, w, h, lit) {
  // Lintel + recessed frame + window sill
  R(c, x - 5, y - 7, w + 10, 4, '#928e84');
  R(c, x - 4, y - 3, w + 8, h + 6, '#484d52');
  R(c, x, y, w, h, lit ? vg(c, y, y + h, [[0, '#eadec2'], [1, '#bca988']]) : vg(c, y, y + h, [[0, '#3a4456'], [1, '#242b3a']]));
  R(c, x, y, w, 4, 'rgba(0,0,16,0.28)'); R(c, x, y, 3, h, 'rgba(0,0,16,0.22)'); // recessed reveal depth
  R(c, x + w / 2 - 1.5, y, 3, h, '#484d52');
  R(c, x - 6, y + h + 2, w + 12, 4, '#a6a296'); R(c, x - 6, y + h + 6, w + 12, 2.5, 'rgba(0,0,16,0.22)');
}
BUILD_ART.sanchae = (c, b, st, x, cam, open) => { // timber-and-tile country restaurant, a menu banner, crocks out front
  const top = GY - 130;
  R(c, x, top, b.w, GY - top, vg(c, top, GY, [[0, '#c8b498'], [1, '#9a8668']])); for (let k = 0; k < 5; k++) R(c, x + 10 + k * (b.w - 20) / 4, top, 6, GY - top, '#6a4a30');
  pitchRoof(c, x - 20, x + b.w + 20, top + 2, top - 46, 30, '#4a4a5a');
  sign(c, x + 60, top + 8, b.w - 120, 24, b.name, 'navy', 13);
  R(c, x + 40, top + 44, b.w - 80, GY - top - 44, open ? vg(c, top + 44, GY, [[0, '#e8d4a8'], [1, '#a88a62']]) : '#2a2e36'); // sliding doors
  for (let k = 1; k < 4; k++) R(c, x + 40 + k * (b.w - 80) / 4, top + 44, 3, GY - top - 44, '#6a4a30'); for (let y = top + 60; y < GY; y += 18) R(c, x + 40, y, b.w - 80, 1.5, rgba('#6a4a30', 0.5));
  RR(c, x + b.w - 30, top + 40, 26, 80, 2, '#f2ece0'); ['산', '채', '비', '빔', '밥'].forEach((ch, i) => T(c, ch, x + b.w - 17, top + 50 + i * 15, 11, '#2a2a30', 800)); // menu banner
  for (let k = 0; k < 3; k++) { const jx = x + 4 + k * 22; E(c, jx + 8, GY - 14, 10, 14, '#5a3a2a'); E(c, jx + 8, GY - 27, 7, 2.5, '#3a2a20'); } // crocks
  if (open) Lights.rect(x + 40, top + 44, b.w - 80, GY - top - 44, '#ffd8a0', 0.14);
};
BUILD_ART.phut = (c, b, st, x) => { // weathered mountain shack: ALL geometry inside [-36, b.w+36], door aligned with b.door (x+160), dynamic smoke in deepwood
  const x1 = x + b.w, top = GY - 120;
  // Rustic uneven timber planks
  R(c, x + 12, top + 24, b.w - 24, GY - top - 24, '#322922');
  const plankH = [15, 13, 16, 12, 17, 14, 11];
  let py = top + 25;
  for (let k = 0; k < plankH.length && py < GY; k++) {
    const h = Math.min(plankH[k], GY - py);
    R(c, x + 13, py, b.w - 26, h - 1.5, k % 2 ? '#3e332a' : '#2d251f');
    R(c, x + 13, py, b.w - 26, 1.5, 'rgba(255,235,210,0.06)');
    py += h;
  }
  // Corner & frame posts
  for (const px of [x + 10, x + 126, x + 190, x1 - 16]) { R(c, px, top + 10, 7, GY - top - 10, '#4e3c2c'); R(c, px, top + 10, 2.5, GY - top - 10, '#68503a'); }
  // Doorway aligned directly to b.door (x + 160 -> x+132..x+188) with crooked plank door & warm stove glow crack
  R(c, x + 133, top + 38, 56, GY - top - 38, '#171412');
  R(c, x + 137, top + 42, 46, GY - top - 42, '#2d231c');
  R(c, x + 183, top + 42, 4, GY - top - 42, '#d48a40'); // dim warm hearth crack
  Lights.rect(x + 182, top + 42, 6, GY - top - 42, '#ffb664', 0.14);
  // Small shuttered window on left
  R(c, x + 44, top + 48, 48, 36, '#1f1b18'); R(c, x + 48, top + 52, 40, 28, '#4a3d2a');
  R(c, x + 67, top + 52, 2.5, 28, '#2b231c'); R(c, x + 48, top + 65, 40, 2.5, '#2b231c');
  // Draped 3-plane weathered blue-grey tarp roof with sagging eave & rope ties
  c.fillStyle = '#334658';
  c.beginPath();
  c.moveTo(x - 10, top + 24); c.quadraticCurveTo(x + b.w * 0.5, top + 31, x1 + 10, top + 28);
  c.lineTo(x1 - 8, top - 2); c.quadraticCurveTo(x + b.w * 0.5, top - 12, x + 18, top - 8); c.closePath(); c.fill();
  // Sunlit left tarp fold + shaded right fold
  PG(c, [x + 18, top - 8, x + b.w * 0.48, top - 7, x + b.w * 0.42, top + 27, x - 10, top + 24], '#455c72');
  PG(c, [x + b.w * 0.65, top - 5, x1 - 8, top - 2, x1 + 10, top + 28, x + b.w * 0.72, top + 28], '#263544');
  // Stove pipe + rain cap (dynamic animated smoke is drawn in SEG_BACK.deepwood)
  R(c, x1 - 73, top - 34, 7, 54, '#4c4e54'); R(c, x1 - 73, top - 34, 2.5, 54, '#6c7078');
  PG(c, [x1 - 79, top - 34, x1 - 60, top - 34, x1 - 69.5, top - 41], '#3c3e44');
  // Firewood stack cleanly inside right BPAD (x1 + 2 .. x1 + 32) with growth-ring oval ends
  for (let k = 0; k < 4; k++) {
    const cols = k === 3 ? 2 : 3;
    for (let j = 0; j < cols; j++) {
      const fx = x1 + 6 + j * 11 + (k % 2) * 3, fy = GY - 6 - k * 10;
      E(c, fx, fy, 5.5, 5, '#5c412c'); E(c, fx, fy, 4.2, 3.8, '#a48662'); E(c, fx, fy, 1.8, 1.6, '#7a5d40');
    }
  }
  // Rustic drying rack cleanly inside left BPAD (x - 34 .. x + 6)
  R(c, x - 34, GY - 86, 4.5, 86, '#4c3a2a'); R(c, x + 2, GY - 86, 4.5, 86, '#4c3a2a');
  R(c, x - 37, GY - 86, 46, 3.5, '#624b36');
  for (let k = 0; k < 3; k++) {
    const hx = x - 27 + k * 11;
    PG(c, [hx, GY - 83, hx + 6, GY - 83, hx + 5, GY - 60 - (k % 2) * 5, hx + 1, GY - 62], k % 2 ? '#5a3a2e' : '#6e4a38');
  }
};
BUILD_ART.lookout = (c, b, st, x) => { // fire lookout tower: perimeter catwalk deck & rail, 2-plane hip roof, braced sign, offset steel ladder
  const cx = x + b.w / 2, top = GY - 230;
  // Concrete footings
  RR(c, cx - 56, GY - 8, 14, 8, 2, '#6c6e72'); RR(c, cx + 42, GY - 8, 14, 8, 2, '#6c6e72');
  // Steel lattice tower legs + X-bracing
  c.strokeStyle = '#565c66'; c.lineWidth = 5; c.beginPath();
  for (const d of [-50, 50]) { c.moveTo(cx + d, GY - 6); c.lineTo(cx + d * 0.62, top + 72); } c.stroke();
  c.strokeStyle = '#6c737f'; c.lineWidth = 2; c.beginPath();
  for (let k = 0; k < 4; k++) {
    const y0 = GY - 6 - k * 39, y1 = y0 - 39, w0 = 50 - k * 4.8, w1 = 50 - (k + 1) * 4.8;
    c.moveTo(cx - w0, y0); c.lineTo(cx + w1, y1); c.moveTo(cx + w0, y0); c.lineTo(cx - w1, y1);
    c.moveTo(cx - w1, y1); c.lineTo(cx + w1, y1);
  } c.stroke();
  // Perimeter catwalk deck + handrail around cabin
  R(c, cx - 60, top + 70, 120, 6, '#505660'); R(c, cx - 60, top + 68, 120, 2.5, '#78808c');
  R(c, cx - 58, top + 46, 116, 2.5, '#68707c'); R(c, cx - 58, top + 58, 116, 2, '#5a616d');
  for (const rx of [-58, -36, 36, 58]) R(c, cx + rx - 1.5, top + 46, 3, 24, '#5a616d');
  // Observation cabin + wrap-around windows
  R(c, cx - 44, top + 18, 88, 52, '#e4e0d6'); R(c, cx - 44, top + 18, 28, 52, '#f0ece2'); // sunlit left face
  R(c, cx - 38, top + 25, 76, 23, '#344658'); R(c, cx - 38, top + 25, 76, 4, 'rgba(0,0,16,0.28)');
  for (let k = 1; k < 4; k++) R(c, cx - 38 + k * 19, top + 25, 2.5, 23, '#e4e0d6');
  // 2-plane hipped green roof + overhang + warning beacon
  PG(c, [cx - 58, top + 18, cx + 58, top + 18, cx, top - 10], '#345439');
  PG(c, [cx - 58, top + 18, cx, top + 18, cx, top - 10], '#456a4b');
  R(c, cx - 58, top + 18, 116, 3, '#253c29');
  R(c, cx - 1, top - 28, 2.5, 20, '#5a5e66'); E(c, cx, top - 30, 3.2, 3.2, '#e04a3a');
  Lights.glow(cx, top - 30, 16, '#ff624a', 0.22);
  // Nameplate cleanly mounted on the upper cabin fascia (unobstructed & never clipped!)
  RR(c, cx - 48, top + 51, 96, 17, 2.5, '#1c222a'); R(c, cx - 46, top + 52, 92, 1.2, rgba('#ffffff', 0.16));
  T(c, b.name, cx, top + 59.5, 9.5, '#f2f2ee', 800);
  // Steel ladder cleanly offset outside the right tower leg with flush rungs
  c.strokeStyle = '#78808c'; c.lineWidth = 3; c.beginPath();
  c.moveTo(cx + 60, GY); c.lineTo(cx + 42, top + 70);
  c.moveTo(cx + 76, GY); c.lineTo(cx + 58, top + 70); c.stroke();
  for (let k = 0; k < 8; k++) { const t = (k + 0.6) / 8.5, rx = cx + 60 - t * 18, ry = GY - t * (GY - (top + 70)); R(c, rx + 1, ry, 14, 2.5, '#a4acb6'); }
};

// ---------- props ----------
PROP_ART.trailmap = (c, x) => { // trail map kiosk: 2-pitch timber roof, stone footings, 3-contour topo map & icons
  E(c, x + 4, GY + 2, 74, 5, 'rgba(0,4,16,0.20)');
  for (const d of [-60, 54]) { RR(c, x + d - 2, GY - 10, 11, 10, 2, '#78746c'); R(c, x + d, GY - 134, 7, 126, '#5c412a'); R(c, x + d, GY - 134, 2.5, 126, '#7a583b'); }
  // 2-pitch wooden shingled roof
  PG(c, [x - 78, GY - 132, x, GY - 152, x + 78, GY - 132, x + 74, GY - 128, x - 74, GY - 128], '#3c3e44');
  PG(c, [x - 78, GY - 132, x, GY - 152, x, GY - 132], '#4d5058');
  R(c, x - 62, GY - 128, 124, 82, '#4a3826'); R(c, x - 58, GY - 124, 116, 74, '#ede6d2');
  R(c, x - 58, GY - 124, 116, 15, '#2b4232');
  T(c, '매봉산 등산 안내도', x, GY - 116.5, 9, '#f4f0e0', 800);
  // 3-layer topographic contour terrain fills
  PG(c, [x - 54, GY - 58, x - 24, GY - 88, x + 22, GY - 104, x + 54, GY - 94, x + 54, GY - 58], '#c4d4ac');
  PG(c, [x - 36, GY - 62, x - 8, GY - 86, x + 30, GY - 102, x + 52, GY - 82, x + 42, GY - 62], '#a6c08c');
  PG(c, [x + 4, GY - 76, x + 26, GY - 98, x + 46, GY - 84, x + 32, GY - 72], '#89ab72');
  // Winding blue brook + red trail line
  c.strokeStyle = '#4882be'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 50, GY - 72); c.quadraticCurveTo(x - 14, GY - 66, x + 16, GY - 80); c.stroke();
  c.strokeStyle = '#c8342c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 46, GY - 64); c.bezierCurveTo(x - 18, GY - 74, x + 2, GY - 86, x + 36, GY - 96); c.stroke();
  // 4 landmark pins (입구, 계곡, 깊은숲, 정상)
  for (const [px, py, col] of [[-46, -64, '#2d6a4f'], [-12, -74, '#3a78b4'], [12, -85, '#6a4a30'], [36, -96, '#c8342c']]) {
    E(c, x + px, GY + py, 3.2, 3.2, '#ffffff'); E(c, x + px, GY + py, 2.2, 2.2, col);
  }
  T(c, '정상 812m', x + 32, GY - 103, 8, '#263028', 800);
  T(c, '※ 등산로 외 출입 금지', x, GY - 55, 8, '#b82e28', 700);
};
PROP_ART.airgun = (c, x) => { // dust blower for boots: a post, a coiled hose, a nozzle
  E(c, x + 2, GY + 2, 18, 4, 'rgba(0,4,16,0.20)');
  R(c, x - 10, GY - 110, 20, 110, '#4a6a8a'); R(c, x - 10, GY - 110, 6, 110, '#6285a8');
  RR(c, x - 17, GY - 126, 34, 22, 3, '#2e4a6a'); T(c, '먼지털이', x, GY - 115, 8.5, '#f2f2ee', 800);
  c.strokeStyle = '#2a2a30'; c.lineWidth = 3; c.beginPath(); c.arc(x + 16, GY - 70, 10, 0, Math.PI * 1.6); c.stroke(); R(c, x + 20, GY - 60, 4, 16, '#c8c8c8');
};
PROP_ART.spring = (c, x, p, st) => { // natural-stone spring basin, bamboo spout, arcing stream + animated ripples, hanging gourd ladle & separate notice post
  const t = (st && st.t) || 0;
  E(c, x + 4, GY + 3, 52, 6, 'rgba(0,6,14,0.24)');
  // Mossy stone backstop mound behind bamboo spout
  PG(c, [x - 42, GY - 16, x - 34, GY - 66, x - 10, GY - 74, x + 4, GY - 54, x + 2, GY - 16], '#6e6a62');
  PG(c, [x - 34, GY - 66, x - 10, GY - 74, x - 12, GY - 42, x - 38, GY - 34], '#8a867c');
  PG(c, [x - 32, GY - 64, x - 12, GY - 73, x - 2, GY - 60, x - 24, GY - 54], '#4b6e3e');
  // Bamboo water spout (대나무 홈통) with node rings
  c.strokeStyle = '#6c8442'; c.lineWidth = 6.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 16, GY - 58); c.lineTo(x + 10, GY - 53); c.stroke();
  c.strokeStyle = '#8aa456'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(x - 16, GY - 60); c.lineTo(x + 10, GY - 55); c.stroke();
  R(c, x - 4, GY - 60, 2, 7, '#4a5c2c');
  // Oval basin water surface + animated concentric ripples
  E(c, x + 2, GY - 21, 36, 10, '#3a687a'); E(c, x + 2, GY - 22, 31, 7.5, '#528c9c');
  for (let k = 0; k < 2; k++) {
    const ph = (t * 0.85 + k * 0.5) % 1;
    c.strokeStyle = rgba('#dff6fa', (1 - ph) * 0.65); c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(x + 16, GY - 21, 3 + ph * 14, 1.2 + ph * 4.2, 0, 0, Math.PI * 2); c.stroke();
  }
  // Curved translucent arcing water stream from bamboo spout into basin
  c.strokeStyle = rgba('#cdecf6', 0.78); c.lineWidth = 3.2; c.beginPath();
  c.moveTo(x + 10, GY - 53); c.quadraticCurveTo(x + 17, GY - 42, x + 16, GY - 21); c.stroke();
  c.strokeStyle = rgba('#ffffff', 0.55); c.lineWidth = 1.2; c.beginPath();
  c.moveTo(x + 9.5, GY - 52); c.quadraticCurveTo(x + 16, GY - 42, x + 15.5, GY - 21); c.stroke();
  // Semicircular natural stone rim (8 interlocking river stones)
  const rim = [[-34, -14, 11, 9], [-22, -8, 12, 8.5], [-8, -6, 13, 8], [7, -6, 13, 8], [21, -8, 12, 8.5], [33, -14, 11, 9], [-36, -24, 9, 7], [36, -24, 9, 7]];
  rim.forEach(([dx, dy, rx, ry], i) => {
    E(c, x + dx, GY + dy, rx, ry, i % 2 ? '#78746c' : '#646058');
    E(c, x + dx - 1.5, GY + dy - 2, rx * 0.62, ry * 0.48, i % 2 ? '#98948a' : '#827e74');
  });
  // Wooden peg + hanging gourd ladle (바가지!)
  R(c, x - 34, GY - 70, 4, 34, '#5e432c'); R(c, x - 32, GY - 66, 9, 2.5, '#5e432c');
  R(c, x - 26, GY - 65, 2.5, 16, '#c8a668'); E(c, x - 25, GY - 46, 7.5, 5.5, '#d8b674'); E(c, x - 25, GY - 47.5, 5.2, 2.8, '#aa864c');
  // Separate freestanding water-test notice sign to the right
  R(c, x + 58, GY - 108, 4.5, 108, '#555b64'); R(c, x + 58, GY - 108, 1.5, 108, '#767d88');
  RR(c, x + 31, GY - 112, 58, 42, 3, '#3c424c'); RR(c, x + 33, GY - 110, 54, 38, 2, '#f2eee2');
  T(c, '수질검사', x + 60, GY - 101, 8, '#2a2e34', 800); T(c, '적합', x + 60, GY - 87, 11, '#267848', 800); T(c, '2024. 06.', x + 60, GY - 76, 7, '#5a5a5a', 700);
};
PROP_ART.mbench = (c, x, p, st) => PROP_ART.bench(c, x, p, st);
PROP_ART.nogo = (c, x) => { // no-entry rope and sign where the trail ends
  R(c, x - 100, GY - 50, 4, 50, '#6a4a30'); R(c, x + 96, GY - 50, 4, 50, '#6a4a30');
  c.strokeStyle = '#d8b040'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 98, GY - 46); c.quadraticCurveTo(x, GY - 30, x + 98, GY - 46); c.stroke();
  R(c, x - 2, GY - 120, 4, 80, '#5a5e66'); R(c, x - 50, GY - 124, 100, 40, '#f2ece0'); R(c, x - 50, GY - 124, 100, 10, '#c8302a');
  T(c, '출입금지', x, GY - 119, 8, '#f8f0e0', 800); T(c, '등산로 아님', x, GY - 104, 10, '#2a2a30', 800); T(c, '자연공원법 과태료', x, GY - 92, 7, '#5a5a5a', 700);
};
PROP_ART.tcam = (c, x) => { // unmanned camera strapped to a tree (fire watch, poaching watch)
  R(c, x - 6, GY - 200, 12, 200, '#3a2e24'); RR(c, x - 14, GY - 120, 18, 24, 3, '#4a5a3e'); E(c, x - 5, GY - 108, 4, 4, '#1a1a1e'); R(c, x - 14, GY - 112, 22, 3, '#2a2a2a');
};
PROP_ART.mtree = (c, x, p, st) => { // organic foreground trailside tree with right-cast shadow, rich foreground contrast & gentle breeze sway
  const k = 0.88 + hash01(p.x + 1) * 0.38;
  const P = (st && st.P) || { k: 0 };
  const t = (st && st.t) || 0;
  // Directional right-cast shadow (sun is on left)
  E(c, x + 14 * k, GY + 3, 42 * k, 5.5, 'rgba(0,4,14,0.28)');
  const rv = hash01(p.x + 7);
  const kind = p.pine ? 'pine' : rv < 0.78 ? 'oak' : rv < 0.90 ? 'birch' : 'maple';
  const sway = Math.sin(t * 0.8 + p.x * 0.013) * 0.012;
  // Pass gentler k because nearC applies P.near tint on top of props (prevents night double-darkening)
  drawOrganicTree(c, x, GY + 2, 224 * k, kind, p.x, { k: P.k * 0.35 }, !!p.deep, sway, true);
};
PROP_ART.spot = (c, x, p, st) => { // animal signs on the ground
  const pk = POACH_SPOTS[p.id];
  if (pk.sign === 'wallow') { E(c, x, GY + 12, 46, 9, '#4a3a2a'); E(c, x - 6, GY + 10, 30, 5, '#5a4a36'); R(c, x + 40, GY - 60, 10, 66, '#3a2e24'); R(c, x + 40, GY - 30, 10, 20, '#6a5a44'); } // boar wallow, a rubbing tree
  else if (pk.sign === 'den') { c.beginPath(); c.ellipse(x, GY + 2, 26, 18, 0, Math.PI, 0); c.fillStyle = '#5a4a3a'; c.fill(); E(c, x, GY - 2, 12, 9, '#141210'); E(c, x + 30, GY + 8, 14, 4, '#6a5a44'); } // burrow and spoil
  else for (let k = 0; k < 5; k++) { const fx = x - 40 + k * 20, fy = GY + 8 + (k % 2) * 8; E(c, fx, fy, 2.5, 3.5, '#2a2018'); E(c, fx + 4, fy, 2.5, 3.5, '#2a2018'); } // slots of a deer path
};
PROP_ART.peak = (c, x) => { // natural asymmetrical granite summit monolith with 3 faceted planes, chiseled text & boulder base
  E(c, x + 8, GY + 3, 56, 6.5, 'rgba(0,4,16,0.26)');
  // Natural rough granite silhouette (3 faceted light/mid/shadow planes)
  PG(c, [x - 34, GY - 4, x - 28, GY - 96, x - 16, GY - 134, x + 12, GY - 130, x + 28, GY - 98, x + 34, GY - 4], '#88867e');
  PG(c, [x - 34, GY - 4, x - 28, GY - 96, x - 16, GY - 134, x - 2, GY - 122, x - 10, GY - 4], '#a8a59b'); // sunlit left bevel
  PG(c, [x + 12, GY - 130, x + 28, GY - 98, x + 34, GY - 4, x + 14, GY - 4, x + 10, GY - 96], '#686660'); // shaded right facet
  // Engraved summit lettering (1px light chisel highlight offset)
  T(c, '매봉산', x + 2, GY - 89, 13.5, rgba('#f4f2ea', 0.45), 900); T(c, '매봉산', x + 1, GY - 90, 13.5, '#1d222c', 900);
  T(c, '812m', x + 2, GY - 65, 10.5, rgba('#f4f2ea', 0.45), 800); T(c, '812m', x + 1, GY - 66, 10.5, '#1d222c', 800);
  // Clustered footing boulders around base
  const baseRocks = [[-40, 0, 14, 9], [-20, 2, 16, 8], [2, 2, 18, 7.5], [24, 1, 16, 8.5], [40, 0, 13, 8]];
  baseRocks.forEach(([dx, dy, rx, ry], i) => {
    PG(c, [x + dx - rx, GY + dy, x + dx - rx * 0.6, GY + dy - ry, x + dx + rx * 0.4, GY + dy - ry * 0.9, x + dx + rx, GY + dy], i % 2 ? '#76746c' : '#64625b');
  });
};
PROP_ART.herbpath = (c, x) => { // rustic split-log plank sign with mossy cap & leaf motif
  E(c, x + 6, GY + 2, 34, 4.5, 'rgba(0,6,12,0.22)');
  R(c, x - 5, GY - 126, 10, 126, '#583d27'); R(c, x - 5, GY - 126, 3.5, 126, '#755336');
  // Natural log-edge plank arrow
  PG(c, [x - 58, GY - 118, x + 46, GY - 117, x + 66, GY - 102, x + 45, GY - 87, x - 56, GY - 88], '#3b5d3d');
  PG(c, [x - 58, GY - 118, x + 46, GY - 117, x + 44, GY - 112, x - 56, GY - 113], '#507a50'); // sunlit upper edge
  // Moss tuft on top + carved leaf icon
  PG(c, [x - 42, GY - 117, x - 26, GY - 123, x - 6, GY - 121, x + 8, GY - 117], '#5c8444');
  E(c, x - 44, GY - 102, 5.5, 3, '#a8d48c'); R(c, x - 47, GY - 102, 6, 1, '#3b5d3d');
  T(c, '약초 골짜기 →', x + 4, GY - 102, 10, '#f6f2df', 800);
};
PROP_ART.huntpath = (c, x, p, st) => { // weathered tilted split board with claw scratches & fluttering warning cloth
  const t = (st && st.t) || 0;
  E(c, x + 6, GY + 2, 34, 4.5, 'rgba(0,6,12,0.22)');
  R(c, x - 5, GY - 128, 10, 128, '#463324'); R(c, x - 5, GY - 128, 3, 128, '#5f4632');
  // Fluttering red-orange warning cloth ribbon tied to post
  const fl = Math.sin(t * 3.2) * 3.5;
  PG(c, [x + 4, GY - 76, x + 28, GY - 72 + fl, x + 25, GY - 65 + fl, x + 4, GY - 69], '#d24a34');
  // Slightly tilted weathered split plank
  c.save(); c.translate(x, GY - 104); c.rotate(-0.045);
  PG(c, [-60, -15, 50, -14, 68, 0, 50, 15, -58, 14, -54, 4, -60, -3], '#582e28');
  PG(c, [-60, -15, 50, -14, 48, -10, -58, -11], '#733f36');
  // Diagonal beast claw scratch marks
  c.strokeStyle = '#9c785c'; c.lineWidth = 1.3; c.beginPath();
  for (let k = 0; k < 3; k++) { c.moveTo(-48 + k * 4.5, -10); c.lineTo(-42 + k * 4.5, 8); } c.stroke();
  T(c, '깊은 사냥터 →', 4, 0, 10, '#f8e6d0', 800);
  c.restore();
};
PROP_ART.trailback = (c, x, p) => {
  E(c, x + 5, GY + 2, 30, 4, 'rgba(0,6,12,0.20)');
  R(c, x - 4, GY - 120, 8, 120, '#5a422c'); R(c, x - 4, GY - 120, 2.5, 120, '#78593d');
  PG(c, [x - 64, GY - 100, x - 46, GY - 115, x + 58, GY - 115, x + 58, GY - 85, x - 46, GY - 85], '#394b5a');
  PG(c, [x - 46, GY - 115, x + 58, GY - 115, x + 58, GY - 111, x - 46, GY - 111], '#4f6578');
  T(c, p.label || '← 돌아가기', x + 3, GY - 100, 9.5, '#eef2f6', 800);
};
PROP_ART.hunttrack = (c, x) => { // wooden trail marker stake for re-scouting wildlife
  R(c, x - 3.5, GY - 98, 7, 98, '#5a402a'); R(c, x - 3.5, GY - 98, 2.5, 98, '#78583c');
  RR(c, x - 48, GY - 110, 96, 26, 3, '#2d3b32'); R(c, x - 46, GY - 109, 92, 2, 'rgba(255,255,255,0.12)');
  T(c, '짐승 흔적 추적', x, GY - 97, 9.5, '#e8d8a8', 800);
};
PROP_ART.cairn = (c, x) => { // 72px conical simmani stone cairn of 15 staggered angular 3-tone stones
  E(c, x + 6, GY + 3, 38, 5.5, 'rgba(0,6,14,0.24)');
  const rows = [
    [[-18, -5, 13, 7], [-1, -6, 15, 7.5], [16, -5, 13, 6.8]],
    [[-13, -15, 12, 6.5], [3, -16, 13, 6.8], [15, -14, 10, 6]],
    [[-10, -25, 11, 6], [6, -26, 11.5, 6.2]],
    [[-6, -35, 10, 5.5], [7, -34, 9.5, 5.2]],
    [[-2, -44, 10.5, 5.5]],
    [[1, -52, 8.8, 4.8]],
    [[-1, -59, 7.2, 4.4]],
    [[0.5, -66, 5.5, 3.8]],
    [[0, -72, 3.8, 3.2]],
  ];
  let idx = 0;
  for (const row of rows) {
    for (const [dx, dy, rx, ry] of row) {
      const base = idx % 3 === 0 ? '#76726a' : idx % 3 === 1 ? '#646058' : '#827e75';
      const hi   = idx % 2 === 0 ? '#9c988e' : '#8e8a80';
      const sh   = '#4b4842';
      PG(c, [x + dx - rx, GY + dy + ry * 0.4, x + dx - rx * 0.72, GY + dy - ry * 0.8, x + dx + rx * 0.25, GY + dy - ry, x + dx + rx * 0.95, GY + dy - ry * 0.2, x + dx + rx * 0.8, GY + dy + ry * 0.5], base);
      PG(c, [x + dx - rx * 0.72, GY + dy - ry * 0.8, x + dx + rx * 0.25, GY + dy - ry, x + dx + rx * 0.15, GY + dy - ry * 0.15, x + dx - rx * 0.65, GY + dy], hi);
      PG(c, [x + dx + rx * 0.25, GY + dy - ry * 0.1, x + dx + rx * 0.95, GY + dy - ry * 0.2, x + dx + rx * 0.8, GY + dy + ry * 0.5, x + dx + rx * 0.15, GY + dy + ry * 0.45], sh);
      idx++;
    }
  }
};
Object.assign(PROP_REACH, { trailmap: 90, nogo: 120, spot: 60, herbpath: 100, huntpath: 100, trailback: 100, hunttrack: 90, cairn: 80 });

// ================= poaching =================
// gun: what you can meet here, [item, weight]
const POACH_SPOTS = {
  s1: { name: '고라니 길', sign: 'track', look: ['젖은 흙에 갈라진 발굽 자국이 줄지어 있다.', '작은 발굽. 고라니가 계곡 물 마시러 오가는 길이다.'], gun: [['pheasant', 3], ['deer', 5], ['boar', 1]] },
  s2: { name: '멧돼지 목욕터', sign: 'wallow', look: ['진흙 웅덩이가 파헤쳐져 있고, 옆 나무 밑동에 진흙이 문질러져 있다.', '멧돼지 목욕터다. 덩치가 꽤 큰 놈이 다녀간다.'], gun: [['boar', 6], ['deer', 2], ['badger', 1]] },
  s3: { name: '바위 밑 굴', sign: 'den', look: ['바위 밑에 굴이 나 있고, 파낸 흙이 아직 축축하다.', '굴 둘레 나무껍질이 높게 긁혀 있다. 사람 키보다 높다.'], gun: [['badger', 3], ['musk', 1], ['bear', 1]] },
};
const POACH_LOOT = { pheasant: [20000, 30000], deer: [50000, 60000], badger: [80000, 100000], boar: [150000, 150000], musk: [1000000, 1500000], bear: [0, 3000000] }; // [shack, fence]
Object.assign(PLACE_ITEMS, {
  pheasant: { cat: 'misc', icon: 'bird', name: '꿩', price: 30000, color: '#8a5a3a', desc: '장끼 한 마리. 깃털이 화려하다.' },
  deer: { cat: 'misc', icon: 'meat', name: '고라니 고기', price: 60000, color: '#a84a3a', desc: '손질한 고라니 고기. 살이 붉고 기름기가 없다.' },
  badger: { cat: 'misc', icon: 'meat', name: '오소리', price: 100000, color: '#7a6a5a', desc: '기름을 짜려는 사람들이 찾는다.' },
  boar: { cat: 'misc', icon: 'meat', name: '멧돼지 고기', price: 150000, color: '#8a3a32', desc: '덩치 큰 멧돼지를 나눈 고기. 무겁다.' },
  musk: { cat: 'misc', icon: 'pouch', name: '사향', price: 1500000, color: '#6a4a2a', desc: '사향노루의 향낭. 천연기념물이다. 들키면 끝이다.' },
  bear: { cat: 'misc', icon: 'pouch', name: '웅담', price: 3000000, color: '#3a4a2a', desc: '반달가슴곰의 쓸개. 멸종위기종이다. 절대 들키면 안 된다.' },
});
Object.assign(PLACE_SHOPS, { sanchae: { title: '매봉 산채식당', items: ['sanchae', 'dotori', 'pajeon'], eat: true } });
Object.assign(PLACE_ITEMS, {
  sanchae: { cat: 'use', icon: 'bowl', name: '산채비빔밥', price: 10000, hp: 30, sta: 28, color: '#6a8a4a', desc: '산나물 여섯 가지에 고추장.' },
  dotori: { cat: 'use', icon: 'plate', name: '도토리묵', price: 10000, hp: 18, sta: 20, color: '#6a4a3a', desc: '양념장을 끼얹은 도토리묵 한 접시.' },
  pajeon: { cat: 'use', icon: 'plate', name: '해물파전', price: 15000, hp: 26, sta: 26, color: '#c8a060', desc: '막걸리가 당기는 맛.' },
});
const pickW = tbl => { let n = Math.random() * tbl.reduce((s, [, w]) => s + w, 0); for (const [id, w] of tbl) if ((n -= w) < 0) return id; return tbl[tbl.length - 1][0]; };
const takeItem = (id, n = 1) => { for (let i = 0; i < G.bag.slots.length && n; i++) { const s = G.bag.slots[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) G.bag.slots[i] = null; } } };
const isNight = () => { const h = G.minutes / 60; return h < 5 || h >= 20; };
const GUNS = ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'];
function poachState() { // heat (0..10): how much the rangers are looking for you; it cools off by about 3 a day
  const P = G.poach || (G.poach = { heat: 0, t: absMin() });
  P.heat = Math.max(0, P.heat - (absMin() - P.t) / 1440 * 3); P.t = absMin(); return P;
}
function gotLoot(id) { if (!addItem(id)) { say(`${ITEMS[id].name}${josa(ITEMS[id].name, '을', '를')} 담을 자리가 없어 두고 왔다.`, 3); return false; } return true; }
// the rangers: after shots, there's a chance someone from the lookout comes down the slope
function rangerCheck(extra = 0) {
  const P = poachState(), day = !isNight();
  const heatBase = Math.max(0, (typeof hasTrait === 'function' && hasTrait('wanted') ? 3 : 0) + (G.scenario === 'sc_outlaw' ? 2 : 0) - (typeof hasSynergy === 'function' && hasSynergy('syn_mountain') ? 2 : 0) - (typeof hasTrait === 'function' && hasTrait('pet_hound') ? 1 : 0));
  if (Math.random() >= Math.min(0.80, (P.heat + heatBase) * 0.05 + (day ? 0.06 : 0.02) + extra)) return false;
  const evid = Object.keys(POACH_LOOT).filter(id => countItem(id)), gun = GUNS.includes(G.equip.weapon);
  const fineMul = typeof hasTrait === 'function' && hasTrait('wanted') ? 1.5 : 1;
  const fine = Math.round(((evid.some(id => id === 'bear' || id === 'musk') ? 3000000 : 1000000) + (gun ? 500000 : 0)) * fineMul);
  const caught = () => {
    const severe = evid.some(id => id === 'bear' || id === 'musk');
    const paid = Math.min(G.money, fine); G.money -= paid;
    const unpaid = fine - paid;
    if (unpaid > 0 && G.week) G.week.owed = (G.week.owed || 0) + unpaid;
    for (const id of evid) takeItem(id, countItem(id)); P.heat = 0; addStress(15);
    if ((severe || unpaid >= 500000) && typeof sendToPrison === 'function') {
      return sendToPrison(severe ? '멸종위기종 불법 밀렵' : '밀렵 벌금 미납 현행범', severe ? 240 : 180, severe ? 2000000 : 1200000);
    }
    dialog('밀렵 단속반', ['그 자리에 그대로 계세요. 야생생물법 위반입니다.', evid.length ? '가방 안에 있는 거, 전부 압수합니다.' : '증거는 없어도 총을 들고 금지 구역에 있었던 건 확인됐습니다.', `벌금 ${fmtMoney(fine)}.${unpaid > 0 ? ` 미납액 ${fmtMoney(unpaid)}은 주간 고지서로 청구됩니다.` : ''} 다음엔 바로 구속입니다.`]);
  };
  choose('누군가 비탈을 내려온다. "거기, 잠깐만요!"', [
    { label: '순순히 멈춘다', sub: `가진 것 압수 · 벌금 약 ${fmtMoney(fine)}`, price: 0, run: caught },
    { label: '숲으로 달아난다', sub: `민첩 판정 · 실패하면 다치고 붙잡힘`, price: 0, run: () => {
      if (G.sta < 15) { say('숨이 차서 몇 걸음 못 가 붙잡혔다.', 3); caught(); return; }
      G.sta -= 15;
      const escBonus = (G.species === 'sp_rabbit' ? 0.20 : 0) + (typeof hasTrait === 'function' && hasTrait('pw_wildsense') ? 0.20 : 0);
      if (Math.random() < 0.25 + statOf('dex') * 0.04 + escBonus) { P.heat += 2; fade(() => { G.minutes += 40; say('비탈을 미끄러져 내려가 덤불 속에 숨었다. 발소리가 멀어진다.', 4); }); }
      else { G.hp = Math.max(1, G.hp - 15); say('나무뿌리에 걸려 굴렀다. 그대로 붙잡혔다.', 3); caught(); }
    } },
    { label: '단속반을 뿌리치고 맞선다! (전투)', sub: '삼단봉 요원 + 테이저 사수 2명 교전 · 패배 시 공무집행방해 교도소 직행!', price: 0, run: () => {
      P.heat = Math.min(10, P.heat + 3);
      if (typeof Combat !== 'undefined' && Combat.spawnActor) {
        Combat.spawnActor({ id: 'enemy_ranger', x: clamp(player.x + 220, 120, WORLD_W - 120), y: 604, aggro: true, noRespawn: true, customName: '밀렵 단속반 (제압조)' });
        Combat.spawnActor({
          id: 'enemy_ranger', x: clamp(player.x - 270, 120, WORLD_W - 120), y: 616, aggro: true, noRespawn: true, customName: '밀렵 단속반 (테이저 사수)',
          customSpec: { hp: 190, atk: 22, armor: 5, kbRes: 0.40, speed: 145, aggro: 540, range: 410, minRange: 165, windup: 0.42, attackDur: 0.52, cd: 1.35, ranged: true, burst: 1, bulletSpd: 720, muzzleY: 0.64, muzzleX: 52, hostile: true, cause: 'ranger' },
        });
      }
      say('단속반 제압조와 테이저 사수가 포위했다! 패배하면 공무집행방해로 교도소 직행이다!', 4);
    } },
  ], { noCancel: true });
  return true;
}
// selling: the shack buys meat, the fence in the black market buys bile, musk, and sewer rat pelts!
const FENCE_EXTRA = { rat_pelt: 6000, rat_boss_pelt: 120000 };
function sellLoot(title, col, refuse) {
  const poachIds = Object.keys(POACH_LOOT).filter(id => countItem(id) && POACH_LOOT[id][col] > 0);
  const extraIds = col === 1 ? Object.keys(FENCE_EXTRA).filter(id => countItem(id)) : [];
  const ids = [...poachIds, ...extraIds];
  if (!ids.length) return say(refuse || '팔 만한 게 없다.', 3);
  const priceMul = (typeof hasTrait === 'function' && hasTrait('pw_goldeye') ? 1.25 : 1) * (typeof hasUp === 'function' && hasUp('market') ? 1.18 : 1) * (G.origin === 'orig_herbalist' ? 1.12 : 1) * (G.species === 'sp_fox' ? 1.10 : 1) * (typeof hasTrait === 'function' && hasTrait('pet_hound') ? 1.15 : 1) * (typeof hasAffPassive === 'function' && hasAffPassive('rat') ? 1.10 : 1) * (typeof hasAffPassive === 'function' && hasAffPassive('broker') ? 1.10 : 1);
  choose(title, ids.map(id => {
    const baseP = POACH_LOOT[id] ? POACH_LOOT[id][col] : FENCE_EXTRA[id];
    const unit = Math.round(baseP * priceMul / 100) * 100;
    return { label: `${ITEMS[id].name} ×${countItem(id)}`, sub: `개당 ${fmtMoney(unit)}`, price: 0, run: () => { const n = countItem(id), v = n * unit; takeItem(id, n); G.money += v; say(`${ITEMS[id].name} ${n}개를 넘기고 ${fmtMoney(v)}을 받았다.`, 3); } };
  }));
}

// ---------- actions ----------
PLACE_ACT.build.ranger = () => ['관리사무소에 묻기', () => {
  const P = poachState();
  dialog('관리소 직원', P.heat > 4
    ? ['혹시 골짜기 쪽에서 총소리 못 들으셨어요? 아까 신고가 들어와서요.', '요즘 몰래 들어오는 밀렵꾼 때문에 단속반이 아예 산에 붙어 있어요.', '수상한 사람 보시면 관리소로 바로 말씀해 주세요. 포상금도 나와요.']
    : ['정상까지 왕복 세 시간쯤 잡으시면 넉넉해요.', '요즘 밀렵 단속 기간이라 등산로 밖으로 나가시면 단속반한테 걸려요.', '가끔 멧돼지 내려올 때가 있어서 구제단 분들이 돌긴 하는데, 일반인은 숲 안쪽은 피하세요.']);
}];
PLACE_ACT.build.sanchae = () => ['식당에 들어가기', () => {
  const ids = Object.keys(HERBS).filter(id => countItem(id)); if (!ids.length) return openShop('sanchae');
  const hMul = (typeof hasTrait === 'function' && hasTrait('pw_goldeye') ? 1.25 : 1) * (typeof hasUp === 'function' && hasUp('market') ? 1.18 : 1) * (G.species === 'sp_fox' ? 1.10 : 1) * (typeof hasTrait === 'function' && hasTrait('vow_analog') ? 1.12 : 1) * (typeof hasTrait === 'function' && hasTrait('pet_hound') ? 1.15 : 1);
  const total = Math.round(ids.reduce((n, id) => n + HERBS[id].price * countItem(id), 0) * hMul / 100) * 100;
  choose('매봉 산채식당', [{ label: '밥 먹기', sub: '산채비빔밥 · 도토리묵 · 해물파전', price: 0, run: () => openShop('sanchae') },
    { label: '캔 약초 넘기기', sub: ids.map(id => `${HERBS[id].name} ${countItem(id)}`).join(' · ') + ` → ${fmtMoney(total)}`, price: 0,
      run: () => { for (const id of ids) takeItem(id, countItem(id)); G.money += total; dialog('식당 주인', [`자, ${fmtMoney(total)}. 실한 놈들로 잘 캐 왔네!`, countItem('ginseng') || ids.includes('ginseng') ? '어이구... 이거 진짜 산삼 아니야? 평생 구경도 힘든 건데 대박 났네.' : '나물은 오늘 반찬으로 무치고, 뿌리는 담금주 해 놔야겠다.']); } }]);
}];
PLACE_ACT.build.phut = () => ['움막 들여다보기', () => choose('외딴 움막 · 김 영감', [
  ...(G.startLoc === 'st_forest' ? [{ label: '숲속 움막에서 잠자기', sub: '무료 숙박 · 체력·스태미나 완쾌 + 스트레스 완화', price: 0, run: () => sleepAt('장작 타는 냄새가 배인 움막에서 푹 잤다.', 32) }] : []),
  { label: '산짐승 넘기기', sub: '고기는 여기서 받는다', price: 0, run: () => sellLoot('김 영감에게 넘기기', 0, countItem('bear') ? '"그건 나도 못 만져. 시내 장물아비한테나 가져가."' : null) },
  { label: '이야기 듣기', sub: '김 영감', price: 0, run: () => dialog('김 영감', ['...등산복도 아닌데 여기까지 무슨 일로 기어 올라왔어.', '사냥할 거면 왼쪽 팻말 너머 깊은 사냥터로 들어가. 넓은 골짜기에 짐승이 한두 마리씩 가끔 내려오거든.', '약초 캘 거면 계곡 쪽 약초 골짜기가 안전하고 실한 게 많아.', '총 쓸 거면 해 지고 쏴. 밤에 바위 협곡 끝쪽엔 목에 기계 단 큰 놈이 가끔 내려오니 조심하고.']) },
])];
PLACE_ACT.build.lookout = () => ['감시원에게 말 걸기', () => {
  const P = poachState();
  dialog('산불감시원', P.heat > 3 ? ['아까 아래 골짜기에서 총소리 났죠? 단속반에 무전 넣어 뒀어요.', '내려가다 수상한 사람 마주치면 바로 피하세요.'] : ['날 맑으면 저 너머 들녘마을 저수지까지 훤히 보여요.', '가을엔 하루 종일 망원경 들고 연기만 찾고 있죠. 산에서 담배는 절대 안 돼요!']);
}];
Object.assign(PLACE_ACT.prop, {
  trailmap: ['안내도 보기', () => dialog('매봉산 등산 안내도', ['등산로 입구 → 매봉 계곡 (약수터) → 매봉 정상 812m', '정상 왕복 약 3시간. 일몰 1시간 전에는 하산하십시오.', '※ 등산로 외 출입 금지. 자연공원법에 따라 과태료가 부과됩니다.'])],
  airgun: ['신발 먼지 털기', () => say('치익. 에어건으로 신발과 바짓단의 흙을 털었다.', 2.5)],
  spring: ['약수 마시기', () => fade(() => { const r = restRecover(18, 0, 'spring', 3); if (!r.ok) return say('배가 출렁거릴 만큼 약수를 마셨다(오늘 3/3회). 내일 또 마시자.', 2.8); G.minutes += 5; say(`바가지로 약수를 떠 마셨다. 차고 달다. (스태미나 +${r.sta} · 오늘 잔여 ${r.left}회)`, 3); })],
  mbench: ['앉아서 쉬기', () => fade(() => { G.minutes += 30; const r = restRecover(30, 3); say(`산바람을 쐬며 30분 쉬었다. (스태미나 +${r.sta})` + calmMsg(r.calm)); })],
  nogo: ['안내판 읽기', () => say('"이 앞은 등산로가 아닙니다. 출입 시 과태료." 줄 너머로 희미한 짐승 길이 나 있다.', 4)],
  tcam: ['카메라 살펴보기', () => say('나무에 묶인 무인 카메라. 렌즈가 등산로 쪽을 보고 있다. 이쪽 숲 안은 안 비친다.', 3.5)],
  peak: ['정상석 사진 찍기', () => fade(() => { G.minutes += 15; say('휴대전화로 정상석 사진을 찍었다. 속이 후련하다.' + calmMsg(relax(6)), 3); })],
  spot: p => { const spot = POACH_SPOTS[p.id]; return [`${spot.name} 살펴보기`, () => dialog(spot.name, spot.look)]; },
  herbpath: ['약초 골짜기로 들어가기', () => travel('herbvalley', 280, 15, '이끼 낀 오솔길을 따라 매봉 약초 골짜기에 들어섰다.')],
  huntpath: ['깊은 사냥터로 들어가기', () => travel('huntground', 280, 20, '출입금지 너머 짐승 길을 따라 깊은 사냥터로 들어섰다.')],
  trailback: p => [p.label || '등산로로 돌아가기', () => travel(p.toArea || 'mount', p.toX || 4250, 15, '매봉산 본 등산로로 빠져나왔다.')],
  hunttrack: () => {
    const used = G.huntTrackDay === G.day ? (G.huntTrackN || 0) : 0;
    return [`새 짐승 흔적 추적 (45분 · 오늘 ${Math.max(0, 3 - used)}/3회)`, () => {
      if (used >= 3) return say('오늘은 이 일대 짐승들이 죄다 깊숙이 숨었다. 내일 다시 추적하자.', 3);
      if (G.sta < 15) return say('숨이 차서 흔적을 더 추적하기 힘들다. (스태미나 15 필요)', 2.5);
      G.sta = Math.max(0, G.sta - 15);
      addStress(8);
      G.huntTrackDay = G.day; G.huntTrackN = used + 1;
      fade(() => { G.minutes += 45; if (typeof Combat !== 'undefined') Combat.resetArea('huntground', G.minutes, true); say('숲 안쪽 새 발자국을 더듬었다. 어딘가 기척이 느껴진다.', 3); });
    }];
  },
  cairn: ['돌탑에 돌 얹고 쉬기', () => fade(() => { G.minutes += 15; const r = restRecover(35, 5); say(`심마니 터 돌탑에 작은 돌을 하나 얹고 숨을 돌렸다. (스태미나 +${r.sta})` + calmMsg(r.calm), 3); })],
});

// ---------- herb patches (12-11) ----------
// Low tufts on the forest floor. Interact: crouch and pull (char_rig 'pull'), get one or two herbs; the patch is bare
// for a game day. The deep forest has better roots; luck and 지능 (knowing what you're looking at) help with the rare
// ones. The 산채식당 buys them.
const HERBS = {
  mugwort: { name: '쑥', price: 5000, w: 40, icon: 'herb', color: '#6a9a5a', desc: '향이 진하다. 떡이나 국에 넣는다.' },
  bracken: { name: '고사리', price: 7500, w: 30, icon: 'herb', color: '#8a8a4a', desc: '돌돌 말린 순. 삶아서 말린다.' },
  bellflower: { name: '도라지', price: 18000, w: 15, icon: 'root', color: '#e8e0d0', desc: '하얀 뿌리. 보랏빛 꽃이 피어 있었다.' },
  deodeok: { name: '더덕', price: 26000, w: 10, deep: 2, icon: 'root', color: '#c8b090', desc: '쪼개면 하얀 진이 나온다. 향이 좋다.' },
  reishi: { name: '영지버섯', price: 70000, w: 4, deep: 2, icon: 'mushroom', color: '#8a3a2a', desc: '썩은 참나무 밑동에서 났다. 윤이 난다.' },
  ginseng: { name: '산삼', price: 900000, w: 0.3, deep: 3, icon: 'root', color: '#d8c8a0', desc: '잔뿌리까지 살아 있다. 함부로 먹기 아깝다.' },
};
for (const [id, h] of Object.entries(HERBS)) PLACE_ITEMS[id] = { cat: 'misc', icon: h.icon, name: h.name, price: h.price, color: h.color, desc: h.desc };
const HERB_Y = 606; // on the walking ground, not the back edge
const HERB_REGROW = 1440; // game minutes until a patch is back
const herbKey = p => `${AREA.id}:${p.x}`;
const herbReady = p => { G.herbs ||= {}; const regrow = typeof hasSynergy === 'function' && hasSynergy('syn_mountain') ? 720 : HERB_REGROW; return !(G.herbs[herbKey(p)] > absMin() - regrow); };
function rollHerb(deep, prime = false) {
  const rareTrait = (G.origin === 'orig_herbalist' ? 1.30 : 1) * (typeof hasTrait === 'function' && hasTrait('pw_wildsense') ? 1.40 : 1) * (prime ? 2.2 : 1);
  const rare = (1 + (statOf('luk') - 5) * 0.15) * (1 + (statOf('int') - 7) * 0.05) * rareTrait;
  const ws = Object.entries(HERBS).map(([id, h]) => [id, h.w * (deep ? h.deep || 1 : 1) * (h.price >= 30000 ? Math.max(0.2, rare) : 1)]);
  let r = Math.random() * ws.reduce((n, [, w]) => n + w, 0);
  for (const [id, w] of ws) if ((r -= w) <= 0) return id;
  return 'mugwort';
}
function pickHerb(p) {
  if (G.sta < 3) return say('허리가 안 펴진다. 좀 쉬었다 하자.', 2);
  G.herbs[herbKey(p)] = absMin(); G.sta -= 3; G.minutes += 10; addStress(2.5);
  player.face = p.x >= player.x ? 1 : -1; player.x = p.x - player.face * 40; player.y = HERB_Y + 4; // crouch just behind the clump so the hands reach it
  player.actAnim = 'pull'; player.actT = 0; player.actDur = 1.3;
  const got = [rollHerb(p.deep, p.prime)]; if (Math.random() < (p.prime ? 0.55 : 0.4)) got.push(rollHerb(p.deep, p.prime));
  player.after = { at: now + 1.0, fn: () => { // the result shows once the plant is out of the ground
    const kept = got.filter(id => bagRoom(id) && addItem(id));
    if (!kept.length) return say('캤지만 가방이 꽉 찼다.', 2.5);
    if (kept.includes('ginseng') && G.statsLog) G.statsLog.ginseng = (G.statsLog.ginseng || 0) + 1;
    say(`${kept.map(id => HERBS[id].name).join(', ')}${josa(HERBS[kept[kept.length - 1]].name, '을', '를')} 캤다.${kept.includes('ginseng') ? ' …이건 산삼이다!' : ''}`, 3);
  } };
}
PLACE_ACT.prop.herb = p => (herbReady(p) && !player.actAnim ? ['약초 캐기', () => pickHerb(p)] : null);
// drawn with the ground (below the horizon line the prop layer would be mirrored as a reflection)
PROP_ART.herb = () => {};
{
  const baseGround = AREAS.mount.ground;
  const groundWithHerbs = (c, cam, st, P) => { baseGround(c, cam, st, P); for (const p of PROPS) if (p.kind === 'herb') { const x = p.x - cam; if (x > -60 && x < W + 60) drawHerb(c, x, p, { P }); } };
  AREAS.mount.ground = groundWithHerbs;
  AREAS.herbvalley.ground = groundWithHerbs;
  AREAS.huntground.ground = baseGround;
}
function drawHerb(c, x, p, st) { // 3 botanical clump species + crimson berry indicator for prime patches + recessed dug soil pit when picked
  const P = st.P, y = HERB_Y;
  if (!herbReady(p)) {
    // Concave dug pit + 2-tone displaced soil mound
    E(c, x, y + 1, 24, 6.5, nk(P, '#3c2e20', '#1a1824'));
    E(c, x, y + 2, 17, 4.2, nk(P, '#2a2016', '#11101a'));
    PG(c, [x + 10, y + 2, x + 22, y - 6, x + 34, y - 3, x + 38, y + 4, x + 12, y + 5], nk(P, '#6b533b', '#2c2838'));
    PG(c, [x + 12, y + 1, x + 22, y - 6, x + 28, y - 1, x + 18, y + 2], nk(P, '#876b4d', '#3a3648'));
    E(c, x - 16, y + 3, 5, 2.2, nk(P, '#6b533b', '#2c2838'));
    return;
  }
  const g0 = nk(P, '#31542c', '#132024'), g1 = nk(P, '#48763a', '#1d3030'), g2 = nk(P, '#6d9d4a', '#2b433a');
  const sp = p.prime ? 0 : Math.floor(hash01(p.x + 13) * 3); // 0: broad pointed-leaf (ginseng/deodeok), 1: curled bracken fiddleheads, 2: flowering bellflower stalk
  E(c, x + 3, y + 2, 28, 5, 'rgba(0,4,14,0.20)');
  if (sp === 1) {
    // Curled bracken fern fiddleheads (고사리순)
    for (let k = -3; k <= 3; k++) {
      const bx = x + k * 5.2, bh = 18 + (3 - Math.abs(k)) * 4 + hash01(p.x + k) * 6;
      const lean = k * 3.8;
      c.strokeStyle = k % 2 ? g1 : g0; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx, y + 1); c.quadraticCurveTo(bx + lean * 0.4, y - bh * 0.65, bx + lean, y - bh); c.stroke();
      // Spiral curled tip
      c.strokeStyle = g2; c.lineWidth = 2.1;
      c.beginPath(); c.arc(bx + lean + (k >= 0 ? 3 : -3), y - bh + 2, 3.4, 0, Math.PI * 1.45); c.stroke();
    }
  } else {
    // Pointed 2-bezier leaves with midrib light/dark split
    const count = sp === 0 ? 7 : 6;
    for (let k = 0; k < count; k++) {
      const f = (k / (count - 1)) * 2 - 1;
      const ang = f * 0.95 + (hash01(p.x + k * 3) - 0.5) * 0.18;
      const len = 18 + (1 - Math.abs(f) * 0.35) * 14, lw = sp === 0 ? 6.5 : 4.6;
      c.save(); c.translate(x + f * 10, y + 1); c.rotate(ang);
      c.fillStyle = k % 2 ? g1 : g0;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-lw, -len * 0.45, 0, -len); c.quadraticCurveTo(lw, -len * 0.45, 0, 0); c.closePath(); c.fill();
      c.fillStyle = g2; // sunlit left half along midrib
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-lw * 0.92, -len * 0.45, 0, -len); c.lineTo(0, 0); c.closePath(); c.fill();
      c.restore();
    }
    if (p.prime) {
      // Prime ginseng spot: tall central stem crowned by vivid crimson berry cluster!
      c.strokeStyle = g0; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - 16, x, y - 28); c.stroke();
      const red0 = nk(P, '#d43632', '#7a2c38'), red1 = nk(P, '#f46a5a', '#a84854');
      for (const [bx, by] of [[-4, -27], [4, -27], [-2, -31], [2, -31], [0, -28], [0, -34]]) {
        E(c, x + bx, y + by, 2.7, 2.7, red0); E(c, x + bx - 0.8, y + by - 0.8, 1.0, 1.0, red1);
      }
    } else if (sp === 2 || p.deep) {
      // 5-petal mountain bellflower / blossom stalks
      for (let k = 0; k < 3; k++) {
        const fx = x - 11 + k * 11 + hash01(p.x + k * 5) * 4, fy = y - 22 - hash01(p.x + k * 7) * 9;
        const col = nk(P, p.deep ? (k % 2 ? '#a688d6' : '#f2eee4') : (k % 2 ? '#f0de92' : '#f4f2ea'), '#6a7294');
        c.strokeStyle = g0; c.lineWidth = 1.2; c.beginPath(); c.moveTo(fx, y - 2); c.quadraticCurveTo(fx + 2, (y + fy) * 0.5, fx, fy); c.stroke();
        for (let pt = 0; pt < 5; pt++) { const a = pt * Math.PI * 2 / 5; E(c, fx + Math.cos(a) * 2.5, fy + Math.sin(a) * 2.5, 1.9, 1.9, col); }
        E(c, fx, fy, 1.3, 1.3, nk(P, '#e6be50', '#6c6648'));
      }
    }
  }
}
PROP_REACH.herb = 40;
