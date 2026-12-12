'use strict';
// ================= 바람곶 심해 탐사 구역 (deepsea.js) =================
// Unlocks from 바람곶호 once 낚시 숙련 >= 30.
// Oxygen-limited extraction dive across 3 depth zones: 얕은 산호초 -> 침몰 화물선 -> 심해 열수구.
// Firearms don't work underwater: fight/evade sharks & giant squid with 수중 작살 + 회피(V)!

const DEEP_LOOT = {
  sea_urchin:  { name: '자연산 성게',     price: 28000,   icon: 'herb',  color: '#4a2a4c', desc: '가시가 촘촘한 고급 성게. 횟집에서 꽤 쳐 준다.' },
  abalone:     { name: '자연산 전복',     price: 48000,   icon: 'fish',  color: '#4a7a6a', desc: '바위 틈에 붙어 있던 큼직한 자연산 전복.' },
  pearl_shell: { name: '천연 진주조개',   price: 110000,  icon: 'pouch', color: '#e8e4dc', desc: '영롱한 자연산 진주가 품어져 있다.' },
  wet_contrab: { name: '방수 밀수 화물',  price: 210000,  icon: 'pack',  color: '#5a687a', desc: '침몰선에서 건진 밀봉 방수 케이스. 값나가는 전자 부품이 들었다.' },
  wreck_relic: { name: '침몰선 골동품',   price: 340000,  icon: 'pouch', color: '#c8a45c', desc: '오래된 상선의 청동 나침반과 도자기 유물.' },
  captain_box: { name: '선장실 금고 유물', price: 580000, icon: 'pack',  color: '#e2be58', desc: '침몰 화물선 선장실 금고에서 회수한 귀금속 상자.' },
  glow_coral:     { name: '심해 발광 산호',  price: 460000,  icon: 'herb',  color: '#4ce2d0', desc: '빛이 닿지 않는 심해에서 푸르게 빛나는 희귀 산호.' },
  abyss_ore:      { name: '심해 열수 광물',  price: 780000,  icon: 'pouch', color: '#7898ff', desc: '열수구 주변에서만 채취되는 희귀 금속 결정.' },
  jelly_gel:      { name: '발광 해파리 젤',  price: 18000,   icon: 'herb',  color: '#7cc8e8', desc: '맹독 해파리에서 채취한 희귀 콜라겐 젤. 선장이 사 들인다.' },
  shark_fin:      { name: '상어 지느러미',   price: 55000,   icon: 'fish',  color: '#6e7c8c', desc: '심해 상어를 제압하고 얻은 고급 지느러미. 선장에게 위판 가능.' },
  squid_tentacle: { name: '대왕오징어 촉수', price: 130000,  icon: 'squid', color: '#a84e5e', desc: '심해 대왕오징어를 쓰러뜨린 전리품. 위판장에서 고가에 팔린다.' },
};
const MAX_DIVES_PER_DAY = 2;
function divesUsedToday() {
  const day = G.day || 1;
  return G.diveDay === day ? (G.divesToday || 0) : 0;
}
function divesLeftToday() { return Math.max(0, MAX_DIVES_PER_DAY - divesUsedToday()); }
for (const [id, d] of Object.entries(DEEP_LOOT)) {
  PLACE_ITEMS[id] = { cat: 'misc', icon: d.icon, name: d.name, price: d.price, color: d.color, desc: d.desc };
}

