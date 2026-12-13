'use strict';
// ================= 들녘 한우농장 소여물 배급 알바 (farmbarn.js) =================
// Distinct from csite's heavy linear hauling: fast-paced multi-stall triage!
// 5 Hanwoo stalls dynamically request 🌾 건초 (hay), 🌽 배합사료 (grain), or 💧 물 (water).
// Delivering the matching feed before the hunger timer runs out builds a Combo Multiplier (x1.0 -> x1.6)!

const BARN_FEEDS = {
  hay:   { name: '건초(짚)', icon: '🌾', col: '#d8b454', base: 16500, sta: 2 },
  grain: { name: '배합사료', icon: '🌽', col: '#c87e42', base: 18500, sta: 2 },
  water: { name: '신선한 물', icon: '💧', col: '#58a8d8', base: 16000, sta: 2 },
};
const BARN_STALL_XS = [720, 1030, 1340, 1650, 1960];

function initBarnState() {
  G.barn = {
    on: true,
    carrying: null,
    combo: 0,
    bestCombo: 0,
    fed: 0,
    earned: 0,
    stalls: BARN_STALL_XS.map((x, i) => ({
      i, x,
      need: i < 2 ? ['hay', 'grain', 'water'][i % 3] : null,
      timer: i < 2 ? 22 + i * 5 : 4 + i * 3,
      maxT: 26,
      happyT: 0,
    })),
  };
}

function drawHanwooCow(c, x, y, st, tNow) {
  const chew = Math.sin(tNow * 4.5 + st.i * 1.7) * 2.2;
  const tail = Math.sin(tNow * 3.1 + st.i * 2.3) * 7;
  const happy = st.happyT > 0;
  c.save();
  // Ground contact shadow
  E(c, x + 4, y + 2, 62, 9, 'rgba(20,12,6,0.24)');

  // Far legs (darker depth plane, jointed ankle & split hoof)
  const drawLeg = (lx, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(lx - 5.5, y - 38); c.lineTo(lx + 5.5, y - 38);
    c.lineTo(lx + 3.8, y - 16); c.lineTo(lx + 4.4, y - 5); c.lineTo(lx - 3.6, y - 5); c.lineTo(lx - 4.2, y - 16);
    c.closePath(); c.fill();
    RR(c, lx - 4.2, y - 6, 8.6, 6, 1.5, '#34261e');
  };
  drawLeg(x - 28, '#8a572c');
  drawLeg(x + 20, '#8a572c');

  // Tail behind rump
  c.strokeStyle = '#9a6232'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 54, y - 68); c.quadraticCurveTo(x - 67, y - 48, x - 62 + tail, y - 31); c.stroke();
  E(c, x - 62 + tail, y - 28, 4.5, 6.5, '#583822');

  // Single organic bovine body silhouette (bony rump, subtle shoulder hump, deep rounded belly, hanging dewlap)
  c.fillStyle = '#b97b42';
  c.beginPath();
  c.moveTo(x - 56, y - 64);
  c.bezierCurveTo(x - 58, y - 82, x - 34, y - 84, x - 4, y - 82); // rump to spine
  c.quadraticCurveTo(x + 22, y - 92, x + 42, y - 78); // Hanwoo shoulder hump
  c.quadraticCurveTo(x + 54, y - 66, x + 50, y - 46); // chest & dewlap
  c.bezierCurveTo(x + 36, y - 26, x - 18, y - 22, x - 46, y - 36); // deep belly
  c.quadraticCurveTo(x - 58, y - 46, x - 56, y - 64);
  c.closePath(); c.fill();
  // Sunlit upper-back plane & warm belly shadow
  c.fillStyle = '#cf9156';
  c.beginPath();
  c.moveTo(x - 48, y - 72); c.quadraticCurveTo(x - 8, y - 82, x + 22, y - 86);
  c.quadraticCurveTo(x + 38, y - 78, x + 32, y - 66); c.quadraticCurveTo(x - 10, y - 64, x - 48, y - 72);
  c.closePath(); c.fill();
  c.fillStyle = '#9c6434';
  c.beginPath();
  c.moveTo(x - 44, y - 38); c.quadraticCurveTo(x, y - 24, x + 44, y - 44);
  c.quadraticCurveTo(x + 4, y - 36, x - 44, y - 38); c.closePath(); c.fill();

  // Near legs (warm mid-brown, jointed)
  drawLeg(x - 42, '#a86d38');
  drawLeg(x + 32, '#a86d38');

  // Neck & head: lowered toward trough while hungry/grazing, lifted proudly when happyT > 0!
  const lift = happy ? -16 - Math.abs(Math.sin(tNow * 9)) * 4 : (st.need ? 12 : 4) + chew * 0.7;
  const hx = x + 54, hy = y - 54 + lift;
  // Dewlap & muscular neck bridge
  c.fillStyle = '#b97b42';
  c.beginPath();
  c.moveTo(x + 30, y - 80); c.quadraticCurveTo(x + 46, y - 74 + lift * 0.5, hx - 4, hy - 12);
  c.lineTo(hx - 6, hy + 12); c.quadraticCurveTo(x + 42, y - 46 + lift * 0.4, x + 34, y - 44);
  c.closePath(); c.fill();

  // Far ear (behind head) + curved pale horns
  E(c, hx - 12, hy - 11, 8.5, 4, '#945d2e');
  c.strokeStyle = '#ebe1cc'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hx - 6, hy - 14); c.quadraticCurveTo(hx - 11, hy - 25, hx - 3, hy - 27); c.stroke();
  c.beginPath(); c.moveTo(hx + 6, hy - 14); c.quadraticCurveTo(hx + 12, hy - 25, hx + 5, hy - 27); c.stroke();
  // Head & pale muzzle
  E(c, hx, hy, 19, 16, '#c6874d');
  E(c, hx + 11, hy + 6, 11.5, 9, '#e8c1a4');
  E(c, hx + 9, hy + 5, 2, 1.8, '#5a3a2c'); E(c, hx + 15, hy + 5, 2, 1.8, '#5a3a2c');
  // Near floppy ear + yellow ear tag
  E(c, hx - 14, hy - 5, 9.5, 4.6, '#b4763e');
  RR(c, hx - 19, hy - 4, 5, 4.5, 1, '#e8c040');
  // Expressive eyes
  if (happy) {
    c.strokeStyle = '#2a1e18'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(hx + 4, hy - 2, 3.4, Math.PI, 0); c.stroke();
  } else {
    E(c, hx + 4, hy - 2, 2.6, 2.9, '#241c18'); E(c, hx + 5, hy - 3, 0.9, 0.9, '#ffffff');
  }
  c.restore();
}

