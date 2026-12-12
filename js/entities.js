'use strict';
// Static flat-plane lineless ('단면 무테') NPC & Enemy sprite registry + renderer for Lifegame.
// 100% file:// compatible, zero external libraries.
// Exposes Entities.META, Entities.POACH_SPRITE, Entities.drawSprite(), Entities.drawRoomNPCs(), Entities.drawAreaEntities()
// so both indoor scenes and the upcoming combat / poaching system share one clean sprite catalog.

const Entities = (() => {
  // Visual heights (world outdoor player = 156px, indoor player = 182px) and combat hitboxes.
  // Note: enemy_rat is visually 0.5x player height (~78px) with a full normal-attack hitbox (156px).
  const META = {
    // --- Shop / building staff. Keep the cast mostly female, with shaded faces for male NPCs. ---
    npc_clerk_cat:     { h: 194, role: 'npc', name: '편의점 고양이 직원', gender: 'f' },
    npc_cafe_rabbit:   { h: 204, role: 'npc', name: '카페 토끼 직원',     gender: 'f' },
    npc_nurse_cat:     { h: 194, role: 'npc', name: '병원 고양이 간호사', gender: 'f' },
    npc_librarian_fox: { h: 196, role: 'npc', name: '여우 사서/안내원',   gender: 'f' },
    npc_diner_dog:     { h: 194, role: 'npc', name: '식당 강아지 직원',   gender: 'f' },
    npc_broker_fox:    { h: 192, role: 'npc', name: '은여우 정보상',      gender: 'f' },
    npc_coach_m:       { h: 198, role: 'npc', name: '체육관 관장',        gender: 'm' },
    npc_dealer_m:      { h: 196, role: 'npc', name: '암시장 상인',        gender: 'm' },
    npc_bunny:         { h: 204, role: 'npc', name: '카지노 바니걸',      gender: 'f' },

    // --- Featured Special NPCs (초아동 & 바람곶 시민·인물) ---
    npc_grey:          { h: 162, role: 'npc', name: '후드 쓴 시민',   gender: 'f' },
    npc_black:         { h: 162, role: 'npc', name: '검은 맨투맨 여인', gender: 'f' },
    npc_white:         { h: 164, role: 'npc', name: '백화점 오너',    gender: 'f' },
    npc_grey_alter:    { h: 166, role: 'npc', name: '책 든 독서가',   gender: 'f' },
    npc_white_alter:   { h: 86,  role: 'npc', name: '하얀 치어',      gender: 'f', lying: true },
    npc_rat_girl:      { h: 162, role: 'npc', name: '하수구 쥐 수인', gender: 'f' },

    // Prison, barn and sparring. Multi-frame sheets share the same pose order.
    npc_guard:         { h: 154, role: 'npc', name: '교도관', gender: 'f' },
    npc_inmate_sailor: { h: 158, role: 'npc', name: '늙은 밀수 선원', gender: 'm' },
    npc_inmate_thief:  { h: 154, role: 'npc', name: '전직 도둑 쥐발', gender: 'f' },
    npc_brawler:       { h: 174, role: 'npc', name: '교도소 덩치 철수', gender: 'm', frames: 6 },
    npc_farmer:        { h: 157, role: 'npc', name: '한우농장 주인', gender: 'f' },
    npc_collector:     { h: 168, role: 'npc', name: '채무 추심원', gender: 'f', frames: 6 },
    npc_boxer_1:       { h: 158, role: 'npc', name: '연습생 민서', gender: 'f', frames: 6 },
    npc_boxer_2:       { h: 162, role: 'npc', name: '동호인 태희', gender: 'f', frames: 6 },
    npc_boxer_3:       { h: 166, role: 'npc', name: '킥복서 지윤', gender: 'f', frames: 6 },
    npc_boxer_4:       { h: 176, role: 'npc', name: '헤비급 강철', gender: 'm', frames: 6 },
    npc_boxer_5:       { h: 174, role: 'npc', name: '체육관 관장 · 링', gender: 'm', frames: 6 },

    // --- Static Enemy Units & Mountain Poaching Wildlife (facing right by default) ---
    enemy_soldier:     { h: 162, hitboxW: 58,  hitboxH: 156, role: 'enemy', name: '무장 군인' },
    enemy_boar:        { h: 116, hitboxW: 112, hitboxH: 124, role: 'enemy', name: '거대 멧돼지',   poachId: 'boar' },
    enemy_rat:         { h: 78,  hitboxW: 88,  hitboxH: 156, role: 'enemy', name: '하수구 시궁쥐' }, // 0.5x height, normal hitbox!
    enemy_pheasant:    { h: 76,  hitboxW: 70,  hitboxH: 140, role: 'enemy', name: '꿩',            poachId: 'pheasant' },
    enemy_gorani:      { h: 112, hitboxW: 96,  hitboxH: 148, role: 'enemy', name: '고라니',        poachId: 'deer' },
    enemy_muskdeer:    { h: 102, hitboxW: 88,  hitboxH: 145, role: 'enemy', name: '사향노루',      poachId: 'musk' },
    enemy_badger:      { h: 66,  hitboxW: 84,  hitboxH: 140, role: 'enemy', name: '오소리',        poachId: 'badger' },
    enemy_bear:        { h: 196, hitboxW: 126, hitboxH: 196, role: 'enemy', name: '반달가슴곰',    poachId: 'bear', nightOnly: true },
    enemy_ranger:      { h: 160, hitboxW: 58,  hitboxH: 156, role: 'enemy', name: '밀렵 단속반' },
  };

  // Direct lookup from mount.js POACH_SPOTS / POACH_LOOT animal IDs -> sprite ID
  const POACH_SPRITE = {
    pheasant: 'enemy_pheasant',
    deer:     'enemy_gorani',
    badger:   'enemy_badger',
    boar:     'enemy_boar',
    musk:     'enemy_muskdeer',
    bear:     'enemy_bear',
    ranger:   'enemy_ranger',
  };

  const IMGS = {};
  const IDS = Object.keys(META);
  let loaded = 0;
  let ready = false;
  for (const id of IDS) {
    const img = new Image();
    img.onload = () => { IMGS[id] = img; if (++loaded >= IDS.length) ready = true; };
    img.onerror = () => { if (++loaded >= IDS.length) ready = true; };
    img.src = 'assets/entities/' + id + (META[id].role === 'npc' ? '.svg' : '.png');
  }

  // Indoor staff placement per room ID.
  // Counter staff include clipY (the back y0 of their solid counter): drawRoomNPCs disables their ground shadow
  // and clips them cleanly inside the counter body so ZERO feet or shadows ever leak beneath any counter.
  const ROOM_NPCS = {
    store:    [{ id: 'npc_clerk_cat',     x: 660,  y: 538, face: -1, clipY: 540 }],
    cafe:     [{ id: 'npc_cafe_rabbit',   x: 655,  y: 498, face: -1, clipY: 500 }],
    burger:   [{ id: 'npc_diner_dog',     x: 695,  y: 498, face: -1, clipY: 500 }],
    snack:    [{ id: 'npc_diner_dog',     x: 650,  y: 498, face: -1, clipY: 500 }],
    korean:   [{ id: 'npc_diner_dog',     x: 730,  y: 549, face: -1 }],
    western:  [{ id: 'npc_cafe_rabbit',   x: 1020, y: 530, face: -1 }],
    hospital: [{ id: 'npc_nurse_cat',     x: 590,  y: 498, face: 1,  clipY: 500 }],
    library:  [
      { id: 'npc_librarian_fox', x: 518,  y: 534, face: 1,  clipY: 536 },
      { id: 'npc_grey_alter',    x: 1885, y: 576, face: -1 },
    ],
    dept:     [{ id: 'npc_librarian_fox', x: 540,  y: 498, face: -1, clipY: 500 }],
    gym:      [{ id: 'npc_coach_m',       x: 935,  y: 526, face: -1, clipY: 528 }],
    casino:   [{ id: 'npc_bunny',         x: 700,  y: 524, face: -1, clipY: 526 }],
    market:   [
      { id: 'npc_dealer_m',   x: 650,  y: 544, face: 1,  clipY: 546 },
      { id: 'npc_dealer_m',   x: 1050, y: 546, face: -1, clipY: 548 },
      { id: 'npc_broker_fox', x: 1420, y: 596, face: -1 },
    ],
  };

  // Ambient / zone NPCs & enemies (combat system can set Entities.combatOverride = true to override enemies)
  const ZONE_SPAWNS = {
    town: [
      { id: 'npc_grey',  x: 6280,  y: 586, face: -1, patrol: 0, spd: 0, isNpc: true },
      { id: 'npc_white', x: 20920, y: 586, face: 1,  patrol: 0, spd: 0, isNpc: true, openBld: 'dept' },
    ],
    metro: [
      { id: 'npc_black',      x: 2470,  y: 586, face: -1, patrol: 0, spd: 0, isNpc: true },
    ],
    beach: [
      { id: 'npc_white_alter', x: 2440, y: 604, face: 1, patrol: 0, spd: 0, isNpc: true, noTurn: true },
    ],
    sewer: [
      { id: 'npc_rat_girl', x: 3200, y: 586, face: 1, patrol: 0, spd: 0, isNpc: true },
      { id: 'enemy_rat', x: 880,  y: 586, face: -1, patrol: 110, spd: 0.7 },
      { id: 'enemy_rat', x: 2120, y: 594, face: 1,  patrol: 130, spd: 0.85 },
      { id: 'enemy_rat', x: 2680, y: 588, face: -1, patrol: 95,  spd: 0.75 },
      { id: 'enemy_rat', x: 4320, y: 596, face: 1,  patrol: 120, spd: 0.8 },
      { id: 'enemy_rat', x: 5620, y: 586, face: -1, patrol: 100, spd: 0.7 },
    ],
    base: [
      { id: 'enemy_soldier', x: 860,  y: 584, face: -1, patrol: 65, spd: 0.35 },
      { id: 'enemy_soldier', x: 2420, y: 590, face: -1, patrol: 90, spd: 0.40 },
      { id: 'enemy_soldier', x: 5160, y: 586, face: -1, patrol: 50, spd: 0.32 },
    ],
    mount: [
      { id: 'enemy_ranger',   x: 1090,  y: 584, face: -1, patrol: 0,  spd: 0 },
      { id: 'enemy_ranger',   x: 10520, y: 584, face: -1, patrol: 0,  spd: 0 },
    ],
    herbvalley: [],
    huntground: [], // dynamically rolled 1~2 sparse wildlife encounters in Combat.resetArea()
  };

  // Offscreen tint buffer for subtle outdoor night/dusk ambient shading
  const buf = document.createElement('canvas');
  const bctx = buf.getContext('2d');

  // SVGs rasterize at the requested resolution. Halve the larger enemy bitmaps in stages.
  const SIZED = new Map();
  function sized(id, img, pw, ph, frame = 0) {
    const key = id + '|' + pw + '|' + ph + '|' + frame;
    let cv = SIZED.get(key); if (cv) return cv;
    if (SIZED.size > 120) SIZED.clear();
    let src = img, w = img.width, h = img.height;
    while (META[id].role !== 'npc' && w / 2 >= pw * 1.15 && h / 2 >= ph * 1.15) {
      const n = document.createElement('canvas'); n.width = Math.ceil(w / 2); n.height = Math.ceil(h / 2);
      const g = n.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, n.width, n.height);
      src = n; w = n.width; h = n.height;
    }
    cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const cell = w / (META[id].frames || 1);
    g.drawImage(src, frame * cell, 0, cell, h, 0, 0, pw, ph);
    SIZED.set(key, cv); return cv;
  }

  function drawSprite(c, id, sx, sy, targetH, face = 1, opts = {}) {
    const img0 = IMGS[id];
    if (!img0) return;
    const meta = META[id] || { h: 160 };
    const h = targetH || meta.h;
    const aspect = img0.width / (meta.frames || 1) / Math.max(1, img0.height);
    const w = h * aspect;
    const m0 = c.getTransform(), k = Math.max(1, Math.hypot(m0.a, m0.b));
    const img = sized(id, img0, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), opts.frame);

    // Subtle idle breathing bob + optional combat animation transform (lunge, recoil, crouch, tilt, hit flash)
    const t = opts.t || 0;
    const phase = opts.phase || 0;
    const bob = opts.noBob ? 0 : Math.sin(t * 2.4 + phase);
    const syScale = (1 + bob * 0.011) * (opts.sy ?? 1);
    const sxScale = (1 - bob * 0.005) * (opts.sx ?? 1);
    const dx = opts.dx || 0;
    const dy = opts.dy || 0;
    const rot = opts.rot || 0;

    // Ground contact shadow (shrinks slightly when airborne during lunge jump)
    if (!opts.noShadow) {
      c.save();
      const airK = clamp(1 + dy / 90, 0.55, 1);
      c.fillStyle = `rgba(4,6,20,${(0.34 * airK).toFixed(2)})`;
      const rx = (meta.lying ? w * 0.42 : Math.max(16, Math.min(w * 0.34, h * (meta.frames ? 0.16 : 0.44)))) * airK;
      const ry = (meta.lying ? 6.5 : 4.5) * airK;
      c.beginPath();
      c.ellipse(sx + dx, sy - (meta.lying ? 4 : 0), rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    const amb = opts.ambient; // [colorHex, alpha]
    const flash = opts.flash; // [colorHex, alpha] e.g. white/red hit flash
    if ((amb && amb[1] > 0.01) || (flash && flash[1] > 0.01)) {
      const bw = img.width + 8, bh = img.height + 8; // device pixels
      if (buf.width < bw || buf.height < bh) {
        buf.width = Math.max(buf.width, bw);
        buf.height = Math.max(buf.height, bh);
      }
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, buf.width, buf.height);
      bctx.drawImage(img, 4, 4);
      bctx.globalCompositeOperation = 'source-atop';
      if (amb && amb[1] > 0.01) {
        bctx.fillStyle = amb[0];
        bctx.globalAlpha = amb[1];
        bctx.fillRect(0, 0, bw, bh);
      }
      if (flash && flash[1] > 0.01) {
        bctx.fillStyle = flash[0];
        bctx.globalAlpha = flash[1];
        bctx.fillRect(0, 0, bw, bh);
      }
      bctx.globalCompositeOperation = 'source-over';
      bctx.globalAlpha = 1;

      c.save();
      if (opts.clipBottomY != null) {
        c.beginPath(); c.rect(-10000, -10000, 20000, opts.clipBottomY + 10000); c.clip();
      }
      c.translate(sx + dx, sy + dy);
      if (rot) c.rotate(rot);
      c.scale(face * sxScale, syScale);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(buf, 0, 0, bw, bh, -w / 2 - 4 / k, -h - 4 / k, bw / k, bh / k);
      c.restore();
      return;
    }

    c.save();
    if (opts.clipBottomY != null) {
      c.beginPath(); c.rect(-10000, -10000, 20000, opts.clipBottomY + 10000); c.clip();
    }
    c.translate(sx + dx, sy + dy);
    if (rot) c.rotate(rot);
    c.scale(face * sxScale, syScale);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, -w / 2, -h, w, h);
    c.restore();
  }

  // Frame 0 is the non-combat stance. Keep actor movement, facing and flash in drawSprite.
  function drawFighter(c, actor, x, y, t, pose) {
    const id = actor.id === 'prison_brawler' ? 'npc_brawler'
      : actor.id === 'enemy_collector' ? 'npc_collector' : 'npc_' + actor.id;
    let frame = 1;
    if (actor.state === 'windup') frame = 2;
    else if (actor.state === 'attack') frame = 3;
    else if (actor.state === 'chase') {
      const step = Math.sin(t * 13 + actor.idx);
      frame = step > 0.35 ? 4 : step < -0.35 ? 5 : 1;
    }
    drawSprite(c, id, x, y, null, actor.face, { ...pose, t, frame });
  }

  // Push indoor room staff into drawRoom's Y-sorted floor item queue so counters cleanly occlude legs
  function drawRoomNPCs(c, RM, p, st, items) {
    const list = ROOM_NPCS[RM.id];
    if (!list || !list.length) return;
    const amb = RM.lampCol ? [RM.lampCol, 0.04] : null;
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      const meta = META[n.id] || { h: 180 };
      items.push({
        y: n.y,
        draw: () => {
          const q = p(n.x, n.y);
          const sc = q[2];
          const clipBottomY = n.clipY != null ? p(n.x, n.clipY, 12)[1] : null;
          drawSprite(c, n.id, q[0], q[1], meta.h * sc, n.face, {
            t: st.t || 0,
            phase: i * 1.7 + n.x * 0.01,
            ambient: amb,
            noShadow: n.clipY != null,
            clipBottomY,
          });
        },
      });
    }
  }

  // Compute live world position of an ambient zone entity (gentle patrol or alert turn toward player)
  function evalZoneEntity(e, i, now, playerX) {
    const patrolOff = e.patrol ? Math.sin(now * e.spd + i * 2.1) * e.patrol : 0;
    const wx = e.x + patrolOff;
    let face = e.face || 1;
    if (!e.noTurn && Math.abs(playerX - wx) < 340) {
      face = playerX >= wx ? 1 : -1;
    } else if (e.patrol) {
      face = Math.cos(now * e.spd + i * 2.1) >= 0 ? 1 : -1;
    }
    return { wx, wy: e.y, face };
  }

  // Draw ambient outdoor/underground/mountain NPCs & enemy sprites depth-sorted against the player
  function drawAreaEntities(c, areaId, cam, P, now, playerX, playerY, layer, minutes = 720) {
    const list = ZONE_SPAWNS[areaId];
    if (!list || !list.length) return;
    const hour = minutes / 60;
    const night = hour < 5 || hour >= 20;
    const ambA = P && P.near ? Math.min(0.28, P.near[1] * 0.78) : 0;
    const amb = P && P.near && ambA > 0.01 ? [P.near[0], ambA] : null;

    const toDraw = [];
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (Entities.combatOverride && !e.isNpc) continue;
      if (e.nightOnly && !night) continue;
      if (e.dayOnly && night) continue;
      if (e.openBld && typeof AREAS !== 'undefined' && typeof isOpen === 'function') {
        const bld = AREAS[areaId]?.buildings?.find(b => b.id === e.openBld);
        if (bld && !isOpen(bld, hour)) continue;
      }
      const isBack = e.y <= playerY;
      if ((layer === 'back' && !isBack) || (layer === 'front' && isBack)) continue;
      const pos = evalZoneEntity(e, i, now, playerX);
      const sx = typeof scr === 'function' ? scr(pos.wx, cam) : (pos.wx - cam);
      if (sx < -220 || sx > W + 220) continue;
      toDraw.push({ e, i, sx, sy: pos.wy, face: pos.face });
    }
    toDraw.sort((a, b) => a.sy - b.sy);
    for (const d of toDraw) {
      const meta = META[d.e.id] || { h: 156 };
      drawSprite(c, d.e.id, d.sx, d.sy, meta.h, d.face, {
        t: now,
        phase: d.i * 1.9,
        ambient: amb,
      });
    }
  }

  return {
    isReady: () => ready,
    META,
    POACH_SPRITE,
    ROOM_NPCS,
    ZONE_SPAWNS,
    combatOverride: false,
    getImage: id => IMGS[id] || null,
    drawSprite,
    drawFighter,
    drawRoomNPCs,
    drawAreaEntities,
  };
})();