// Custom lineless flat-matte underwater predators (Shark & Giant Squid)
function drawShark(c, a, sx, sy, tNow, pose) {
  const swim = Math.sin(tNow * 6.5 + a.idx) * 4.5;
  const wag = Math.sin(tNow * 7.2 + a.idx) * 0.18;
  const jawOpen = a.state === 'attack' ? 0.36 : a.state === 'windup' ? 0.22 : 0.03;
  c.save();
  c.translate(sx + (pose.dx || 0), sy - 66 + (pose.dy || 0) + swim);
  if (pose.rot) c.rotate(pose.rot); // rotate BEFORE horizontal flip so left-facing tilt is never inverted!
  c.scale(a.face * (pose.sx || 1), pose.sy || 1);

  // Far pectoral fin (darker depth plane)
  c.fillStyle = '#2d4154';
  c.beginPath(); c.moveTo(8, 12); c.quadraticCurveTo(-4, 28, -16, 32); c.quadraticCurveTo(2, 22, 18, 14); c.closePath(); c.fill();

  // Animated crescent caudal tail fin (longer upper lobe)
  c.save(); c.translate(-52, 0); c.rotate(wag);
  c.fillStyle = '#3b5268';
  c.beginPath();
  c.moveTo(4, -5); c.quadraticCurveTo(-18, -18, -36, -30); c.quadraticCurveTo(-24, -8, -22, 1);
  c.quadraticCurveTo(-24, 12, -31, 22); c.quadraticCurveTo(-12, 12, 4, 5); c.closePath(); c.fill();
  c.restore();

  // Single fluid bezier torpedo shark body
  const bodyPath = new Path2D();
  bodyPath.moveTo(64, 1);
  bodyPath.bezierCurveTo(44, -18, 10, -24, -22, -16);
  bodyPath.quadraticCurveTo(-44, -10, -56, -4);
  bodyPath.lineTo(-56, 4);
  bodyPath.quadraticCurveTo(-42, 10, -18, 16);
  bodyPath.bezierCurveTo(10, 22, 34, 18, 48, 10);
  bodyPath.lineTo(36, 6); bodyPath.lineTo(64, 1); bodyPath.closePath();
  c.fillStyle = '#4a647c'; c.fill(bodyPath);

  // Wavy pale counter-shaded belly + upper dorsal highlight clipped to body
  c.save(); c.clip(bodyPath);
  c.fillStyle = '#c4d2de';
  c.beginPath();
  c.moveTo(-58, 4); c.quadraticCurveTo(-22, 10, 12, 6); c.quadraticCurveTo(38, 4, 66, 6);
  c.lineTo(66, 28); c.lineTo(-58, 28); c.closePath(); c.fill();
  c.fillStyle = '#5d7a94';
  c.beginPath(); c.moveTo(-48, -12); c.quadraticCurveTo(8, -24, 56, -3); c.quadraticCurveTo(10, -14, -48, -12); c.closePath(); c.fill();
  c.restore();

  // Articulated lower jaw opening during windup / attack with crisp white teeth
  c.save(); c.translate(34, 7); c.rotate(jawOpen);
  c.fillStyle = '#331c24';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(24, -4); c.lineTo(18, 8); c.closePath(); c.fill();
  if (jawOpen > 0.1) {
    c.fillStyle = '#f0f2f4';
    for (let i = 0; i < 4; i++) PG(c, [5 + i * 4.5, -1, 7 + i * 4.5, 3, 9 + i * 4.5, -1.5], '#f2f4f6');
  }
  c.fillStyle = '#b4c4d2';
  c.beginPath(); c.moveTo(-4, 2); c.quadraticCurveTo(8, 12, 20, 7); c.lineTo(18, 3); c.closePath(); c.fill();
  c.restore();

  // Concave-trailing dorsal fin + near sweeping pectoral fin
  c.fillStyle = '#3b5268';
  c.beginPath(); c.moveTo(-10, -18); c.quadraticCurveTo(0, -34, 6, -48); c.quadraticCurveTo(10, -28, 22, -17); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(12, 11); c.quadraticCurveTo(-2, 28, -18, 36); c.quadraticCurveTo(-4, 18, 2, 10); c.closePath(); c.fill();

  // 3 curved gill wedges + brow-shaded predatory eye
  c.fillStyle = '#253546';
  for (let i = 0; i < 3; i++) {
    const gx = 15 + i * 5.2;
    c.beginPath(); c.moveTo(gx, -5); c.quadraticCurveTo(gx - 2.5, 0, gx, 6); c.lineTo(gx + 1.8, 5); c.quadraticCurveTo(gx - 0.5, 0, gx + 1.8, -4); c.closePath(); c.fill();
  }
  E(c, 42, -5.5, 4.2, 2.2, '#34495e'); // brow shadow
  E(c, 42, -4.5, 2.8, 2.8, '#0f141e'); E(c, 43, -5.3, 0.9, 0.9, '#b8d4e8');

  if (pose.flash) { c.globalAlpha = pose.flash[1] * 0.55; c.fillStyle = '#ffffff'; c.fill(bodyPath); }
  c.restore();
}

