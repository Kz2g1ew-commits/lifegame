'use strict';
// ================= 초아동 거리 보행 시민 (citizens.js) =================
// Renders diverse ambient walking residents across town, beach, and farm using the exact same
// modular CharRig SVG skeletal rig & FK walk/idle animation system as the protagonist
// (shared parts, body proportions and palette).

const CITIZEN_STATE = { areaId: null, list: [], policeWave: 0, lastDispatchT: -99 };

const CIT_HAIRS_F = ['bob', 'long', 'pony', 'wave', 'halfup', 'bun', 'twin'];
const CIT_HAIRS_M = ['short', 'part', 'bob'];
const CIT_HAIR_COLS = ['#363348', '#22222c', '#6e5046', '#9a7860', '#c89b6e', '#bfc6d6'];
const CIT_EYE_COLS  = ['#4a526e', '#6d738d', '#b88446', '#547aa8', '#609278'];
const CIT_EYE_STY   = ['cool', 'wide', 'sharp'];
const CIT_TOP_TINTS   = ['#ffffff', '#c8dcf0', '#f0d8c8', '#c8e0ce', '#e2d0e8', '#d2d8e4'];
const CIT_OUTER_TINTS = ['#ffffff', '#a8bed8', '#c8b8a4', '#9eb8a8', '#c8a8b0'];
const CIT_BOT_TINTS   = ['#ffffff', '#b8c4d8', '#d4c8b8', '#a8b6c4'];
const CIT_SHOE_TINTS  = ['#ffffff', '#c8b8a8', '#a8b8c8'];
const CIT_SPECIES   = ['none', 'none', 'cat', 'fox', 'dog', 'rabbit']; // realistic human + kemonomimi urban mix

const CIT_OUTFITS_F = [
  { top: 'tshirt',  outer: 'cardigan', bottom: 'skirt'  },
  { top: 'shirt',   outer: 'jacket',   bottom: 'pants'  },
  { top: 'hoodie',  outer: 'none',     bottom: 'pants'  },
  { top: 'sweater', outer: 'none',     bottom: 'skirt'  },
  { top: 'dress',   outer: 'none',     bottom: 'none'   },
  { top: 'tshirt',  outer: 'vest',     bottom: 'shorts' },
  { top: 'shirt',   outer: 'none',     bottom: 'skirt'  },
  { top: 'sweater', outer: 'none',     bottom: 'pants'  },
];
const CIT_OUTFITS_M = [
  { top: 'shirt',   outer: 'jacket',   bottom: 'pants'  },
  { top: 'hoodie',  outer: 'none',     bottom: 'pants'  },
  { top: 'sweater', outer: 'none',     bottom: 'pants'  },
  { top: 'tshirt',  outer: 'cardigan', bottom: 'pants'  },
  { top: 'tshirt',  outer: 'vest',     bottom: 'shorts' },
  { top: 'shirt',   outer: 'none',     bottom: 'pants'  },
];
const CIT_OUTFITS_BEACH = [
  { top: 'tshirt', outer: 'none', bottom: 'shorts' },
  { top: 'dress',  outer: 'none', bottom: 'none'   },
  { top: 'swim',   outer: 'none', bottom: 'none'   },
  { top: 'shirt',  outer: 'none', bottom: 'shorts' },
];