AREAS.barnwork = {
  id: 'barnwork', name: '들녘 한우농장 · 축사 내부', w: 2240, under: true, noCar: true,
  minWalkX: 70, maxWalkX: 2150,
  segments: [
    { id: 'barn_supply', name: '사료 창고', x0: 0, x1: 580, color: '#c89a48' },
    { id: 'barn_stalls', name: '한우 축사', x0: 580, x1: 2240, color: '#9c6c3c' },
  ],
  buildings: [],
  props: [
    { kind: 'barnboss', x: 95 },
    { kind: 'feed_hay', x: 220 },
    { kind: 'feed_grain', x: 355 },
    { kind: 'feed_water', x: 490 },
    ...BARN_STALL_XS.map((x, idx) => ({ kind: 'trough', x, stallIdx: idx })),
  ],
  backdrop(c, cam) {
    // Warm timber barn interior wall + high window sunbeams + exposed roof trusses
    R(c, 0, 0, W, GY, vg(c, 0, GY, [[0, '#3a2b20'], [0.55, '#4c3829'], [1, '#3b2c20']]));
    // Horizontal barn wall planks
    for (let y = 80; y < GY; y += 34) R(c, 0, y, W, 1.5, 'rgba(20,12,6,0.22)');
    // Vertical timber support posts every 280px
    for (let u = 120; u < 2240; u += 280) {
      const sx = u - cam;
      if (sx < -40 || sx > W + 40) continue;
      R(c, sx - 12, 0, 24, GY, '#2f2117');
      R(c, sx - 12, 0, 4, GY, 'rgba(255,220,170,0.08)');
      // Clerestory barn window + warm diagonal sunlight shaft
      RR(c, sx + 56, 76, 130, 56, 4, '#f6dfb0');
      R(c, sx + 120, 76, 3, 56, '#3a2b20');
      PG(c, [sx + 56, 132, sx + 186, 132, sx + 260, GY + 24, sx + 90, GY + 24],
        vg(c, 132, GY + 24, [[0, 'rgba(255,232,175,0.16)'], [1, 'rgba(255,232,175,0)']]));
    }
    // Roof beam strip across top
    R(c, 0, 0, W, 42, '#281c14');
    // Stall dividers & cows along the rear pen!
    const stalls = (G.barn && G.barn.stalls) || [];
    for (let i = 0; i < BARN_STALL_XS.length; i++) {
      const sx = BARN_STALL_XS[i] - cam;
      if (sx < -220 || sx > W + 220) continue;
      // Stall backdrop pen (straw bedding)
      RR(c, sx - 128, GY - 156, 256, 156, 4, 'rgba(30,20,12,0.34)');
      R(c, sx - 126, GY - 16, 252, 16, '#8a6c3a'); // straw layer
      // Cow inside the stall
      const st = stalls[i] || { i, x: BARN_STALL_XS[i], need: null, timer: 10, maxT: 26, happyT: 0 };
      drawHanwooCow(c, sx - 12, GY - 14, st, now);
      // Stall number plaque
      RR(c, sx - 32, GY - 150, 64, 20, 4, '#241a12');
      T(c, `${i + 1}번 칸`, sx, GY - 139.5, 11, '#ebd4a8', 700);
      // Wooden fence rails in front of cow
      for (const ry of [GY - 96, GY - 64]) R(c, sx - 128, ry, 256, 6, '#7a5838');
      R(c, sx - 128, GY - 122, 10, 122, '#68482c');
      R(c, sx + 118, GY - 122, 10, 122, '#68482c');
    }
  },
  ground(c, cam) {
    // Packed concrete + scattered straw along the barn feeding corridor
    R(c, 0, GY, W, H - GY, vg(c, GY, H, [[0, '#786e62'], [0.4, '#62594e'], [1, '#443d36']]));
    R(c, 0, GY + 24, W, 3, 'rgba(255,255,255,0.08)');
    for (let k = 0; k < 120; k++) {
      const x = hash01(k + 801) * 2240 - cam;
      if (x < -20 || x > W + 20) continue;
      const y = GY + 10 + hash01(k + 811) * 140;
      R(c, x, y, 10 + hash01(k + 821) * 12, 2, 'rgba(214,178,94,0.45)');
    }
  },
};