function drawGiantSquid(c, a, sx, sy, tNow, pose) {
  const bob = Math.sin(tNow * 4.2 + a.idx) * 6.5;
  const coil = a.state === 'windup' ? -18 : 0;
  const strike = a.state === 'attack' ? 1 : 0;
  c.save();
  c.translate(sx + (pose.dx || 0), sy - 82 + (pose.dy || 0) + bob);
  if (pose.rot) c.rotate(pose.rot); // rotate BEFORE horizontal flip
  c.scale(a.face * (pose.sx || 1), pose.sy || 1);

  const drawArm = (y0, len, amp, phase, w0, col, club) => {
    const wv1 = Math.sin(tNow * 5.6 + phase) * amp;
    const wv2 = Math.cos(tNow * 4.8 + phase) * amp * 0.7;
    const x1 = 16 + len * 0.45 + coil * 0.4, y1 = y0 + wv1;
    const x2 = 16 + len + coil, y2 = y0 * 0.75 + wv2;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(14, y0 - w0 * 0.5);
    c.quadraticCurveTo(x1, y1 - w0 * 0.28, x2, y2 - 1.2);
    c.lineTo(x2, y2 + 1.2);
    c.quadraticCurveTo(x1, y1 + w0 * 0.28, 14, y0 + w0 * 0.5);
    c.closePath(); c.fill();
    if (club) {
      c.beginPath(); c.ellipse(x2 + 4, y2, 9, 4.2, 0.08, 0, Math.PI * 2); c.fill();
    }
  };
  // Far arms + 2 long feeding tentacles (lunge out to 132px on attack!)
  drawArm(-11, 66, 12, 0.4, 7.5, '#7c2d42', false);
  drawArm(12, 68, 12, 2.2, 7.5, '#7c2d42', false);
  drawArm(-4, strike ? 124 : 84, strike ? 5 : 15, 1.3, 6.2, '#8b344a', true);
  drawArm(6, strike ? 120 : 80, strike ? 5 : 14, 3.1, 6.2, '#8b344a', true);

  // Winged spearhead tail fins behind mantle
  c.fillStyle = '#843046';
  c.beginPath();
  c.moveTo(-88, -1); c.quadraticCurveTo(-66, -24, -46, -28); c.quadraticCurveTo(-40, -14, -48, -1);
  c.quadraticCurveTo(-40, 12, -46, 26); c.quadraticCurveTo(-66, 22, -88, -1); c.closePath(); c.fill();

  // Single pointed torpedo mantle silhouette
  const mantle = new Path2D();
  mantle.moveTo(-84, -1);
  mantle.bezierCurveTo(-58, -24, -10, -25, 18, -15);
  mantle.lineTo(22, 15);
  mantle.bezierCurveTo(-10, 24, -58, 22, -84, -1);
  mantle.closePath();
  c.fillStyle = '#a8445a'; c.fill(mantle);
  // Angular dorsal highlight plane + deep underside shadow
  PG(c, [-70, -5, -30, -17, 10, -13, 6, -4, -34, -6], '#c65c72');
  PG(c, [-68, 8, -22, 18, 16, 14, 16, 7, -26, 9], '#7c2d42');

  // Near muscular arms
  drawArm(-8, 72, 11, 0.9, 9.0, '#a8445a', false);
  drawArm(0, 76, 10, 1.9, 9.2, '#b44d63', false);
  drawArm(9, 70, 11, 2.8, 8.8, '#a8445a', false);

  // Varied pulsing bioluminescent photophores along mantle
  const spots = [[-58, -3, 2.1], [-42, 6, 3.0], [-26, -8, 2.5], [-12, 4, 3.4], [-34, -1, 1.8]];
  spots.forEach(([px, py, pr], i) => {
    const pulse = 0.55 + 0.45 * Math.sin(tNow * 4 + i * 1.4);
    E(c, px, py, pr, pr, rgba('#72f2e4', pulse));
  });

  // Hooded golden abyssal eye with vertical slit pupil
  E(c, 12, -2, 8.2, 8.2, '#f6d666');
  E(c, 13.5, -2, 2.1, 6.2, '#12101a');
  E(c, 10.5, -4.5, 1.6, 1.6, '#fff8d4');
  // Upper shadowed eyelid brow
  c.fillStyle = '#7c2d42';
  c.beginPath(); c.arc(12, -2, 8.8, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(12, -5, 3.5, -3.5); c.closePath(); c.fill();

  if (pose.flash) { c.globalAlpha = pose.flash[1] * 0.55; c.fillStyle = '#ffffff'; c.fill(mantle); }
  c.restore();
}

function drawJellyfish(c, a, sx, sy, tNow, pose) {
  const pulse = Math.sin(tNow * 4.4 + a.idx * 1.7);
  const bob = Math.sin(tNow * 2.8 + a.idx) * 8;
  const bellW = 28 + pulse * 3.5;
  const bellH = 22 - pulse * 2.5;
  c.save();
  c.translate(sx + (pose.dx || 0), sy - 96 + (pose.dy || 0) + bob);
  if (pose.rot) c.rotate(pose.rot * 0.5);
  c.scale(a.face * (pose.sx || 1), pose.sy || 1);

  // Trailing stinging venomous tentacles
  const lash = a.state === 'attack' ? 18 : 0;
  for (let i = -2; i <= 2; i++) {
    const x0 = i * 8, len = 46 + (Math.abs(i) % 2) * 14 + lash;
    const sw1 = Math.sin(tNow * 5.2 + i + a.idx) * 9 - a.face * (a.state === 'chase' ? 8 : 0);
    const sw2 = Math.cos(tNow * 4.5 + i * 1.3 + a.idx) * 11;
    c.strokeStyle = i % 2 === 0 ? 'rgba(214,122,226,0.72)' : 'rgba(130,224,236,0.68)';
    c.lineWidth = i === 0 ? 3.2 : 2.1; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0, 4);
    c.quadraticCurveTo(x0 + sw1, 4 + len * 0.48, x0 + sw2 + lash * 0.4, 4 + len);
    c.stroke();
  }
  // Translucent matte dome bell + glowing venomous core
  const bell = new Path2D();
  bell.moveTo(-bellW, 4);
  bell.bezierCurveTo(-bellW * 1.05, -bellH * 1.15, bellW * 1.05, -bellH * 1.15, bellW, 4);
  bell.quadraticCurveTo(0, 10, -bellW, 4);
  bell.closePath();
  c.fillStyle = 'rgba(154,84,186,0.74)'; c.fill(bell);
  E(c, 0, -bellH * 0.34, bellW * 0.54, bellH * 0.44, 'rgba(232,148,244,0.62)');
  E(c, -bellW * 0.24, -bellH * 0.52, bellW * 0.22, bellH * 0.16, 'rgba(220,248,255,0.45)');
  // Rim frill scallops
  for (let k = -3; k <= 3; k++) E(c, k * (bellW * 0.27), 5, 4.5, 3, 'rgba(196,120,224,0.82)');
  if (pose.flash) { c.globalAlpha = pose.flash[1] * 0.55; c.fillStyle = '#ffffff'; c.fill(bell); }
  c.restore();
}

// Dive treasure nodes across the 3 zones
const DIVE_NODES = [
  { x: 640,  zone: 'reef',  loot: ['sea_urchin', 'abalone'] },
  { x: 1120, zone: 'reef',  loot: ['abalone', 'sea_urchin'] },
  { x: 1580, zone: 'reef',  loot: ['abalone', 'pearl_shell'] },
  { x: 2080, zone: 'reef',  loot: ['pearl_shell', 'abalone'] },
  { x: 2820, zone: 'wreck', loot: ['wet_contrab', 'pearl_shell'] },
  { x: 3420, zone: 'wreck', loot: ['wreck_relic', 'wet_contrab'] },
  { x: 4050, zone: 'wreck', loot: ['wreck_relic', 'captain_box'] },
  { x: 4620, zone: 'wreck', loot: ['captain_box', 'wreck_relic'] },
  { x: 5380, zone: 'abyss', loot: ['glow_coral', 'wreck_relic'] },
  { x: 6040, zone: 'abyss', loot: ['glow_coral', 'abyss_ore'] },
  { x: 6720, zone: 'abyss', loot: ['abyss_ore', 'glow_coral'] },
];

