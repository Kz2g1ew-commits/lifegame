'use strict';
// ================= 동반자(반려동물: 고양이·사냥개·비둘기) 실시간 팔로우 & 라이벌·인연 이벤트 (companions.js) =================
// Renders live Cat / Hound / Urban Pigeon following the player outdoors,
// plus handles the 5-day Debt Collector rival ambush & weekly Childhood Friend care package.

const PET_STATE = { x: 6010, y: 616, face: 1, init: false };

function companionTick(dt) {
  const pet = G.pet || (hasTrait('pet_cat') ? 'pet_cat' : hasTrait('pet_hound') ? 'pet_hound' : hasTrait('pet_pigeon') ? 'pet_pigeon' : null);
  if (pet) {
    const tgtX = player.x - player.face * (pet === 'pet_pigeon' ? 54 : 62);
    const tgtY = player.y + (pet === 'pet_pigeon' ? 2 : 4);
    if (!PET_STATE.init || Math.abs(PET_STATE.x - tgtX) > 480) {
      PET_STATE.x = tgtX; PET_STATE.y = tgtY; PET_STATE.face = player.face; PET_STATE.init = true;
    } else {
      const dx = tgtX - PET_STATE.x, dy = tgtY - PET_STATE.y;
      const spd = Math.min(1, dt * (pet === 'pet_pigeon' ? 5.2 : 4.2));
      PET_STATE.x += dx * spd;
      PET_STATE.y += dy * spd;
      if (Math.abs(dx) > 4) PET_STATE.face = Math.sign(dx);
    }
    // Daily shiny coin-finding perk for pet_pigeon while strolling outdoors
    if (pet === 'pet_pigeon' && !G.inside && !G.driving && !G.ui && !G.fade && Math.abs(player.vx || 0) > 40) {
      if (G.pigeonFindDay !== G.day && Math.random() < dt * 0.04) {
        G.pigeonFindDay = G.day;
        const amt = (2 + Math.floor(Math.random() * 7)) * 1000;
        G.money += amt;
        say(`🐦 구구! 길들인 비둘기가 길가에서 반짝이는 잔돈 ${fmtMoney(amt)}을 물어 왔다!`, 3.5);
      }
    }
  }

  // Weekly Childhood Friend care package (comp_childhood)
  if (hasTrait('comp_childhood') && !G.ui && !G.fade) {
    const wk = Math.floor((G.day - 1) / 7);
    if ((G.lastFriendWk ?? -1) < wk && G.day >= 2) {
      G.lastFriendWk = wk;
      G.money += 50000;
      addItem('gimbap'); addItem('drink');
      addStress(-6);
      say('💌 소꿉친구가 응원 도시락(김밥·음료)과 용돈 ₩50,000을 보내 줬다! (스트레스 -6)', 4.5);
    }
  }

  // 5-Day Debt Collector Rival ambush in town (comp_collector)
  if (hasTrait('comp_collector') && AREA.id === 'town' && !G.inside && !G.driving && !G.transit && !G.ui && !G.fade) {
    const nextCol = G.nextCollectorDay || 5;
    const colActive = typeof Combat !== 'undefined' && Combat.getActors && Combat.getActors().some(a => a.id === 'enemy_collector' && a.state !== 'dead');
    if (!colActive && G.day >= nextCol && G.minutes >= 10 * 60 && G.minutes <= 21 * 60) {
      choose('⚠ 험악한 채무 추심원이 앞을 가로막았다!', [
        { label: '₩120,000 합의금 주고 보낸다', sub: '싸움 없이 깔끔히 정리 (다음 추심 5일 뒤)', price: 120000, run: () => { G.nextCollectorDay = G.day + 5; say('추심원이 돈을 세더니 씩 웃고 사라졌다…', 3); } },
        { label: '👊 못 갚는다! 주먹으로 쫓아낸다 (전투)', sub: '추심원 (HP 240 · ATK 26)과 즉시 교전 · 승리 시 합의금 면제!', price: 0, run: () => {
          if (typeof Combat !== 'undefined') {
            Combat.spawnActor({
              id: 'enemy_collector', x: clamp(player.x + player.face * 220, 120, WORLD_W - 120), y: 606,
              minX: Math.max(80, player.x - 900), maxX: Math.min(WORLD_W - 80, player.x + 900),
              hp: 240, bossAtk: 26, aggro: true, noRespawn: true, customName: '채무 추심원',
              customDraw: Entities.drawFighter,
              customSpec: { hp: 240, atk: 26, armor: 8, speed: 168, aggro: 900, range: 94, windup: 0.34, attackDur: 0.30, cd: 0.92, lunge: 78, hostile: true, boss: true, cause: 'melee' },
              onKill: () => { G.nextCollectorDay = G.day + 5; addStress(-6); say('채무 추심원을 때려눕혀 쫓아냈다! 당분간 못 올 거다.', 4); },
            });
          }
          say('추심원이 주먹을 휘두른다! 도망치면 다시 찾아온다 — 회피(V)와 공격(F)으로 쫓아내자!', 3.5);
        } },
      ], { noCancel: true });
    }
  }
}