function makeCitizenCfg(i, areaId) {
  const h = k => hash01(i * 197 + k * 53 + (areaId === 'beach' ? 31 : areaId === 'farm' ? 73 : 11));
  const isF = h(1) >= 0.25;
  const sp = CIT_SPECIES[Math.floor(h(2) * CIT_SPECIES.length)];
  const hairPool = isF ? CIT_HAIRS_F : CIT_HAIRS_M;
  const hair = hairPool[Math.floor(h(3) * hairPool.length)];
  const hairColor = CIT_HAIR_COLS[Math.floor(h(4) * CIT_HAIR_COLS.length)];
  const eyeStyle = isF ? CIT_EYE_STY[Math.floor(h(5) * CIT_EYE_STY.length)] : 'shaded';
  const eyeColor = CIT_EYE_COLS[Math.floor(h(6) * CIT_EYE_COLS.length)];
  const mouth = h(7) > 0.45 ? 'smile' : (sp === 'cat' && h(7) < 0.25 ? 'cat' : 'neutral');

  let outfit;
  if (areaId === 'beach') {
    const raw = CIT_OUTFITS_BEACH[Math.floor(h(8) * CIT_OUTFITS_BEACH.length)];
    outfit = (!isF && raw.top === 'dress') ? { top: 'tshirt', outer: 'none', bottom: 'shorts' } : raw;
  } else {
    const pool = isF ? CIT_OUTFITS_F : CIT_OUTFITS_M;
    outfit = pool[Math.floor(h(8) * pool.length)];
  }
  const topColor   = CIT_TOP_TINTS[Math.floor(h(9) * CIT_TOP_TINTS.length)];
  const outerColor = CIT_OUTER_TINTS[Math.floor(h(12) * CIT_OUTER_TINTS.length)];
  const botColor   = CIT_BOT_TINTS[Math.floor(h(13) * CIT_BOT_TINTS.length)];
  const shoeColor  = CIT_SHOE_TINTS[Math.floor(h(14) * CIT_SHOE_TINTS.length)];
  const headEquip = areaId === 'beach'
    ? (h(10) < 0.28 ? 'sunglass' : h(10) < 0.48 ? 'cap' : 'none')
    : (h(10) < 0.10 ? 'cap' : h(10) < 0.15 ? 'sunglass' : 'none');

  return {
    body: isF ? 'f' : 'm',
    hair,
    hairColor,
    eyeStyle,
    eyeColor,
    mouth,
    skinTint: h(11) < 0.35 ? '#fff2e8' : '#ffffff',
    humanEar: sp === 'none',
    kemoEars: sp,
    kemoTail: sp,
    headEquip,
    top: outfit.top,
    topColor,
    outer: outfit.outer,
    outerColor,
    bottom: outfit.bottom,
    botColor,
    socks: outfit.top !== 'swim',
    shoes: outfit.top !== 'swim',
    shoeColor,
    weapon: 'none',
  };
}

function rebuildCitizens(areaId) {
  CITIZEN_STATE.areaId = areaId;
  CITIZEN_STATE.list = [];
  CITIZEN_STATE.policeWave = 0;
  CITIZEN_STATE.crimeKind = null;
  if (typeof G !== 'undefined') G.policeCrime = null;
  CITIZEN_STATE.lastDispatchT = -99;
  const A = AREAS[areaId];
  if (!A || A.under || !['town', 'beach', 'farm'].includes(areaId)) return;
  const count = areaId === 'town' ? 30 : areaId === 'beach' ? 8 : 7;
  const minX = 320, maxX = Math.max(1200, A.w - 320);
  const step = (maxX - minX) / count;
  for (let i = 0; i < count; i++) {
    const h = k => hash01(i * 131 + k * 37 + (areaId === 'beach' ? 19 : areaId === 'farm' ? 41 : 7));
    const x = minX + step * (i + 0.15 + h(1) * 0.7);
    const face = h(2) < 0.5 ? 1 : -1;
    const spd = 48 + h(3) * 34;
    const cfg = makeCitizenCfg(i, areaId);
    const targetH = cfg.body === 'm' ? (153 + h(4) * 6) : (148 + h(4) * 6);
    CITIZEN_STATE.list.push({
      i, x, y: 580 + (h(5) * 14 - 7), face, spd, targetH, cfg,
      animT: h(6) * 20,
      walking: true,
      pauseT: 3 + h(7) * 9,
      panicT: 0,
      hp: 75,
      maxHp: 75,
      hitFlash: 0,
      downT: 0,
      nightOk: h(8) < 0.32,
    });
  }
}