AREAS.deepsea = {
  id: 'deepsea', name: '바람곶 심해 어장', w: 7200, under: true, noCar: true,
  minWalkX: 120, maxWalkX: 7060,
  segments: [
    { id: 'reef',  name: '얕은 산호초 (수심 15m)',   x0: 0,    x1: 2400, color: '#38a8a8' },
    { id: 'wreck', name: '침몰 화물선 (수심 45m)',   x0: 2400, x1: 4900, color: '#2c5c8a' },
    { id: 'abyss', name: '심해 열수구 (수심 120m)',  x0: 4900, x1: 7200, color: '#1a2c54' },
  ],
  buildings: [],
  props: [
    { kind: 'diverope', x: 220 },
    ...DIVE_NODES.map((n, idx) => ({ kind: 'divenode', x: n.x, idx, zone: n.zone, loot: n.loot })),
  ],
  backdrop(c, cam) {
    // Smooth depth transition based on camera center X (turquoise reef -> marine wreck -> pitch abyss!)
    const cx = cam + W / 2;
    const d1 = clamp((cx - 1800) / 1000, 0, 1); // reef -> wreck
    const d2 = clamp((cx - 4300) / 1000, 0, 1); // wreck -> abyss
    const topCol = d2 > 0 ? okMix('#0c2240', '#040914', d2) : okMix('#1a6b86', '#0c2240', d1);
    const botCol = d2 > 0 ? okMix('#081528', '#02050c', d2) : okMix('#103e56', '#081528', d1);
    R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, topCol], [1, botCol]]));

    // Sunlit surface god-rays in the shallow reef zone
    if (d1 < 0.95) {
      c.save(); c.globalAlpha = (1 - d1) * 0.16;
      for (let u = 180; u < 2500; u += 290) {
        const sx = u - cam;
        if (sx < -220 || sx > W + 220) continue;
        PG(c, [sx + 40, 0, sx + 120, 0, sx + 20, GY, sx - 90, GY], '#a8f4ff');
      }
      c.restore();
    }

    // Distant swaying kelp ribbons in shallow/mid zones
    for (let u = 140; u < 4600; u += 210) {
      const sx = u - cam;
      if (sx < -60 || sx > W + 60) continue;
      const kh = 110 + hash01(u) * 110;
      const sway = Math.sin(now * 2.2 + u * 0.02) * 14;
      c.strokeStyle = u < 2400 ? 'rgba(32,102,88,0.65)' : 'rgba(18,52,64,0.55)';
      c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx, GY); c.quadraticCurveTo(sx + sway, GY - kh * 0.5, sx - sway * 0.6, GY - kh); c.stroke();
    }

    // Giant sunken cargo shipwreck: raked curved bow, fractured mid-hull ribs, tilted bridge w/ round portholes, sagging cables & rust
    const wx = 3550 - cam;
    if (wx > -900 && wx < W + 900) {
      // Curved raked bow + fractured hull plates
      c.fillStyle = '#122234';
      c.beginPath();
      c.moveTo(wx - 640, GY); c.quadraticCurveTo(wx - 615, GY - 110, wx - 548, GY - 186);
      c.lineTo(wx + 95, GY - 148); c.lineTo(wx + 125, GY - 102); c.lineTo(wx + 168, GY - 134);
      c.lineTo(wx + 530, GY - 122); c.quadraticCurveTo(wx + 590, GY - 76, wx + 640, GY);
      c.closePath(); c.fill();
      // Exposed hull ribs in the fracture breach
      c.strokeStyle = '#1c324a'; c.lineWidth = 4;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(wx + 104 + k * 15, GY - 86); c.quadraticCurveTo(wx + 112 + k * 15, GY - 134, wx + 100 + k * 15, GY - 156); c.stroke(); }
      // Subtle rusted hull waterline patches
      PG(c, [wx - 520, GY - 68, wx - 280, GY - 58, wx - 310, GY - 20, wx - 540, GY - 24], 'rgba(98,52,36,0.28)');
      PG(c, [wx + 240, GY - 74, wx + 460, GY - 60, wx + 440, GY - 22, wx + 220, GY - 30], 'rgba(98,52,36,0.24)');
      // Round hull portholes
      for (let k = 0; k < 6; k++) E(c, wx - 460 + k * 66, GY - 112 + k * 4, 8, 8, '#08121e');
      // 10-deg tilted bridge superstructure + round bridge portholes
      c.save(); c.translate(wx - 60, GY - 145); c.rotate(-0.15);
      RR(c, -110, -126, 210, 126, 5, '#172b40');
      RR(c, -92, -158, 148, 34, 4, '#1b3148');
      for (let k = 0; k < 5; k++) E(c, -84 + k * 38, -86, 11, 11, '#08121e');
      for (let k = 0; k < 4; k++) R(c, -74 + k * 34, -148, 22, 16, '#08121e');
      c.restore();
      // Canted broken mast + sagging rigging cables
      c.strokeStyle = '#1a3046'; c.lineWidth = 9;
      c.beginPath(); c.moveTo(wx + 220, GY - 122); c.lineTo(wx + 252, GY - 316); c.stroke();
      c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 190, GY - 266); c.lineTo(wx + 312, GY - 252); c.stroke();
      c.strokeStyle = 'rgba(28,50,74,0.75)'; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(wx + 250, GY - 310); c.quadraticCurveTo(wx + 120, GY - 210, wx - 35, GY - 280);
      c.moveTo(wx + 250, GY - 305); c.quadraticCurveTo(wx + 380, GY - 190, wx + 510, GY - 124); c.stroke();
    }

    // Varied rocky hydrothermal chimneys + billowing mineral smoke plumes in abyss zone (4900..7200)
    for (const vx of [5240, 5880, 6460, 6940]) {
      const sx = vx - cam;
      if (sx < -150 || sx > W + 150) continue;
      const vh = 128 + hash01(vx + 7) * 58, vw = 38 + hash01(vx + 11) * 16;
      // Billowing dark mineral smoke plumes expanding & fading upward
      for (let i = 0; i < 7; i++) {
        const ph = (now * 0.28 + i / 7 + hash01(vx + i)) % 1;
        const px = sx + Math.sin(ph * 4.5 + vx) * (8 + ph * 18) + ph * 12;
        const py = GY - vh - 6 - ph * 145;
        const pr = 11 + ph * 34;
        E(c, px, py, pr * 1.1, pr * 0.82, rgba('#1b2436', (1 - ph) * 0.42));
      }
      // Gnarled nodular mineral chimney with left/right 2-tone planes
      PG(c, [sx - vw, GY, sx - vw * 0.72, GY - vh * 0.45, sx - vw * 0.52, GY - vh * 0.75, sx - 15, GY - vh, sx + 15, GY - vh, sx + vw * 0.48, GY - vh * 0.68, sx + vw * 0.78, GY - vh * 0.35, sx + vw * 1.04, GY], '#121826');
      PG(c, [sx - vw, GY, sx - vw * 0.72, GY - vh * 0.45, sx - 15, GY - vh, sx - 2, GY - vh, sx - vw * 0.16, GY], '#1d2538');
      E(c, sx, GY - vh + 2, 16, 5.5, '#ff6836'); E(c, sx, GY - vh + 2, 9, 3, '#ffbc68');
      const g = c.createRadialGradient(sx, GY - vh, 4, sx, GY - vh, 98);
      g.addColorStop(0, 'rgba(255,112,52,0.34)'); g.addColorStop(1, 'rgba(255,112,52,0)');
      R(c, sx - 98, GY - vh - 98, 196, 196, g);
    }

    // Floating bubbles & glowing abyss plankton
    for (let k = 0; k < 42; k++) {
      const bx = (hash01(k + 910) * 7200 - cam + Math.sin(now + k) * 14);
      if (bx < -20 || bx > W + 20) continue;
      const by = (hash01(k + 920) * (GY - 40) - (now * (14 + (k % 5) * 4))) % (GY - 20);
      const yy = by < 0 ? by + GY - 20 : by;
      const isAbyss = bx + cam > 4800;
      E(c, bx, yy, isAbyss ? 2.6 : 2.2, isAbyss ? 2.6 : 2.2, isAbyss ? 'rgba(92,240,224,0.65)' : 'rgba(196,240,255,0.35)');
    }
  },
  ground(c, cam) {
    const cx = cam + W / 2;
    const d2 = clamp((cx - 4300) / 1000, 0, 1);
    const gTop = okMix('#3e646c', '#131a2a', d2), gBot = okMix('#1c323c', '#090d16', d2);
    R(c, 0, GY, W, H - GY, vg(c, GY, H, [[0, gTop], [1, gBot]]));
    for (let k = 0; k < 80; k++) {
      const x = hash01(k + 950) * 7200 - cam;
      if (x < -30 || x > W + 30) continue;
      const y = GY + 16 + hash01(k + 960) * 140;
      E(c, x, y, 10 + hash01(k + 970) * 14, 4.5, 'rgba(0,0,0,0.18)');
    }
  },
  fore(c, cam, _st, layer) {
    if (layer !== 'front') return;
    // Player underwater dive headlamp glow cone in deeper dark water!
    const depthK = clamp((player.x - 2200) / 2600, 0, 1);
    if (depthK > 0.05) {
      const px = player.x - cam, py = player.y - 110;
      const g = c.createRadialGradient(px + player.face * 48, py, 24, px + player.face * 48, py, 320);
      g.addColorStop(0, `rgba(176,240,255,${(0.22 * depthK).toFixed(3)})`);
      g.addColorStop(1, 'rgba(176,240,255,0)');
      R(c, px + player.face * 48 - 320, py - 320, 640, 640, g);
    }
  },
};