PROP_ART.barnboss = (c, x) => {
  Entities.drawSprite(c, 'npc_farmer', x, GY, null, 1, { t: now });
  RR(c, x - 44, GY - 184, 88, 22, 5, '#241a12');
  T(c, '정산 · 퇴근', x, GY - 172.5, 11, '#f0d898', 700);
};
PROP_ART.feed_hay = (c, x) => {
  // Golden stacked hay bales with cinched twine grooves & protruding straw wisps
  E(c, x, GY + 2, 46, 5, 'rgba(0,0,0,0.22)');
  for (const [dx, dy] of [[-22, 0], [18, 0], [-2, -26]]) {
    const bx = x + dx, by = GY - 28 + dy;
    RR(c, bx - 22, by, 44, 28, 5, '#cfa548');
    R(c, bx - 20, by + 1, 40, 8, '#dfc066'); // sunlit top
    R(c, bx - 22, by + 19, 44, 7, '#a8822e'); // underside shade
    // Cinched twine cords with slight indent notches
    for (const tx of [-9, 9]) { R(c, bx + tx - 1, by, 2.4, 28, '#7a5226'); E(c, bx + tx, by, 2.5, 1.5, '#523418'); }
    // Protruding straw tufts
    c.strokeStyle = '#e6c86e'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(bx - 21, by + 8); c.lineTo(bx - 27, by + 5); c.moveTo(bx - 21, by + 15); c.lineTo(bx - 26, by + 17);
    c.moveTo(bx + 21, by + 10); c.lineTo(bx + 27, by + 8); c.stroke();
  }
  RR(c, x - 34, GY - 82, 68, 20, 5, '#1e2432');
  T(c, '🌾 건초', x, GY - 71.5, 11, '#f2d884', 700);
};
PROP_ART.feed_grain = (c, x) => {
  // Plump burlap grain sacks with cinched tied necks, drooping lower bellies & printed emblem
  E(c, x, GY + 2, 40, 5, 'rgba(0,0,0,0.22)');
  for (const [dx, dy] of [[-18, 0], [16, 0], [-1, -24]]) {
    const bx = x + dx, by = GY + dy;
    c.fillStyle = '#b4723b';
    c.beginPath();
    c.moveTo(bx - 12, by - 32); c.quadraticCurveTo(bx - 21, by - 14, bx - 17, by);
    c.lineTo(bx + 17, by); c.quadraticCurveTo(bx + 21, by - 14, bx + 12, by - 32); c.closePath(); c.fill();
    // Tied burlap neck flare & twine ring
    PG(c, [bx - 9, by - 38, bx + 9, by - 38, bx + 5, by - 31, bx - 5, by - 31], '#c8884e');
    R(c, bx - 7, by - 33, 14, 2.5, '#6a4222');
    // Cream printed feed label patch
    RR(c, bx - 11, by - 22, 22, 11, 2, '#eee0be');
    R(c, bx - 8, by - 18, 16, 2, '#9a582c'); R(c, bx - 6, by - 14, 12, 1.5, '#7a7260');
  }
  RR(c, x - 38, GY - 88, 76, 20, 5, '#1e2432');
  T(c, '🌽 배합사료', x, GY - 77.5, 11, '#f0aa68', 700);
};
PROP_ART.feed_water = (c, x) => {
  // Open-top blue farm water tank with rippling surface + galvanized metal bucket beside it
  E(c, x + 4, GY + 2, 40, 5, 'rgba(0,0,0,0.22)');
  RR(c, x - 28, GY - 54, 52, 54, 6, '#346e9e');
  R(c, x - 26, GY - 54, 16, 54, '#4786ba'); // sunlit cylinder side
  R(c, x - 28, GY - 38, 52, 3, '#26537a'); R(c, x - 28, GY - 18, 52, 3, '#26537a'); // rib bands
  E(c, x - 2, GY - 54, 26, 6.5, '#255278'); E(c, x - 2, GY - 54, 22, 4.5, '#6ec8ee'); // water rim & surface
  E(c, x - 6, GY - 54.5, 10, 1.8, 'rgba(255,255,255,0.45)');
  // Galvanized farm water bucket beside tank
  PG(c, [x + 22, GY - 24, x + 40, GY - 24, x + 37, GY, x + 25, GY], '#8f9aa6');
  PG(c, [x + 22, GY - 24, x + 30, GY - 24, x + 29, GY, x + 25, GY], '#b2bcc8');
  E(c, x + 31, GY - 24, 9, 2.5, '#5caee0');
  c.strokeStyle = '#5a626e'; c.lineWidth = 1.6; c.beginPath(); c.arc(x + 31, GY - 24, 9, Math.PI, 0); c.stroke();
  RR(c, x - 34, GY - 86, 68, 20, 5, '#1e2432');
  T(c, '💧 물통', x, GY - 75.5, 11, '#7cd4f8', 700);
};
PROP_ART.trough = (c, x, p) => {
  const st = G.barn && G.barn.stalls && G.barn.stalls[p.stallIdx];
  // Tapered trapezoidal timber feed trough on sturdy corner legs + visual contents by lastFeed!
  E(c, x, GY + 2, 50, 5, 'rgba(0,0,0,0.24)');
  R(c, x - 42, GY - 10, 7, 10, '#4a321e'); R(c, x + 35, GY - 10, 7, 10, '#4a321e'); // trough legs
  PG(c, [x - 50, GY - 28, x + 50, GY - 28, x + 44, GY - 6, x - 44, GY - 6], '#6b4a2e');
  PG(c, [x - 50, GY - 28, x + 50, GY - 28, x + 48, GY - 22, x - 48, GY - 22], '#8c6540'); // top rim
  PG(c, [x - 42, GY - 24, x + 42, GY - 24, x + 38, GY - 15, x - 38, GY - 15], '#362416'); // inner cavity
  if (st && st.happyT > 0) {
    const lf = st.lastFeed || 'hay';
    if (lf === 'water') {
      E(c, x, GY - 21, 36, 4.5, '#58b4e2'); E(c, x - 10, GY - 22, 12, 1.5, 'rgba(255,255,255,0.45)');
    } else if (lf === 'grain') {
      E(c, x, GY - 22, 34, 6.5, '#c87e40'); E(c, x - 8, GY - 24, 14, 4, '#de9856');
    } else {
      E(c, x, GY - 22, 36, 7, '#d8b24c'); E(c, x + 6, GY - 25, 18, 4.5, '#ecd072');
    }
  }

  // Floating live feed-need bubble + urgency timer bar!
  if (st && st.need) {
    const F = BARN_FEEDS[st.need];
    const frac = clamp(st.timer / st.maxT, 0, 1);
    const by = GY - 196 + Math.sin(now * 5 + p.stallIdx) * 3;
    const bw = 114, bh = 40;
    RR(c, x - bw / 2, by, bw, bh, 8, 'rgba(20,25,36,0.92)');
    c.strokeStyle = frac < 0.3 ? '#e85a4a' : F.col;
    c.lineWidth = frac < 0.3 ? 2 : 1.4;
    c.beginPath(); c.roundRect(x - bw / 2 + 0.5, by + 0.5, bw - 1, bh - 1, 8); c.stroke();
    T(c, `${F.icon} ${F.name}`, x, by + 15, 12, '#eef4fc', 700);
    // Patience progress bar
    RR(c, x - bw / 2 + 10, by + 27, bw - 20, 6, 3, 'rgba(255,255,255,0.14)');
    RR(c, x - bw / 2 + 10, by + 27, Math.max(4, (bw - 20) * frac), 6, 3, frac > 0.5 ? '#6ec898' : frac > 0.25 ? '#f0be58' : '#e85a4a');
  } else if (st && st.happyT > 0) {
    T(c, '✓ 배부름!', x, GY - 178, 12, '#86e2a8', 700);
  }
};
Object.assign(PROP_REACH, { barnboss: 75, feed_hay: 70, feed_grain: 70, feed_water: 70, trough: 76 });

