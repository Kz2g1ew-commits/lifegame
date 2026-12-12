'use strict';
// Real-time 2D combat engine for Lifegame:
// - Hostile enemy AI (ranged soldier gunfire + burst bullets, charging wild boar, lunging sewer rat, swiping black bear, badger, defensive ranger & wildlife)
// - Dynamic attack motions (telegraph wind-up, muzzle flash, bullet tracer, lunge arc, claw slash, dust puffs, hit flash, damage numbers, camera shake)
// - Player melee/gun attacks + poaching loot & ranger heat integration
// - Player damage, knockback, brief i-frames, and hospital respawn via hospitalize(cause) when HP reaches 0.

const Combat = (() => {
  // Tell Entities.js that Combat owns live enemy rendering (Entities still draws peaceful NPCs!)
  if (typeof Entities !== 'undefined') Entities.combatOverride = true;

  const SPECS = {
    enemy_soldier: {
      hp: 360, atk: 24, armor: 18, unarmedMul: 0.35, kbRes: 0.65, aggro: 560, range: 440, minRange: 175, speed: 108,
      windup: 0.40, attackDur: 0.66, cd: 1.25, ranged: true, burst: 3, burstGap: 0.24,
      bulletSpd: 780, muzzleY: 0.66, muzzleX: 54, hostile: true, cause: 'gun',
    },
    enemy_ranger: {
      hp: 520, atk: 34, armor: 20, unarmedMul: 0.40, kbRes: 0.72,
      aggro: 460, range: 98, speed: 182,
      windup: 0.28, attackDur: 0.28, cd: 0.88, lunge: 88, jumpH: 8,
      hostile: false, cause: 'ranger',
    },
    enemy_rat: {
      hp: 75, atk: 15, armor: 4, kbRes: 0.35, aggro: 360, range: 102, speed: 174,
      windup: 0.26, attackDur: 0.34, cd: 0.90, lunge: 112, jumpH: 28,
      hostile: true, cause: 'animal',
    },
    enemy_boar: {
      hp: 560, atk: 44, armor: 22, unarmedMul: 0.15, meleeMul: 0.75, kbRes: 0.88,
      aggro: 450, range: 260, speed: 168,
      windup: 0.40, attackDur: 0.54, cd: 1.20, charge: 390,
      hostile: true, cause: 'animal',
    },
    enemy_badger: {
      hp: 240, atk: 30, armor: 14, unarmedMul: 0.35, meleeMul: 0.85, kbRes: 0.65,
      aggro: 330, range: 96, speed: 170,
      windup: 0.26, attackDur: 0.30, cd: 0.90, lunge: 96, jumpH: 14,
      hostile: true, cause: 'animal',
    },
    enemy_bear: {
      hp: 1950, atk: 66, armor: 38, unarmedMul: 0.05, meleeMul: 0.30, lightGunMul: 0.55, kbRes: 0.96,
      aggro: 490, range: 152, speed: 148,
      windup: 0.38, attackDur: 0.42, cd: 1.10, swipe: true, lunge: 96,
      hostile: true, boss: true, cause: 'animal',
    },
    enemy_pheasant: {
      hp: 55, atk: 10, armor: 0,
      aggro: 200, range: 76, speed: 225,
      windup: 0.25, attackDur: 0.30, cd: 1.05, lunge: 64, jumpH: 24,
      hostile: false, skittish: true, cause: 'animal',
    },
    enemy_gorani: {
      hp: 130, atk: 22, armor: 8, unarmedMul: 0.72, kbRes: 0.45,
      aggro: 320, range: 94, speed: 212,
      windup: 0.26, attackDur: 0.30, cd: 0.92, lunge: 86, jumpH: 20,
      hostile: false, defensive: true, cause: 'animal',
    },
    enemy_muskdeer: {
      hp: 160, atk: 25, armor: 10, unarmedMul: 0.65, kbRes: 0.50,
      aggro: 330, range: 96, speed: 218,
      windup: 0.25, attackDur: 0.30, cd: 0.90, lunge: 88, jumpH: 22,
      hostile: false, defensive: true, cause: 'animal',
    },
  };

  let curArea = null;
  let actors = [];
  let bullets = [];
  let vfx = [];     // muzzle flashes, slash arcs, dust puffs, hit sparks
  let floats = [];  // floating damage numbers
  let hurtFlash = 0;
  let shakeT = 0;
  let shakeMag = 0;
  let playerInvuln = 0;
  let playerHurtFlash = 0;
  let combatClock = 0;
  const deadUntil = new Map(); // persists respawn cooldown across quick area re-entry

  function resetArea(areaId, minutes = 720, clearCooldowns = false) {
    if (clearCooldowns) deadUntil.clear();
    curArea = areaId;
    actors = [];
    bullets = [];
    vfx = [];
    floats = [];
    const list = (typeof Entities !== 'undefined' && Entities.ZONE_SPAWNS[areaId]) || [];
    const hour = minutes / 60;
    const night = hour < 5 || hour >= 20;

    // Dedicated wide hunting ground: sparse natural encounters (1~2 random animals spread across 11,200px)
    if (areaId === 'huntground') {
      const pool = night
        ? [['enemy_boar', 34], ['enemy_badger', 28], ['enemy_gorani', 18], ['enemy_muskdeer', 10], ['enemy_bear', 10]]
        : [['enemy_pheasant', 30], ['enemy_gorani', 32], ['enemy_boar', 22], ['enemy_badger', 12], ['enemy_muskdeer', 4]];
      const pickPool = () => {
        let r = Math.random() * pool.reduce((s, [, w]) => s + w, 0);
        for (const [id, w] of pool) if ((r -= w) <= 0) return id;
        return pool[0][0];
      };
      const count = Math.random() < 0.55 ? 1 : 2;
      const usedX = [];
      for (let i = 0; i < count; i++) {
        const id = pickPool();
        const sp = SPECS[id];
        if (!sp) continue;
        // Spread encounters generously across the 11,200px hunting ground (bear prefers deep canyon)
        let sx = id === 'enemy_bear' ? 8200 + Math.random() * 2100 : 1800 + Math.random() * 8200;
        if (usedX.some(ux => Math.abs(ux - sx) < 2600)) sx = sx > 5600 ? 2200 + Math.random() * 1800 : 7200 + Math.random() * 2400;
        usedX.push(sx);
        const cdKey = `huntground:${i}`;
        const remDead = (deadUntil.get(cdKey) || 0) - combatClock;
        const stillDead = remDead > 0;
        actors.push({
          id, idx: i, cdKey,
          homeX: sx, homeY: 586 + (i % 2) * 6, x: sx, y: 586 + (i % 2) * 6,
          face: Math.random() < 0.5 ? -1 : 1,
          patrol: id === 'enemy_bear' ? 50 : 75,
          patrolSpd: id === 'enemy_pheasant' ? 0.75 : 0.45,
          hp: stillDead ? 0 : sp.hp, maxHp: sp.hp, aggro: !!sp.hostile,
          state: stillDead ? 'dead' : 'patrol', stateT: 0, cd: 0.4 + i * 0.25,
          hitDone: false, shotsFired: 0, hitFlash: 0, recoil: 0, atkDir: -1,
          respawnT: stillDead ? remDead : 0,
        });
      }
      return;
    }

    // Quest 1: Armed plant security guards spawn during active sabotage quest!
    if (areaId === 'plant' && typeof G !== 'undefined' && G.quests && G.quests.q_plant === 'active') {
      const sp = SPECS.enemy_soldier;
      for (const [idx, sx] of [[0, 2100], [1, 3720], [2, 4960]]) {
        const cdKey = `plant:${idx}`;
        const remDead = (deadUntil.get(cdKey) || 0) - combatClock;
        const stillDead = remDead > 0;
        actors.push({
          id: 'enemy_soldier', idx, cdKey, homeX: sx, homeY: 586, x: sx, y: 586, face: -1,
          patrol: 85, patrolSpd: 0.38, hp: stillDead ? 0 : sp.hp, maxHp: sp.hp, aggro: true,
          state: stillDead ? 'dead' : 'patrol', stateT: 0, cd: 0.4 + idx * 0.25,
          hitDone: false, shotsFired: 0, hitFlash: 0, recoil: 0, atkDir: -1, respawnT: stillDead ? remDead : 0,
        });
      }
      return;
    }

    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (s.isNpc) continue;
      if (s.nightOnly && !night) continue;
      if (s.dayOnly && night) continue;
      const sp = SPECS[s.id];
      if (!sp) continue;
      const cdKey = `${areaId}:${i}`;
      const remDead = (deadUntil.get(cdKey) || 0) - combatClock;
      const stillDead = remDead > 0;
      const ratTruce = areaId === 'sewer' && s.id === 'enemy_rat' && typeof G !== 'undefined' && G.startLoc === 'st_sewer';
      actors.push({
        id: s.id,
        idx: i,
        cdKey,
        homeX: s.x,
        homeY: s.y,
        x: s.x,
        y: s.y,
        face: s.face || -1,
        patrol: s.patrol || 0,
        patrolSpd: s.spd || 0.4,
        hp: stillDead ? 0 : sp.hp,
        maxHp: sp.hp,
        aggro: ratTruce ? false : !!sp.hostile,
        state: stillDead ? 'dead' : 'patrol', // patrol | chase | windup | attack | recover | flee | dead
        stateT: 0,
        cd: 0.35 + (i % 3) * 0.25,
        hitDone: false,
        shotsFired: 0,
        hitFlash: 0,
        recoil: 0,
        atkDir: s.face || -1,
        respawnT: stillDead ? remDead : 0,
      });
    }
    // Quest 3: Giant Mutated Sewer Rat Boss guarding smuggle_crate during active q_rat!
    if (areaId === 'sewer' && typeof G !== 'undefined' && G.quests && G.quests.q_rat === 'active') {
      const sp = SPECS.enemy_rat;
      const cdKey = 'sewer:ratboss';
      const remDead = (deadUntil.get(cdKey) || 0) - combatClock;
      const stillDead = remDead > 0;
      actors.push({
        id: 'enemy_rat', idx: 98, cdKey, homeX: 6180, homeY: 590, x: 6180, y: 590, face: -1,
        patrol: 90, patrolSpd: 0.65, hp: stillDead ? 0 : 520, maxHp: 520, aggro: true,
        scale: 1.55, bossAtk: 32, bossArmor: 16, bossUnarmedMul: 0.45, bossKbRes: 0.75, customName: '거대 쥐 우두머리',
        state: stillDead ? 'dead' : 'patrol', stateT: 0, cd: 0.4,
        hitDone: false, shotsFired: 0, hitFlash: 0, recoil: 0, atkDir: -1, respawnT: stillDead ? remDead : 0,
      });
    }
    // Quest 2: Extra reinforced guard near armory during active base intel quest
    if (areaId === 'base' && typeof G !== 'undefined' && G.quests && G.quests.q_intel === 'active') {
      const sp = SPECS.enemy_soldier;
      const cdKey = 'base:cmd';
      const remDead = (deadUntil.get(cdKey) || 0) - combatClock;
      const stillDead = remDead > 0;
      actors.push({
        id: 'enemy_soldier', idx: 99, cdKey, homeX: 3920, homeY: 588, x: 3920, y: 588, face: -1,
        patrol: 70, patrolSpd: 0.42, hp: stillDead ? 0 : Math.round(sp.hp * 1.3), maxHp: Math.round(sp.hp * 1.3), aggro: true,
        state: stillDead ? 'dead' : 'patrol', stateT: 0, cd: 0.35,
        hitDone: false, shotsFired: 0, hitFlash: 0, recoil: 0, atkDir: -1, respawnT: stillDead ? remDead : 0,
      });
    }
  }

  function clearProjectiles() {
    bullets = [];
    vfx = [];
    hurtFlash = 0;
    shakeT = 0;
    playerInvuln = 0;
    playerHurtFlash = 0;
  }

  function spawnFloat(x, y, text, color = '#ff5a52', big = false) {
    floats.push({ x, y, vy: -52, text, color, t: 0, dur: 0.85, big });
  }

  function spawnDust(x, y, dir, n = 4) {
    for (let i = 0; i < n; i++) {
      vfx.push({
        kind: 'dust',
        x: x + (Math.random() - 0.5) * 18,
        y: y - 4 - Math.random() * 8,
        vx: -dir * (35 + Math.random() * 55),
        vy: -14 - Math.random() * 22,
        r: 5 + Math.random() * 6,
        t: 0, dur: 0.38 + Math.random() * 0.16,
      });
    }
  }

  function spawnSparks(x, y, dir, col = '#ffdd88', n = 6) {
    for (let i = 0; i < n; i++) {
      const ang = (Math.random() - 0.5) * 1.9 + (dir > 0 ? 0 : Math.PI);
      const spd = 90 + Math.random() * 170;
      vfx.push({
        kind: 'spark',
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        col,
        t: 0, dur: 0.24 + Math.random() * 0.12,
      });
    }
  }

  function spawnSlash(x, y, face, color = '#fff0d8', claw = false, radius = 44) {
    vfx.push({ kind: claw ? 'claw' : 'slash', x, y, face, color, radius, t: 0, dur: claw ? 0.26 : 0.20 });
  }

  function spawnMuzzle(x, y, face) {
    vfx.push({ kind: 'muzzle', x, y, face, t: 0, dur: 0.12 });
    spawnDust(x + face * 8, y + 6, -face, 2);
  }

  const WEAPON_CD = {
    unarmed: 0.42, knife: 0.34, bayonet: 0.36, longsword: 0.46, harpoon: 0.44,
    pistol: 0.42, shotgun: 0.80, rifle: 0.26, mg: 0.17, sniper: 0.96, flamethrower: 0.20,
  };
  const AMMO_FOR = {
    pistol: 'ammo_pistol', shotgun: 'ammo_shotgun', rifle: 'ammo_rifle', mg: 'ammo_rifle', sniper: 'ammo_rifle', flamethrower: 'ammo_fuel',
  };
  const specOf = a => (a && a.spec) || SPECS[a?.id] || {};
  let playerAtkCd = 0;
  let shotsSinceCheck = 0;
  let dodgePopupCd = 0;

  function grantInvuln(sec) {
    playerInvuln = Math.max(playerInvuln, sec);
  }

  function spawnDodgeEffect(x, y, dir) {
    spawnDust(x, y, -dir, 4);
  }

  function damagePlayer(rawAtk, fromX, cause, G, player, hooks) {
    if (G.fade || G.inside || G.driving || G.hp <= 0) return false;
    if (playerInvuln > 0) {
      if (player.dodgeT > 0 && dodgePopupCd <= 0) {
        dodgePopupCd = 0.35;
        spawnFloat(player.x, player.y - 152, '회피!', '#7cd8ff', true);
        spawnSparks(player.x, player.y - 84, player.face, '#7cd8ff', 6);
      }
      return false;
    }
    const def = hooks.defenceOf ? hooks.defenceOf() : 6;
    const dmg = Math.max(3, Math.round(rawAtk * (100 / (100 + def * 2.2))));
    G.hp = Math.max(0, G.hp - dmg);
    if (typeof addStress === 'function') addStress(Math.min(4, dmg * 0.08));
    G.lastDmgCause = cause || 'animal';
    playerInvuln = 0.44;
    playerHurtFlash = 0.28;
    hurtFlash = 0.45;
    shakeT = 0.22;
    shakeMag = cause === 'gun' ? 6 : 8;
    const kbDir = player.x >= fromX ? 1 : -1;
    player.x = clamp(player.x + kbDir * (cause === 'gun' ? 16 : 26), 64, WORLD_W - 64);
    spawnSparks(player.x, player.y - 84, kbDir, cause === 'gun' ? '#ff9a62' : '#ff6868', 7);
    spawnFloat(player.x, player.y - 148, `-${dmg}`, '#ff544c', dmg >= 18);
    if (G.hp <= 0) {
      clearProjectiles();
      if (curArea === 'ringarena' && typeof onSparringKO === 'function') {
        onSparringKO();
      } else if (curArea === 'deepsea' && typeof onDeepSeaKO === 'function') {
        onDeepSeaKO();
      } else if (curArea === 'prison' && typeof onPrisonKO === 'function') {
        onPrisonKO();
      } else if (curArea === 'base' && typeof sendToPrison === 'function') {
        sendToPrison('군부대 무단 침입·무장 교전', 270, 2500000);
      } else if (curArea === 'plant' && typeof sendToPrison === 'function') {
        sendToPrison('원자력발전소 시설 침입', 240, 2200000);
      } else if (G.lastDmgCause === 'police' && typeof sendToPrison === 'function') {
        const cr = G.policeCrime || 'assault';
        G.policeCrime = null;
        if (cr === 'police_kill') sendToPrison('경찰관 살상 및 특수공무집행방해', 360, 5000000);
        else if (cr === 'gun') sendToPrison('민간인 총기 난사 · 경찰 공무집행 방해', 300, 3500000);
        else sendToPrison('거리 시민 폭행 · 경찰 공무집행 방해', 210, 1800000);
      } else if (G.lastDmgCause === 'ranger' && typeof sendToPrison === 'function') {
        // Confiscate illegal poaching loot & charge poaching fine on top of obstruction arrest (so losing to rangers is never better than surrendering!)
        if (typeof POACH_LOOT !== 'undefined' && typeof takeItem === 'function' && typeof countItem === 'function') {
          const evid = Object.keys(POACH_LOOT).filter(id => countItem(id) > 0);
          const severe = evid.some(id => id === 'bear' || id === 'musk');
          const fine = Math.round(((severe ? 3000000 : 1200000) + (G.equip.weapon ? 500000 : 0)) * (typeof hasTrait === 'function' && hasTrait('wanted') ? 1.5 : 1));
          const paid = Math.min(G.money, fine); G.money -= paid;
          if (fine - paid > 0 && G.week) G.week.owed = (G.week.owed || 0) + (fine - paid);
          for (const id of evid) takeItem(id, countItem(id));
          if (typeof poachState === 'function') poachState().heat = 0;
        }
        sendToPrison('밀렵 단속 공무집행 방해', 240, 2000000);
      } else if (hooks.hospitalize) {
        hooks.hospitalize(G.lastDmgCause);
      }
    }
    return true;
  }

  function weaponClassOf(wpn) {
    if (!wpn) return 'unarmed';
    if (['shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(wpn)) return 'heavyGun';
    if (wpn === 'pistol') return 'lightGun';
    return 'melee';
  }

  function damageEnemy(a, dmg, dir, hooks, wpnClass = 'unarmed', armorScale = 1, wpnId = null) {
    if (a.state === 'dead') return;
    const meta = Entities.META[a.id];
    const sp = specOf(a);
    const luk = typeof statOf === 'function' ? statOf('luk') : 5;
    let baseUnarmed = a.bossUnarmedMul ?? sp.unarmedMul ?? 1;
    // High STR martial-arts training eases unarmed resistance on non-bear enemies (black bear stays strictly heavy-weapon only!)
    if (wpnClass === 'unarmed' && baseUnarmed < 1 && a.id !== 'enemy_bear') {
      const strNow = typeof statOf === 'function' ? statOf('str') : 6;
      if (strNow > 12) {
        const lift = Math.min(1, (strNow - 12) / 18);
        const cap = baseUnarmed <= 0.20 ? 0.55 : 0.85;
        baseUnarmed = baseUnarmed + (Math.max(baseUnarmed, cap) - baseUnarmed) * lift;
      }
    }
    let tierMul = wpnClass === 'unarmed' ? baseUnarmed
      : wpnClass === 'melee' ? (sp.meleeMul ?? 1)
      : wpnClass === 'lightGun' ? (sp.lightGunMul ?? 1) : 1;
    // Dedicated underwater harpoon bonus (+40%) against marine predators!
    if (wpnId === 'harpoon' && ['enemy_jelly', 'enemy_reef_shark', 'enemy_shark', 'enemy_abyss_shark', 'enemy_squid'].includes(a.id)) {
      tierMul *= 1.40;
    }
    // Smooth percentage armor mitigation (eliminates binary 1-damage cliffs while keeping heavy armor & penetration impactful!)
    const effArmor = (a.bossArmor ?? sp.armor ?? 0) * armorScale;
    const armMit = 100 / (100 + effArmor * 2.5);
    const raw = Math.max(1, Math.round(dmg * tierMul * armMit));
    const crit = tierMul >= 0.45 && Math.random() < Math.min(0.45, 0.05 + luk * 0.02);
    const finalDmg = crit ? Math.max(1, Math.round(raw * 1.55)) : raw;
    const resisted = wpnClass === 'unarmed' && tierMul <= 0.45;
    a.hp = Math.max(0, a.hp - finalDmg);
    a.hitFlash = 0.16;
    const kbMul = wpnClass === 'unarmed' ? 0.45 : 1.0;
    const kb = Math.round((crit ? 26 : 16) * kbMul * (1 - (a.bossKbRes ?? sp.kbRes ?? 0)));
    if (kb > 0) a.x = clamp(a.x + dir * kb, 80, WORLD_W - 80);
    spawnSparks(a.x, a.y - (meta?.h || 100) * 0.55, dir, resisted ? '#b8bcc8' : crit ? '#fff288' : '#ffe088', resisted ? 3 : crit ? 11 : 6);
    const label = resisted
      ? (sp.boss ? `중무장 필요! -${finalDmg}` : `무기 필요! -${finalDmg}`)
      : crit ? `CRIT -${finalDmg}!` : `-${finalDmg}`;
    spawnFloat(a.x, a.y - (meta?.h || 100) - 8, label, resisted ? '#d4a078' : crit ? '#ffcf48' : '#ffe680', crit || finalDmg >= 28);
    if (sp.skittish) {
      a.state = 'flee';
      a.stateT = 0;
      a.face = dir;
    } else if (sp.defensive) {
      // Cornered deer fight back aggressively! Only bolt briefly when wounded under 28% HP
      a.aggro = true;
      a.forceChase = 6.0;
      if (a.hp > 0 && a.hp < a.maxHp * 0.28 && Math.random() < 0.35) {
        a.state = 'flee'; a.stateT = 0; a.face = dir;
      } else if (a.state === 'patrol') {
        a.state = 'chase'; a.stateT = 0;
      }
    } else {
      // Taking damage from ANY range immediately aggros & chases (no out-of-range safe-spotting!)
      a.aggro = true;
      a.forceChase = 7.0;
      if (a.state === 'patrol') { a.state = 'chase'; a.stateT = 0; }
    }
    if (a.hp <= 0) {
      a.state = 'dead';
      a.stateT = 0;
      a.respawnT = a.noRespawn ? 999999 : 75;
      if (a.cdKey) deadUntil.set(a.cdKey, combatClock + 75);
      spawnDust(a.x, a.y, dir, 6);
      if (a.onKill) a.onKill(a);
      if (meta && meta.poachId && hooks.gotLoot) {
        if (meta.poachId === 'bear' && typeof G !== 'undefined' && G.statsLog) G.statsLog.bear = (G.statsLog.bear || 0) + 1;
        if (hooks.gotLoot(meta.poachId) && hooks.say) {
          const it = typeof ITEMS !== 'undefined' && ITEMS[meta.poachId];
          hooks.say(`${meta.name} 처치! ${it ? it.name : meta.poachId} 획득`, 3);
        }
        // Fair poaching heat on kill (including melee kills of protected wildlife!)
        if ((curArea === 'mount' || curArea === 'huntground') && typeof poachState === 'function') {
          const P = poachState();
          const addH = (meta.poachId === 'bear' || meta.poachId === 'musk') ? 1.5 : meta.poachId === 'boar' ? 1.0 : 0.4;
          P.heat = Math.min(10, P.heat + addH);
          if (typeof rangerCheck === 'function' && addH >= 1.0) rangerCheck(0.03);
        }
      } else if (a.id === 'enemy_rat' && typeof addItem === 'function') {
        if (a.cdKey === 'sewer:ratboss') {
          addItem('rat_boss_pelt'); addItem('bandage');
          if (hooks.say) hooks.say('거대 쥐 우두머리 처치! 거대 쥐 모피 · 응급 구급 키트 획득!', 3.5);
        } else if (Math.random() < 0.65 && addItem('rat_pelt')) {
          if (hooks.say) hooks.say('하수구 시궁쥐 처치! 시궁쥐 가죽 획득 (암시장 판매 가능)', 2.8);
        } else if (hooks.say) {
          hooks.say('하수구 시궁쥐 처치!', 2.2);
        }
      } else if (a.id === 'enemy_soldier' && typeof addItem === 'function') {
        const drops = [];
        if (Math.random() < 0.70) {
          const nAmmo = 3 + Math.floor(Math.random() * 3);
          if (addItem('ammo_rifle', nAmmo)) drops.push(`5.56mm 소총탄 ×${nAmmo}`);
        }
        const rMed = Math.random();
        if (rMed < 0.25 && addItem('ration')) drops.push('전투식량');
        else if (rMed < 0.40 && addItem('painkiller')) drops.push('강력 진통제');
        if (hooks.say) hooks.say(drops.length ? `무장 군인 제압! ${drops.join(' · ')} 노획` : '무장 군인 제압!', 3);
      } else if (a.id === 'enemy_ranger' && typeof addItem === 'function') {
        const r = Math.random();
        let drop = null;
        if (r < 0.20 && addItem('painkiller')) drop = '강력 진통제';
        else if (r < 0.35 && addItem('drink')) drop = '이온음료';
        if (hooks.say) hooks.say(drop ? `${a.customName || meta.name} 제압! ${drop} 획득` : `${a.customName || meta.name} 제압!`, 2.6);
      } else if (meta && hooks.say) {
        hooks.say(`${a.customName || meta.name} 처치!`, 2.5);
      }
    }
  }

  function playerAttack(G, player, hooks) {
    if (G.inside || G.driving || G.fade || G.ui) return false;
    if (playerAtkCd > 0) return false;
    const wpn = G.equip.weapon;
    if (wpn && (curArea === 'ringarena' || curArea === 'prison')) {
      playerAtkCd = 0.35;
      if (hooks.say) hooks.say('이 구역에서는 맨손으로만 싸울 수 있다!', 2.2);
      return false;
    }
    const wpnClass = weaponClassOf(wpn);
    const isGun = ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(wpn);
    const atk = hooks.attackOf ? hooks.attackOf() : 14;

    if (isGun && curArea === 'deepsea') {
      playerAtkCd = 0.35;
      if (hooks.say) hooks.say('바닷속에서는 총기를 발사할 수 없다! 작살이나 맨손을 사용하자.', 2.5);
      return false;
    }
    if (isGun) {
      const ammoId = AMMO_FOR[wpn];
      if (ammoId && typeof countItem === 'function' && countItem(ammoId) <= 0) {
        playerAtkCd = 0.35;
        if (hooks.say) hooks.say(`${ITEMS[ammoId]?.name || '탄약'}이 떨어졌다! (총포상이나 무기고에서 보급)`, 2.5);
        return false;
      }
      if (ammoId && typeof takeItem === 'function') takeItem(ammoId, 1);
      const cdMul = (typeof hasBuff === 'function' && hasBuff('atk') ? 0.80 : 1) * (typeof hasSynergy === 'function' && hasSynergy('syn_fixer') ? 0.85 : 1);
      playerAtkCd = (WEAPON_CD[wpn] || 0.40) * cdMul;
      const mx = player.x + player.face * 44;
      const my = player.y - 96;
      spawnMuzzle(mx, my, player.face);
      const count = wpn === 'shotgun' ? 4 : wpn === 'flamethrower' ? 3 : 1;
      for (let i = 0; i < count; i++) {
        const spread = count > 1 ? (i - (count - 1) / 2) * (wpn === 'flamethrower' ? 36 : 24) : 0;
        bullets.push({
          from: 'player',
          wpn,
          wpnClass,
          startX: mx,
          armorScale: wpn === 'sniper' ? 0.20 : wpn === 'flamethrower' ? 0.75 : wpn === 'mg' ? 0.85 : (wpn === 'rifle' || wpn === 'shotgun') ? 0.90 : 1.0,
          x: mx,
          y: my,
          yLane: player.y,
          vx: player.face * (wpn === 'flamethrower' ? 420 : wpn === 'sniper' ? 1150 : 880),
          vy: spread,
          dmg: Math.max(8, Math.round(atk / (wpn === 'shotgun' ? 2.2 : wpn === 'flamethrower' ? 3.1 : 1))),
          flame: wpn === 'flamethrower',
          hitSet: wpn === 'flamethrower' ? new Set() : null,
          life: wpn === 'flamethrower' ? 0.36 : wpn === 'shotgun' ? 0.44 : 0.72,
          t: 0,
        });
      }
      // Warning gunshot in populated civilian areas scatters nearby pedestrians!
      if (['town', 'beach', 'farm'].includes(curArea) && typeof panicCitizensNear === 'function') {
        panicCitizensNear(player.x, 420);
      }
      // Gunshot noise in 매봉산 / 깊은 사냥터 builds heat; check ranger only every 4th shot so multi-shot fights aren't spam-interrupted!
      if ((curArea === 'mount' || curArea === 'huntground') && typeof poachState === 'function') {
        const P = poachState();
        P.heat = Math.min(10, P.heat + 1.2);
        for (const a of actors) if (a.id === 'enemy_ranger' && Math.abs(a.x - player.x) < 900) a.aggro = true;
        if (++shotsSinceCheck >= 4) {
          shotsSinceCheck = 0;
          if (typeof rangerCheck === 'function') rangerCheck(0.02);
        }
      }
      return true;
    }

    // Melee strike (small stamina cost & real swing cooldown)
    const staCost = wpn === 'longsword' ? 3.5 : 2.0;
    const tiredMul = G.sta < staCost ? 0.65 : 1.0;
    G.sta = Math.max(0, G.sta - staCost);
    playerAtkCd = (WEAPON_CD[wpn || 'unarmed'] || 0.35) * (typeof hasBuff === 'function' && hasBuff('atk') ? 0.80 : 1);
    const reach = wpn === 'longsword' ? 138 : wpn === 'harpoon' ? 126 : (wpn === 'knife' || wpn === 'bayonet') ? 102 : 84;
    spawnSlash(player.x + player.face * (reach * 0.55), player.y - 84, player.face, wpn === 'longsword' || wpn === 'harpoon' ? '#dcecff' : '#fff2d8', false, wpn === 'longsword' ? 56 : wpn === 'harpoon' ? 48 : 38);
    for (const a of actors) {
      if (a.state === 'dead') continue;
      const dx = (a.x - player.x) * player.face;
      const dy = Math.abs(a.y - player.y);
      const hw = (Entities.META[a.id]?.hitboxW || 64) * 0.5;
      if (dx >= -24 && dx <= reach + hw && dy <= 52) {
        damageEnemy(a, Math.round(atk * tiredMul), player.face, hooks, wpnClass, wpn === 'longsword' ? 0.75 : wpn === 'harpoon' ? 0.85 : 1, wpn);
      }
    }
    // Melee/unarmed attacks can also hit walking street citizens (triggers panic, HP damage, knockdown & 112 Police dispatch!)
    if (typeof citizenHitByMelee === 'function') {
      citizenHitByMelee(player.x, player.y, player.face, reach, Math.round(atk * tiredMul));
    }
    return true;
  }

  function update(dt, areaId, G, player, hooks) {
    if (!G.ui && !G.fade) combatClock += dt;
    if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - dt);
    if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
    if (playerInvuln > 0) playerInvuln = Math.max(0, playerInvuln - dt);
    if (dodgePopupCd > 0) dodgePopupCd = Math.max(0, dodgePopupCd - dt);
    if (playerHurtFlash > 0) playerHurtFlash = Math.max(0, playerHurtFlash - dt);
    if (playerAtkCd > 0) playerAtkCd = Math.max(0, playerAtkCd - dt);

    if (G.inside) { clearProjectiles(); return; }
    if (curArea !== areaId) resetArea(areaId, G.minutes);

    // Pause combat ticks during dialog/menus/fade
    const paused = !!G.ui || !!G.fade;

    // Floating damage numbers & VFX always finish smoothly
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.t += dt;
      f.y += f.vy * dt;
      f.vy *= 0.92;
      if (f.t >= f.dur) floats.splice(i, 1);
    }
    for (let i = vfx.length - 1; i >= 0; i--) {
      const v = vfx[i];
      v.t += dt;
      if (v.vx) v.x += v.vx * dt;
      if (v.vy) v.y += v.vy * dt;
      if (v.t >= v.dur) vfx.splice(i, 1);
    }

    if (paused) return;

    // Update bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (!b) break;
      b.t += dt;
      b.x += b.vx * dt;
      b.y += (b.vy || 0) * dt;
      if (b.t >= b.life) { bullets.splice(i, 1); continue; }

      if (b.from === 'enemy') {
        const dx = Math.abs(b.x - player.x);
        const dy = Math.abs(b.yLane - player.y);
        if (!G.driving && dx < 28 && dy < 44) {
          damagePlayer(b.dmg, b.x - Math.sign(b.vx) * 20, b.cause || 'gun', G, player, hooks);
          if (bullets.length === 0) break; // player died -> clearProjectiles() emptied bullets
          bullets.splice(i, 1);
          continue;
        }
      } else {
        let hit = false;
        for (const a of actors) {
          if (a.state === 'dead') continue;
          if (b.hitSet && b.hitSet.has(a)) continue;
          const meta = Entities.META[a.id] || { hitboxW: 64, hitboxH: 140 };
          const dx = Math.abs(b.x - a.x);
          const dy = Math.abs(b.yLane - a.y);
          if (dx <= meta.hitboxW * 0.55 && dy <= 52) {
            let effDmg = b.dmg;
            if (b.wpn === 'shotgun' && b.startX != null) {
              const travel = Math.abs(b.x - b.startX);
              const falloff = Math.max(0.35, Math.min(1.0, 1.0 - Math.max(0, travel - 160) / 240));
              effDmg = Math.max(4, Math.round(b.dmg * falloff));
            }
            damageEnemy(a, effDmg, Math.sign(b.vx) || 1, hooks, b.wpnClass || 'lightGun', b.armorScale || 1);
            if (b.hitSet) b.hitSet.add(a);
            if (!b.flame) { hit = true; break; }
          }
        }
        if (!hit && typeof citizenHitByBullet === 'function') {
          const cit = citizenHitByBullet(b.x, b.yLane, player.x, b.dmg, b.hitSet);
          if (cit && !b.flame) hit = true;
        }
        if (hit) { bullets.splice(i, 1); continue; }
      }
    }

    // Update enemy AI actors
    for (const a of actors) {
      const sp = specOf(a);
      if (a.hitFlash > 0) a.hitFlash = Math.max(0, a.hitFlash - dt);
      if (a.recoil > 0) a.recoil = Math.max(0, a.recoil - dt * 4.5);
      if (a.cd > 0) a.cd = Math.max(0, a.cd - dt);
      if (a.forceChase > 0) a.forceChase = Math.max(0, a.forceChase - dt);

      if (a.state === 'dead') {
        if (a.noRespawn) continue;
        a.respawnT -= dt;
        if (a.respawnT <= 0 && Math.abs(player.x - a.homeX) > 700) {
          if (a.cdKey) deadUntil.delete(a.cdKey);
          const ratTruce = curArea === 'sewer' && a.id === 'enemy_rat' && typeof G !== 'undefined' && G.startLoc === 'st_sewer';
          a.x = a.homeX; a.y = a.homeY; a.hp = a.maxHp; a.state = 'patrol'; a.aggro = ratTruce ? false : !!sp.hostile;
        }
        continue;
      }

      a.stateT += dt;
      const dx = player.x - a.x;
      const dy = player.y - a.y;
      const dist = Math.hypot(dx, dy);
      const dirToP = dx >= 0 ? 1 : -1;

      if (a.id === 'enemy_ranger' && typeof poachState === 'function' && poachState().heat >= 4 && dist < sp.aggro) {
        a.aggro = true;
      }

      if (a.state === 'flee') {
        a.x = clamp(a.x + a.face * sp.speed * 1.25 * dt, 90, WORLD_W - 90);
        if (a.stateT > 2.2) { a.state = 'patrol'; a.stateT = 0; }
        continue;
      }

      if (a.state === 'patrol') {
        if (a.patrol > 0) {
          const targetX = a.homeX + Math.sin(a.stateT * a.patrolSpd + a.idx * 2.1) * a.patrol;
          const step = targetX - a.x;
          a.x += clamp(step, -sp.speed * 0.55 * dt, sp.speed * 0.55 * dt);
          if (Math.abs(step) > 2) a.face = step >= 0 ? 1 : -1;
        }
        if (a.aggro && !G.driving && dist < sp.aggro) {
          a.state = 'chase';
          a.stateT = 0;
        } else if (sp.skittish && dist < 120) {
          a.state = 'flee';
          a.stateT = 0;
          a.face = -dirToP;
        }
      } else if (a.state === 'chase') {
        const leash = sp.leash || 950;
        if (G.driving || (a.forceChase <= 0 && (dist > sp.aggro * 1.55 || Math.abs(a.x - a.homeX) > leash))) {
          a.state = 'patrol'; a.stateT = 0; continue;
        }
        a.face = dirToP;
        const absX = Math.abs(dx), absY = Math.abs(dy);

        // Align Y lane gently toward player
        if (absY > 10) a.y = clamp(a.y + Math.sign(dy) * Math.min(absY, sp.speed * 0.42 * dt), WALK_MIN, WALK_MAX);

        if (sp.ranged) {
          if (absX > sp.range) {
            a.x += dirToP * sp.speed * dt;
          } else if (absX < (sp.minRange || 140)) {
            a.x -= dirToP * sp.speed * 0.72 * dt;
          }
          if (absX <= sp.range + 20 && absY <= 44 && a.cd <= 0) {
            a.state = 'windup'; a.stateT = 0; a.atkDir = dirToP; a.shotsFired = 0; a.hitDone = false;
          }
        } else {
          if (absX > sp.range * 0.88) {
            a.x += dirToP * sp.speed * dt;
          }
          if (absX <= sp.range && absY <= 42 && a.cd <= 0) {
            a.state = 'windup'; a.stateT = 0; a.atkDir = dirToP; a.hitDone = false;
            if (sp.charge) spawnDust(a.x, a.y, a.atkDir, 4);
          }
        }
      } else if (a.state === 'windup') {
        a.face = a.atkDir;
        if (sp.charge && Math.random() < 0.25) spawnDust(a.x - a.atkDir * 28, a.y, a.atkDir, 1);
        if (a.stateT >= sp.windup) {
          a.state = 'attack';
          a.stateT = 0;
          a.hitDone = false;
          a.shotsFired = 0;
        }
      } else if (a.state === 'attack') {
        const p = clamp(a.stateT / sp.attackDur, 0, 1);

        if (sp.ranged) {
          // Fire burst of bullets from soldier's rifle barrel!
          const wantShots = Math.min(sp.burst || 1, Math.floor(a.stateT / (sp.burstGap || 0.16)) + 1);
          while (a.shotsFired < wantShots) {
            a.shotsFired++;
            const metaH = Entities.META[a.id]?.h || 162;
            const mx = a.x + a.atkDir * (sp.muzzleX || 54);
            const my = a.y - metaH * (sp.muzzleY || 0.66);
            spawnMuzzle(mx, my, a.atkDir);
            a.recoil = 1.0;
            bullets.push({
              from: 'enemy',
              cause: sp.cause || 'gun',
              x: mx,
              y: my + (Math.random() - 0.5) * 6,
              yLane: a.y,
              vx: a.atkDir * (sp.bulletSpd || 760),
              vy: (Math.random() - 0.5) * 18,
              dmg: a.bossAtk || sp.atk,
              life: 0.95,
              t: 0,
            });
          }
        } else if (sp.charge) {
          // Wild boar full-speed tusk charge!
          a.x = clamp(a.x + a.atkDir * sp.charge * dt, 80, WORLD_W - 80);
          if (Math.random() < 0.45) spawnDust(a.x - a.atkDir * 30, a.y, a.atkDir, 1);
          if (!a.hitDone && Math.abs(player.x - a.x) < 62 && Math.abs(player.y - a.y) < 44) {
            a.hitDone = true;
            spawnSlash(player.x, player.y - 68, a.atkDir, '#ffcf88', true, 46);
            damagePlayer(a.bossAtk || sp.atk, a.x, sp.cause, G, player, hooks);
          }
        } else {
          // Rat / Badger lunge bite, Bear heavy claw swipe, Ranger baton strike
          const moveSpd = (sp.lunge || 75) / sp.attackDur;
          if (p < 0.72) a.x = clamp(a.x + a.atkDir * moveSpd * dt, 80, WORLD_W - 80);
          if (!a.hitDone && p >= 0.30) {
            a.hitDone = true;
            const metaH = Entities.META[a.id]?.h || 100;
            spawnSlash(
              a.x + a.atkDir * (sp.swipe ? 62 : 42),
              a.y - Math.min(92, metaH * 0.55),
              a.atkDir,
              sp.swipe ? '#ffb258' : '#ff9888',
              true,
              sp.swipe ? 62 : 34
            );
            const hitReach = sp.swipe ? 112 : 76;
            const relX = (player.x - a.x) * a.atkDir;
            if (relX >= -28 && relX <= hitReach && Math.abs(player.y - a.y) < 46) {
              damagePlayer(a.bossAtk || sp.atk, a.x, sp.cause, G, player, hooks);
            }
          }
        }

        if (a.stateT >= sp.attackDur) {
          a.state = 'recover';
          a.stateT = 0;
          a.cd = sp.cd;
        }
      } else if (a.state === 'recover') {
        if (a.stateT >= 0.24) {
          a.state = 'chase';
          a.stateT = 0;
        }
      }
    }
  }

  // Compute dynamic sprite transform for each enemy's current combat state
  function poseOpts(a, now, amb) {
    const sp = specOf(a);
    const o = {
      t: now,
      phase: a.idx * 1.9,
      ambient: amb,
      dx: 0, dy: 0, rot: 0, sx: a.scale || 1, sy: a.scale || 1,
      flash: a.hitFlash > 0 ? ['#ffffff', Math.min(0.85, a.hitFlash * 5.2)] : null,
    };

    if (a.state === 'chase' || a.state === 'flee') {
      const w = now * (sp.ranged ? 8 : 13) + a.idx;
      o.dy = -Math.abs(Math.sin(w)) * (sp.ranged ? 4 : 9);
      o.rot = Math.sin(w) * (sp.ranged ? 0.025 : 0.055);
      o.noBob = true;
    } else if (a.state === 'windup') {
      const p = clamp(a.stateT / sp.windup, 0, 1);
      o.noBob = true;
      if (sp.ranged) {
        o.sx = 1 + p * 0.04;
        o.sy = 1 - p * 0.04;
      } else if (sp.swipe) {
        // Bear rears up tall before swiping!
        o.sy = 1 + p * 0.09;
        o.sx = 1 - p * 0.04;
        o.rot = -a.face * p * 0.11;
      } else {
        // Boar / rat / badger coils back
        o.dx = -a.face * p * 12;
        o.sx = 1 + p * 0.10;
        o.sy = 1 - p * 0.10;
        o.rot = -a.face * p * 0.09;
      }
    } else if (a.state === 'attack') {
      const p = clamp(a.stateT / sp.attackDur, 0, 1);
      o.noBob = true;
      if (sp.ranged) {
        o.dx = -a.face * a.recoil * 7;
        o.rot = -a.face * a.recoil * 0.055;
      } else if (sp.charge) {
        o.rot = a.face * 0.11;
        o.dy = -Math.abs(Math.sin(p * Math.PI * 3)) * 7;
        o.sx = 1.07; o.sy = 0.94;
      } else if (sp.swipe) {
        const s = Math.sin(p * Math.PI);
        o.rot = a.face * (0.20 * s - 0.06);
        o.dx = a.face * s * 14;
        o.sx = 1 + s * 0.08;
      } else {
        // Rat / badger leap arc!
        const arc = Math.sin(p * Math.PI);
        o.dy = -(sp.jumpH || 18) * arc;
        o.rot = a.face * (0.14 - p * 0.24);
        o.sx = 1 + arc * 0.12;
        o.sy = 1 - arc * 0.08;
      }
    }
    return o;
  }

  function draw(c, cam, P, now, playerY, layer) {
    const ambA = P && P.near ? Math.min(0.28, P.near[1] * 0.78) : 0;
    const amb = P && P.near && ambA > 0.01 ? [P.near[0], ambA] : null;

    const toDraw = [];
    for (const a of actors) {
      if (a.state === 'dead') continue;
      const isBack = a.y <= playerY;
      if ((layer === 'back' && !isBack) || (layer === 'front' && isBack)) continue;
      const sx = typeof scr === 'function' ? scr(a.x, cam) : (a.x - cam);
      if (sx < -240 || sx > W + 240) continue;
      toDraw.push({ a, sx });
    }
    toDraw.sort((u, v) => u.a.y - v.a.y);

    for (const { a, sx } of toDraw) {
      const meta = Entities.META[a.id] || { h: 156 };
      const sp = specOf(a);
      if (a.customDraw) a.customDraw(c, a, sx, a.y, now, poseOpts(a, now, amb));
      else Entities.drawSprite(c, a.id, sx, a.y, meta.h, a.face, poseOpts(a, now, amb));

      // Wind-up telegraph indicator ('!' warning + soldier barrel sight glint!)
      if (a.state === 'windup') {
        const p = clamp(a.stateT / sp.windup, 0, 1);
        const topY = a.y - meta.h - 14;
        c.save();
        c.fillStyle = sp.ranged ? '#ffcf54' : '#ff564c';
        c.font = '900 18px sans-serif';
        c.textAlign = 'center';
        c.fillText('!', sx, topY - p * 5);
        if (sp.ranged) {
          const mx = sx + a.face * (sp.muzzleX || 54);
          const my = a.y - meta.h * (sp.muzzleY || 0.66);
          const gr = 6 + Math.sin(p * Math.PI) * 10;
          const g = c.createRadialGradient(mx, my, 0, mx, my, gr);
          g.addColorStop(0, 'rgba(255,245,180,0.95)');
          g.addColorStop(0.5, 'rgba(255,90,60,0.65)');
          g.addColorStop(1, 'rgba(255,80,40,0)');
          c.fillStyle = g;
          c.beginPath(); c.arc(mx, my, gr, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }

      // Compact enemy HP bar (shown when damaged or boss aggroed)
      const isBoss = !!(sp.boss || a.bossAtk);
      if (a.hp < a.maxHp || isBoss) {
        const bw = isBoss ? 86 : 48, bh = isBoss ? 6 : 5;
        const barH = (a.id.startsWith('boxer_') || a.id === 'prison_brawler' ? 186 : meta.h) * (a.scale || 1);
        const bx = sx - bw / 2, by = a.y - barH - 10;
        if (a.customName) {
          c.save(); c.font = '700 11px sans-serif'; c.textAlign = 'center';
          c.fillStyle = '#ffd2a8'; c.fillText(a.customName, sx, by - 5); c.restore();
        }
        c.fillStyle = 'rgba(10,12,24,0.72)';
        c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        c.fillStyle = isBoss ? '#e85a4a' : '#e87a4a';
        c.fillRect(bx, by, bw * (a.hp / a.maxHp), bh);
      }
    }

    // Render projectiles, combat VFX & floating damage numbers on the front pass!
    if (layer !== 'front') return;

    // Bullets (bright core + directional tracer tail!)
    for (const b of bullets) {
      const bx = typeof scr === 'function' ? scr(b.x, cam) : (b.x - cam);
      if (bx < -80 || bx > W + 80) continue;
      const dir = Math.sign(b.vx) || 1;
      c.save();
      if (b.flame) {
        const k = 1 - b.t / b.life;
        const r = 10 + (1 - k) * 14;
        const g = c.createRadialGradient(bx, b.y, 1, bx, b.y, r);
        g.addColorStop(0, `rgba(255,240,160,${k})`);
        g.addColorStop(0.5, `rgba(255,120,40,${k * 0.8})`);
        g.addColorStop(1, 'rgba(200,40,20,0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(bx, b.y, r, 0, Math.PI * 2); c.fill();
      } else {
        const tail = dir * 34;
        const lg = c.createLinearGradient(bx, b.y, bx - tail, b.y);
        lg.addColorStop(0, b.from === 'enemy' ? 'rgba(255,248,196,0.98)' : 'rgba(220,248,255,0.98)');
        lg.addColorStop(0.35, b.from === 'enemy' ? 'rgba(255,168,64,0.78)' : 'rgba(120,210,255,0.75)');
        lg.addColorStop(1, 'rgba(255,120,40,0)');
        c.strokeStyle = lg;
        c.lineWidth = 3.5;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(bx, b.y); c.lineTo(bx - tail, b.y - (b.vy || 0) * 0.04); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(bx, b.y, 4.5, 2.2, 0, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    // Combat VFX (muzzle flashes, claw/sword slash arcs, dust puffs, hit sparks)
    for (const v of vfx) {
      const vx = typeof scr === 'function' ? scr(v.x, cam) : (v.x - cam);
      const k = 1 - v.t / v.dur;
      c.save();
      if (v.kind === 'muzzle') {
        const r = 14 + (1 - k) * 14;
        const g = c.createRadialGradient(vx, v.y, 1, vx, v.y, r);
        g.addColorStop(0, `rgba(255,255,230,${k})`);
        g.addColorStop(0.45, `rgba(255,190,72,${k * 0.85})`);
        g.addColorStop(1, 'rgba(255,100,30,0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(vx, v.y, r, 0, Math.PI * 2); c.fill();
        // Crisp 4-point flash spike
        c.fillStyle = `rgba(255,250,210,${k})`;
        c.beginPath();
        c.moveTo(vx + v.face * r * 1.4, v.y);
        c.lineTo(vx, v.y - 5 * k);
        c.lineTo(vx - v.face * 6, v.y);
        c.lineTo(vx, v.y + 5 * k);
        c.closePath(); c.fill();
      } else if (v.kind === 'slash' || v.kind === 'claw') {
        c.translate(vx, v.y);
        c.scale(v.face, 1);
        c.globalAlpha = k;
        c.strokeStyle = v.color;
        c.lineCap = 'round';
        const lines = v.kind === 'claw' ? [-10, 0, 10] : [0];
        for (const off of lines) {
          c.lineWidth = (v.kind === 'claw' ? 3.2 : 5.5) * k;
          c.beginPath();
          c.arc(-8, off, v.radius * (0.82 + (1 - k) * 0.25), -0.95, 0.85);
          c.stroke();
        }
      } else if (v.kind === 'dust') {
        c.fillStyle = `rgba(198,184,162,${(k * 0.45).toFixed(2)})`;
        c.beginPath(); c.arc(vx, v.y, v.r * (0.7 + (1 - k) * 0.8), 0, Math.PI * 2); c.fill();
      } else if (v.kind === 'spark') {
        c.fillStyle = v.col;
        c.globalAlpha = k;
        c.beginPath(); c.arc(vx, v.y, 2.8 * k + 0.8, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    // Floating damage numbers
    for (const f of floats) {
      const fx = typeof scr === 'function' ? scr(f.x, cam) : (f.x - cam);
      const k = clamp(1 - Math.max(0, (f.t - 0.35) / (f.dur - 0.35)), 0, 1);
      c.save();
      c.globalAlpha = k;
      c.font = `900 ${f.big ? 21 : 16}px sans-serif`;
      c.textAlign = 'center';
      c.fillStyle = 'rgba(10,12,24,0.82)';
      c.fillText(f.text, fx + 1.5, f.y + 1.5);
      c.fillStyle = f.color;
      c.fillText(f.text, fx, f.y);
      c.restore();
    }
  }

  // Screen-space red hurt vignette flash + active police wanted alert pill (drawn on top of world, under HUD)
  function drawOverlay(c) {
    if (hurtFlash > 0.01) {
      const a = Math.min(0.45, hurtFlash * 0.95);
      const g = c.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760);
      g.addColorStop(0, 'rgba(220,30,30,0)');
      g.addColorStop(1, `rgba(220,30,30,${a.toFixed(3)})`);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    const policeN = actors.filter(a => a.state !== 'dead' && a.id.startsWith('police_')).length;
    if (policeN > 0 && typeof G !== 'undefined' && !G.inside) {
      const blink = Math.floor(now * 5) % 2 === 0;
      const bw = 250, bh = 30, bx = W / 2 - bw / 2, by = 18;
      c.save();
      RR(c, bx, by, bw, bh, 8, 'rgba(18,22,34,0.88)');
      c.strokeStyle = blink ? 'rgba(232,76,72,0.75)' : 'rgba(84,154,238,0.75)';
      c.lineWidth = 1.4;
      c.beginPath(); c.roundRect(bx + 0.5, by + 0.5, bw - 1, bh - 1, 8); c.stroke();
      E(c, bx + 18, by + bh / 2, 4.5, 4.5, blink ? '#ef524c' : '#4a98f0');
      E(c, bx + bw - 18, by + bh / 2, 4.5, 4.5, blink ? '#4a98f0' : '#ef524c');
      T(c, `112 경찰 출동 · 수배 중 (${policeN}명)`, W / 2, by + bh / 2 + 0.5, 12, '#eef2fa', 800);
      c.restore();
    }
  }

  function shakeOffset() {
    if (shakeT <= 0.005) return [0, 0];
    const m = shakeMag * (shakeT / 0.22);
    return [(Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 1.4];
  }

  function aliveNear(x, radius = 800) {
    return actors.filter(a => a.state !== 'dead' && Math.abs(a.x - x) <= radius).length;
  }

  function inCombat() {
    if (typeof G !== 'undefined' && G.inside) return false;
    return actors.some(a => a.state !== 'dead' && (a.state === 'chase' || a.state === 'windup' || a.state === 'attack' || a.forceChase > 0));
  }

  function spawnActor(o) {
    // Never mutate global SPECS[o.id]; keep per-actor merged spec on a.spec!
    const sp = o.customSpec ? { ...(SPECS[o.id] || {}), ...o.customSpec } : (SPECS[o.id] || {});
    const startPatrol = !!o.startPatrol;
    const isAggro = !!(o.aggro || sp.hostile);
    const a = {
      id: o.id,
      spec: sp,
      x: o.x,
      homeX: o.x,
      homeY: o.y ?? 610,
      y: o.y ?? 610,
      minX: o.minX ?? Math.max(80, o.x - 420),
      maxX: o.maxX ?? Math.min(WORLD_W - 80, o.x + 420),
      patrol: o.patrol ?? 0,
      patrolSpd: o.patrolSpd ?? 0.55,
      face: o.face ?? -1,
      hp: o.hp ?? sp.hp ?? 100,
      maxHp: o.hp ?? sp.hp ?? 100,
      state: (isAggro && !startPatrol) ? 'chase' : 'patrol',
      stateT: 0,
      cd: o.cd ?? 0.6,
      aggro: isAggro,
      forceChase: (isAggro && !startPatrol) ? 999 : (o.forceChase || 0),
      hitFlash: 0,
      recoil: 0,
      shotsLeft: 0,
      shotGap: 0,
      hitDone: false,
      atkDir: -1,
      idx: actors.length + 1,
      respawnT: 0,
      scale: o.scale || 1,
      customName: o.customName || null,
      bossAtk: o.bossAtk || null,
      noRespawn: !!o.noRespawn,
      onKill: o.onKill || null,
      customDraw: o.customDraw || null,
      customSpec: o.customSpec || null,
    };
    actors.push(a);
    return a;
  }

  return {
    SPECS,
    AMMO_FOR,
    resetArea,
    clearProjectiles,
    playerAttack,
    grantInvuln,
    spawnDodgeEffect,
    spawnActor,
    spawnFloat,
    spawnSparks,
    update,
    draw,
    drawOverlay,
    shakeOffset,
    aliveNear,
    inCombat,
    canAttack: () => playerAtkCd <= 0,
    ammoFor: wpn => AMMO_FOR[wpn] || null,
    isPlayerInvuln: () => playerInvuln > 0,
    isPlayerHurt: () => playerHurtFlash > 0,
    getActors: () => actors,
    getBullets: () => bullets,
  };
})();