PROP_ART.diverope = (c, x) => {
  // Thick yellow-white ascent tether rope rising to the surface + dive buoy light
  R(c, x - 3, 0, 6, GY + 8, '#d8c474');
  R(c, x - 1, 0, 2, GY + 8, '#f6e8a8');
  E(c, x, GY - 110, 14, 14, '#38c8b0');
  RR(c, x - 52, GY - 148, 104, 24, 6, 'rgba(16,24,36,0.92)');
  T(c, '↑ 어선으로 상승', x, GY - 135.5, 11.5, '#86f0dc', 700);
};
PROP_ART.divenode = (c, x, p) => {
  if (G.dive && G.dive.active && !G.dive.active[p.idx]) return;
  const taken = G.dive && G.dive.taken && G.dive.taken[p.idx];
  E(c, x, GY + 1, 26, 5, 'rgba(0,4,12,0.28)');
  if (p.zone === 'reef') {
    // Branching sea coral + ribbed giant clam shell (leaves empty open shell when taken)
    c.strokeStyle = '#d86c7a'; c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 16, GY - 4); c.lineTo(x - 20, GY - 22); c.moveTo(x - 18, GY - 14); c.lineTo(x - 27, GY - 24);
    c.moveTo(x - 17, GY - 16); c.lineTo(x - 10, GY - 26); c.stroke();
    c.strokeStyle = '#48a496'; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(x + 16, GY - 4); c.lineTo(x + 21, GY - 20); c.moveTo(x + 19, GY - 12); c.lineTo(x + 26, GY - 17); c.stroke();
    // Ribbed giant clam shell
    E(c, x, GY - 7, 17, 7, '#647c86');
    for (let k = -2; k <= 2; k++) R(c, x + k * 5 - 1, GY - 12, 2, 9, '#4c626c');
    PG(c, [x - 15, GY - 9, x - 11, GY - 21, x + 11, GY - 21, x + 15, GY - 9], taken ? '#4e636d' : '#7b95a0');
    if (!taken) {
      E(c, x, GY - 13, 6.2, 6.2, '#f6f2e8'); E(c, x - 1.8, GY - 15, 2.2, 1.8, '#ffffff');
    }
  } else if (p.zone === 'wreck') {
    // Arched-lid sunken treasure chest with brass straps & barnacles (leaves empty open chest when taken)
    RR(c, x - 24, GY - 24, 48, 24, 3, '#5c402a');
    R(c, x - 24, GY - 24, 5, 24, '#b89444'); R(c, x + 19, GY - 24, 5, 24, '#b89444'); // corner brass bands
    if (!taken) {
      c.fillStyle = '#6f4e34';
      c.beginPath(); c.moveTo(x - 25, GY - 23); c.quadraticCurveTo(x, GY - 39, x + 25, GY - 23); c.closePath(); c.fill();
      R(c, x - 25, GY - 24, 50, 3.5, '#d6b252');
      RR(c, x - 5, GY - 27, 10, 10, 2, '#f0d478'); E(c, x, GY - 22, 1.8, 1.8, '#3a2a18');
    } else {
      // Open lid tipped back + dark empty interior
      PG(c, [x - 24, GY - 24, x - 20, GY - 36, x + 20, GY - 36, x + 24, GY - 24], '#3c2a1c');
      R(c, x - 20, GY - 24, 40, 7, '#181414');
    }
    // Small coastal barnacles on base
    E(c, x - 18, GY - 3, 3.5, 2.5, '#9ea6a8'); E(c, x + 16, GY - 2, 3, 2, '#9ea6a8');
  } else {
    // 3-crystal faceted 2-tone hexagonal abyssal mineral cluster (leaves broken crystal stubs when taken)
    if (taken) {
      PG(c, [x - 14, GY, x - 10, GY - 10, x - 3, GY - 7, x, GY], '#2a686e');
      PG(c, [x + 2, GY, x + 7, GY - 12, x + 14, GY - 8, x + 16, GY], '#344c7a');
      return;
    }
    const drawCrystal = (cx, h, w, cLit, cDark) => {
      PG(c, [cx - w, GY, cx - w * 0.7, GY - h * 0.72, cx, GY - h, cx + w * 0.7, GY - h * 0.72, cx + w, GY], cDark);
      PG(c, [cx - w, GY, cx - w * 0.7, GY - h * 0.72, cx, GY - h, cx, GY], cLit);
    };
    drawCrystal(x - 10, 34, 7.5, '#64f0e0', '#2ca49c');
    drawCrystal(x + 12, 30, 6.8, '#8cb8ff', '#3f68b8');
    drawCrystal(x + 1, 46, 9.2, '#78f4e8', '#3c84c8');
    const g = c.createRadialGradient(x + 1, GY - 24, 2, x + 1, GY - 24, 40);
    g.addColorStop(0, 'rgba(100,240,224,0.38)'); g.addColorStop(1, 'rgba(100,240,224,0)');
    R(c, x - 39, GY - 64, 80, 80, g);
  }
};
Object.assign(PROP_REACH, { diverope: 90, divenode: 64 });