function citizensTick(dt) {
  if (typeof AREA === 'undefined' || !AREA) return;
  if (CITIZEN_STATE.areaId !== AREA.id) rebuildCitizens(AREA.id);
  const list = CITIZEN_STATE.list;
  if (!list.length) return;
  const maxW = AREA.w || 4000;
  for (const p of list) {
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
    if (p.downT > 0) {
      p.downT = Math.max(0, p.downT - dt);
      if (p.downT <= 0) { p.hp = p.maxHp; p.panicT = 8; }
      continue;
    }
    if (p.panicT > 0) {
      p.panicT = Math.max(0, p.panicT - dt);
      p.walking = true;
      const runSpd = p.spd * 2.55;
      p.x += p.face * runSpd * dt;
      p.animT += dt * 1.15;
      if (AREA.loop) {
        if (p.x < 0) p.x += maxW;
        if (p.x >= maxW) p.x -= maxW;
      } else {
        if (p.x < 180) { p.x = 180; p.face = 1; }
        if (p.x > maxW - 180) { p.x = maxW - 180; p.face = -1; }
      }
      continue;
    }
    p.pauseT -= dt;
    if (p.pauseT <= 0) {
      if (p.walking) {
        p.walking = false;
        p.pauseT = 1.6 + hash01(Math.floor(now * 10) + p.i * 17) * 3.0;
      } else {
        p.walking = true;
        if (hash01(Math.floor(now * 7) + p.i * 29) < 0.28) p.face *= -1;
        p.pauseT = 5.5 + hash01(Math.floor(now * 13) + p.i * 11) * 10.0;
      }
    }
    if (p.walking) {
      p.x += p.face * p.spd * dt;
      p.animT += dt * (p.spd / 135);
      if (AREA.loop) {
        if (p.x < 0) p.x += maxW;
        if (p.x >= maxW) p.x -= maxW;
      } else {
        if (p.x < 240) { p.x = 240; p.face = 1; }
        if (p.x > maxW - 240) { p.x = maxW - 240; p.face = -1; }
      }
    } else {
      p.animT += dt;
    }
  }
}

const _citVisBuf = [];
const CIT_SNAP_W = 180, CIT_SNAP_H = 210, CIT_FOOT_X = 90, CIT_FOOT_Y = 192;