function pickupBarnFeed(kind) {
  if (!G.barn || !G.barn.on) return;
  const F = BARN_FEEDS[kind];
  if (G.barn.carrying === kind) { G.barn.carrying = null; return say(`${F.name}을(를) 내려놓았다.`, 1.5); }
  G.barn.carrying = kind;
  say(`${F.icon} ${F.name}을(를) 챙겼다! 원하는 소 여물통으로 가져가자.`, 2);
}

function deliverBarnFeed(stallIdx) {
  if (!G.barn || !G.barn.on) return;
  const st = G.barn.stalls[stallIdx];
  const held = G.barn.carrying;
  if (!held) return say('왼쪽 창고에서 🌾 건초 · 🌽 배합사료 · 💧 물을 먼저 챙겨 오자!', 2.2);
  if (!st || !st.need) return say('이 칸 소는 아직 배가 부르다. 요구가 뜬 칸에 넣어 주자!', 2);
  if (G.sta < 4) return say('숨이 너무 차다. 잠깐 숨을 돌리자.', 2);

  G.barn.carrying = null;
  G.sta = Math.max(0, G.sta - 4);
  G.minutes += 6;
  addStress(1.8);

  if (held === st.need) {
    G.barn.combo++;
    G.barn.bestCombo = Math.max(G.barn.bestCombo, G.barn.combo);
    G.barn.fed++;
    const comboMul = Math.min(1.6, 1 + (G.barn.combo - 1) * 0.10);
    const analogMul = (typeof hasTrait === 'function' && hasTrait('vow_analog') ? 1.12 : 1) * (typeof hasTrait === 'function' && hasTrait('pk_farmer') ? 1.20 : 1);
    const restPay = typeof restedInfo === 'function' ? restedInfo().payMul : 1;
    const pay = round500(BARN_FEEDS[held].base * comboMul * statMul(['dex', 'con']) * skillMul('carry') * analogMul * restPay);
    G.barn.earned += pay;
    st.need = null;
    st.lastFeed = held;
    st.happyT = 3.5;
    st.timer = 4.5 + Math.random() * 4.0;
    const ups = [['carry', gainSkill('carry', 0.8)], ['dex', train('dex', 0.22)], ['con', train('con', 0.16)]];
    say(`${stallIdx + 1}번 칸 배급 성공! +${fmtMoney(pay)} (${G.barn.combo}연속 ×${comboMul.toFixed(1)})${upText(ups)}`, 2.8);
  } else {
    G.barn.combo = 0;
    say(`음메~! ${stallIdx + 1}번 칸은 ${BARN_FEEDS[st.need].name}을(를) 원한다! (콤보 초기화)`, 3);
  }
}