function startDeepDive() {
  const fSk = typeof skillOf === 'function' ? skillOf('fish') : ((G.skill && G.skill.fish) || 0);
  const conNow = typeof statOf === 'function' ? statOf('con') : G.stats.con;
  if (!G.diveSuit) return dialog('선장', ['맨몸으로 심해 수압을 어떻게 버티려고! 조타실에서 개인 심해 잠수장비(₩45만)부터 맞추고 와.']);
  if (fSk < 55 || conNow < 12) return dialog('선장', [`심해 어장은 상어랑 대왕오징어가 들끓어서 아무나 못 내려가. 낚시 숙련 55랑 체질 12는 갖춰야 허락해 줄 수 있어.`, `(현재 낚시 숙련 ${Math.floor(fSk)}/55 · 체질 ${conNow}/12)`]);
  if (divesLeftToday() <= 0) return dialog('선장', ['오늘은 이미 두 번이나 잠수했잖아! 더 들어가면 감압병 걸려. 내일 다시 내려가자고.']);
  if (G.sta < 24) return say('체력이 모자라 심해 수압을 버틸 수 없다. (체력 24 이상 필요)', 2.8);
  const day = G.day || 1;
  G.divesToday = (G.diveDay === day ? (G.divesToday || 0) : 0) + 1;
  G.diveDay = day;
  // Pick 2 sparse active treasure spawns per depth zone (6 total) so every dive stays tense & balanced!
  const active = {};
  for (const z of ['reef', 'wreck', 'abyss']) {
    const idxs = DIVE_NODES.map((n, i) => (n.zone === z ? i : -1)).filter(i => i >= 0);
    for (let k = idxs.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [idxs[k], idxs[j]] = [idxs[j], idxs[k]]; }
    for (const i of idxs.slice(0, 2)) active[i] = true;
  }
  G.dive = { o2: 100, active, taken: {}, lootIds: [], done: false };
  fade(() => {
    goArea('deepsea', 260, 1);
    player.y = 602;
    if (typeof Combat !== 'undefined') {
      Combat.resetArea('deepsea', G.minutes, true);
      // Hostile patrolling & tracking marine predators across ALL 3 depth zones (선공몹)!
      // 1) Shallow Reef: 2x Box Jellyfish + 1x Agile Reef Shark
      const marineDrop = (itemId, prob, label) => () => {
        if (Math.random() < prob && typeof addItem === 'function' && addItem(itemId)) {
          if (typeof say === 'function') say(`${label} 처치! ${DEEP_LOOT[itemId].name} 획득!`, 2.8);
        }
      };
      for (const jx of [960, 1860]) {
        Combat.spawnActor({
          id: 'enemy_jelly', x: jx, y: 598, minX: 520, maxX: 2320,
          hp: 210, bossAtk: 20, aggro: true, startPatrol: true, patrol: 170, patrolSpd: 0.72, noRespawn: true,
          customName: '맹독 해파리', customDraw: drawJellyfish,
          customSpec: { hp: 210, atk: 20, armor: 6, unarmedMul: 0.35, kbRes: 0.50, speed: 145, aggro: 440, leash: 1200, range: 92, windup: 0.32, attackDur: 0.30, cd: 0.88, lunge: 80, hostile: true, cause: 'animal' },
          onKill: marineDrop('jelly_gel', 0.50, '맹독 해파리'),
        });
      }
      Combat.spawnActor({
        id: 'enemy_reef_shark', x: 1480, y: 600, minX: 600, maxX: 2360,
        hp: 340, bossAtk: 25, scale: 0.80, aggro: true, startPatrol: true, patrol: 260, patrolSpd: 0.85, noRespawn: true,
        customName: '암초상어', customDraw: drawShark,
        customSpec: { hp: 340, atk: 25, armor: 12, unarmedMul: 0.25, kbRes: 0.70, speed: 218, aggro: 540, leash: 1400, range: 104, windup: 0.30, attackDur: 0.28, cd: 0.86, lunge: 138, hostile: true, cause: 'animal' },
        onKill: marineDrop('shark_fin', 0.60, '암초상어'),
      });
      // 2) Sunken Wreck: 3x Relentless Great White Sharks
      for (const sx of [2820, 3660, 4480]) {
        Combat.spawnActor({
          id: 'enemy_shark', x: sx, y: 600, minX: 2420, maxX: 4860,
          hp: 580, bossAtk: 34, scale: 1.04, aggro: true, startPatrol: true, patrol: 320, patrolSpd: 0.78, noRespawn: true,
          customName: '백상아리', customDraw: drawShark,
          customSpec: { hp: 580, atk: 34, armor: 18, unarmedMul: 0.15, kbRes: 0.82, speed: 230, aggro: 640, leash: 1650, range: 114, windup: 0.32, attackDur: 0.30, cd: 0.88, lunge: 158, hostile: true, cause: 'animal' },
          onKill: marineDrop('shark_fin', 0.65, '백상아리'),
        });
      }
      // 3) Abyssal Vents: 1x Deep Mako Shark + 2x Giant Abyssal Squid
      Combat.spawnActor({
        id: 'enemy_abyss_shark', x: 5320, y: 600, minX: 4850, maxX: 6600,
        hp: 720, bossAtk: 40, scale: 1.12, aggro: true, startPatrol: true, patrol: 280, patrolSpd: 0.82, noRespawn: true,
        customName: '심해 청상아리', customDraw: drawShark,
        customSpec: { hp: 720, atk: 40, armor: 22, unarmedMul: 0.12, kbRes: 0.85, speed: 240, aggro: 660, leash: 1700, range: 118, windup: 0.30, attackDur: 0.30, cd: 0.84, lunge: 168, hostile: true, cause: 'animal' },
        onKill: marineDrop('shark_fin', 0.75, '심해 청상아리'),
      });
      for (const qx of [6040, 6700]) {
        Combat.spawnActor({
          id: 'enemy_squid', x: qx, y: 600, minX: 5000, maxX: 7020,
          hp: 1050, bossAtk: 46, aggro: true, startPatrol: true, patrol: 250, patrolSpd: 0.68, noRespawn: true,
          customName: '심해 대왕오징어', customDraw: drawGiantSquid,
          customSpec: { hp: 1050, atk: 46, armor: 26, unarmedMul: 0.12, kbRes: 0.90, speed: 198, aggro: 680, leash: 1700, range: 145, windup: 0.36, attackDur: 0.34, cd: 0.95, swipe: true, lunge: 108, hostile: true, boss: true, cause: 'animal' },
          onKill: marineDrop('squid_tentacle', 0.80, '심해 대왕오징어'),
        });
      }
    }
    say(`🌊 심해 탐사 시작! 선공 포식자들을 피해 산소(O₂)가 떨어지기 전 밧줄로 귀환하자! (오늘 잔여 ${divesLeftToday()}회 · 총기 불가)`, 5);
  });
}