function drawCitizenSnap(c, p, anim, sx, y, light, ambKey, noShadow) {
  const ready = CharRig.isReady();
  const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  const pw = Math.round(CIT_SNAP_W * dpr), ph = Math.round(CIT_SNAP_H * dpr);
  if (!p._snap || p._snap.width !== pw || p._snap.height !== ph) {
    p._snap = document.createElement('canvas');
    p._snap.width = pw;
    p._snap.height = ph;
    p._snapCtx = p._snap.getContext('2d');
    p._snapNext = -1;
  }
  const interval = anim === 'idle' ? 0.14 : anim === 'run' ? 0.045 : 0.06;
  const dirty = p._snapNext < 0
    || p._snapReady !== ready
    || p._snapAnim !== anim
    || p._snapAmb !== ambKey
    || now >= p._snapNext;
  if (dirty) {
    const sc = p._snapCtx;
    sc.setTransform(dpr, 0, 0, dpr, 0, 0);
    sc.clearRect(0, 0, CIT_SNAP_W, CIT_SNAP_H);
    CharRig.drawInScene(sc, p.cfg, anim, p.animT, CIT_FOOT_X, CIT_FOOT_Y, p.targetH, 1, light, {}, true);
    p._snapReady = ready;
    p._snapAnim = anim;
    p._snapAmb = ambKey;
    // Stagger refreshes across citizens so crowded streets amortize rig redraws cleanly
    p._snapNext = now + interval + (p._snapNext < 0 ? (p.i % 5) * 0.012 : 0);
  }
  if (!noShadow) {
    c.save();
    c.fillStyle = 'rgba(4,6,20,0.38)';
    c.beginPath(); c.ellipse(sx, y, p.targetH * 0.16, 4.5, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  if (p.face === 1) {
    c.drawImage(p._snap, 0, 0, pw, ph, sx - CIT_FOOT_X, y - CIT_FOOT_Y, CIT_SNAP_W, CIT_SNAP_H);
  } else {
    c.save();
    c.translate(sx, y);
    c.scale(-1, 1);
    c.drawImage(p._snap, 0, 0, pw, ph, -CIT_FOOT_X, -CIT_FOOT_Y, CIT_SNAP_W, CIT_SNAP_H);
    c.restore();
  }
}

function drawCitizens(c, cam, P, layer, playerY) {
  if (typeof AREA === 'undefined' || !AREA || AREA.under || typeof CharRig === 'undefined') return;
  const citMode = typeof GFX !== 'undefined' ? GFX.citizens : 2;
  if (citMode === 0) return;
  if (CITIZEN_STATE.areaId !== AREA.id) rebuildCitizens(AREA.id);
  const src = CITIZEN_STATE.list;
  if (!src.length) return;
  const hour = (G.minutes / 60) % 24;
  const late = hour >= 23 || hour < 6;
  const isBack = layer === 'back';

  // Frustum-cull first into reusable buffer (avoids allocating/sorting all 30 citizens twice every frame!)
  _citVisBuf.length = 0;
  for (let i = 0; i < src.length; i++) {
    const p = src[i];
    if (citMode === 1 && (p.i & 1) === 1) continue;
    if (late && !p.nightOk) continue;
    if (isBack ? p.y > playerY : p.y <= playerY) continue;
    const sx = scr(p.x, cam);
    if (sx < -100 || sx > W + 100) continue;
    p._sx = sx;
    _citVisBuf.push(p);
  }
  if (!_citVisBuf.length) return;
  if (_citVisBuf.length > 1) _citVisBuf.sort((a, b) => a.y - b.y);

  // Lightweight shared ambient lighting for ambient citizens (skips expensive per-citizen CSS blur rim/reflection passes!)
  const ambA = P && P.near ? Math.min(0.24, P.near[1] * 0.72) : 0;
  const light = ambA > 0.015 ? { ambient: [P.near[0], ambA], lite: true } : null;
  const ambKey = light ? `${P.near[0]}|${Math.round(ambA * 25)}` : 'day';

  for (let i = 0; i < _citVisBuf.length; i++) {
    const p = _citVisBuf[i];
    const sx = p._sx;
    if (p.downT > 0) {
      c.save();
      c.translate(sx, p.y - 12);
      c.rotate(p.face * Math.PI * 0.48);
      c.globalAlpha = p.downT < 2 ? p.downT / 2 : 0.92;
      drawCitizenSnap(c, p, 'tired', 0, 12, light, ambKey, true);
      c.restore();
      continue;
    }
    const anim = p.panicT > 0 ? 'run' : (p.walking ? 'walk' : 'idle');
    const flash = p.hitFlash > 0 && Math.floor(now * 24) % 2 === 0;
    if (flash) { c.save(); c.globalAlpha = 0.65; }
    drawCitizenSnap(c, p, anim, sx, p.y, light, ambKey, false);
    if (flash) c.restore();
    if (p.hp < p.maxHp) {
      const bw = 38, bh = 4, bx = sx - bw / 2, by = p.y - p.targetH - 12;
      R(c, bx - 1, by - 1, bw + 2, bh + 2, 'rgba(10,14,22,0.75)');
      R(c, bx, by, Math.max(2, bw * clamp(p.hp / p.maxHp, 0, 1)), bh, '#e25c52');
    }
  }
}

function panicCitizensNear(wx, radius = 520) {
  if (!CITIZEN_STATE.list.length) return;
  const maxW = (typeof AREA !== 'undefined' && AREA && AREA.w) || 4000;
  const isLoop = !!(typeof AREA !== 'undefined' && AREA && AREA.loop);
  for (const p of CITIZEN_STATE.list) {
    let dx = p.x - wx;
    if (isLoop) {
      if (dx > maxW / 2) dx -= maxW;
      if (dx < -maxW / 2) dx += maxW;
    }
    if (Math.abs(dx) <= radius) {
      p.face = dx >= 0 ? 1 : -1;
      p.walking = true;
      p.panicT = Math.max(p.panicT, 9 + hash01(p.i * 19 + Math.floor(now * 5)) * 4);
    }
  }
}

function damageCitizen(p, dmg, attackerX, isGun = false) {
  if (!p || p.downT > 0) return false;
  const maxW = (typeof AREA !== 'undefined' && AREA && AREA.w) || 4000;
  const isLoop = !!(typeof AREA !== 'undefined' && AREA && AREA.loop);
  let sdx = p.x - attackerX;
  if (isLoop) {
    if (sdx > maxW / 2) sdx -= maxW;
    if (sdx < -maxW / 2) sdx += maxW;
  }
  const kbDir = sdx >= 0 ? 1 : -1;
  p.face = kbDir;
  p.walking = true;
  p.panicT = 14;
  p.hitFlash = 0.24;
  const dealt = Math.max(4, Math.round(dmg || 10));
  p.hp = Math.max(0, (p.hp ?? 75) - dealt);
  p.x += kbDir * (isGun ? 22 : 16);
  if (isLoop) p.x = ((p.x % maxW) + maxW) % maxW;
  else p.x = clamp(p.x, 180, maxW - 180);
  if (typeof Combat !== 'undefined') {
    Combat.spawnSparks(p.x, p.y - 84, kbDir, '#ff7868', isGun ? 9 : 6);
    if (p.hp <= 0) {
      p.downT = 26;
      const dayNow = (typeof G !== 'undefined' && G.day) || 1;
      const robbedN = (typeof G !== 'undefined' && G.citRobDay === dayNow) ? (G.citRobN || 0) : 0;
      if (p.robbedDay !== dayNow && robbedN < 4) {
        p.robbedDay = dayNow;
        if (typeof G !== 'undefined') { G.citRobDay = dayNow; G.citRobN = robbedN + 1; }
        const cash = Math.round((12000 + Math.random() * 28000) / 1000) * 1000;
        if (typeof G !== 'undefined') G.money += cash;
        Combat.spawnFloat(p.x, p.y - 154, `기절! +${fmtMoney(cash)}`, '#f2cf68', true);
        if (typeof say === 'function') say(`시민을 제압하고 지갑에서 ${fmtMoney(cash)}을 챙겼다.`, 3);
      } else {
        Combat.spawnFloat(p.x, p.y - 154, '기절!', '#f09080', true);
        if (typeof say === 'function') say('시민을 제압했지만 챙길 만한 현금이 없었다.', 2.6);
      }
      if (typeof addStress === 'function') addStress(6);
    } else {
      Combat.spawnFloat(p.x, p.y - 154, `-${dealt} 악! 경찰 불러!!`, '#ff6a60', true);
    }
  }
  panicCitizensNear(p.x, 620);
  if (typeof dispatchPoliceForCitizen === 'function') dispatchPoliceForCitizen(attackerX, isGun ? 'gun' : 'assault');
  return true;
}

function citizenHitByBullet(bx, byLane, shooterX, dmg = 30, ignoreSet = null) {
  if (!CITIZEN_STATE.list.length || typeof AREA === 'undefined' || !AREA) return null;
  const hour = (G.minutes / 60) % 24;
  const late = hour >= 23 || hour < 6;
  const maxW = AREA.w || 4000;
  for (const p of CITIZEN_STATE.list) {
    if (p.downT > 0 || (late && !p.nightOk)) continue;
    if (ignoreSet && ignoreSet.has(p)) continue;
    let dx = p.x - bx;
    if (AREA.loop) {
      if (dx > maxW / 2) dx -= maxW;
      if (dx < -maxW / 2) dx += maxW;
    }
    if (Math.abs(dx) <= 34 && Math.abs(byLane - p.y) <= 48) {
      if (ignoreSet) ignoreSet.add(p);
      damageCitizen(p, dmg, shooterX, true);
      return p;
    }
  }
  return null;
}

function citizenHitByMelee(px, py, face, reach, dmg) {
  if (!CITIZEN_STATE.list.length || typeof AREA === 'undefined' || !AREA) return 0;
  const hour = (G.minutes / 60) % 24;
  const late = hour >= 23 || hour < 6;
  const maxW = AREA.w || 4000;
  let hits = 0;
  for (const p of CITIZEN_STATE.list) {
    if (p.downT > 0 || (late && !p.nightOk)) continue;
    let rawDx = p.x - px;
    if (AREA.loop) {
      if (rawDx > maxW / 2) rawDx -= maxW;
      if (rawDx < -maxW / 2) rawDx += maxW;
    }
    const dx = rawDx * face;
    const dy = Math.abs(p.y - py);
    if (dx >= -20 && dx <= reach + 28 && dy <= 52) {
      damageCitizen(p, dmg, px, false);
      hits++;
    }
  }
  return hits;
}

// Armed Korean Police / SWAT renderer using CharRig (100% art-style match, zero vector characters!)
const POLICE_CFGS = {
  police_gun: {
    body: 'm', hair: 'short', hairColor: '#222430', eyeStyle: 'shaded',
    mouth: 'neutral', skinTint: '#ffffff', humanEar: true, kemoEars: 'none', kemoTail: 'none',
    headEquip: 'cap', top: 'shirt', topColor: '#7ea4d4', outer: 'vest', outerColor: '#344664',
    bottom: 'pants', botColor: '#2e3c56', socks: true, shoes: true, shoeColor: '#283040', weapon: 'pistol',
  },
  police_riot: {
    body: 'm', hair: 'part', hairColor: '#282634', eyeStyle: 'shaded',
    mouth: 'neutral', skinTint: '#ffffff', humanEar: true, kemoEars: 'none', kemoTail: 'none',
    headEquip: 'helmet', top: 'shirt', topColor: '#668ac0', outer: 'vest', outerColor: '#26344c',
    bottom: 'pants', botColor: '#243046', socks: true, shoes: true, shoeColor: '#222834', weapon: 'none',
  },
  police_swat: {
    body: 'm', hair: 'short', hairColor: '#1d2028', eyeStyle: 'shaded',
    mouth: 'neutral', skinTint: '#ffffff', humanEar: true, kemoEars: 'none', kemoTail: 'none',
    headEquip: 'helmet', top: 'hoodie', topColor: '#343c4c', outer: 'vest', outerColor: '#1e2636',
    bottom: 'pants', botColor: '#222a38', socks: true, shoes: true, shoeColor: '#1c202a', weapon: 'rifle',
  },
};

function drawPoliceOfficer(c, a, sx, sy, tNow, pose) {
  if (typeof CharRig === 'undefined') return;
  const cfg = POLICE_CFGS[a.id] || POLICE_CFGS.police_gun;
  const anim = a.state === 'attack'
    ? (a.id === 'police_riot' ? 'punch' : 'aim')
    : a.state === 'windup'
    ? (a.id === 'police_riot' ? 'idle' : 'aim')
    : (a.state === 'chase' || a.state === 'patrol' ? 'run' : 'idle');
  const poseState = {};
  if (anim === 'aim') poseState.recoil = a.recoil || 0;
  if (anim === 'punch') poseState.phase = clamp((a.stateT || 0) / 0.28, 0, 1);
  const P = typeof palAt === 'function' ? palAt(G.minutes / 60) : null;
  const lights = typeof _streetLights !== 'undefined' ? _streetLights : null;
  const light = CharRig.sceneLight(P, lights, sx, sy, false, null, G.cam);
  c.save();
  if (a.hitFlash > 0) c.globalAlpha = 0.72;
  CharRig.drawInScene(c, cfg, anim, tNow * 1.15 + a.idx, sx, sy, 158, a.face, light, poseState);
  c.restore();
}

function ownsWeapon(id) {
  return (G.equip && G.equip.weapon === id) || (typeof countItem === 'function' && countItem(id) > 0);
}
function onPoliceDown(kind, a) {
  if (typeof G !== 'undefined') G.policeCrime = 'police_kill';
  CITIZEN_STATE.crimeKind = 'police_kill';
  const drops = [];
  if (kind === 'police_gun') {
    const ammoN = 6 + Math.floor(Math.random() * 7);
    if (typeof addItem === 'function' && addItem('ammo_pistol', ammoN)) drops.push(`9mm 권총탄 ×${ammoN}`);
    if (!ownsWeapon('pistol') && Math.random() < 0.25 && typeof addItem === 'function' && addItem('pistol')) {
      drops.push('권총');
    }
  } else if (kind === 'police_riot') {
    const medId = Math.random() < 0.55 ? 'bandage' : 'painkiller';
    if (typeof addItem === 'function' && addItem(medId, 1)) drops.push(ITEMS[medId]?.name || medId);
    const cash = Math.round((15000 + Math.random() * 20000) / 1000) * 1000;
    if (typeof G !== 'undefined') { G.money += cash; drops.push(fmtMoney(cash)); }
  } else if (kind === 'police_swat') {
    const ammoN = 12 + Math.floor(Math.random() * 7);
    if (typeof addItem === 'function' && addItem('ammo_rifle', ammoN)) drops.push(`5.56mm 소총탄 ×${ammoN}`);
    if (!ownsWeapon('rifle') && Math.random() < 0.20 && typeof addItem === 'function' && addItem('rifle')) {
      drops.push('소총');
    }
  }
  if (drops.length) {
    if (typeof Combat !== 'undefined' && a) Combat.spawnFloat(a.x, a.y - 158, `전리품: ${drops.join(' + ')}`, '#f2d478', true);
    if (typeof say === 'function') say(`경찰 제압 전리품 획득: ${drops.join(', ')}`, 3.5);
  }
}

function dispatchPoliceForCitizen(px, reason = 'gun') {
  if (typeof Combat === 'undefined' || typeof AREA === 'undefined' || !AREA) return;
  // Escalate crime severity accurately (assault < gun < police_kill) so prison charge always matches what the player actually did!
  const rank = { assault: 1, gun: 2, police_kill: 3 };
  const curRank = rank[G.policeCrime] || 0;
  if ((rank[reason] || 1) > curRank) {
    G.policeCrime = reason;
    CITIZEN_STATE.crimeKind = reason;
  }
  const alivePolice = Combat.getActors().filter(a => a.state !== 'dead' && a.id.startsWith('police_')).length;
  if (alivePolice >= 3) return;
  if (alivePolice > 0 && now - CITIZEN_STATE.lastDispatchT < 6.0) return;
  CITIZEN_STATE.lastDispatchT = now;
  CITIZEN_STATE.policeWave = (CITIZEN_STATE.policeWave || 0) + 1;
  addStress(10);

  const clampX = x => AREA.loop ? ((x % AREA.w) + AREA.w) % AREA.w : clamp(x, 120, AREA.w - 120);
  const minX = AREA.loop ? -99999 : 80;
  const maxX = AREA.loop ? 999999 : AREA.w - 80;

  if (CITIZEN_STATE.policeWave === 1 || alivePolice === 0) {
    Combat.spawnActor({
      id: 'police_gun', customName: '경찰관 · 사격수',
      x: clampX(px + 520), y: 588, face: -1, minX, maxX, hp: 480, aggro: true, noRespawn: true,
      customDraw: drawPoliceOfficer,
      onKill: a => onPoliceDown('police_gun', a),
      customSpec: {
        hp: 480, atk: 28, armor: 18, unarmedMul: 0.35, kbRes: 0.65, aggro: 980, range: 430, minRange: 170, speed: 160,
        windup: 0.34, attackDur: 0.52, cd: 1.05, ranged: true, burst: 2, burstGap: 0.36,
        bulletSpd: 800, muzzleY: 0.62, muzzleX: 48, hostile: true, cause: 'police',
      },
    });
    Combat.spawnActor({
      id: 'police_riot', customName: '기동대원 · 제압조',
      x: clampX(px - 520), y: 594, face: 1, minX, maxX, hp: 600, aggro: true, noRespawn: true,
      customDraw: drawPoliceOfficer,
      onKill: a => onPoliceDown('police_riot', a),
      customSpec: {
        hp: 600, atk: 32, armor: 22, unarmedMul: 0.30, kbRes: 0.78, aggro: 980, range: 98, speed: 190,
        windup: 0.26, attackDur: 0.28, cd: 0.84, lunge: 90, jumpH: 8, hostile: true, cause: 'police',
      },
    });
    say(reason === 'gun'
      ? '🚨 112 긴급 출동! 민간인 대상 총기 발사 신고 접수 — 무장 경찰대가 출동했습니다!'
      : '🚨 112 긴급 출동! 거리 시민 폭행 신고 접수 — 무장 경찰대가 출동했습니다!', 5);
  } else {
    Combat.spawnActor({
      id: 'police_swat', customName: '경찰특공대 · SWAT',
      x: clampX(px + (Math.random() < 0.5 ? 560 : -560)), y: 590, face: -1, minX, maxX, hp: 950, aggro: true, noRespawn: true,
      customDraw: drawPoliceOfficer,
      onKill: a => onPoliceDown('police_swat', a),
      customSpec: {
        hp: 950, atk: 40, armor: 32, unarmedMul: 0.20, meleeMul: 0.80, lightGunMul: 0.85, kbRes: 0.85, aggro: 1100, range: 470, minRange: 190, speed: 170,
        windup: 0.30, attackDur: 0.56, cd: 0.96, ranged: true, burst: 3, burstGap: 0.20,
        bulletSpd: 890, muzzleY: 0.62, muzzleX: 52, hostile: true, boss: true, cause: 'police',
      },
    });
    say('🚨 경찰특공대(SWAT) 증원 투입! 즉시 현장을 이탈하지 않으면 체포됩니다!', 5);
  }
}