function finishBarnWork(reason = '축사 소여물 알바를 마쳤다.') {
  if (!G.barn || !G.barn.on) return;
  const earned = G.barn.earned, fed = G.barn.fed, best = G.barn.bestCombo;
  G.barn.on = false; G.barn.carrying = null;
  if (G.ui && G.ui.kind === 'choice') G.ui = null;
  fade(() => {
    G.money += earned;
    goArea('farm', doorOf('farm', 'barn'), 1);
    say(`${reason} 배급 ${fed}회 (최고 ${best}콤보) · 일당 ${fmtMoney(earned)} 수령!`, 4.5);
  });
}

function barnTick(dt) {
  if (AREA.id !== 'barnwork' || !G.barn || !G.barn.on || G.fade) return;
  if (G.minutes >= 19 * 60) return finishBarnWork('저녁 7시, 축사 일과가 마감됐다.');

  const keys = ['hay', 'grain', 'water'];
  let activeCount = 0;
  for (const st of G.barn.stalls) {
    if (st.happyT > 0) st.happyT = Math.max(0, st.happyT - dt);
    if (st.need) {
      activeCount++;
      st.timer -= dt;
      if (st.timer <= 0) {
        st.need = null;
        st.timer = 4 + Math.random() * 3;
        if (G.barn.combo > 0) {
          G.barn.combo = 0;
          say(`${st.i + 1}번 칸 소가 오래 기다려 투정을 부린다! (콤보 초기화)`, 2.5);
        }
      }
    } else {
      st.timer -= dt;
    }
  }
  // Keep 2~3 stalls actively requesting feed for lively, rhythmic triage!
  for (const st of G.barn.stalls) {
    if (!st.need && st.timer <= 0 && activeCount < 3) {
      st.need = keys[(Math.random() * keys.length) | 0];
      st.maxT = 24;
      st.timer = st.maxT;
      activeCount++;
    }
  }
  if (activeCount === 0) {
    const st = G.barn.stalls[(Math.random() * G.barn.stalls.length) | 0];
    st.need = keys[(Math.random() * keys.length) | 0];
    st.maxT = 24; st.timer = 24;
  }
}