function finishDeepDive(emergency = false) {
  if (!G.dive || G.dive.done) return;
  G.dive.done = true;
  const gathered = G.dive.lootIds || [];
  fade(() => {
    G.minutes += 120;
    G.sta = clamp(G.sta - 24, 0, staMaxOf());
    if (typeof addStress === 'function') addStress(14);
    let lost = 0;
    if (emergency) {
      if (gathered.length > 0) {
        const dropN = Math.ceil(gathered.length * 0.65);
        for (let i = 0; i < dropN; i++) {
          const id = gathered[gathered.length - 1 - i];
          if (countItem(id) > 0) { takeItem(id, 1); lost++; }
        }
      }
      G.hp = Math.max(15, Math.round(hpMaxOf() * 0.25));
      if (typeof addStress === 'function') addStress(10);
    }
    G.dive = null;
    goArea('ocean', 520, 1);
    const ups = [['fish', gainSkill('fish', emergency ? 0.8 : 2.0)], ['con', train('con', 0.8)]];
    if (emergency) {
      say(`⚠ 산소/체력 고갈로 긴급 부상! 당황해서 채집물 ${lost}점을 놓치고 감압 피로가 밀려온다…${upText(ups)}`, 5);
    } else {
      say(`바람곶호 갑판으로 무사히 귀환했다! (조타실 선장에게 심해 채집물 매각 가능)${upText(ups)}`, 4.5);
    }
  });
}

