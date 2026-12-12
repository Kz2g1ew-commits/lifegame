'use strict';
// Modular 3x HD flat-plane lineless 2D skeletal rig engine for Lifegame.
// Pure Canvas 2D, 100% file:// compatible (no fetch, no getImageData), 2-pass Z-sorted FK + soft real-time rim-lighting.

const CharRig = (() => {
  // SVG viewBox coordinates use rig units. Intrinsic dimensions are 3x for cached tints.
  const ASSET_SCALE = 3;
  const PART_NAMES = [
    'cl_cardi_arm_f_l', 'cl_cardi_arm_f_u', 'cl_cardi_arm_n_l', 'cl_cardi_arm_n_u',
    'cl_cardi_torso', 'cl_dress_skirt', 'cl_dress_top', 'cl_hoodie_arm_f_l',
    'cl_hoodie_arm_f_u', 'cl_hoodie_arm_n_l', 'cl_hoodie_arm_n_u', 'cl_hoodie_torso',
    'cl_jacket_arm_f_l', 'cl_jacket_arm_f_u', 'cl_jacket_arm_n_l', 'cl_jacket_arm_n_u',
    'cl_jacket_torso', 'cl_pants_leg_f_l', 'cl_pants_leg_f_u', 'cl_pants_leg_n_l',
    'cl_pants_leg_n_u', 'cl_pants_pelvis', 'cl_shirt_arm_f_l', 'cl_shirt_arm_f_u',
    'cl_shirt_arm_n_l', 'cl_shirt_arm_n_u', 'cl_shirt_torso', 'cl_shoe_f',
    'cl_shoe_n', 'cl_shorts', 'cl_skirt', 'cl_sock_f',
    'cl_sock_f_inshoe', 'cl_sock_n', 'cl_sock_n_inshoe', 'cl_sweater_arm_f_l',
    'cl_sweater_arm_f_u', 'cl_sweater_arm_n_l', 'cl_sweater_arm_n_u', 'cl_sweater_torso',
    'cl_swim_f', 'cl_swim_m', 'cl_tshirt_slv_f', 'cl_tshirt_slv_n',
    'cl_tshirt_torso', 'cl_vest', 'ear_elf', 'ear_human',
    'eq_cap', 'eq_hardhat', 'eq_helmet', 'eq_sunglass',
    'eyes_blink_base', 'eyes_brows', 'eyes_cool_base', 'eyes_cool_iris',
    'eyes_sharp_base', 'eyes_sharp_iris',
    'eyes_wide_base', 'eyes_wide_iris', 'face_shaded', 'hair_bob_back',
    'hair_bob_front', 'hair_bun_back', 'hair_bun_front', 'hair_halfup_back',
    'hair_halfup_front', 'hair_long_back', 'hair_long_front', 'hair_part_back',
    'hair_part_front', 'hair_pony_back', 'hair_pony_front', 'hair_short_back',
    'hair_short_front', 'hair_twin_back', 'hair_twin_front', 'hair_wave_back',
    'hair_wave_front', 'kemo_ear_cat_l_fur', 'kemo_ear_cat_l_inner', 'kemo_ear_cat_r_fur',
    'kemo_ear_cat_r_inner', 'kemo_ear_dog_l', 'kemo_ear_dog_r', 'kemo_ear_fox_l_fur',
    'kemo_ear_fox_l_inner', 'kemo_ear_fox_r_fur', 'kemo_ear_fox_r_inner', 'kemo_ear_rabbit_l_fur',
    'kemo_ear_rabbit_l_inner', 'kemo_ear_rabbit_r_fur', 'kemo_ear_rabbit_r_inner', 'kemo_tail_cat',
    'kemo_tail_dog', 'kemo_tail_fox', 'kemo_tail_rabbit', 'mouth_cat',
    'mouth_neutral', 'mouth_open', 'mouth_smile', 'skin_arm_f_l',
    'skin_arm_f_u', 'skin_arm_n_l', 'skin_arm_n_u', 'skin_head',
    'skin_grip', 'skin_head_collar', 'skin_leg_f_l', 'skin_leg_f_l_noshoe', 'skin_leg_f_u',
    'skin_leg_n_l', 'skin_leg_n_l_noshoe', 'skin_leg_n_u', 'skin_m_arm_f_l',
    'skin_m_arm_f_u', 'skin_m_arm_n_l', 'skin_m_arm_n_u', 'skin_m_leg_f_l',
    'skin_m_leg_f_l_noshoe', 'skin_m_leg_f_u', 'skin_m_leg_n_l', 'skin_m_leg_n_l_noshoe',
    'skin_m_leg_n_u', 'skin_m_pelvis', 'skin_m_torso', 'skin_pelvis',
    'skin_torso', 'wpn_bayonet', 'wpn_flamethrower', 'wpn_knife',
    'wpn_longsword', 'wpn_mg', 'wpn_pistol', 'wpn_rifle',
    'wpn_shotgun', 'wpn_sniper',
  ];

  const O = {
    cat_tail:       { x: -26, y: 26, s: 0.64, r: -0.55, z: 5 },
    fox_tail:       { x: -24, y: 28, s: 0.72, r: -0.45, z: 5 },
    dog_tail:       { x: -26, y: 22, s: 0.66, r: -0.40, z: 5 },
    rabbit_tail:    { x: -34, y: 18, s: 0.56, r: 0, z: 5 },
    cl_skirt:       { x: 0, y: -10, s: 0.97, r: 0, z: 45 },
    cl_dress_skirt: { x: 0, y: -10, s: 0.98, r: 0, z: 48 },
    cl_shorts:      { x: 0, y: 8, s: 1, r: 0, z: 46 },
    cl_swim_m:      { x: 0, y: 8, s: 1, r: 0, z: 46 },
    weapon:         { x: 4, y: 190, s: 0.38, r: 1.56, z: 76 },
    weapon_long:    { x: -5, y: 189, s: 1.22, r: 1.56, z: 69 },
  };

  const PARTS = {};
  const TINT_CACHE = new Map();
  let loadedCount = 0;
  let ready = false;

  // Start preloading the sprite layers immediately
  for (const name of PART_NAMES) {
    const img = new Image();
    img.onload = () => {
      // Rasterize SVG once to a bitmap canvas so Firefox never re-rasterizes vector SVGs on CPU during drawImage!
      const bw = img.naturalWidth || img.width || 1, bh = img.naturalHeight || img.height || 1;
      const bmp = document.createElement('canvas');
      bmp.width = bw; bmp.height = bh;
      bmp.getContext('2d').drawImage(img, 0, 0, bw, bh);
      PARTS[name] = bmp;
      if (++loadedCount >= PART_NAMES.length) ready = true;
    };
    img.onerror = () => {
      if (++loadedCount >= PART_NAMES.length) ready = true;
    };
    img.src = 'assets/char/' + name + '.svg';
  }

  function tinted(name, hex, lift = 0) {
    const img = PARTS[name];
    if (!img) return null;
    if (!hex || hex.toLowerCase() === '#ffffff' || hex.toLowerCase() === 'none') return img;
    const key = name + '|' + hex.toLowerCase() + '|' + lift;
    let c = TINT_CACHE.get(key);
    if (c) return c;
    if (TINT_CACHE.size >= 1800) {
      const oldest = TINT_CACHE.keys().next().value;
      if (oldest !== undefined) TINT_CACHE.delete(oldest);
    }
    c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = hex;
    g.fillRect(0, 0, c.width, c.height);
    if (lift > 0) {
      g.globalCompositeOperation = 'screen';
      g.fillStyle = `rgba(255,255,255,${lift})`;
      g.fillRect(0, 0, c.width, c.height);
    }
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0);
    TINT_CACHE.set(key, c);
    return c;
  }

  // Part art is drawn at ~1/4 of its size or less. Chrome's 'high' smoothing is a cubic filter without mipmaps, so a
  // big one-step shrink aliases: edges and line art break up. Pick a pre-halved copy close to the on-screen size.
  const MIPS = new WeakMap();
  function mipFor(img, devW) {
    let lv = MIPS.get(img); if (!lv) { lv = [img]; MIPS.set(img, lv); }
    let i = 0;
    while (lv[i].width / 2 >= devW * 1.1 && lv[i].width > 8) {
      if (!lv[i + 1]) { const p = lv[i], n = document.createElement('canvas'); n.width = Math.ceil(p.width / 2); n.height = Math.ceil(p.height / 2);
        const g = n.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(p, 0, 0, n.width, n.height); lv.push(n); }
      i++;
    }
    return lv[i];
  }
  function drawSprite(c, img, px, py, ox = 0, oy = 0, sx = 1, sy = 1, rot = 0) {
    if (!img) return;
    const lw = img.width / ASSET_SCALE, lh = img.height / ASSET_SCALE;
    c.save();
    if (ox || oy) c.translate(ox, oy);
    if (rot) c.rotate(rot);
    if (sx !== 1 || sy !== 1) c.scale(sx, sy);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const m = c.getTransform();
    c.drawImage(mipFor(img, lw * Math.hypot(m.a, m.b)), -lw * px, -lh * py, lw, lh);
    c.restore();
  }

  const LOOK_KEY = 'lifegame_char_look_v1';
  const HAIR_PAL = ['#363348', '#22222c', '#6e5046', '#d8a678', '#d8c4a0', '#d8dce8', '#c86878', '#5c7ea8'];
  const EYE_PAL  = ['#6d738d', '#d49a4a', '#5c86ba', '#c45a68', '#68a484', '#9a78be'];
  const SKIN_PAL = ['#ffffff', '#fff2e8', '#f5decb', '#e6c5a8'];

  function defaultLook() {
    return {
      body: 'f',
      hair: 'bob',
      hairColor: '#363348',
      eyeStyle: 'wide',
      eyeColor: '#4a526e',
      mouth: 'smile',
      skinTint: '#ffffff',
      humanEar: true,
      kemoEars: 'none',
      kemoTail: 'none',
      baseTop: 'hoodie',
      baseOuter: 'none',
      topOverride: false,
      bottom: 'pants',
      socks: true,
      shoes: true,
    };
  }

  function loadLook() {
    const def = defaultLook();
    try {
      const s = JSON.parse(localStorage.getItem(LOOK_KEY) || 'null');
      if (s && typeof s === 'object') Object.assign(def, s);
    } catch (_) {}
    return def;
  }

  function saveLook(look) {
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(look)); } catch (_) {}
  }

  // Merge player appearance (G.look) with live equipped gear/weapons (G.equip)
  // Tops, bottoms, and shoes are all itemized in G.equip (initial starter items equipped at game start; rest bought at dept store!)
  function configFromGame(G) {
    const L = G.look || defaultLook();
    const eq = G.equip || {};
    let top = 'none';
    let outer = 'none';
    if (eq.body === 'jacket') { top = 'shirt'; outer = 'jacket'; }
    else if (eq.body === 'cardigan') { top = 'tshirt'; outer = 'cardigan'; }
    else if (eq.body === 'vest') { top = 'tshirt'; outer = 'vest'; }
    else if (eq.body === 'hoodie') top = 'hoodie';
    else if (eq.body === 'tshirt') top = 'tshirt';
    else if (eq.body === 'shirt') top = 'shirt';
    else if (eq.body === 'sweater') top = 'sweater';
    else if (eq.body === 'dress') top = 'dress';
    else if (eq.body === 'swimsuit') top = 'swim';

    let bottom = 'none';
    if (eq.bottom === 'jeans' || eq.bottom === 'slacks') bottom = 'pants';
    else if (eq.bottom === 'skirt') bottom = 'skirt';
    else if (eq.bottom === 'shorts') bottom = 'shorts';
    else if (eq.bottom === undefined && L.bottom) bottom = L.bottom; // legacy save fallback

    const hasShoes = eq.shoes === undefined ? (L.shoes !== false) : !!eq.shoes;
    const headEquip = ['cap', 'sunglass', 'helmet', 'hardhat'].includes(eq.head) ? eq.head : 'none';
    const validWpns = ['knife', 'bayonet', 'longsword', 'pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'];
    const weapon = validWpns.includes(eq.weapon) ? eq.weapon : 'none';

    return {
      body: L.body || 'f',
      hair: L.hair || 'bob',
      hairColor: L.hairColor || '#363348',
      eyeStyle: L.eyeStyle || 'cool',
      eyeColor: L.eyeColor || '#6d738d',
      mouth: L.mouth || 'neutral',
      skinTint: L.skinTint || '#ffffff',
      humanEar: L.humanEar !== false,
      kemoEars: L.kemoEars || 'none',
      kemoTail: L.kemoTail || 'none',
      headEquip,
      top,
      topColor: '#ffffff',
      outer,
      bottom,
      socks: hasShoes,
      shoes: hasShoes,
      weapon,
    };
  }

  function evalPose(anim, t, state = {}) {
    // The far eye is 1 unit higher over a 48-unit span. Offset that slope at rest.
    const levelHead = Math.atan2(1, 48);
    const p = {
      hipY: -427, hipX: 0, hipRot: 0,
      torsoRot: 0, headRot: 0,
      armNU: 0.04, armNL: 0.04,
      armFU: -0.05, armFL: 0.06,
      legNU: 0.05, legNL: -0.05,
      legFU: -0.09, legFL: 0.09,
      tailRot: 0, earLRot: 0, earRRot: 0, hairBackRot: 0,
      autoBlink: false,
    };
    const blinkPhase = t % 3.9;
    if (blinkPhase > 3.74 && blinkPhase < 3.88) p.autoBlink = true;
    const twitch = Math.sin(t * 1.7) > 0.96 ? Math.sin(t * 28) * 0.14 : 0;

    if (anim === 'idle') {
      const br = Math.sin(t * 2.3);
      p.hipY = -427 + br * 3.2;
      p.torsoRot = br * 0.014;
      p.headRot = levelHead - p.torsoRot + Math.sin(t * 1.1) * 0.008;
      p.armNU = 0.08 + br * 0.022; p.armNL = -0.09 - br * 0.018;
      p.armFU = -0.01 - br * 0.018; p.armFL = -0.07 + br * 0.014;
      p.legNU = -0.02; p.legNL = 0.02;
      p.legFU = 0.04; p.legFL = -0.03;
      p.tailRot = Math.sin(t * 2.1) * 0.16;
      p.earLRot = Math.sin(t * 2.3 - 0.6) * 0.04 + twitch;
      p.earRRot = -Math.sin(t * 2.3 - 0.5) * 0.04 - twitch * 0.5;
      p.hairBackRot = Math.sin(t * 2.3 - 0.8) * 0.022;
    } else if (anim === 'walk') {
      const w = t * 6.0, s = Math.sin(w), c = Math.cos(w);
      p.hipY = -428 + Math.abs(s) * 7.5;
      p.torsoRot = 0.03 + c * 0.015; p.headRot = levelHead - 0.03 - c * 0.012;
      p.legNU = s * 0.32; p.legNL = 0.10 + Math.max(0, -c) * 0.34 + Math.max(0, s) * 0.08;
      p.legFU = -s * 0.32; p.legFL = 0.10 + Math.max(0, c) * 0.34 + Math.max(0, -s) * 0.08;
      p.armNU = -s * 0.25; p.armNL = -0.14 - Math.max(0, -s) * 0.16;
      p.armFU = s * 0.25; p.armFL = -0.14 - Math.max(0, s) * 0.16;
      p.tailRot = -0.14 + Math.sin(w - 0.8) * 0.15;
      p.earLRot = -0.05 + Math.sin(w - 0.5) * 0.05; p.earRRot = -0.05 + Math.sin(w - 0.3) * 0.05;
      p.hairBackRot = 0.06 + Math.sin(w - 0.7) * 0.04;
    } else if (anim === 'run') {
      const w = t * 7.8, s = Math.sin(w), c = Math.cos(w);
      p.hipY = -424 + Math.abs(s) * 9.5;
      p.torsoRot = 0.11 + c * 0.016; p.headRot = levelHead - 0.09 - c * 0.012;
      p.legNU = s * 0.42 - 0.04; p.legNL = Math.max(0.14, 0.40 - c * 0.26 + Math.max(0, s) * 0.18);
      p.legFU = -s * 0.42 - 0.04; p.legFL = Math.max(0.14, 0.40 + c * 0.26 + Math.max(0, -s) * 0.18);
      p.armNU = -s * 0.34 + 0.12; p.armNL = -0.96 - Math.max(0, -s) * 0.18;
      p.armFU = s * 0.34 + 0.36; p.armFL = -0.96 - Math.max(0, s) * 0.18;
      p.tailRot = -0.32 + Math.sin(w - 0.8) * 0.12;
      p.earLRot = -0.12 + Math.sin(w - 0.4) * 0.04; p.earRRot = -0.12 + Math.sin(w - 0.3) * 0.04;
      p.hairBackRot = 0.14 + Math.sin(w - 0.6) * 0.04;
    } else if (anim === 'tired') {
      const br = Math.sin(t * 4.4);
      p.hipY = -411 + br * 6; p.torsoRot = 0.22 + br * 0.04; p.headRot = 0.14 - br * 0.03;
      p.armNU = 0.18 + br * 0.03; p.armNL = -0.12; p.armFU = 0.10 - br * 0.03; p.armFL = -0.10;
      p.legNU = -0.12; p.legNL = 0.22; p.legFU = 0.08; p.legFL = 0.12;
      p.tailRot = 0.32 + br * 0.06; p.earLRot = -0.34 - br * 0.05; p.earRRot = 0.30 + br * 0.05;
    } else if (anim === 'scooter') {
      const vib = Math.sin(t * 28) * 1.5;
      p.hipY = -345 + vib; p.torsoRot = 0.10; p.headRot = -0.08;
      p.legNU = -1.18; p.legNL = 1.24; p.legFU = -1.08; p.legFL = 1.18;
      p.armNU = -0.68; p.armNL = -0.38; p.armFU = -0.82; p.armFL = -0.28;
      p.tailRot = -0.55 + Math.sin(t * 14) * 0.12;
      p.earLRot = -0.26 + Math.sin(t * 16) * 0.06; p.earRRot = -0.24 + Math.sin(t * 16) * 0.06;
      p.hairBackRot = 0.26 + Math.sin(t * 18) * 0.05;
    } else if (anim === 'aim') {
      const br = Math.sin(t * 2.6), recoil = state.recoil || 0;
      const twoHand = ['shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(state.weapon);
      p.hipY = -421 + br * 2; p.torsoRot = 0.05 - recoil * 0.06; p.headRot = -0.04;
      p.legNU = -0.16; p.legNL = 0.18; p.legFU = 0.22; p.legFL = 0.08;
      if (twoHand) {
        p.armNU = -0.58 - recoil * 0.14; p.armNL = -0.96 - recoil * 0.10;
        p.armFU = -0.50; p.armFL = -0.78;
      } else {
        p.armNU = -1.28 - recoil * 0.22; p.armNL = -0.24 - recoil * 0.15;
        p.armFU = -1.12; p.armFL = -0.36;
      }
      p.tailRot = -0.25 + br * 0.08; p.earLRot = 0.08; p.earRRot = -0.06;
    } else if (anim === 'punch') {
      const cy = Math.min(1, (state.phase ?? ((t * 2.4) % 1)));
      const hit = cy < 0.25 ? (cy / 0.25) : cy < 0.65 ? 1 - (cy - 0.25) / 0.40 : 0;
      const e = hit * hit * (3 - 2 * hit);
      p.hipY = -421; p.torsoRot = 0.06 + e * 0.16; p.headRot = -0.06 - e * 0.08;
      p.legNU = -0.18; p.legNL = 0.20; p.legFU = 0.22; p.legFL = 0.08;
      p.armNU = -0.55 - e * 0.92; p.armNL = -1.10 + e * 0.98;
      p.armFU = -0.75 + e * 0.35; p.armFL = -1.20;
      p.tailRot = -0.28 - e * 0.25; p.earLRot = -0.12 * e; p.earRRot = 0.10 * e;
    } else if (anim === 'pull') { // crouch, take the plant at the roots, tug it out and straighten up (mountain herbs)
      const ph = Math.min(1, state.phase ?? ((t * 0.8) % 1));
      const dn = ph < 0.3 ? ph / 0.3 : ph < 0.75 ? 1 : 1 - (ph - 0.75) / 0.25, d = dn * dn * (3 - 2 * dn);
      const tug = ph > 0.35 && ph < 0.75 ? Math.sin((ph - 0.35) / 0.4 * Math.PI * 3) : 0, up = ph > 0.6 && ph < 0.75 ? (ph - 0.6) / 0.15 : ph >= 0.75 ? 1 - d : 0;
      p.hipY = -427 + d * 135; p.torsoRot = 0.02 + d * 0.62 - tug * 0.08; p.headRot = -0.02 - d * 0.1;
      p.legNU = -0.02 - d * 1.4; p.legNL = 0.02 + d * 2.05; p.legFU = 0.04 - d * 1.2; p.legFL = -0.03 + d * 1.9;
      p.armNU = 0.08 - d * 0.95 + tug * 0.12 - up * 0.5; p.armNL = -0.09 - d * 0.1 - up * 0.4;
      p.armFU = -0.01 - d * 0.85 + tug * 0.12; p.armFL = -0.07 - d * 0.1;
      p.tailRot = 0.2 + d * 0.2 + tug * 0.1; p.earLRot = tug * 0.05; p.earRRot = -tug * 0.05; p.hairBackRot = d * 0.1;
    } else if (anim === 'roll') { // crisp tucked 360-degree forward combat roll orbiting the tucked center of mass on the ground
      const ph = Math.max(0, Math.min(1, state.phase ?? ((t * 3.0) % 1)));
      const smooth = x => x * x * (3 - 2 * x);
      const tuck = ph < 0.16 ? smooth(ph / 0.16) : ph < 0.80 ? 1 : smooth(1 - (ph - 0.80) / 0.20);
      const spinT = Math.max(0, Math.min(1, (ph - 0.06) / 0.84));
      const spin = smooth(spinT) * Math.PI * 2;
      // Orbit around the tucked torso/knee center-of-mass (cx, cy) so head never dips underground and body never floats!
      const cx = 66 * tuck, cy = -44 * tuck;
      const ballY = -427 + tuck * 188;
      p.hipX = -(cx * Math.cos(spin) - cy * Math.sin(spin));
      p.hipY = ballY - (cx * Math.sin(spin) + cy * Math.cos(spin));
      p.hipRot = spin;
      p.torsoRot = 0.08 + tuck * 0.96;
      p.headRot = tuck * 0.56;
      p.legNU = -tuck * 1.66; p.legNL = tuck * 2.28;
      p.legFU = -tuck * 1.50; p.legFL = tuck * 2.18;
      p.armNU = -tuck * 0.92; p.armNL = -tuck * 1.52;
      p.armFU = -tuck * 0.80; p.armFL = -tuck * 1.42;
      p.tailRot = -0.32 - tuck * 0.56;
      p.earLRot = -0.24 * tuck; p.earRRot = -0.24 * tuck;
      p.hairBackRot = 0.26 * tuck;
    }
    return p;
  }

  function drawRigged(c, cfg, pose) {
    const isMale = cfg.body === 'm';
    // Narrow each layer about its own joint. Bone lengths, limb angles and the head stay independent.
    const torsoWidth = isMale ? .90 : .81;
    const hipWidth = isMale ? .90 : .84;
    const armWidth = isMale ? .84 : .76;
    const legWidth = isMale ? .87 : .81;
    const skinKey = base => {
      if (!isMale) return base;
      const mk = base.replace('skin_', 'skin_m_');
      return PARTS[mk] ? mk : base;
    };
    const skin = name => tinted(skinKey(name), cfg.skinTint);
    const hairT = name => tinted(name, cfg.hairColor, 0.05);
    const topT = name => tinted(name, cfg.topColor, 0.04);
    const outerT = name => tinted(name, cfg.outerColor, 0.04);
    const botT = name => tinted(name, cfg.botColor, 0.04);
    const shoeT = name => tinted(name, cfg.shoeColor, 0.04);

    const kEars = cfg.kemoEars || 'none';
    const kTail = cfg.kemoTail || 'none';
    const queue = [];
    let seq = 0;
    const push = (z, fn) => { queue.push({ z: z ?? 50, seq: seq++, m: c.getTransform(), fn }); };

    c.save();
    c.translate(pose.hipX, pose.hipY);
    c.rotate(pose.hipRot);

    // 1. Tail
    if (kTail !== 'none') {
      const to = O[`${kTail}_tail`] || O.cat_tail;
      c.save();
      c.translate(to.x, to.y);
      c.rotate(kTail === 'rabbit' ? pose.tailRot * 0.25 : pose.tailRot);
      if (kTail === 'cat') push(to.z, g => drawSprite(g, hairT('kemo_tail_cat'), 0.28, 0.93, 0, 0, -to.s, to.s, to.r));
      else if (kTail === 'fox') push(to.z, g => drawSprite(g, hairT('kemo_tail_fox'), 0.16, 0.84, 0, 0, -to.s, to.s, to.r));
      else if (kTail === 'dog') push(to.z, g => drawSprite(g, hairT('kemo_tail_dog'), 0.18, 0.82, 0, 0, -to.s, to.s, to.r));
      else if (kTail === 'rabbit') push(to.z, g => drawSprite(g, hairT('kemo_tail_rabbit'), 0.72, 0.55, 0, 0, to.s, to.s, to.r));
      c.restore();
    }

    // Effective bottom: dress always pairs with dress_skirt; swim hides pants/skirt!
    const effBottom = cfg.top === 'dress' ? 'dress_skirt' : (cfg.top === 'swim' ? 'none' : cfg.bottom);
    const shortKey = effBottom === 'shorts' ? 'cl_shorts' : (cfg.top === 'swim' && isMale ? 'cl_swim_m' : null);

    // Helper: draw one articulated leg cuff sliced from cl_shorts / cl_swim_m with a rounded hip cap
    // so shorts follow each thigh 1:1 during walking, running, crouching, and sitting on the scooter!
    const drawShortCuff = (g, key, side) => {
      let img = key === 'cl_shorts' ? botT(key) : PARTS[key];
      if (!img) return;
      const so = O[key];
      const lw = img.width / ASSET_SCALE, lh = img.height / ASSET_SCALE;
      { const m = g.getTransform(); img = mipFor(img, lw * Math.hypot(m.a, m.b) * so.s); }
      const sw = img.width, sh = img.height;
      const isNear = side === 'n';
      // Slice left (near) or right (far) thigh leg tube cleanly out of the shorts sprite
      const fx0 = isNear ? 0.0 : 0.54;
      const fx1 = isNear ? 0.50 : 1.0;
      const fy0 = 0.22; // include upper thigh fabric up to hip pivot so joint stays sealed
      const dstW = lw * (fx1 - fx0) * so.s * 1.13;
      const dstH = lh * (1.0 - fy0) * so.s * 1.06;
      const ox = isNear ? -dstW * 0.52 : -dstW * 0.46;
      const oy = -dstH * 0.20;
      g.save();
      g.rotate(isNear ? -0.06 : -0.05);
      g.scale(hipWidth, 1);
      // Rounded top hip-joint clip so rotating 90 deg on scooter never pokes sharp square corners out!
      g.beginPath();
      const capR = dstW * 0.48;
      g.arc(ox + dstW * 0.50, oy + capR * 0.72, capR, Math.PI, 0);
      g.lineTo(ox + dstW + 6, oy + dstH + 6);
      g.lineTo(ox - 6, oy + dstH + 6);
      g.closePath();
      g.clip();
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(img, sw * fx0, sh * fy0, sw * (fx1 - fx0), sh * (1.0 - fy0), ox, oy, dstW, dstH);
      g.restore();
    };

    // The SVG viewBox origins are offsets from the active joint.
    function part(z, img, x, y, sx = 1, sy = sx) {
      if (img) push(z, g => drawSprite(g, img, 0, 0, x * sx, y * sy, sx, sy));
    }
    function leg(side, hipX, hipY, length, upper, lower, z) {
      const key = 'leg_' + side;
      c.save();
      c.translate(hipX * hipWidth, hipY);
      c.rotate(upper);
      part(z, skin('skin_' + key + '_u'), -50, -39, legWidth, 1);
      if (effBottom === 'pants') part(z + 1, botT('cl_pants_' + key + '_u'), -53, -48, legWidth, 1);
      else if (shortKey) push(z + 1, g => drawShortCuff(g, shortKey, side));
      c.translate(0, length);
      c.rotate(lower);
      part(z + 0.1, skin('skin_' + key + (cfg.shoes ? '_l_noshoe' : '_l')), -42, -25, legWidth, 1);
      if (effBottom === 'pants') part(z + 2, botT('cl_pants_' + key + '_l'), -53, -44, legWidth, 1);
      else if (cfg.socks && cfg.top !== 'swim') part(z + 3, PARTS['cl_sock_' + side + (cfg.shoes ? '_inshoe' : '')], -40, 100, legWidth, 1);
      if (cfg.shoes) part(z + 3.5, shoeT('cl_shoe_' + side), -42, 158, .91, 1);
      c.restore();
    }
    leg('f', 38, 12, 174, pose.legFU, pose.legFL, 30);
    leg('n', -41, 20, 180, pose.legNU, pose.legNL, 36);

    c.save();
    c.translate(0, -14);
    c.rotate(pose.torsoRot);
    // Sleeved tops already cover the torso. Showing its full shoulder underneath
    // produces a bright sliver when the upper arm swings behind the body.
    if (!cfg.top || cfg.top === 'none' || cfg.top === 'dress' || cfg.top === 'swim') {
      part(29, skin('skin_torso'), -110, -220, torsoWidth, 1);
    }
    if (effBottom === 'pants') part(40, botT('cl_pants_pelvis'), -100, -35, hipWidth, 1);
    else if (!shortKey && effBottom !== 'dress_skirt' && cfg.top !== 'swim') part(40, skin('skin_pelvis'), -90, -15, hipWidth, 1);

    if (effBottom === 'skirt' || effBottom === 'dress_skirt') {
      const skKey = effBottom === 'dress_skirt' ? 'cl_dress_skirt' : 'cl_skirt';
      const so = O[skKey];
      const lMin = Math.min(pose.legNU, pose.legFU);
      const lMax = Math.max(pose.legNU, pose.legFU);
      const lAvg = (pose.legNU + pose.legFU) * 0.5;
      const spread = Math.abs(pose.legNU - pose.legFU);
      push(so.z, g => {
        let img = skKey === 'cl_dress_skirt' ? topT(skKey) : botT(skKey);
        if (!img) return;
        const lw = img.width / ASSET_SCALE, lh = img.height / ASSET_SCALE;
        { const m = g.getTransform(); img = mipFor(img, lw * Math.hypot(m.a, m.b) * so.s); } // same mip pick as drawSprite
        const sw = img.width, sh = img.height;
        const sx = so.s * (hipWidth + spread * 0.29), sy = so.s * (1 + Math.max(0, -lAvg) * 0.08);
        g.save();
        g.translate(so.x, so.y);
        g.rotate(so.r);
        g.scale(sx, sy);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        const px = lw * 0.50, py = lh * 0.12;
        const rotBack = Math.max(0, lMax) * 0.62 + Math.min(0, lAvg) * 0.20;
        const rotMid  = lAvg * 0.48;
        const rotFwd  = Math.min(0, lMin) * 0.68 + Math.max(0, lAvg) * 0.30;
        g.save(); g.rotate(rotBack); g.drawImage(img, 0, 0, sw * 0.56, sh, -px, -py, lw * 0.56, lh); g.restore();
        g.save(); g.rotate(rotFwd);  g.drawImage(img, sw * 0.44, 0, sw * 0.56, sh, lw * 0.44 - px, -py, lw * 0.56, lh); g.restore();
        g.save(); g.rotate(rotMid);  g.drawImage(img, sw * 0.20, 0, sw * 0.60, sh, lw * 0.20 - px, -py, lw * 0.60, lh); g.restore();
        g.restore();
      });
    } else if (shortKey) {
      // Upper pelvis/waistband ONLY (curved bottom clip so static legs never freeze while thigh cuffs rotate below!)
      const so = O[shortKey];
      push(so.z, g => {
        let img = shortKey === 'cl_shorts' ? botT(shortKey) : PARTS[shortKey];
        if (!img) return;
        const lw = img.width / ASSET_SCALE, lh = img.height / ASSET_SCALE;
        { const m = g.getTransform(); img = mipFor(img, lw * Math.hypot(m.a, m.b) * so.s); }
        const sw = img.width, sh = img.height;
        const px = lw * 0.50, py = lh * 0.24;
        g.save();
        g.translate(so.x, so.y);
        g.rotate(so.r + (pose.legNU + pose.legFU) * 0.12);
        g.scale(hipWidth * so.s, so.s);
        g.beginPath();
        g.moveTo(-px - 4, -py - 4);
        g.lineTo(lw - px + 4, -py - 4);
        g.lineTo(lw - px + 4, lh * 0.48 - py);
        g.quadraticCurveTo(lw * 0.50 - px, lh * 0.64 - py, -px - 4, lh * 0.48 - py);
        g.closePath();
        g.clip();
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(img, 0, 0, sw, sh * 0.66, -px, -py, lw, lh * 0.66);
        g.restore();
      });
    }

    const topName = cfg.top === 'dress' ? 'dress_top' : cfg.top + '_torso';
    const outer = cfg.outer === 'cardigan' ? 'cardi' : cfg.outer;
    if (cfg.top === 'swim' && !isMale) part(50, PARTS.cl_swim_f, -110, -242, torsoWidth, 1);
    else part(50, topT('cl_' + topName), -110, -242, torsoWidth, 1);
    part(58, outerT(outer === 'vest' ? 'cl_vest' : 'cl_' + outer + '_torso'), -110, -242, torsoWidth, 1);

    const jacket = outer === 'jacket' || outer === 'cardi';
    const fabric = jacket ? outerT : topT;
    const sleeve = jacket ? outer : cfg.top;
    function arm(side, length, upper, lower, z) {
      const key = 'arm_' + side;
      const cloth = 'cl_' + sleeve + '_' + key;
      c.save();
      c.translate((side === 'n' ? -70 : 54) * torsoWidth, -158);
      c.rotate(upper);
      part(z, skin('skin_' + key + '_u'), -40, -36, armWidth, 1);
      if (sleeve === 'tshirt') part(z + 1, topT('cl_tshirt_slv_' + side), -47, -38, armWidth, 1);
      else part(z + 1, fabric(cloth + '_u'), -50, -40, armWidth, 1);
      c.translate(0, length);
      c.rotate(lower);
      c.scale(1, 0.87);
      part(z + 0.1, skin('skin_' + key + '_l'), -40, -24, armWidth, 1);
      part(z + 2, fabric(cloth + '_l'), -52, -41, armWidth, 1);
    }
    arm('f', 122, pose.armFU - 0.15, pose.armFL, 15);
    c.restore();
    arm('n', 128, pose.armNU, pose.armNL, 70);
    if (cfg.weapon && cfg.weapon !== 'none') {
      const isLong = ['shotgun', 'rifle', 'mg', 'sniper', 'flamethrower', 'longsword'].includes(cfg.weapon);
      const wo = O[isLong ? 'weapon_long' : 'weapon'];
      push(wo.z, g => {
        g.save();
        g.translate(wo.x, wo.y);
        if (cfg.weapon === 'pistol') { g.rotate(wo.r); drawSprite(g, PARTS.wpn_pistol, 0.34, 0.72, 0, 0, wo.s, wo.s); }
        else if (cfg.weapon === 'knife') { g.rotate(wo.r - 0.28); drawSprite(g, PARTS.wpn_knife, 0.22, 0.50, 0, 0, wo.s, wo.s); }
        else if (cfg.weapon === 'bayonet') { g.rotate(wo.r - 0.22); drawSprite(g, PARTS.wpn_bayonet, 0.22, 0.50, 0, 0, wo.s * 1.15, wo.s * 1.15); }
        else if (cfg.weapon === 'shotgun') { g.rotate(wo.r); drawSprite(g, PARTS.wpn_shotgun, 0.24, 0.58, 0, 0, wo.s * 0.96, wo.s * 0.96); }
        else if (cfg.weapon === 'rifle') { g.rotate(wo.r); drawSprite(g, PARTS.wpn_rifle, 0.44, 0.72, 0, 0, wo.s * 0.96, wo.s * 0.96); }
        else if (cfg.weapon === 'mg') { g.rotate(wo.r); drawSprite(g, PARTS.wpn_mg, 0.40, 0.74, 0, 0, wo.s * 0.56, wo.s * 0.56); }
        else if (cfg.weapon === 'sniper') { g.rotate(wo.r); drawSprite(g, PARTS.wpn_sniper, 0.40, 0.66, 0, 0, wo.s * 0.60, wo.s * 0.60); }
        else if (cfg.weapon === 'flamethrower') { g.rotate(wo.r); drawSprite(g, PARTS.wpn_flamethrower, 0.30, 0.62, 0, 0, wo.s * 0.40, wo.s * 0.40); }
        else if (cfg.weapon === 'longsword') { g.rotate(wo.r - 0.58); drawSprite(g, PARTS.wpn_longsword, 0.14, 0.50, 0, 0, wo.s * 0.70, wo.s * 0.70); }
        g.restore();
        drawSprite(g, skin('skin_grip'), .5, .5, wo.x + 3, wo.y - 6);
      });
    }
    c.restore();

    // Head layers use one coordinate system, with the origin at the crown.
    c.save();
    c.translate(2, -204);
    c.rotate(pose.headRot);
    const headScale = cfg.headScale || (isMale ? 0.96 : 1);
    c.scale(headScale, headScale);
    c.translate(0, -166);
    const hair = 'hair_' + cfg.hair;
    c.save();
    c.translate(0, 72);
    c.rotate(pose.hairBackRot * (cfg.hair === 'pony' ? 1.4 : 1));
    part(10, hairT(hair + '_back'), -181, -97);
    c.restore();

    part(60, skin(cfg.hair === 'none' ? 'skin_head' : 'skin_head_collar'), -61, 2);
    if (kEars === 'elf') part(62, skin('ear_elf'), -106, 81);
    else if (cfg.humanEar && kEars === 'none') part(62, skin('ear_human'), -58, 91);

    // NPC portrait treatment is independent of the player's body or expression.
    if (cfg.eyeStyle === 'shaded') {
      part(64, PARTS.face_shaded, -45, 46);
    } else {
      const eye = pose.autoBlink ? 'blink' : (cfg.eyeStyle || 'wide');
      const key = 'eyes_' + eye;
      part(64, PARTS[key + '_base'] || PARTS.eyes_wide_base, -23, 72);
      part(65, tinted(key + '_iris', cfg.eyeColor || '#52576b', 0.09), -23, 72);
      part(67, PARTS['mouth_' + cfg.mouth] || PARTS.mouth_smile, 10, 111);
      part(81, tinted('eyes_brows', cfg.hairColor || '#443747'), -23, 72);
    }
    part(80, hairT(hair + '_front'), -85, -2);
    if (cfg.headEquip === 'sunglass') part(89, PARTS.eq_sunglass, -76, 78);
    else if (cfg.headEquip === 'cap') part(83, PARTS.eq_cap, -100, -30);
    else if (cfg.headEquip === 'helmet' || cfg.headEquip === 'hardhat') part(83, PARTS['eq_' + cfg.headEquip], -100, -36);

    const size = { cat: .51, dog: .70, fox: .45, rabbit: .44 }[kEars];
    if (size) {
      for (const side of ['r', 'l']) {
        const left = side === 'l', dog = kEars === 'dog';
        const name = 'kemo_ear_' + kEars + '_' + side;
        c.save();
        c.translate((left ? -1 : 1) * (cfg.hair === 'none' ? 31 : 40), cfg.hair === 'none' ? 33 : 28);
        const tilt = dog ? .38 : -.10;
        c.rotate(left ? pose.earLRot + tilt : pose.earRRot - tilt);
        part(84, hairT(dog ? name : name + '_fur'), -80, -230, size);
        if (!dog) part(85, PARTS[name + '_inner'], -80, -230, size);
        c.restore();
      }
    }
    c.restore(); // head
    c.restore(); // torso
    c.restore(); // hip

    queue.sort((a, b) => (a.z - b.z) || (a.seq - b.seq));
    const savedM = c.getTransform();
    for (const item of queue) {
      c.setTransform(item.m);
      item.fn(c);
    }
    c.setTransform(savedM);
  }

  // Offscreen buffers for soft game rim-lighting, ambient tint, and wet floor reflection
  const rigBuf = document.createElement('canvas');
  const rigCtx = rigBuf.getContext('2d');
  const rimBuf = document.createElement('canvas');
  const rimCtx = rimBuf.getContext('2d');
  const MAX_BUF_W = 760, MAX_BUF_H = 760;

  // Derive subtle real-time rim lighting from actual game world Lights + time-of-day palette P (or room lamps)
  function sceneLight(P, lightList, x, y, inside, room, cam) {
    if (inside && room) {
      const col = room.lampCol || '#fff0d8';
      const rims = [];
      let bestDx = 0;
      if (room.lamps && room.lamps.length) {
        let bestD = 1e9;
        for (const lm of room.lamps) {
          const lx = lm.x - cam;
          const d = Math.abs(lx - x);
          if (d < bestD) { bestD = d; bestDx = clamp((lx - x) / 140, -1.5, 1.5); }
        }
      }
      rims.push([bestDx, -2.0, col, 0.80]);
      return { ambient: [col, 0.03], wrap: null, rims: null, refl: room.refl || 0.08, longShadow: 0, rimStrength: 0 };
    }

    const rims = [];
    let wrap = null;
    // Ambient hour tint (kept subtle so flat-plane character colors remain vivid & readable)
    const ambA = P && P.near ? Math.min(0.24, P.near[1] * 0.72) : 0;
    const ambient = P && P.near && ambA > 0.01 ? [P.near[0], ambA] : null;
    let longShadow = 0;

    // Warm sunset / dawn grazing light from P.warm
    if (P && P.warm > 0.02) {
      const wk = Math.min(1, P.warm * 3.2);
      rims.push([-2.0, -0.6, '#ffb276', 0.90 * wk]);
      wrap = [-1.0, -0.2, '#ffa56c', 0.07 * wk];
      longShadow = 0.55 * wk;
    }

    // Nearby live street lamps & storefront glow from Lights.list (pick strongest 2 lights within 320px!)
    if (lightList && lightList.length && P && P.lights > 0.05) {
      const hits = [];
      const py = y - 80;
      for (const l of lightList) {
        const lx = l[0] === 1 ? l[1] + l[3] * 0.5 : l[1];
        const ly = l[0] === 1 ? l[2] + l[4] * 0.5 : l[2];
        const dx = lx - x, dy = ly - py;
        const dist = Math.hypot(dx, dy);
        const reach = l[0] === 0 ? Math.max(200, l[3] * 2.2) : 260;
        if (dist < reach) {
          const k = (1 - dist / reach) * Math.min(1, l[5] * 2.4) * P.lights;
          if (k > 0.06) hits.push({ k, dx, dy, col: l[4] });
        }
      }
      hits.sort((a, b) => b.k - a.k);
      for (const h of hits.slice(0, 2)) {
        const len = Math.max(1, Math.hypot(h.dx, h.dy));
        rims.push([(h.dx / len) * 2.0, Math.min(-0.4, (h.dy / len) * 2.0), h.col, Math.min(1, h.k)]);
      }
      if (!wrap && hits.length) {
        const h = hits[0];
        wrap = [clamp(h.dx / 200, -1, 1), -0.6, h.col, 0.07 * Math.min(1, h.k)];
      }
    }

    const refl = typeof AREA !== 'undefined' && AREA.refl != null ? Math.min(0.18, AREA.refl * 1.2) : 0.12;
    return { ambient, wrap, rims: rims.length ? rims : null, refl, longShadow, rimStrength: 0.30 };
  }

  function drawInScene(ctx, cfg, anim, t, x, y, targetH, face = 1, light = {}, poseState = {}, noShadow = false) {
    const pose = evalPose(anim, t, { weapon: cfg.weapon, ...poseState });
    const sc = targetH / 820;

    // Direct mode (UI preview / no lighting needed): razor-sharp zero-buffer draw
    const direct = !light || (!light.ambient && !light.rims && !light.wrap && !light.longShadow);
    if (direct) {
      if (!noShadow) {
        ctx.save();
        ctx.fillStyle = 'rgba(4,6,20,0.38)';
        ctx.beginPath(); ctx.ellipse(x, y, targetH * 0.16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(face * sc, sc);
      drawRigged(ctx, cfg, pose);
      ctx.restore();
      return;
    }

    // The buffer is drawn at the screen's real pixel density (the game canvas is scaled up by window size × DPR);
    // a 1× buffer stretched onto it was what made the character look soft. bw/bh/footX/footY stay in game units.
    const m0 = ctx.getTransform(), k = clamp(Math.hypot(m0.a, m0.b), 1, 2);
    const bw = Math.min(MAX_BUF_W, Math.max(360, Math.ceil(targetH * 2.35)));
    const bh = Math.min(MAX_BUF_H, Math.max(260, Math.ceil(targetH * 1.42)));
    const pw = Math.ceil(bw * k), ph = Math.ceil(bh * k);
    // Grow-only high-water mark avoids reallocating GPU backing textures every time targetH varies across citizens!
    if (rigBuf.width < pw || rigBuf.height < ph) {
      rigBuf.width = rimBuf.width = Math.max(rigBuf.width, pw);
      rigBuf.height = rimBuf.height = Math.max(rigBuf.height, ph);
    }
    const footX = bw / 2, footY = bh - Math.round(targetH * 0.14);

    rigCtx.setTransform(1, 0, 0, 1, 0, 0);
    rigCtx.clearRect(0, 0, pw, ph);
    rigCtx.save();
    rigCtx.scale(k, k);
    rigCtx.translate(footX, footY);
    rigCtx.scale(face * sc, sc);
    drawRigged(rigCtx, cfg, pose);
    rigCtx.restore();

    if (light.ambient && light.ambient[1] > 0.005) {
      rigCtx.save();
      rigCtx.globalCompositeOperation = 'source-atop';
      rigCtx.fillStyle = light.ambient[0];
      rigCtx.globalAlpha = light.ambient[1];
      rigCtx.fillRect(0, 0, pw, ph);
      rigCtx.restore();
    }

    const isLite = !!light.lite;
    const rimScale = isLite ? 0 : (light.rimStrength ?? 0.30);
    if (!isLite && light.wrap && rimScale > 0.01) {
      const [wx, wy, col, baseA] = light.wrap;
      rigCtx.save();
      rigCtx.globalCompositeOperation = 'source-atop';
      const g = rigCtx.createLinearGradient(
        (footX + wx * 80) * k, (footY - targetH * 0.5 + wy * 80) * k,
        (footX - wx * 80) * k, (footY - targetH * 0.5 - wy * 80) * k
      );
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      rigCtx.globalAlpha = baseA * (rimScale / 0.30);
      rigCtx.fillStyle = g;
      rigCtx.fillRect(0, 0, pw, ph);
      rigCtx.restore();
    }

    if (!isLite && light.rims && rimScale > 0.01) {
      for (const [dx, dy, col, baseA] of light.rims) {
        rimCtx.setTransform(1, 0, 0, 1, 0, 0);
        rimCtx.clearRect(0, 0, pw, ph);
        rimCtx.drawImage(rigBuf, 0, 0, pw, ph, 0, 0, pw, ph);
        rimCtx.globalCompositeOperation = 'source-in';
        rimCtx.fillStyle = col;
        rimCtx.fillRect(0, 0, pw, ph);
        rimCtx.globalCompositeOperation = 'destination-out';
        rimCtx.drawImage(rigBuf, 0, 0, pw, ph, -dx * k, -dy * k, pw, ph);
        rimCtx.globalCompositeOperation = 'source-over';

        rigCtx.save();
        rigCtx.globalCompositeOperation = 'source-atop';
        // Avoid ctx.filter='blur()' in per-frame render loop (triggers synchronous CPU blur readback in Firefox!)
        rigCtx.globalAlpha = Math.min(0.36, baseA * rimScale * 0.80);
        rigCtx.drawImage(rimBuf, 0, 0, pw, ph, 0, 0, pw, ph);
        rigCtx.restore();
      }
    }

    if (!noShadow) {
      if (!isLite && light.longShadow) {
        ctx.save();
        ctx.translate(x, y);
        ctx.transform(1, 0, light.longShadow, -0.22, 0, 0);
        ctx.globalAlpha = 0.20;
        ctx.drawImage(rigBuf, 0, 0, pw, ph, -footX, -footY, bw, bh);
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = 'rgba(4,6,20,0.40)';
      ctx.beginPath(); ctx.ellipse(x, y, targetH * 0.16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (!isLite && light.refl > 0.01) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, -0.78);
        ctx.globalAlpha = light.refl * 0.85;
        ctx.drawImage(rigBuf, 0, 0, pw, ph, -footX, -footY, bw, bh);
        ctx.restore();
      }
    }

    // land on whole device pixels so the 1:1 copy isn't resampled (that resampling is a blur of its own)
    const m1 = ctx.getTransform(), dx0 = Math.round(m1.a * (x - footX) + m1.e) - m1.e, dy0 = Math.round(m1.d * (y - footY) + m1.f) - m1.f;
    ctx.drawImage(rigBuf, 0, 0, pw, ph, dx0 / m1.a, dy0 / m1.d, bw, bh);
  }

  return {
    isReady: () => ready,
    HAIR_PAL, EYE_PAL, SKIN_PAL,
    defaultLook, loadLook, saveLook, configFromGame,
    sceneLight, drawInScene,
  };
})();