function drawBarnCarry(c, x, y, face) {
  if (AREA.id !== 'barnwork') return;
  const held = G.barn && G.barn.carrying;
  if (!held) return;
  c.save();
  c.translate(x + face * 18, y - 72);
  if (held === 'hay') {
    RR(c, -18, -12, 36, 22, 4, '#d8b454');
    R(c, -18, -3, 36, 2.5, '#a07828');
  } else if (held === 'grain') {
    RR(c, -15, -14, 30, 26, 7, '#b8763e');
    RR(c, -9, -6, 18, 8, 2, '#e8d8b0');
  } else {
    RR(c, -12, -10, 24, 22, 4, '#448cc0');
    R(c, -10, -8, 20, 5, '#86d8f8');
  }
  c.restore();
}

function drawBarnHUD(c) {
  if (AREA.id !== 'barnwork' || !G.barn || !G.barn.on || G.ui) return;
  const comboMul = Math.min(1.6, 1 + Math.max(0, G.barn.combo - 1) * 0.10);
  const bw = 420, bh = 46, bx = (W - bw) / 2, by = 16;
  panel(c, bx, by, bw, bh, 0.92, 12);
  const held = G.barn.carrying ? `${BARN_FEEDS[G.barn.carrying].icon} ${BARN_FEEDS[G.barn.carrying].name}` : '빈손';
  T(c, `소지: ${held}`, bx + 16, by + 23.5, 12.5, G.barn.carrying ? '#f2d884' : UIC.dim, 700, 'left');
  T(c, `콤보 ${G.barn.combo} (×${comboMul.toFixed(1)})`, bx + bw / 2, by + 23.5, 13, G.barn.combo >= 3 ? '#6ec898' : '#e8edf5', 800);
  T(c, `누적 ${fmtMoney(G.barn.earned)}`, bx + bw - 16, by + 23.5, 12.5, UIC.accent, 700, 'right');
}