function onDeepSeaKO() {
  finishDeepDive(true);
}

function deepSeaTick(dt) {
  if (AREA.id !== 'deepsea' || !G.dive || G.dive.done) return;
  // Tuned against RUN=480*0.84 (~403px/s) over 13,000px round-trip (~35-48s with combat/dodge): tense but completable with CON 12+ & diveSuit!
  const zoneDrain = player.x < 2400 ? 1.45 : player.x < 4900 ? 2.40 : 3.50;
  const suitMul = (G.diveSuit ? 0.85 : 1.0) * (typeof hasTrait === 'function' && hasTrait('pk_diver') ? 0.70 : 1.0);
  const conMul = clamp(1 - (statOf('con') - 6) * 0.022, 0.70, 1.15);
  G.dive.o2 = Math.max(0, G.dive.o2 - zoneDrain * suitMul * conMul * dt);
  if (G.dive.o2 <= 0) finishDeepDive(true);
}

function drawDeepSeaHUD(c) {
  if (AREA.id !== 'deepsea' || !G.dive || G.ui) return;
  const o2 = G.dive.o2;
  const depthM = player.x < 2400 ? Math.round(10 + (player.x / 2400) * 20) : player.x < 4900 ? Math.round(30 + ((player.x - 2400) / 2500) * 50) : Math.round(80 + ((player.x - 4900) / 2300) * 70);
  const bw = 380, bh = 50, bx = (W - bw) / 2, by = 16;
  panel(c, bx, by, bw, bh, 0.92, 12);
  T(c, `산소 O₂ ${Math.round(o2)}%`, bx + 16, by + 17, 12.5, o2 < 25 ? '#ff6a5a' : '#7cd8ff', 800, 'left');
  T(c, `수심 ${depthM}m · 밧줄 ← ${Math.max(0, Math.round((player.x - 220) / 40))}m`, bx + bw - 16, by + 17, 11.5, UIC.dim, 600, 'right');
  RR(c, bx + 16, by + 30, bw - 32, 10, 5, 'rgba(255,255,255,0.14)');
  RR(c, bx + 16, by + 30, Math.max(4, (bw - 32) * clamp(o2 / 100, 0, 1)), 10, 5, o2 > 45 ? '#4ce2d0' : o2 > 22 ? '#f0be58' : '#e85a4a');
}

PLACE_ACT.prop.diverope = ['밧줄 타고 바람곶호로 복귀', () => finishDeepDive(false)];
PLACE_ACT.prop.divenode = p => {
  if (G.dive && G.dive.active && !G.dive.active[p.idx]) return null;
  if (G.dive && G.dive.taken && G.dive.taken[p.idx]) return null;
  const label = p.zone === 'reef' ? '산호초 채집하기' : p.zone === 'wreck' ? '침몰선 상자 열기' : '심해 희귀 자원 채취';
  return [label, () => {
    if (!G.dive) return;
    const rareRoll = Math.random() < clamp(0.28 + (statOf('luk') - 5) * 0.035, 0.15, 0.65);
    const id = rareRoll ? p.loot[1] : p.loot[0];
    if (!bagRoom(id)) return say('가방이 꽉 찼다! 밧줄로 돌아가 매각하자.', 2.5);
    G.dive.taken[p.idx] = true;
    addItem(id);
    G.dive.lootIds.push(id);
    G.dive.o2 = Math.max(1, G.dive.o2 - 6);
    say(`${DEEP_LOOT[id].name} 획득! (${fmtMoney(DEEP_LOOT[id].price)})`, 3);
  }];
};