function drawCompanion(c, cam) {
  const pet = G.pet || (hasTrait('pet_cat') ? 'pet_cat' : hasTrait('pet_hound') ? 'pet_hound' : hasTrait('pet_pigeon') ? 'pet_pigeon' : null);
  if (!pet || G.inside || G.driving || G.transit || AREA.id === 'deepsea' || AREA.id === 'ringarena') return;
  const sx = typeof scr === 'function' ? scr(PET_STATE.x, cam) : (PET_STATE.x - cam);
  if (sx < -80 || sx > W + 80) return;
  const sy = PET_STATE.y;
  const f = PET_STATE.face || 1;
  const moving = Math.abs(player.x - PET_STATE.x) > 74;
  const hop = moving ? Math.abs(Math.sin(now * 14)) * 5 : Math.sin(now * 3.2) * 1.2;

  c.save();
  const stride = moving ? Math.sin(now * 14) * 5.5 : 0;
  if (pet === 'pet_cat') {
    E(c, sx, sy + 2, 16, 4.2, 'rgba(0,0,0,0.26)');
    c.translate(sx, sy - hop * 0.45);
    c.scale(f, 1);
    // Tapered curled ginger tail
    const tw = Math.sin(now * 4.8) * 4;
    c.fillStyle = '#d49044';
    c.beginPath();
    c.moveTo(-12, -16); c.quadraticCurveTo(-24, -24 + tw, -19, -36 + tw * 0.5);
    c.quadraticCurveTo(-17, -37 + tw * 0.5, -16, -34 + tw * 0.5);
    c.quadraticCurveTo(-19, -24 + tw, -11, -13); c.closePath(); c.fill();
    // Far diagonal leg pair (darker)
    PG(c, [-9, -14, -5, -14, -6 - stride, 0, -9.5 - stride, 0], '#b47634');
    PG(c, [5, -14, 9, -14, 8 + stride, 0, 4.5 + stride, 0], '#b47634');
    // Fluid arched-back feline body silhouette + cream chest bib & tabby stripes
    c.fillStyle = '#e4a456';
    c.beginPath();
    c.moveTo(-15, -13); c.bezierCurveTo(-16, -24, -2, -26, 11, -21);
    c.quadraticCurveTo(16, -15, 12, -9); c.quadraticCurveTo(-2, -8, -15, -13); c.closePath(); c.fill();
    E(c, 10, -14, 5.2, 5.5, '#f6e7cc'); // cream chest bib
    for (const tx of [-7, -2, 3]) PG(c, [tx - 2, -23, tx + 2, -23, tx, -16], '#b87634'); // ginger tabby stripes
    // Near diagonal leg pair
    PG(c, [-12, -14, -8, -14, -9 + stride, 0, -12.5 + stride, 0], '#d8964a');
    PG(c, [7, -14, 11, -14, 10 - stride, 0, 6.5 - stride, 0], '#d8964a');
    // Head, ears w/ pink inner ear, cream muzzle & bright eye highlight
    PG(c, [6, -30, 9.5, -40, 14, -31], '#c8843e');
    E(c, 13, -24, 9.5, 8.2, '#e8ae62');
    PG(c, [13, -30, 17.5, -40, 20.5, -30], '#d8964a'); PG(c, [15, -31, 17.3, -37.5, 19, -31], '#f0b8b4');
    E(c, 19, -22, 4.2, 3.2, '#f6e7cc'); E(c, 21.8, -23, 1.3, 1.0, '#d88284'); // muzzle & pink nose
    E(c, 17, -25, 1.9, 2.2, '#1c1814'); E(c, 17.6, -25.8, 0.7, 0.7, '#ffffff');
  } else if (pet === 'pet_hound') {
    E(c, sx, sy + 2, 24, 5.2, 'rgba(0,0,0,0.28)');
    c.translate(sx, sy - hop * 0.4);
    c.scale(f, 1);
    // Wagging tapered hound tail
    const tw = Math.sin(now * 9.5) * 4.5;
    PG(c, [-19, -25, -32, -35 + tw, -30, -32 + tw, -18, -22], '#8a5d38');
    // Far angled legs (darker, hock-jointed hind leg)
    c.strokeStyle = '#754d2c'; c.lineWidth = 4.4; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-14, -19); c.lineTo(-19 - stride * 0.5, -9); c.lineTo(-15 - stride, 0);
    c.moveTo(10, -19); c.lineTo(12 + stride, 0); c.stroke();
    // Deep-chested tucked-waist athletic hunting hound body
    c.fillStyle = '#a47448';
    c.beginPath();
    c.moveTo(-22, -24); c.bezierCurveTo(-18, -34, 4, -35, 17, -30);
    c.quadraticCurveTo(22, -21, 14, -14); c.quadraticCurveTo(2, -14, -6, -18);
    c.quadraticCurveTo(-16, -16, -22, -24); c.closePath(); c.fill();
    // Sunlit shoulder & cream chest accent
    PG(c, [-16, -30, 12, -32, 8, -25, -14, -25], '#ba8758');
    E(c, 15, -22, 5.5, 6.5, '#dec09c');
    // Near angled legs
    c.strokeStyle = '#92643c'; c.lineWidth = 4.8;
    c.beginPath();
    c.moveTo(-17, -20); c.lineTo(-22 + stride * 0.5, -9); c.lineTo(-18 + stride, 0);
    c.moveTo(13, -19); c.lineTo(15 - stride, 0); c.stroke();
    // Neck collar hugging neck contour + sculpted hound head, floppy ear & dark nose
    c.strokeStyle = '#c8423a'; c.lineWidth = 4; c.beginPath(); c.moveTo(12, -31); c.quadraticCurveTo(16, -26, 21, -27); c.stroke();
    E(c, 21, -35, 10.5, 8.8, '#b48254');
    PG(c, [26, -37, 36, -34, 35, -28, 25, -29], '#d6b28c'); // hound snout
    E(c, 35.5, -33.5, 2.2, 1.8, '#1e1816'); // nose tip
    c.fillStyle = '#684024'; // floppy ear
    c.beginPath(); c.moveTo(14, -37); c.quadraticCurveTo(10, -24, 17, -22); c.quadraticCurveTo(21, -28, 19, -36); c.closePath(); c.fill();
    E(c, 24.5, -36.5, 1.8, 2, '#1c1816'); E(c, 25, -37.2, 0.7, 0.7, '#ffffff');
  } else if (pet === 'pet_pigeon') {
    // Charming 2010s Korean urban rock pigeon: waddles & bobs head when nearby, flaps wings smoothly when catching up!
    const dist = Math.abs(player.x - PET_STATE.x);
    const flying = dist > 96;
    const lift = flying ? 26 + Math.sin(now * 10) * 5 : 0;
    const headBob = flying ? 0 : (moving ? Math.sin(now * 16) * 2.5 : Math.sin(now * 3.5) * 0.8);
    E(c, sx, sy + 2, flying ? 10 : 12, 3.2, flying ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.24)');
    c.translate(sx, sy - lift);
    c.scale(f, 1);
    if (!flying) {
      // Pink-orange pigeon legs alternating step
      c.strokeStyle = '#cf6d62'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-2, -9); c.lineTo(-3 + stride * 0.55, 0);
      c.moveTo(3, -9); c.lineTo(3 - stride * 0.55, 0); c.stroke();
    }
    // Tail feathers
    PG(c, [-10, -14, -22, -10, -20, -6, -8, -10], '#4e5866');
    // Plump blue-grey pigeon body
    c.fillStyle = '#8b96a6';
    c.beginPath();
    c.moveTo(-12, -14); c.bezierCurveTo(-10, -23, 6, -24, 12, -16);
    c.quadraticCurveTo(12, -8, -4, -8); c.quadraticCurveTo(-12, -9, -12, -14); c.closePath(); c.fill();
    // Folded or flapping wing with twin dark rock-pigeon wing bars
    if (flying) {
      const fl = Math.sin(now * 26) * 14;
      PG(c, [-2, -17, -14, -28 + fl, 6, -26 + fl, 8, -16], '#6d7888');
      PG(c, [-2, -17, -10, -24 + fl, 4, -22 + fl, 6, -16], '#9faab8');
    } else {
      E(c, -2, -14, 9.5, 5.2, '#737f90');
      R(c, -8, -15, 10, 1.8, '#3f4754'); R(c, -6, -12, 9, 1.6, '#3f4754');
    }
    // Iridescent green-purple neck collar + bobbing head + tiny pale beak + bright orange-gold eye
    E(c, 9 + headBob * 0.4, -20, 4.8, 5.2, '#5a8274');
    E(c, 9 + headBob * 0.4, -18, 4.4, 2.8, '#7a5d82');
    E(c, 11 + headBob, -25, 5.8, 5.4, '#7d8898');
    PG(c, [15.5 + headBob, -26, 21 + headBob, -24.5, 15.5 + headBob, -23], '#d6c8b4'); // beak
    E(c, 13.2 + headBob, -25.8, 1.5, 1.5, '#e8963a'); E(c, 13.4 + headBob, -25.8, 0.7, 0.7, '#141418');
  }
  c.restore();
}