PLACE_ACT.prop.barnboss = ['정산하고 축사 나가기', () => choose('한우농장 주인', [
  { label: '오늘 소여물 배급 마치기', sub: `배급 ${G.barn?.fed || 0}회 · 누적 일당 ${fmtMoney(G.barn?.earned || 0)} 정산`, price: 0, run: () => finishBarnWork() },
  { label: '계속 일하기', sub: '19:00 마감 · 콤보를 유지하면 수당이 최대 ×1.6!', price: 0, run: () => {} },
])];
PLACE_ACT.prop.feed_hay = () => [G.barn?.carrying === 'hay' ? '건초 내려놓기' : '🌾 건초(짚) 들기', () => pickupBarnFeed('hay')];
PLACE_ACT.prop.feed_grain = () => [G.barn?.carrying === 'grain' ? '배합사료 내려놓기' : '🌽 배합사료 들기', () => pickupBarnFeed('grain')];
PLACE_ACT.prop.feed_water = () => [G.barn?.carrying === 'water' ? '물통 내려놓기' : '💧 물통 들기', () => pickupBarnFeed('water')];
PLACE_ACT.prop.trough = p => {
  const st = G.barn && G.barn.stalls && G.barn.stalls[p.stallIdx];
  const label = st && st.need ? `${p.stallIdx + 1}번 칸 여물 넣기 (${BARN_FEEDS[st.need].icon} ${BARN_FEEDS[st.need].name})` : `${p.stallIdx + 1}번 칸 여물통`;
  return [label, () => deliverBarnFeed(p.stallIdx)];
};

// Wire into 들녘 한우농장 (barn) in farm!
PLACE_ACT.build.barn = () => ['들녘 한우농장 들어가기', () => {
  const h = G.minutes / 60;
  choose('들녘 한우농장 · 축사 알바', [
    { label: '소여물 배급 알바 시작 (06~19시)', sub: '5개 소 칸의 요구(건초·사료·물)를 맞춰 콤보 수당 획득! (최대 ×1.6)', price: 0, run: () => {
      if (h < 6 || h >= 19) return dialog('농장 주인', ['소밥 주는 시간은 아침 6시부터 저녁 7시까지야. 낮에 다시 와!']);
      initBarnState();
      fade(() => { goArea('barnwork', 150, 1); player.y = 606; say('축사에 들어왔다! 왼쪽 창고에서 건초·사료·물을 챙겨 요구가 뜬 소 칸에 넣어 주자!', 4.5); });
    } },
    { label: '농장 주인과 이야기', sub: '축사 안내', price: 0, run: () => dialog('농장 주인', ['한우 마흔 마리 돌보다 보면 하루가 휙 가요. 아침저녁 사료에 물까지.', '공사장처럼 무거운 거 나르는 건 아닌데, 소들이 각자 건초·사료·물 중에 원하는 걸 제때 챙겨 줘야 보너스를 듬뿍 쳐 줘요.']) },
  ]);
}];
