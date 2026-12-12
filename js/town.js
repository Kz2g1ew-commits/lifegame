'use strict';
// 초아동: the home town. River walk, station, shopping street, housing, the overpass and a redevelopment site.
// East edge leads onto the highway (highway.js).

// Key buildings sit far apart (walking between them takes on the order of a minute), and the long stretches
// between are filled with dummy buildings (fillArea) so the town reads like a real city. Bus and taxi make
// those distances worth paying for.
AREAS.town = {
  id: 'town', name: '초아동', w: 61000, far: 'city', loop: true, // walking past the site brings you back to the river
  segments: [
    { id: 'river', name: '초아 산책로', x0: 0, x1: 5000, color: '#3a6a9a', back: 'river' },
    { id: 'station', name: '초아역 앞', x0: 5000, x1: 13000, color: '#2e8a8a', fill: 'shop' },
    { id: 'avenue', name: '초아 대로', x0: 13000, x1: 24000, color: '#5a7aa8', fill: 'office' },
    { id: 'digital', name: '초아 디지털단지', x0: 24000, x1: 29000, color: '#4a7ab8', fill: 'office' },
    { id: 'shops', name: '달빛 상점가', x0: 29000, x1: 41000, color: '#b8904a', fill: 'shop' },
    { id: 'housing', name: '햇살 주택가', x0: 41000, x1: 57000, color: '#8a6a9a', fill: 'home' },
    { id: 'under', name: '고가 아래', x0: 57000, x1: 58000, color: '#5a5a7a', back: 'overpass' },
    { id: 'site', name: '재개발 공사장', x0: 58000, x1: 61000, color: '#9a7a4a', back: 'site' },
  ],
  // x = left edge, w = width, door = entrance x, inside = room id (rooms.js), open = [from, to) hours
  buildings: [
    { id: 'station', kind: 'station', x: 5800, w: 420, name: '초아역', door: 6010 },
    { id: 'library', kind: 'library', x: 10400, w: 760, name: '초아 시립도서관', door: 10780, open: [9, 22], inside: 'library' },
    { id: 'store', kind: 'store', x: 30000, w: 460, name: '달빛 편의점', door: 30080, inside: 'store' },
    { id: 'lotto', kind: 'lotto', x: 31720, w: 240, name: '행운 복권방', door: 31840, open: [8, 23] },
    { id: 'cafe', kind: 'cafe', x: 32900, w: 340, name: '별무리 카페', door: 33070, open: [9, 21], inside: 'cafe' },
    { id: 'salon', kind: 'salon', x: 33620, w: 280, name: '초아 헤어살롱', door: 33760, open: [10, 21] },
    { id: 'burger', kind: 'burger', x: 34300, w: 420, name: '한입버거', door: 34420, open: [10, 24], inside: 'burger' },
    { id: 'gym', kind: 'gym', x: 35700, w: 520, name: '튼튼 복싱', door: 35780, open: [6, 23], inside: 'gym' },
    { id: 'casino', kind: 'casino', x: 36520, w: 360, name: '골든 슬롯 라운지', door: 36700, inside: 'casino' },
    { id: 'snack', kind: 'snack', x: 37200, w: 300, name: '골목분식', door: 37420, open: [9, 22], inside: 'snack' },
    { id: 'korean', kind: 'korean', x: 8200, w: 360, name: '들마루 식당', door: 8460, open: [7, 22], inside: 'korean' },
    { id: 'hospital', kind: 'hospital', x: 11700, w: 700, name: '초아 연합병원', door: 12180, inside: 'hospital' }, // open all night: the emergency room
    { id: 'western', kind: 'western', x: 14800, w: 400, name: '초아 키친', door: 15000, open: [11, 22], inside: 'western' },
    { id: 'dept', kind: 'dept', x: 20600, w: 900, name: '초아 백화점', door: 21050, open: [10, 21], inside: 'dept' },
    { id: 'laundry', kind: 'laundry', x: 38500, w: 240, name: '세탁소', door: 38620, open: [8, 20] },
    { id: 'games', kind: 'games', x: 25600, w: 460, name: '달빛게임즈', door: 25830, open: [9, 22], inside: 'games' }, // first tenant of the digital complex
    { id: 'kcenter', kind: 'kcenter', x: 26500, w: 860, name: '초아 지식산업센터' },
    { id: 'realty', kind: 'realty', x: 40200, w: 260, name: '초아 부동산', door: 40380, open: [9, 19] },
    { id: 'apt', kind: 'apt', x: 49000, w: 640, name: '햇살맨션', door: 49100, inside: 'home', unit: [49040, 49400] },
    { id: 'villa', kind: 'villa', x: 52200, w: 380, name: '빌라', door: 52530 },
    { id: 'm2', kind: 'metroin', x: 31200, w: 180, name: '달빛 상점가역', door: 31290, station: 1 },
    { id: 'm3', kind: 'metroin', x: 47700, w: 180, name: '햇살 주택가역', door: 47790, station: 2 },
    { id: 'dealer', kind: 'dealer', x: 17600, w: 700, name: '초아 모터스', door: 17950, open: [9, 21] },
    { id: 'siteoffice', kind: 'siteoffice', x: 58060, w: 290, name: '현장 사무소', door: 58268, open: [5, 19] },
    { id: 'frame', kind: 'frame', x: 58420, w: 600, name: '공사 중인 건물' },
    { id: 'frame2', kind: 'frame', x: 59700, w: 600, name: '공사 중인 건물' },
  ],
  // bus stop + taxi stand pairs; the stop list drives the bus/taxi menus (main.js)
  stops: [{ name: '초아역 앞', x: 5520 }, { name: '초아 대로', x: 13500 }, { name: '초아 디지털단지', x: 24500 }, { name: '달빛 상점가', x: 29400 }, { name: '햇살 주택가', x: 48500 }, { name: '고가 아래', x: 57300 }],
  props: [
    { kind: 'bench', x: 1060 }, { kind: 'bench', x: 2740 }, { kind: 'bench', x: 4420 },
    { kind: 'dgate', x: 24200 }, { kind: 'sculpt', x: 27720 }, { kind: 'bench', x: 27540 }, { kind: 'bench', x: 27900 }, { kind: 'vending', x: 28120 },
    { kind: 'vending', x: 12700 }, { kind: 'vending', x: 52800 },
    { kind: 'worklight', x: 58370 }, { kind: 'worklight', x: 60450 },
    { kind: 'onramp', x: 57430 }, // the only way onto the highway on foot (main.js PROP_ACT)
    { kind: 'market_manhole', x: 38120 }, // secret shortcut to underground black market once discovered!
    { kind: 'npc_grey', x: 6280 },
    { kind: 'npc_white', x: 20920 },
  ],
};
// generated props: stops, street lamps, street trees
(A => {
  for (const s of A.stops) A.props.push({ kind: 'bus', x: s.x - 70 }, { kind: 'taxi', x: s.x + 70 });
  const lampAt = x => { const m = A.buildings.find(b => b.kind !== 'frame' && x > b.x - 44 && x < b.x + b.w + 44); return m ? m.x - 48 : x; }; // never in front of a key building's sign, wall glow, or door
  for (let x = 220; x < 57000; x += 560) {
    const lx = lampAt(x);
    if (A.props.some(p => ['bench', 'bus', 'taxi', 'vending', 'sculpt', 'dgate'].includes(p.kind) && Math.abs(p.x - lx) < 105)) continue;
    A.props.push({ kind: 'lamp', x: lx });
  }
  const clear = x => !A.buildings.some(b => x > b.x - 60 && x < b.x + b.w + 60); // street trees never hide a key building
  for (let x = 5900; x < 57000; x += 1700 + Math.floor(hash01(x) * 900)) if (clear(x)) A.props.push({ kind: 'tree', x, side: hash01(x + 1) < 0.5 ? 1 : -1 });
})(AREAS.town);

// ---------- dummy buildings ----------
// Fill every gap inside segments marked fill: shop / office / home with a weighted mix of dummy types,
// keeping clear of key buildings and of tall props standing in front (trees, stops, vending machines).
const FILL_MIX = {
  shop: [['shopfront', 0.64], ['office', 0.13], ['walkup', 0.16], ['alley', 0.07]],
  office: [['office', 0.6], ['shopfront', 0.33], ['alley', 0.07]],
  home: [['walkup', 0.74], ['shopfront', 0.17], ['alley', 0.09]],
};
const FILL_W = { shopfront: [160, 150], office: [230, 170], walkup: [220, 120], alley: [70, 40] }; // [min, extra]
function fillArea(A, avoid) {
  const out = []; let n = 0;
  for (const s of A.segments) {
    if (!s.fill) continue;
    const solid = [...A.buildings.filter(b => b.x >= s.x0 && b.x < s.x1),
      ...A.props.filter(p => avoid.includes(p.kind) && p.x > s.x0 && p.x < s.x1).map(p => ({ x: p.x - 70, w: 140 }))].sort((a, b) => a.x - b.x);
    const edges = [s.x0 + 40, ...solid.flatMap(b => [b.x, b.x + b.w]), s.x1 - 40];
    for (let i = 0; i < edges.length; i += 2) {
      let x = Math.max(...edges.slice(0, i + 1)) + 18; const end = edges[i + 1] - 18;
      while (end - x >= Math.min(...FILL_MIX[s.fill].map(([t]) => FILL_W[t][0]))) {
        n++;
        let r = hash01(n * 7 + 3), type = 'shopfront';
        for (const [t, p] of FILL_MIX[s.fill]) { if (r < p) { type = t; break; } r -= p; }
        let [mw, ex] = FILL_W[type], w = mw + Math.floor(hash01(n * 7 + 4) * ex);
        if (w > end - x) { const fit = FILL_MIX[s.fill].find(([t]) => FILL_W[t][0] <= end - x); if (!fit) break; type = fit[0]; w = Math.min(end - x, FILL_W[type][0] + FILL_W[type][1]); } // squeeze the last one in with a type of this district
        out.push({ id: 'f' + n, kind: 'filler', type, x, w, seed: n, dummy: true });
        x += w + (type === 'alley' ? 0 : 6 + Math.floor(hash01(n * 7 + 6) * 26));
      }
    }
  }
  A.buildings.push(...out);
}

// ---------- dummy building art ----------
const FILL_COL = [['#3e4a6e', '#283252'], ['#4a3e5e', '#2c2440'], ['#3a5060', '#22343e'], ['#545068', '#34304a'], ['#5a4a52', '#382c34'], ['#4e5458', '#2e3236'], ['#606070', '#3a3a4a']];
const pickOf = (arr, n) => arr[(hash01(n) * arr.length) | 0];
const pickColor = n => ['#c87a6a', '#e0c080', '#6aa0b4', '#9ab88a', '#d8d0c4', '#8a7ab0'][(hash01(n + 777) * 6) | 0];
BUILD_ART.filler = (c, b, st, x) => FILL_ART[b.type](c, b, st, x, b.seed);
const FILL_ART = {
  // neighbourhood commercial block: shop on the ground floor, clinics and academies upstairs, signs everywhere
  shopfront(c, b, st, x, sd) {
    const [top, bot] = pickOf(FILL_COL, sd * 13 + 2), fl = 2 + Math.floor(hash01(sd * 13 + 1) * 3), sh = 148, fh = 66, h = sh + (fl - 1) * fh + 16;
    facadeBody(c, x, GY - h, b.w, h, top, bot);
    for (let f = 1; f < fl; f++) {
      const fy = GY - sh - f * fh;
      R(c, x, fy + fh - 5, b.w, 5, okMix(bot, '#000010', 0.25)); R(c, x, fy + fh - 5, b.w, 1, rgba('#c8c8e0', 0.14)); // floor slab
      windowsGrid(c, x + 10, fy + 7, b.w - 20, fh - 16, Math.max(2, Math.round(b.w / 64)), 1, sd * 17 + f, 0.5, st, 0.8, 0.8, winLook(sd));
    }
    const open = hash01(sd * 13 + 7) < 0.72, warm = hash01(sd * 13 + 8) < 0.6;
    R(c, x + 6, GY - sh + 34, b.w - 12, sh - 34, '#141a34');
    if (open) {
      R(c, x + 6, GY - sh + 34, b.w - 12, sh - 34, vg(c, GY - sh + 34, GY, warm ? [[0, '#d0b090'], [1, '#8a6c52']] : [[0, '#c0d0d8'], [1, '#7a8c94']]));
      for (let r = 0; r < 2; r++) for (let i = 0; i < Math.floor((b.w - 40) / 24); i++) R(c, x + 18 + i * 24, GY - sh + 54 + r * 36, 16, 22, rgba(pickColor(sd * 50 + r * 9 + i), 0.7));
      R(c, x + 6, GY - sh + 34, b.w - 12, sh - 34, rgba('#1a2a40', 0.18)); Lights.rect(x + 6, GY - sh + 34, b.w - 12, sh - 34, warm ? '#f0d8b0' : '#e0f0f8', 0.12);
      const dx = x + b.w - 58; R(c, dx, GY - 94, 2, 94, '#2a3048'); R(c, dx + 42, GY - 94, 2, 94, '#2a3048'); R(c, dx + 20, GY - 52, 4, 14, '#c8ccd4'); // door frame + handle matching major buildings
    } else shutter(c, x + 6, GY - sh + 34, b.w - 12, sh - 34);
    R(c, x, GY - sh + 30, b.w, 4, okMix(bot, '#000010', 0.3));
    R(c, x + 8, GY - sh + 4, b.w - 16, 24, okMix(bot, '#000010', 0.18)); R(c, x + 8, GY - sh + 26, b.w - 16, 2, okMix(bot, '#000010', 0.35)); // blank fascia: dummies carry no signs
    if (hash01(sd * 13 + 11) < 0.35) { const ay = GY - sh + 34; PG(c, [x + 8, ay, x + b.w - 8, ay, x + b.w - 2, ay + 16, x + 2, ay + 16], pickOf(['#3a5a7a', '#6a3a44', '#3a6a5a', '#5a5a6a'], sd)); } // plain awning
    for (let f = 1; f < fl; f++) if (hash01(sd * 19 + f) < 0.45) acUnit(c, x + b.w - 34, GY - sh - f * fh + 38);
    roofTop(c, x, GY - h, b.w, sd);
  },
  // office tower: curtain wall of glass panels with spandrels, lobby at the bottom
  office(c, b, st, x, sd) {
    const h = 340 + Math.floor(hash01(sd * 13 + 1) * 170), top = GY - h, glass = pickOf([['#4a6080', '#2c3e5a'], ['#4a5870', '#2a3448'], ['#566a78', '#34444e']], sd * 13 + 2);
    facadeBody(c, x, top, b.w, h, glass[0], glass[1]);
    const cols = Math.max(3, Math.round(b.w / 36)), cw = (b.w - 20) / cols;
    for (let y = top + 16, r = 0; y < GY - 138; y += 38, r++) {
      R(c, x + 10, y + 26, b.w - 20, 12, rgba('#0a1024', 0.35));                       // spandrel
      for (let i = 0; i < cols; i++) if (LIT(sd * 211 + r * 13 + i, st.k, 0.42)) { R(c, x + 10 + i * cw + 1, y + 2, cw - 2, 23, rgba('#dfe6ee', 0.55)); Lights.rect(x + 10 + i * cw + 1, y + 2, cw - 2, 23, '#e0eaf4', 0.08); }
    }
    for (let i = 0; i <= cols; i++) R(c, x + 10 + i * cw - 1, top + 12, 2, h - 150, rgba('#1a2438', 0.7)); // mullions
    R(c, x + 10, top + 6, b.w - 20, 3, rgba('#c8d4e8', 0.2));
    R(c, x, GY - 138, b.w, 10, okMix(glass[1], '#000010', 0.3));
    R(c, x + 14, GY - 128, b.w - 28, 128, vg(c, GY - 128, GY, [[0, '#a8b4c4'], [1, '#6a7688']])); Lights.rect(x + 14, GY - 128, b.w - 28, 128, '#e0e8f4', 0.08);
    for (let mx = x + 14; mx <= x + b.w - 14; mx += 48) R(c, mx - 1, GY - 128, 2, 128, '#2a3048');
    R(c, x + b.w * 0.2, top - 22, b.w * 0.34, 22, okMix(glass[1], '#000010', 0.2)); R(c, x + b.w * 0.62, top - 30, 2, 30, '#3a4058'); // plant room + mast
  },
  // multi-family villa over open piloti parking, balconies, gas pipes, AC units
  walkup(c, b, st, x, sd) {
    const [top, bot] = pickOf([['#7a6a66', '#544846'], ['#6a6a78', '#464656'], ['#80706a', '#58504a'], ['#6a7270', '#48504e']], sd * 13 + 2);
    const fl = 3 + Math.floor(hash01(sd * 13 + 1) * 2), fh = 66, pil = 104, h = pil + fl * fh + 14, top_ = GY - h;
    facadeBody(c, x, top_, b.w, h, top, bot);
    for (let f = 0; f < fl; f++) {
      const fy = GY - pil - (f + 1) * fh;
      windowsGrid(c, x + 12, fy + 9, b.w - 24, 46, Math.max(2, Math.round(b.w / 72)), 1, sd * 23 + f, 0.55, st, 0.72, 0.78, winLook(sd));
      if (hash01(sd * 29 + f) < 0.55) { R(c, x + 8, fy + 43, b.w - 16, 3, rgba('#d8d8e4', 0.35)); for (let px = x + 10; px < x + b.w - 8; px += 9) R(c, px, fy + 46, 1.5, 13, rgba('#d8d8e4', 0.25)); R(c, x + 8, fy + 59, b.w - 16, 2, rgba('#d8d8e4', 0.3)); } // balcony rail
      R(c, x, fy + fh - 3, b.w, 3, rgba('#000010', 0.18));
      if (hash01(sd * 37 + f) < 0.4) acUnit(c, x + 6 + Math.floor(hash01(sd * 41 + f) * (b.w - 40)), fy + fh - 22);
    }
    R(c, x + 8, GY - pil, b.w - 16, pil, '#121628'); for (const px of [x + 8, x + b.w / 2 - 6, x + b.w - 20]) R(c, px, GY - pil, 12, pil, okMix(bot, '#000010', 0.15)); // piloti
    if (hash01(sd * 13 + 5) < 0.6) { const cx = x + 30; RR(c, cx, GY - 30, 82, 22, 6, '#2a3048'); RR(c, cx + 14, GY - 42, 46, 14, 4, '#2a3048'); E(c, cx + 16, GY - 7, 7, 7, '#0c0e18'); E(c, cx + 66, GY - 7, 7, 7, '#0c0e18'); } // parked car
    R(c, x + b.w - 74, GY - pil + 10, 44, pil - 10, vg(c, GY - pil, GY, [[0, '#3a4058'], [1, '#2a3048']])); if (LIT(sd * 3, st.k, 0.7)) { R(c, x + b.w - 70, GY - pil + 14, 36, 22, rgba('#f0e0b8', 0.6)); Lights.glow(x + b.w - 52, GY - pil + 24, 30, '#f0e0b8', 0.2); } // entrance
    R(c, x + b.w - 14, top_ + 20, 2.5, h - 30, rgba('#c8a868', 0.5)); // gas pipe
    roofTop(c, x, top_, b.w, sd);
  },
  // narrow alley between buildings: receding walls, a far back wall, one lamp
  alley(c, b, st, x, sd) { // a gap between buildings: open sky, a low building at the back, wires across
    const w = b.w, rh = 150 + Math.floor(hash01(sd) * 70), t = GY - rh;
    R(c, x, t, w, rh, vg(c, t, GY, [[0, '#30365a'], [1, '#1c2038']])); R(c, x, t, w, 2, rgba('#c8c8e8', 0.16)); // back building
    if (LIT(sd * 5, st.k, 0.6)) { R(c, x + w * 0.25, t + 26, w * 0.5, 22, vg(c, t + 26, t + 48, [[0, '#e8c890'], [1, '#b07c50']])); Lights.rect(x + w * 0.25, t + 26, w * 0.5, 22, '#f0d2a0', 0.14); }
    else R(c, x + w * 0.25, t + 26, w * 0.5, 22, '#161c3a');
    R(c, x, t, 5, rh, 'rgba(0,0,16,0.35)'); R(c, x + w - 5, t, 5, rh, 'rgba(0,0,16,0.35)'); // neighbours' shade
    R(c, x + w - 18, t + 50, 3, rh - 50, rgba('#c8a868', 0.4)); R(c, x + w - 24, GY - 76, 14, 18, '#5a6070'); // gas pipe and meter
    R(c, x + 10, GY - 116, 14, 3, '#3a4058'); E(c, x + 18, GY - 112, 4, 2.5, '#f0d8a8'); Lights.glow(x + 18, GY - 108, 36, '#f0d8a8', 0.18); // bracket lamp
    R(c, x + 8, GY - 28, 18, 28, '#2a3a4a'); R(c, x + 28, GY - 22, 14, 22, '#3a4a3a'); // bins
    // Anchored service cable strictly inside the alley below the back roof parapet (never dangles across open sky!)
    c.strokeStyle = 'rgba(20,22,40,0.62)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + 4, t + 14); c.quadraticCurveTo(x + w / 2, t + 22, x + w - 4, t + 14); c.stroke();
  },
};
function acUnit(c, x, y) { R(c, x, y, 26, 18, '#b8bcc4'); R(c, x + 2, y + 2, 22, 14, '#9ea4ae'); E(c, x + 13, y + 9, 6, 6, '#6a7080'); R(c, x - 2, y + 18, 30, 2, '#4a5060'); }
// rooftop: water tank, railing or stair hut, picked per building
function roofTop(c, x, y, w, sd) {
  const r = hash01(sd * 13 + 20);
  if (r < 0.35) { const tx = x + w * (0.2 + hash01(sd) * 0.5); R(c, tx, y - 30, 4, 24, '#3a4058'); R(c, tx + 30, y - 30, 4, 24, '#3a4058'); RR(c, tx - 4, y - 48, 42, 22, 6, '#8a92a4'); R(c, tx - 4, y - 40, 42, 2, '#6a7284'); }
  else if (r < 0.6) { R(c, x + 4, y - 18, w - 8, 2, '#5a6078'); for (let px = x + 6; px < x + w - 6; px += 26) R(c, px, y - 18, 2, 14, '#5a6078'); }
  else if (r < 0.8) R(c, x + w * 0.6, y - 26, Math.min(70, w * 0.3), 22, '#2e3450');
}

// ---------- far: clouds, mountains, a low hazy skyline (A) and lit towers (B) ----------
FAR_ART.city = (ca, cb, night, wA, wB) => {
  farClouds(ca, night, wA);
  ridge(ca, wA, GY - 70, 44, 9, okStops(night ? [[0, '#3e4c94'], [1, '#5a5a8e']] : [[0, '#4a3c7c'], [1, '#8a6680']], 12));
  const sr = rng(77);
  for (let x = 0; x < wA;) {
    const w = Math.min(18 + sr() * 30, wA - x), h = 14 + sr() * sr() * 64;
    if (w < 6) break;
    R(ca, x, GY - h, w - 2, h, night ? '#323e7c' : '#5a4878');
    for (let k2 = 0; k2 < h / 9; k2++) if (sr() < 0.35) R(ca, x + 3 + sr() * (w - 10), GY - h + 4 + k2 * 8, 2, 1.6, rgba('#f0d8a0', night ? 0.55 : 0.25));
    x += w;
  }
  farHaze(ca, night, wA);
  const tr = rng(5);
  for (let x = 40; x < wB - 60;) {
    const w = 60 + tr() * 60, h = 200 + tr() * 140;
    if (tr() < 0.72) farTower(cb, x, GY - h, w, night, (x | 0) + 3);
    x += w + 30 + tr() * 140;
  }
};
function farTower(c, x, y, w, nightLook, seed) {
  const h = GY - y, right = hash01(seed * 3) < 0.5, sx = right ? x + w : x, d = right ? 14 : -14, t = rng(seed);
  const C = nightLook ? { body: '#0b1446', side: '#060c30', lit: '#e8d2a6', dark: '#16205a', sideLit: rgba('#c8a878', 0.5), base: ['#6c5a70', '#7a6040', 0.55] }
                      : { body: '#28265e', side: '#14143e', lit: '#e8b878', dark: '#3c3474', sideLit: rgba('#f0b088', 0.6), base: ['#8a6078', '#c88a60', 0.5] };
  PG(c, [sx, y, sx + d, y + 8, sx + d, GY, sx, GY], C.side);
  for (let yy = y + 14; yy < GY - 4; yy += 14) if (t() < 0.22) PG(c, [sx, yy, sx + d, yy + 3, sx + d, yy + 8, sx, yy + 5], C.sideLit);
  R(c, x + w * 0.3, y - 9, w * 0.4, 9, C.body); R(c, x + w / 2 - 1, y - 24, 2, 15, C.body);
  E(c, x + w / 2, y - 25, 2.4, 2.4, '#ff6a50'); glow(c, x + w / 2, y - 25, 11, '#ff6a50', 0.45);
  R(c, x, y, w, h, C.body);
  for (let yy = y + 6; yy < GY - 4; yy += 13) R(c, x + 4, yy, w - 8, 5, t() < (nightLook ? 0.3 : 0.22) ? C.lit : C.dark);
  if (!nightLook) R(c, x + w - 2, y, 2, h, rgba('#f0a070', 0.4));
  R(c, x, GY - 70, w, 70, vg(c, GY - 70, GY, [[0, rgba(C.base[0], 0)], [1, rgba(C.base[1], C.base[2])]]));
}

// ---------- store window glimpse (what you see through the glass from the street; the real interior is rooms.js) ----------
function storeGlimpse(c, x0, x1, open) {
  const top = GY - 135, w = x1 - x0;
  R(c, x0, top, w, GY - top, vg(c, top, GY, okStops([[0, '#6e8e92'], [1, '#44626a']], 8)));
  R(c, x0, GY - 8, w, 8, 'rgba(0,0,0,0.25)');
  for (let i = 0; i < 3; i++) { const lx = x0 + 60 + i * 140; R(c, lx, top + 6, 90, 4, '#f4fff8'); Lights.rect(lx, top + 6, 90, 4, '#e8fff8', 0.25); Lights.glow(lx + 45, top + 40, 110, '#d8fff0', 0.07); }
  for (let i = 0; i < 2; i++) {
    const sx = x0 + 220 + i * 100, sy = GY - 104; R(c, sx, sy, 80, 104, '#2e4a54');
    for (let r = 0; r < 4; r++) { R(c, sx + 4, sy + 6 + r * 25, 72, 3, '#5a7a84'); const pr = rng(i * 9 + r); for (let p = 0; p < 6; p++) R(c, sx + 6 + p * 12, sy + 10 + r * 25, 9, 15, ['#c86a5a', '#e8c070', '#5aa0b8', '#9ac080', '#d8d0c0'][(pr() * 5) | 0]); }
  }
  R(c, x1 - 70, GY - 128, 56, 128, '#1c3440'); R(c, x1 - 66, GY - 124, 48, 120, vg(c, GY - 124, GY, [[0, '#a8e8f0'], [1, '#5ab0c0']])); Lights.rect(x1 - 66, GY - 124, 48, 120, '#a8f0f8', 0.08);
  R(c, x0 + 130, GY - 62, 110, 62, '#3a5058'); R(c, x0 + 130, GY - 66, 110, 6, '#6a8a90');
  if (!open) R(c, x0, top, w, GY - top, 'rgba(4,6,20,0.5)');
}

// ---------- buildings ----------
BUILD_ART.station = (c, b, st, x, cam, open) => {
  c.save(); c.translate(x + b.w / 2, GY); c.scale(0.75, 0.75); c.translate(-640, -GY); stationLit(c); c.restore();
  Lights.glow(x + b.w / 2, GY - 20, 220, '#3ad0d0', 0.22);
};
// upper floors over a ground floor whose top is at `base`: windows with sills, slab bands, some AC units
function floorsUp(c, x, w, base, fl, fh, sd, st, o = {}) {
  for (let f = 0; f < fl; f++) {
    const fy = base - (f + 1) * fh;
    windowsGrid(c, x + 14, fy + 8, w - 28, fh - 18, o.cols ?? Math.max(2, Math.round(w / 84)), 1, sd + f, o.p ?? 0.5, st, o.ww ?? 0.74, o.wh ?? 0.8, o.look || winLook(sd));
    R(c, x, fy + fh - 5, w, 5, o.band || 'rgba(0,0,16,0.22)'); R(c, x, fy + fh - 5, w, 1, rgba('#c8c8e0', 0.14));
    if (o.rail) { R(c, x + 10, fy + fh - 22, w - 20, 2, rgba('#d8d8e4', 0.35)); for (let px = x + 12; px < x + w - 10; px += 8) R(c, px, fy + fh - 20, 1.2, 14, rgba('#d8d8e4', 0.22)); }
    if (hash01(sd * 7 + f) < 0.45) acUnit(c, x + (hash01(sd * 11 + f) < 0.5 ? 8 : w - 36), fy + fh - 26);
  }
}
const brick = (c, x, y, w, h, a = 0.16) => { c.fillStyle = `rgba(20,8,8,${a})`; for (let yy = y + 5, r = 0; yy < y + h; yy += 6, r++) { c.fillRect(x, yy, w, 1); for (let xx = x + (r % 2) * 9; xx < x + w; xx += 18) c.fillRect(xx, yy - 5, 1, 5); } };
BUILD_ART.store = (c, b, st, x, cam, open) => {
  const top = GY - 150 - 4 * 62 - 12;
  facadeBody(c, x, top, b.w, GY - 150 - top, '#3a4468', '#262e52'); floorsUp(c, x, b.w, GY - 158, 4, 62, 21, st, { cols: 5 });
  R(c, x + b.w - 12, top + 10, 3, GY - 160 - top, rgba('#8a90a8', 0.4)); roofTop(c, x, top, b.w, 77); // drain pipe
  storeGlimpse(c, x + 10, x + b.w - 10, open);
  R(c, x, GY - 158, b.w, 20, '#1e5a5c'); R(c, x, GY - 138, b.w, 3, '#2e8a8a');                              // canopy band
  R(c, x, GY - 135, 10, 135, '#1a2650'); R(c, x + b.w - 10, GY - 135, 10, 135, '#1a2650');
  R(c, x + 10, GY - 135, b.w - 20, 135, rgba('#1a3a50', 0.35));                                             // glass tint
  for (const mx of [x + 160, x + 300]) R(c, mx, GY - 135, 3, 135, '#1a2650');
  door(c, b.door - cam - 22, GY - 96, 44, 96, open ? 0.6 : 0);
  sign(c, x + 120, GY - 194, 220, 30, b.name, 'teal');
  R(c, x + 16, GY - 30, 46, 30, '#2a3a5a'); R(c, x + 20, GY - 26, 38, 8, '#5aa0b8'); // ice chest by the door
  Lights.glow(x + b.w / 2, GY - 60, 240, '#c8f8f0', 0.08);
};
BUILD_ART.cafe = (c, b, st, x, cam, open) => { // three-storey brick building, the cafe on the ground floor
  const top = GY - 172 - 2 * 70 - 10;
  facadeBody(c, x, top, b.w, GY - top, '#7a4e44', '#4a2e2c'); brick(c, x + 3, top + 4, b.w - 6, GY - top - 4);
  floorsUp(c, x, b.w, GY - 172, 2, 70, 33, st, { cols: 3, wh: 0.74 });
  for (let f = 0; f < 2; f++) for (let i = 0; i < 3; i++) { const cw = (b.w - 28) / 3, wx = x + 14 + i * cw + cw * 0.13, fy = GY - 172 - (f + 1) * 70; R(c, wx, fy + 60, cw * 0.74, 6, '#4a3a2e'); for (let k = 0; k < 5; k++) E(c, wx + 6 + k * cw * 0.15, fy + 58, 4, 3.5, ['#5a8a4a', '#c86a6a', '#6a9a4a'][k % 3]); } // flower boxes
  R(c, x, GY - 172, b.w, 32, '#2e1e26'); R(c, x, GY - 140, b.w, 8, '#6a4a3a'); // fascia, awning lip
  if (open) {
    const ix = x + 20, iw = b.w - 40;
    R(c, ix, GY - 130, iw, 130, vg(c, GY - 130, GY, [[0, '#4a3034'], [0.6, '#7a5040'], [1, '#a87050']]));
    for (let i = 0; i < 3; i++) { const lx = ix + iw * (i + 0.5) / 3; R(c, lx - 0.5, GY - 130, 1, 34, '#2a1a1a'); PG(c, [lx - 9, GY - 90, lx + 9, GY - 90, lx + 5, GY - 98, lx - 5, GY - 98], '#f0c880'); Lights.glow(lx, GY - 86, 46, '#ffc070', 0.3); }
    R(c, ix + 10, GY - 120, iw - 20, 4, '#3a2620'); for (let i = 0; i < 12; i++) R(c, ix + 14 + i * (iw - 28) / 12, GY - 128, 6, 8, ['#e8e0d0', '#8a5a3a', '#c8a060'][i % 3]); // cups on the back shelf
    for (let i = 0; i < 2; i++) { const tx = ix + iw * (i * 0.5 + 0.25); R(c, tx - 24, GY - 34, 48, 4, '#2a1a1a'); R(c, tx - 2, GY - 30, 4, 30, '#2a1a1a'); R(c, tx - 40, GY - 44, 6, 44, '#2a1a1a'); R(c, tx + 34, GY - 44, 6, 44, '#2a1a1a'); }
    R(c, ix, GY - 130, iw, 130, rgba('#1a2a40', 0.18));
  } else shutter(c, x + 20, GY - 130, b.w - 40, 130);
  for (const mx of [x + 20 + (b.w - 40) / 3, x + 20 + (b.w - 40) * 2 / 3]) R(c, mx - 2, GY - 130, 4, 130, '#3a2620'); R(c, x + 16, GY - 132, b.w - 32, 4, '#3a2620'); R(c, x + 16, GY - 4, b.w - 32, 4, '#3a2620'); // wooden frames
  sign(c, x + (b.w - 200) / 2, GY - 168, 200, 24, b.name, 'plum', 15);
  R(c, x + b.w - 14, GY - 46, 28, 46, '#2a2226'); R(c, x + b.w - 10, GY - 42, 20, 22, '#3a3236'); // A-frame board (blank)
};
BUILD_ART.gym = (c, b, st, x, cam, open) => {
  const top = GY - 220 - 2 * 66 - 12;
  facadeBody(c, x, top, b.w, GY - top, '#3a2a4a', '#221a34'); floorsUp(c, x, b.w, GY - 220, 2, 66, 44, st, { cols: 6 }); roofTop(c, x, top, b.w, 91);
  R(c, x, GY - 220, b.w, 220, vg(c, GY - 220, GY, [[0, '#3a2a4a'], [1, '#2a1e38']])); R(c, x, GY - 220, b.w, 3, rgba('#c8c8e0', 0.14));
  for (let i = 0; i < 4; i++) { const wx = x + 120 + i * 95; R(c, wx - 2, GY - 152, 80, 58, '#262c44'); R(c, wx, GY - 150, 76, 54, '#141a3c'); if (open) { R(c, wx, GY - 150, 76, 54, vg(c, GY - 150, GY - 96, [[0, '#c89a78'], [1, '#7a4a44']])); Lights.rect(wx, GY - 150, 76, 54, '#ffd8a8', 0.15); R(c, wx + 30, GY - 150, 14, 40, 'rgba(60,20,20,0.6)'); } R(c, wx - 3, GY - 92, 82, 3, rgba('#b8bccc', 0.4)); }
  door(c, b.door - cam - 24, GY - 104, 48, 104, open ? 0.6 : 0);
  sign(c, x + 160, GY - 206, 200, 32, b.name, 'navy');
};
BUILD_ART.laundry = (c, b, st, x, cam, open) => {
  const top = GY - 166 - 2 * 62 - 10;
  facadeBody(c, x, top, b.w, GY - top, '#2e3a5a', '#1e2644'); floorsUp(c, x, b.w, GY - 166, 2, 62, 51, st, { cols: 2, rail: true }); roofTop(c, x, top, b.w, 53);
  R(c, x + 14, GY - 130, b.w - 28, 130, '#141a3c');
  if (open) {
    R(c, x + 14, GY - 130, b.w - 28, 130, vg(c, GY - 130, GY, [[0, '#c8d4dc'], [1, '#8a98a4']])); Lights.rect(x + 14, GY - 130, b.w - 28, 130, '#e8f4f8', 0.12);
    R(c, x + 20, GY - 120, b.w - 40, 2, '#5a6070'); for (let i = 0; i < 7; i++) { const hx = x + 28 + i * (b.w - 56) / 7; R(c, hx, GY - 118, 1, 6, '#3a4050'); R(c, hx - 8, GY - 112, 16, 34, ['#e8e8e0', '#3a4a6a', '#6a3a3a', '#c8c0b0'][i % 4]); } // clothes on the rail
    for (let i = 0; i < 3; i++) { const mx = x + 34 + i * 58; R(c, mx, GY - 56, 46, 56, '#e8ecf0'); E(c, mx + 23, GY - 30, 14, 14, '#4a5a6a'); E(c, mx + 23, GY - 30, 10, 10, '#8aa0b4'); }
    R(c, x + 14, GY - 130, b.w - 28, 130, rgba('#1a2a40', 0.15));
  } else shutter(c, x + 14, GY - 130, b.w - 28, 130);
  R(c, b.door - cam - 1, GY - 130, 2, 130, '#141a3c');
  sign(c, x + (b.w - 130) / 2, GY - 162, 130, 26, b.name, 'ochre', 15);
  R(c, x + b.w - 8, top + 30, 6, GY - 140 - top, '#5a6070'); E(c, x + b.w - 5, top + 26, 6, 3, '#6a7080'); // exhaust duct
};
BUILD_ART.apt = (c, b, st, x, cam, open) => {
  const fl = 5, fh = 64, top = GY - 150 - fl * fh - 16;
  facadeBody(c, x, top, b.w, GY - top, '#4a5070', '#2c3050');
  floorsUp(c, x, b.w, GY - 154, fl, fh, 60, st, { cols: 8, rail: true, band: '#3a4060' }); roofTop(c, x, top, b.w, 13);
  for (const sx of [x + b.w * 0.33, x + b.w * 0.66]) R(c, sx - 3, top, 6, GY - 150 - top, rgba('#000016', 0.18)); // party walls between lines of flats
  R(c, b.unit[0] - cam - 20, GY - 150, b.unit[1] - b.unit[0] + 40, 150, vg(c, GY - 150, GY, [[0, '#4a5070'], [1, '#383c5c']]));
  R(c, b.unit[0] - cam + 138, GY - 122, 154, 74, '#262c44'); R(c, b.unit[0] - cam + 140, GY - 120, 150, 70, '#141a3c'); if (LIT(4720, st.k, 0.9)) { R(c, b.unit[0] - cam + 140, GY - 120, 150, 70, vg(c, GY - 120, GY - 50, [[0, '#e0c090'], [1, '#a87850']])); R(c, b.unit[0] - cam + 140, GY - 120, 50, 70, rgba('#6a3a2a', 0.5)); Lights.rect(b.unit[0] - cam + 140, GY - 120, 150, 70, '#ffe0b0', 0.15); } R(c, b.unit[0] - cam + 214, GY - 120, 2, 70, '#262c44'); R(c, b.unit[0] - cam + 136, GY - 46, 158, 3, rgba('#b8bccc', 0.4));
  door(c, b.door - cam - 22, GY - 100, 44, 100, 0.3); T(c, '101', b.door - cam, GY - 110, 12, '#d8d0c0', 700);
  R(c, b.unit[1] - cam + 20, GY - 150, x + b.w - (b.unit[1] - cam + 20), 150, vg(c, GY - 150, GY, [[0, '#4a5070'], [1, '#383c5c']]));
  R(c, x + b.w - 176, GY - 126, 132, 8, '#2a3050'); R(c, x + b.w - 170, GY - 118, 3, 118, '#2a3050'); R(c, x + b.w - 53, GY - 118, 3, 118, '#2a3050'); // entrance canopy
  R(c, x + b.w - 160, GY - 110, 100, 110, '#1a2048'); R(c, x + b.w - 156, GY - 106, 92, 106, vg(c, GY - 106, GY, [[0, '#a89878'], [1, '#d8c8a0']])); Lights.rect(x + b.w - 156, GY - 106, 92, 106, '#f0e0c0', 0.12); // lobby
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) R(c, x + b.w - 150 + i * 14, GY - 90 + r * 12, 11, 9, '#8a7a60'); // mailboxes
  sign(c, x + b.w - 170, GY - 150, 120, 22, b.name, 'navy', 13);
};
BUILD_ART.villa = (c, b, st, x, cam, open) => FILL_ART.walkup(c, b, st, x, 70); // the door sits at the walkup entrance (x + w - 50)

// B9 station (pre-scale coordinates around x=640), lit
function stationLit(c) {
  const T0 = 230 - 0 + (GY - 480), I = 256 + (GY - 480), L = 398, Rr = 882, CX = 640, OFF = GY - 480;
  R(c, L, I, Rr - L, GY - I, vg(c, I, GY, okStops([[0, '#030a1c'], [0.45, '#06263c'], [0.8, '#0a5466'], [1, '#18909a']], 24)));
  c.save(); c.beginPath(); c.rect(L, I, Rr - L, GY - I); c.clip();
  c.globalCompositeOperation = 'lighter';
  c.save(); c.translate(CX, GY + 10); c.scale(1, 0.55);
  let g = c.createRadialGradient(0, 0, 0, 0, 0, 320); g.addColorStop(0, rgba('#5ee0d4', 0.55)); g.addColorStop(0.45, rgba('#2a9aa8', 0.22)); g.addColorStop(1, rgba('#2a9aa8', 0)); c.fillStyle = g; c.fillRect(-340, -340, 680, 680);
  g = c.createRadialGradient(0, 0, 0, 0, 0, 130); g.addColorStop(0, rgba('#ffe8c8', 0.28)); g.addColorStop(1, rgba('#ffe8c8', 0)); c.fillStyle = g; c.fillRect(-140, -140, 280, 280);
  c.restore(); c.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 7; k++) R(c, L, GY - 8 - k * 11, Rr - L, 1.5, rgba('#9af0e4', 0.22 - k * 0.028));
  for (const mx of [L + 121, CX, Rr - 121]) R(c, mx - 0.75, I, 1.5, GY - I, rgba('#0a2c34', 0.6));
  c.restore();
  for (let i = 0; i < 4; i++) { const px = 470 + i * 95, pt = 384 + OFF; R(c, px, pt, 22, GY - pt, vg(c, pt, GY, [[0, '#031218'], [1, '#062a30']])); R(c, px, pt + 6, 1.6, GY - pt - 6, rgba('#7ae8dc', 0.4)); R(c, px + 20.4, pt + 6, 1.6, GY - pt - 6, rgba('#7ae8dc', 0.4)); R(c, px + 4, pt + 6, 14, 10, '#7ae0cc'); }
  R(c, 360, T0, 560, 26, vg(c, T0, T0 + 26, okStops([[0, '#14444c'], [0.5, '#0b2e34'], [1, '#0a2a30']], 8))); R(c, 360, T0, 560, 1.5, rgba('#5ac0b0', 0.8));
  R(c, L, I, Rr - L, 10, vg(c, I, I + 10, [[0, rgba('#3ab0b0', 0.28)], [1, rgba('#3ab0b0', 0)]]));
  for (const [x0, inner] of [[380, 396], [882, 882]]) { R(c, x0, I, 18, GY - I, vg(c, I, GY, okStops([[0, '#082228'], [1, '#0e3a40']], 8))); R(c, inner, I, 2, GY - I, vg(c, I, GY, [[0, rgba('#4ad0c4', 0.15)], [1, rgba('#6ae4d8', 0.55)]])); }
  sign(c, 532, 270 + OFF, 216, 32, '초아역', 'teal', 23);
  sign(c, 756, 274 + OFF, 118, 24, '지하철 초아선', 'teal', 11); // the subway shares the station building
}


// ---------- segment backdrops ----------
// river: water band cleanly behind the embankment curb & railing (never bleeding down into the walkway)
SEG_BACK.river = (c, s, cam, st, P) => {
  const x0 = Math.max(0, s.x0 - cam), x1 = Math.min(W, s.x1 - cam), w = x1 - x0;
  if (w <= 0) return;
  c.save();
  c.beginPath(); c.rect(x0, GY - 34, w, 40); c.clip();
  // Distant river surface sits BEHIND the embankment edge (GY-30 .. GY-4)
  R(c, x0, GY - 30, w, 26, vg(c, GY - 30, GY - 4, okStops([[0, P.sky[7][1]], [0.5, P.sky[5][1]], [1, '#0c1b3c']], 8)));
  for (let i = 0; i < (s.x1 - s.x0) / 120; i++) {
    const lx = s.x0 + hash01(i * 3 + 1) * (s.x1 - s.x0) - cam, ly = GY - 26 + hash01(i * 3 + 2) * 18;
    if (lx > x0 - 40 && lx < x1) R(c, lx, ly, 14 + hash01(i * 3 + 3) * 28, 1.2, rgba('#f0d8a8', 0.22 + 0.18 * Math.sin(st.t * 1.5 + i)));
  }
  // Stone embankment coping curb flush with the walkway horizon (GY-6 .. GY+2)
  R(c, x0, GY - 6, w, 8, '#28304e');
  R(c, x0, GY - 6, w, 2, '#404c74');
  // Riverside iron railing standing cleanly ON the coping curb (GY-30 .. GY-2)
  const wx0 = Math.ceil(Math.max(s.x0 + 16, cam - 60) / 60) * 60;
  for (let wx = wx0; wx <= s.x1 - 16 && wx - cam < x1 + 4; wx += 60) R(c, wx - cam, GY - 30, 3.5, 28, '#1a2244');
  R(c, x0, GY - 30, w, 3, '#3c4a7c'); R(c, x0, GY - 18, w, 2, '#2a3664');
  c.restore();
  for (const ex of [s.x0 - cam + 6, s.x1 - cam]) if (ex > -20 && ex < W + 20) {
    R(c, ex - 6, GY - 34, 10, 36, '#1a2244'); R(c, ex - 8, GY - 36, 14, 4, '#3c4a7c');
  }
};
// overpass: elevated deck with pillars and sodium lamps underneath
SEG_BACK.overpass = (c, s, cam, st, P) => {
  const x0 = s.x0 - cam - 60, w = s.x1 - s.x0 + 120;
  R(c, x0, 300, w, 54, vg(c, 300, 354, [[0, '#2a3054'], [1, '#141a34']])); R(c, x0, 296, w, 4, '#4a5080');
  for (const px of [-60, 120, 420, s.x1 - s.x0 - 10]) R(c, s.x0 + px - cam, 354, 70, GY - 354, vg(c, 354, GY, [[0, '#1a2040'], [1, '#262c50']])); // end piers carry the deck
  for (const lx of [200, 340, 500]) { E(c, s.x0 + lx - cam, 356, 10, 3, '#ffb870'); Lights.glow(s.x0 + lx - cam, 380, 120, '#ffa860', 0.35); }
  // on-ramp in front of the deck: a slab of constant thickness rising from the street at a0 to the deck top at a1,
  // its parapet running on into the deck's own parapet; two piers under it
  const a0 = s.x0 + 440 - cam, a1 = s.x0 + 900 - cam, y1 = 296, th = 24, pw = 14, yAt = px => GY + (y1 - GY) * clamp((px - a0) / (a1 - a0), 0, 1);
  R(c, x0, y1 - pw, w, pw, '#3a4068'); R(c, x0, y1 - pw, w, 2, rgba('#c8c8e8', 0.2)); // deck parapet
  if (a1 > -40 && a0 < W + 40) {
    const g = a0 + th * (a1 - a0) / (GY - y1); // where the slab's underside meets the street
    for (const t of [0.42, 0.74]) { const px = a0 + (a1 - a0) * t; R(c, px - 18, yAt(px) + th - 2, 36, GY - yAt(px) - th + 2, vg(c, yAt(px) + th, GY, [[0, '#1a2040'], [1, '#2a3054']])); } // piers
    // at the top it does not stop: it levels off and runs on beside the deck as a merging lane to the deck's end
    const a2 = s.x1 - cam + 60, sl = vg(c, y1, GY, [[0, '#3a4068'], [1, '#2e345a']]);
    for (let px = a1 + 160; px < a2 - 40; px += 260) R(c, px - 18, y1 + th - 2, 36, 354 - y1 - th + 2, '#232a4c'); // brackets tying it to the deck
    PG(c, [a0, GY, a1, y1, a2, y1, a2, y1 + th, a1 + 30, y1 + th, g, GY], sl); // slab, sloped then level
    PG(c, [g, GY, a1 + 30, y1 + th, a2, y1 + th, a2, y1 + th + 3, a1 + 32, y1 + th + 3, g + 6, GY], 'rgba(0,0,16,0.35)'); // underside edge
    PG(c, [a0, GY - pw, a1, y1 - pw, a2, y1 - pw, a2, y1, a1, y1, a0, GY], '#4a5080'); PG(c, [a0, GY - pw, a1, y1 - pw, a2, y1 - pw, a2, y1 - pw + 3, a1, y1 - pw + 3, a0, GY - pw + 3], rgba('#c8c8e8', 0.25)); // parapet + coping
    R(c, a2 - 4, y1 - pw - 2, 6, th + pw + 2, '#3a4068'); // end of the lane where it joins the main road
    for (let px = a1 + 120; px < a2 - 20; px += 120) R(c, px - 1, y1 - pw, 2, pw, 'rgba(0,0,16,0.3)');
    R(c, a0 - 4, GY - pw - 4, 8, pw + 4, '#4a5080'); // parapet end block at the street
    for (let k = 1; k < 6; k++) { const px = a0 + (a1 - a0) * k / 6; R(c, px - 1, yAt(px) - pw, 2, pw, 'rgba(0,0,16,0.3)'); } // wall joints
    for (const t of [0.3, 0.7]) { const px = a0 + (a1 - a0) * t, py = yAt(px) - pw; R(c, px - 1, py - 40, 2, 40, '#3a4068'); R(c, px - 1, py - 40, 14, 3, '#3a4068'); E(c, px + 12, py - 36, 5, 2, '#ffb870'); Lights.glow(px + 12, py - 30, 60, '#ffa860', 0.25); }
  }
};
// redevelopment site: a tower crane behind the frame
SEG_BACK.site = (c, s, cam, st, P) => {
  const mx = s.x0 + 980 - cam, top = 40, col = nk(P, '#a88a48', '#2e3248'), dark = nk(P, '#6a5a3a', '#1c2034');
  if (mx < -500 || mx > W + 200) return;
  c.strokeStyle = col; c.lineWidth = 1.5;
  R(c, mx - 8, top, 3, GY - top, col); R(c, mx + 8, top, 3, GY - top, col);
  c.beginPath(); for (let y = top, i = 0; y < GY; y += 16, i++) { c.moveTo(mx - 7, y); c.lineTo(mx + 9, y + 16); } c.stroke();
  R(c, mx - 430, top - 6, 580, 4, col); R(c, mx - 430, top + 6, 580, 2, col);                    // jib + counter-jib
  c.beginPath(); for (let x = mx - 430; x < mx + 150; x += 20) { c.moveTo(x, top - 2); c.lineTo(x + 10, top + 6); c.lineTo(x + 20, top - 2); } c.stroke();
  PG(c, [mx - 4, top - 6, mx + 6, top - 6, mx + 1, top - 40], col); c.beginPath(); c.moveTo(mx + 1, top - 40); c.lineTo(mx - 300, top - 4); c.moveTo(mx + 1, top - 40); c.lineTo(mx + 140, top - 4); c.lineWidth = 1; c.stroke();
  R(c, mx + 100, top + 8, 46, 26, dark);                                                          // counterweight
  R(c, mx - 18, top + 10, 26, 20, dark); R(c, mx - 14, top + 14, 10, 8, nk(P, '#e8c890', '#e8d2a6'));  // cab
  const tx = mx - 250; R(c, tx - 6, top + 6, 12, 6, dark); R(c, tx - 0.5, top + 12, 1, 200, dark); R(c, tx - 5, top + 212, 10, 12, dark); // trolley, cable, hook block
  E(c, mx + 1, top - 42, 2.5, 2.5, '#ff6a50'); Lights.glow(mx + 1, top - 42, 14, '#ff6a50', 0.6); E(c, mx - 430, top - 8, 2, 2, '#ff6a50'); Lights.glow(mx - 430, top - 8, 12, '#ff6a50', 0.5);
};

// ---------- new buildings ----------
BUILD_ART.dealer = (c, b, st, x, cam, open) => { // modern flagship car showroom: turntables, spotlights, unobstructed glazing
  const top = GY - 256, gh = 200;
  facadeBody(c, x, top, b.w, GY - top, '#343b50', '#202536');
  R(c, x, top, b.w, 52, vg(c, top, top + 52, [[0, '#222838'], [1, '#181c2a']])); R(c, x, top + 52, b.w, 3, '#7ab0e0');
  sign(c, x + (b.w - 260) / 2, top + 11, 260, 30, b.name, 'red', 18);
  const gy = GY - gh;
  R(c, x + 10, gy, b.w - 20, gh, open ? vg(c, gy, GY, [[0, '#dbe4ec'], [0.68, '#bec8d2'], [1, '#94a0ac']]) : vg(c, gy, GY, [[0, '#202944'], [1, '#141a2e']]));
  R(c, x + 10, GY - 22, b.w - 20, 22, open ? vg(c, GY - 22, GY, [[0, '#b4bec8'], [1, '#8c96a2']]) : '#182034'); // deeper showroom floor
  for (const [id, dx, f] of [['sports', 180, 1], ['suv', b.w - 180, -1]]) {
    const cx = x + dx;
    // Overhead showroom spotlight cone
    if (open) {
      RR(c, cx - 36, gy + 6, 72, 5, 2, '#ffffff');
      PG(c, [cx - 32, gy + 11, cx + 32, gy + 11, cx + 125, GY - 8, cx - 125, GY - 8], vg(c, gy + 11, GY - 8, [[0, 'rgba(255,255,255,0.22)'], [1, 'rgba(255,255,255,0)']]));
    }
    // Sleek LED-rimmed display turntable pedestal
    E(c, cx, GY - 11, 134, 9, open ? '#323a4a' : '#181e2c');
    c.strokeStyle = open ? 'rgba(122,176,224,0.85)' : 'rgba(122,176,224,0.25)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(cx, GY - 11, 134, 9, 0, 0, Math.PI * 2); c.stroke();
    // Subtle showroom floor reflection under turntable
    c.save(); c.beginPath(); c.rect(x + 10, GY - 16, b.w - 20, 16); c.clip();
    c.globalAlpha = open ? 0.14 : 0.06;
    c.translate(cx, GY - 11); c.scale(1, -0.35);
    drawCar(c, id, 0, 0, f, 0, 0);
    c.restore();
    drawCar(c, id, cx, GY - 13, f, 0, open ? 0.15 : 0.05);
  }
  // Clean showroom glass sheen (diagonal specular panels) & upper-only mullions so cars stay unobstructed!
  R(c, x + 10, gy, b.w - 20, gh, rgba('#142236', open ? 0.08 : 0.34));
  PG(c, [x + 36, gy, x + 110, gy, x + 54, GY, x + 10, GY], 'rgba(255,255,255,0.06)');
  PG(c, [x + b.w - 150, gy, x + b.w - 90, gy, x + b.w - 160, GY, x + b.w - 220, GY], 'rgba(255,255,255,0.05)');
  R(c, x + 10, gy + gh * 0.28, b.w - 20, 2.5, '#262e42');
  for (let mx = x + 10; mx <= x + b.w - 10; mx += (b.w - 20) / 4) R(c, mx - 1.5, gy, 3, gh * 0.28, '#262e42');
  door(c, b.door - cam - 30, GY - 104, 60, 104, open ? 0.5 : 0);
};
BUILD_ART.library = (c, b, st, x, cam, open) => { // civic block: stone plinth, two wings of tall glazing, a raised entrance bay
  const top = GY - 320, cx = b.door - cam, wing = (b.w - 220) / 2, stone = '#6a6e86', lit = open ? 0.95 : 0.25;
  facadeBody(c, x, top, b.w, GY - top, stone, '#464a62');
  R(c, x - 8, top - 4, b.w + 16, 10, '#7a7e96'); R(c, x - 8, top + 6, b.w + 16, 3, 'rgba(0,0,16,0.3)'); // cornice
  for (const wx0 of [x, x + wing + 220]) for (let k = 0; k < 3; k++) { // three bays per wing
    const bx = wx0 + k * wing / 3, bw = wing / 3;
    windowsGrid(c, bx + 12, top + 40, bw - 24, GY - 110 - top - 40, 1, 2, 900 + k + (wx0 > x ? 5 : 0), lit, st, 0.92, 0.9, { frame: '#3a3e52', kind: 'casement', lintel: true });
    if (open) for (let r = 0; r < 3; r++) R(c, bx + 16, GY - 128 - r * 34, bw - 32, 4, 'rgba(70,46,30,0.45)'); // shelves inside
    R(c, bx, top + 16, 6, GY - 46 - top - 16, rgba('#9aa0b8', 0.3)); // pilaster
  }
  R(c, cx - 110, top - 30, 220, GY - top + 30, vg(c, top - 30, GY, [[0, '#7a7e98'], [1, '#585c76']])); R(c, cx - 118, top - 34, 236, 8, '#8a8ea6'); // entrance bay
  sign(c, cx - 96, top - 12, 192, 28, b.name, 'navy', 15);
  windowsGrid(c, cx - 84, top + 30, 168, 140, 3, 2, 905, lit, st, 0.88, 0.88, { frame: '#3a3e52', kind: 'casement', lintel: false });
  R(c, cx - 112, GY - 152, 224, 10, '#2a3048'); R(c, cx - 112, GY - 142, 224, 3, rgba('#9aa0c0', 0.4)); // canopy
  R(c, cx - 50, GY - 132, 100, 120, '#1e2440');
  if (open) { R(c, cx - 46, GY - 128, 92, 116, vg(c, GY - 128, GY, [[0, '#c8b890'], [1, '#8a7a60']])); Lights.rect(cx - 46, GY - 128, 92, 116, '#f0dcb0', 0.16); }
  else R(c, cx - 46, GY - 128, 92, 116, vg(c, GY - 128, GY, [[0, '#1a2448'], [1, '#141c3a']]));
  R(c, cx - 1, GY - 128, 2, 116, '#1e2440'); R(c, cx - 10, GY - 70, 4, 22, '#c8ccd4'); R(c, cx + 6, GY - 70, 4, 22, '#c8ccd4');
  R(c, x, GY - 46, b.w, 46, vg(c, GY - 46, GY, [[0, '#7a7c8c'], [1, '#5a5c6c']])); for (const y of [GY - 30, GY - 14]) R(c, x, y, b.w, 1, 'rgba(0,0,16,0.25)'); // stone plinth
  for (let k = 0; k < 3; k++) R(c, cx - 104 + k * 8, GY - 12 + k * 4, 208 - k * 16, 4, k % 2 ? '#8a8c9c' : '#9a9cac'); // steps
  PG(c, [cx + 112, GY - 12, cx + 220, GY, cx + 112, GY], '#7a7c8c'); R(c, cx + 112, GY - 36, 108, 2, '#4a4e62'); R(c, cx + 218, GY - 36, 2, 36, '#4a4e62'); // ramp and rail
  R(c, x + b.w - 70, GY - 56, 40, 56, '#2a4a6a'); R(c, x + b.w - 64, GY - 48, 28, 5, '#0c1434'); T(c, '반납', x + b.w - 50, GY - 30, 10, '#e8e6f0', 700); // book return
  c.strokeStyle = '#2a3048'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const bx = x + 50 + i * 46; c.beginPath(); c.arc(bx, GY - 12, 11, 0, Math.PI * 2); c.arc(bx + 30, GY - 12, 11, 0, Math.PI * 2); c.moveTo(bx, GY - 12); c.lineTo(bx + 12, GY - 30); c.lineTo(bx + 30, GY - 12); c.moveTo(bx + 12, GY - 30); c.lineTo(bx + 26, GY - 30); c.stroke(); } // bikes at the rack
};
BUILD_ART.realty = (c, b, st, x, cam, open) => {
  const top = GY - 170 - 2 * 62 - 10;
  facadeBody(c, x, top, b.w, GY - top, '#3e4a6a', '#262e4c'); floorsUp(c, x, b.w, GY - 170, 2, 62, 81, st, { cols: 3 }); roofTop(c, x, top, b.w, 29);
  R(c, x, GY - 170, b.w, 36, '#232a44');
  R(c, x + 14, GY - 126, b.w - 28, 120, '#141a3c');
  if (open) { R(c, x + 14, GY - 126, b.w - 28, 120, vg(c, GY - 126, GY - 6, [[0, '#b8a888'], [1, '#7a6a58']])); Lights.rect(x + 14, GY - 126, b.w - 28, 120, '#f0e0c0', 0.12); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { // listing sheets taped to the glass
    const lx = x + 24 + i * 24, ly = GY - 116 + r * 32;
    R(c, lx, ly, 18, 25, '#e8e2d4'); R(c, lx + 2, ly + 3, 14, 4, ['#c05a4a', '#3a5a9a', '#5a8a5a'][(i + r) % 3]); R(c, lx + 2, ly + 10, 12, 1.5, '#9a9488'); R(c, lx + 2, ly + 14, 9, 1.5, '#9a9488'); R(c, lx + 2, ly + 18, 11, 1.5, '#9a9488');
  }
  R(c, x + 12, GY - 128, b.w - 24, 3, '#2a3048'); R(c, x + 12, GY - 6, b.w - 24, 6, '#2a3048');
  door(c, b.door - cam - 22, GY - 100, 44, 100, open ? 0.5 : 0);
  sign(c, x + 30, GY - 164, 200, 26, b.name, 'ochre', 15);
};
BUILD_ART.siteoffice = (c, b, st, x, cam, open) => {
  const w = b.w, f1h = 104, f2h = 94, y1 = GY - 12 - f1h, y2 = y1 - f2h - 4;
  const f1w = w - 46, f2w = 220; // leave clean right bay for external steel stairs (ZERO window/door overlap!)
  const rib = (rx, ry, rw, rh) => {
    for (let xx = rx + 8; xx < rx + rw - 6; xx += 10) {
      R(c, xx, ry + 6, 2, rh - 12, 'rgba(12,18,32,0.14)');
      R(c, xx + 2, ry + 6, 1, rh - 12, 'rgba(255,255,255,0.06)');
    }
  };
  const winBox = (wx, wy, ww, wh, lit) => {
    R(c, wx - 2, wy - 2, ww + 4, wh + 4, '#242c3e');
    R(c, wx, wy, ww, wh, lit ? vg(c, wy, wy + wh, [[0, '#f4ebd4'], [0.65, '#d4c8a8'], [1, '#a89c82']]) : vg(c, wy, wy + wh, [[0, '#202b44'], [1, '#141a2c']]));
    // Half-pulled horizontal Venetian blinds at top 38%
    for (let by = wy + 3; by < wy + wh * 0.38; by += 4) R(c, wx + 1, by, ww - 2, 2, lit ? 'rgba(120,114,104,0.34)' : 'rgba(150,164,188,0.18)');
    // Sliding aluminum center mullion + bottom sill
    R(c, wx + ww / 2 - 1, wy, 2, wh, '#56627a');
    R(c, wx - 3, wy + wh + 1, ww + 6, 3, '#727e94');
    if (lit) Lights.rect(wx, wy, ww, wh, '#ffe8b8', 0.16);
  };

  // 1. Concrete foundation pads + steel under-chassis I-beam
  for (const bx of [10, f1w * 0.5 - 12, f1w - 30]) R(c, x + bx, GY - 12, 24, 12, '#626878');
  R(c, x - 2, GY - 14, f1w + 4, 5, '#2b3242');

  // 2. 1F Container Body (clean architectural slate-ivory panel + navy steel structural frame)
  R(c, x, y1, f1w, f1h, vg(c, y1, y1 + f1h, [[0, '#d8dce4'], [1, '#b4bcc8']]));
  rib(x, y1, f1w, f1h);
  // Safety-navy lower dado + subtle yellow hazard trim stripe
  R(c, x, y1 + f1h - 18, f1w, 18, '#2d4566');
  R(c, x, y1 + f1h - 21, f1w, 3, '#e2b23c');
  // Steel frame rails & corner posts
  R(c, x - 2, y1 - 3, f1w + 4, 6, '#26344a');
  R(c, x - 2, y1 - 3, 6, f1h + 5, '#26344a');
  R(c, x + f1w - 4, y1 - 3, 6, f1h + 5, '#26344a');

  // 3. 2F Container Body + Rooftop Equipment
  R(c, x + 4, y2, f2w, f2h, vg(c, y2, y2 + f2h, [[0, '#cbd2dc'], [1, '#a4aebc']]));
  rib(x + 4, y2, f2w, f2h);
  R(c, x + 4, y2 + f2h - 14, f2w, 14, '#2d4566');
  R(c, x + 2, y2 - 4, f2w + 4, 6, '#26344a'); // roof fascia I-beam
  R(c, x + 2, y2 - 4, 6, f2h + 6, '#26344a');
  R(c, x + 4 + f2w - 4, y2 - 4, 6, f2h + 6, '#26344a');
  // AC outdoor unit mounted cleanly on left wall of 2F
  acUnit(c, x - 18, y2 + 52);
  // Roof parapet & 2F walkway deck + sturdy support column + safety railing on right overhang
  R(c, x + w - 5, y1, 4, GY - y1, '#323c4e'); // vertical steel post anchoring overhang landing to ground
  R(c, x + 4 + f2w, y1 - 4, w - (f2w + 4), 5, '#3c485e');
  R(c, x + 4 + f2w, y1 - 32, w - (f2w + 4), 2.5, '#9aa6ba');
  R(c, x + 4 + f2w, y1 - 18, w - (f2w + 4), 1.5, '#7e8aa0');
  for (let px = x + f2w + 8; px <= x + w - 2; px += 15) R(c, px, y1 - 32, 2, 28, '#8894a8');

  // 4. External Galvanized Steel Stairs (right bay: x+f1w .. x+w, aligned cleanly into 2F landing!)
  const sx0 = x + f1w + 2, sx1 = x + w - 4;
  c.strokeStyle = '#3c485c'; c.lineWidth = 3.2;
  c.beginPath(); c.moveTo(sx1, GY); c.lineTo(sx0, y1 - 1); c.moveTo(sx1 - 6, GY); c.lineTo(sx0 - 6, y1 - 1); c.stroke();
  c.strokeStyle = '#8e9ab0'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(sx1, GY - 28); c.lineTo(sx0, y1 - 31); c.stroke();
  for (let s = 1; s <= 7; s++) {
    const t = s / 8, tx = sx1 + (sx0 - sx1) * t, ty = GY + (y1 - 2 - GY) * t;
    R(c, tx - 5, ty, 12, 2.5, '#6a768a');
    if (s % 2 === 0) R(c, tx + 2, ty - 26, 1.5, 26, '#7c889e');
  }

  // 5. 2F Windows (two balanced aluminum sliding windows)
  winBox(x + 26, y2 + 24, 66, 40, open && LIT(5801, st.k, 0.92));
  winBox(x + 128, y2 + 24, 66, 40, open && LIT(5802, st.k, 0.78));

  // 6. 1F Layout — Strictly Non-Overlapping Zones:
  //    [Notice Board: x+12..90] | [Office Window: x+102..166] | [Entrance Door: x+187..229, center=b.door]
  // 6a. Weatherproof Glass-Front Recruitment & Safety Notice Board
  RR(c, x + 12, y1 + 14, 78, 62, 3, '#22324a');
  R(c, x + 15, y1 + 17, 72, 15, '#e2b23c');
  T(c, '일용직 모집', x + 51, y1 + 25, 9.5, '#182030', 900);
  R(c, x + 15, y1 + 33, 72, 40, '#f0ede4');
  T(c, '05:00 ~ 19:00', x + 51, y1 + 45, 8.5, '#2b3a50', 700);
  T(c, '안전모 착용 필수', x + 51, y1 + 58, 8, '#b83c32', 700);
  R(c, x + 20, y1 + 66, 62, 2, 'rgba(40,52,70,0.22)');

  // 6b. 1F Office Sliding Window (clean 20px gap from door!)
  winBox(x + 102, y1 + 20, 64, 42, open);

  // 6c. Steel-Framed Entrance Door + Awning Canopy + Porch Light + 2-Step Steel Stairs
  const dcx = b.door - cam;
  // Awning canopy above door
  PG(c, [dcx - 28, y1 + 8, dcx + 28, y1 + 8, dcx + 32, y1 + 16, dcx - 32, y1 + 16], '#263854');
  R(c, dcx - 32, y1 + 16, 64, 2, '#e2b23c');
  // Porch lamp under canopy
  R(c, dcx - 6, y1 + 18, 12, 3, '#f6ecc8');
  if (open) Lights.glow(dcx, y1 + 26, 62, '#ffe4a8', 0.24);
  // Door leaf (clean steel frame + frosted upper glass + handle)
  R(c, dcx - 21, y1 + 22, 42, 82, '#222c3e');
  R(c, dcx - 18, y1 + 25, 36, 79, '#485c78');
  R(c, dcx - 13, y1 + 31, 26, 30, open ? vg(c, y1 + 31, y1 + 61, [[0, '#f0e6cc'], [1, '#b8b09c']]) : '#182238');
  R(c, dcx + 10, y1 + 68, 3, 12, '#d8dce6'); // handle
  // 2-step steel entrance steps to ground
  R(c, dcx - 25, GY - 12, 50, 6, '#7a8496');
  R(c, dcx - 28, GY - 6, 56, 6, '#5c6678');

  // 7. Rooftop Architectural Signboard with Green Safety Cross + Bracket Lights
  const sw = 196, sx = x + 20, sy = y2 - 36;
  R(c, sx + 22, sy + 28, 3, 10, '#2a364a');
  R(c, sx + sw - 25, sy + 28, 3, 10, '#2a364a');
  RR(c, sx, sy, sw, 30, 4, '#1f3352');
  R(c, sx, sy + 27, sw, 3, '#e2b23c');
  // Green safety cross emblem on left of sign
  E(c, sx + 18, sy + 14, 9, 9, '#2e8b57');
  R(c, sx + 16.5, sy + 8, 3, 12, '#f2f6f0');
  R(c, sx + 12, sy + 12.5, 12, 3, '#f2f6f0');
  T(c, '현장 사무소 · 초아 2구역', sx + 108, sy + 15, 12.5, '#f2f6fc', 800);
  Lights.glow(sx + sw / 2, sy + 14, 110, '#dbe8ff', 0.14);

  // 8. Small orange safety cone beside stairs
  const cx = x + f1w + 26;
  PG(c, [cx - 7, GY, cx - 2, GY - 20, cx + 2, GY - 20, cx + 7, GY], '#e05e28');
  R(c, cx - 4, GY - 12, 8, 3, '#f4f4f0');
  R(c, cx - 9, GY - 2, 18, 2.5, '#2a2e38');
};
// building under construction behind a hoarding fence
BUILD_ART.frame = (c, b, st, x) => {
  const floors = 7, fh = 54, top = GY - floors * fh - 16;
  R(c, x + 10, top, b.w - 20, GY - top, rgba('#141828', 0.9));
  for (let f = 0; f < floors; f++) { const y = GY - (f + 1) * fh; R(c, x + 6, y, b.w - 12, 8, '#7a8094'); R(c, x + 6, y + 8, b.w - 12, 3, 'rgba(0,0,20,0.3)'); }
  for (let i = 0; i <= 6; i++) { const cx = x + 16 + i * 94; R(c, cx, top, 12, GY - top, vg(c, top, GY, [[0, '#6a7084'], [1, '#4a5064']])); for (let k = 0; k < 3; k++) R(c, cx + 2 + k * 4, top - 18, 1.5, 18, '#6a5444'); }
  for (let f = 0; f < 3; f++) if (LIT(300 + f, st.k, 0.6)) { const y = GY - (f + 2) * fh + 14; Lights.glow(x + 120 + f * 160, y + 20, 70, '#f0e0c0', 0.18); R(c, x + 110 + f * 160, y + 30, 20, 4, '#e8e0c8'); }
  c.strokeStyle = 'rgba(160,160,176,0.75)'; c.lineWidth = 1.5; c.beginPath(); // scaffold on the left
  for (let i = 0; i < 5; i++) { c.moveTo(x - 6 + i * 44, top + 30); c.lineTo(x - 6 + i * 44, GY); }
  for (let y = top + 40; y < GY; y += 27) { c.moveTo(x - 6, y); c.lineTo(x + 170, y); }
  c.stroke(); for (let y = top + 67; y < GY; y += 54) R(c, x - 6, y, 176, 4, '#6a5a48');
  R(c, x + 320, top - 4, 270, 230, rgba('#24504a', 0.6)); for (let xx = x + 320; xx < x + 590; xx += 30) R(c, xx, top - 4, 1, 230, rgba('#0a2420', 0.4)); // safety net
  R(c, x - 20, GY - 118, b.w + 40, 118, vg(c, GY - 118, GY, [[0, '#c4c8d2'], [1, '#949aa8']]));       // hoarding
  for (let xx = x - 20; xx < x + b.w + 20; xx += 64) R(c, xx, GY - 118, 2, 118, 'rgba(0,0,20,0.18)');
  R(c, x - 20, GY - 118, b.w + 40, 16, '#2a5a9a'); R(c, x - 20, GY - 14, b.w + 40, 14, '#5a6070');
  T(c, '초아 2구역 재개발 사업', x + b.w / 2, GY - 72, 18, '#2a3a5a', 800); T(c, '안전제일 · 관계자 외 출입금지', x + b.w / 2, GY - 44, 12, '#3a4a6a', 600);
  E(c, x + 40, GY - 60, 16, 16, '#3a8a5a'); R(c, x + 37, GY - 71, 6, 22, '#eef2ea'); R(c, x + 29, GY - 63, 22, 6, '#eef2ea'); // green safety cross
};

// ---------- new props ----------
PROP_ART.taxi = (c, x) => {
  // Pedestal base, lit pole edge, matte-framed TAXI stand plate with header & sub-label
  RR(c, x - 9, GY - 6, 18, 6, 2, '#1d2648');
  R(c, x - 2.5, GY - 114, 5, 108, '#1e2752'); R(c, x - 2.5, GY - 114, 1.5, 108, '#36467e');
  RR(c, x - 28, GY - 150, 56, 38, 4, '#222b4a'); // 2px matte dark frame
  RR(c, x - 26, GY - 148, 52, 34, 3, '#e8c47c');
  R(c, x - 26, GY - 148, 52, 13, '#1e2748'); // dark header bar
  T(c, 'TAXI', x, GY - 141.5, 11, '#f4d284', 800); T(c, '택시 승강장', x, GY - 124, 9, '#1a2034', 800);
};
// Rooftop shack drawn BEHIND buildings so f85's facade & rooftop parapet naturally sit IN FRONT of the shack's lower base (zero overlap!)
PROP_ART.rooftop_shack = (c, x, p, st) => {
  if (typeof G === 'undefined' || G.startLoc !== 'st_shop') return;
  const P = (st && st.P) || { k: 0 }, night = P.k > 0.35;
  const rfY = GY - 346; // tucked neatly right behind f85's parapet (f85 top ~ GY-354)
  const rx = x - 184, rw = 122, rh = 72;
  R(c, rx, rfY - rh, rw, rh + 10, nk(P, '#c8c4bc', '#4a5264'));
  R(c, rx, rfY - rh, rw, 5, nk(P, '#7a7e86', '#2e3444'));
  PG(c, [rx - 8, rfY - rh, rx + rw + 8, rfY - rh, rx + rw + 12, rfY - rh + 8, rx - 12, rfY - rh + 8], nk(P, '#3e5466', '#1e2a3c'));
  R(c, rx + 18, rfY - 52, 42, 26, '#262e3e');
  R(c, rx + 20, rfY - 50, 38, 22, night ? '#f0cf8c' : '#8aa2b6');
  R(c, rx + 38, rfY - 50, 2, 22, '#262e3e');
  if (night) Lights.rect(rx + 20, rfY - 50, 38, 22, '#ffe0a0', 0.28);
  R(c, rx + 76, rfY - 56, 28, 58, '#2c3c36'); R(c, rx + 79, rfY - 53, 22, 55, '#446056');
  R(c, rx + 83, rfY - 47, 14, 16, night ? '#ecd094' : '#7894a6');
  RR(c, rx - 22, rfY - 38, 18, 40, 4, nk(P, '#4a7a9a', '#264258'));
};
PROP_ART.rooftop_door = (c, x, p, st) => {
  if (typeof G === 'undefined' || G.startLoc !== 'st_shop') return;
  const P = (st && st.P) || { k: 0 }, night = P.k > 0.35;
  const rfY = GY - 346;
  // Full architectural galvanized steel external staircase tucked strictly inside the alley (x-36 .. x+36, ZERO overlap over f85!)
  const col = nk(P, '#525c70', '#2a3242'), rail = nk(P, '#8a96ac', '#4c566c'), tread = nk(P, '#6c768a', '#3a4254');
  R(c, x - 36, rfY, 5, GY - rfY, col);
  R(c, x + 34, rfY, 5, GY - rfY, col);

  const flight = (x0, y0, x1, y1, steps) => {
    c.strokeStyle = col; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = rail; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, y0 - 26); c.lineTo(x1, y1 - 26); c.stroke();
    for (let k = 1; k <= steps; k++) {
      const t = k / (steps + 1);
      const sx = x0 + (x1 - x0) * t, sy = y0 + (y1 - y0) * t;
      R(c, sx - 6, sy - 1.5, 12, 3, tread);
      if (k % 2 === 1) R(c, sx - 0.8, sy - 26, 1.6, 26, rail);
    }
  };
  const yL1 = GY - 118, yL2 = GY - 232, yL3 = rfY;
  for (const ly of [yL1, yL2, yL3]) {
    R(c, x - 38, ly, 78, 5, col); R(c, x - 38, ly, 78, 1.5, rail);
    R(c, x - 38, ly - 26, 78, 2, rail);
    for (let u = x - 34; u <= x + 34; u += 17) R(c, u, ly - 26, 1.5, 26, rail);
  }
  flight(x + 30, GY - 6, x - 30, yL1 + 3, 7);
  flight(x - 30, yL1,    x + 30, yL2 + 3, 7);
  flight(x + 30, yL2,    x - 30, yL3 + 3, 7);

  // Ground-level recessed stairwell vestibule door + canopy + warm porch lamp
  RR(c, x - 32, GY - 114, 64, 114, 2, nk(P, '#363c4a', '#1c202c'));
  R(c, x - 24, GY - 104, 48, 104, nk(P, '#3c5a4f', '#223630'));
  R(c, x - 18, GY - 96, 36, 34, night ? '#d8bc82' : '#7b98aa');
  R(c, x - 18, GY - 80, 36, 2, '#2d453d');
  RR(c, x + 13, GY - 54, 5, 12, 1.5, '#d8c27a');
  PG(c, [x - 36, GY - 118, x + 36, GY - 118, x + 38, GY - 111, x - 38, GY - 111], '#243044');
  E(c, x, GY - 108, 3.5, 3, '#fff0c8');
  if (night) Lights.glow(x, GY - 104, 56, '#ffe0a4', 0.28);
  RR(c, x - 36, GY - 140, 72, 19, 3, '#1a2232');
  R(c, x - 36, GY - 123, 72, 2, '#d8b464');
  T(c, '옥탑방 출입구', x, GY - 130.5, 9.5, '#f2d488', 800);
};
AREAS.town.props.push({ kind: 'rooftop_shack', x: 33470, behindBld: true });
AREAS.town.props.push({ kind: 'rooftop_door', x: 33470 });
Object.assign(PROP_REACH, { rooftop_door: 84, rooftop_shack: 240 });
// highway on-ramp under the overpass: big guide sign and a ramp rail
PROP_ART.onramp = (c, x) => { // guide sign on a cantilever pole at the foot of the ramp, kept below the deck
  R(c, x - 3, GY - 168, 6, 168, '#3a4258'); R(c, x - 3, GY - 168, 132, 5, '#3a4258'); R(c, x + 2, GY - 163, 20, 3, '#3a4258');
  RR(c, x + 6, GY - 160, 206, 48, 4, '#e8eee8'); RR(c, x + 9, GY - 157, 200, 42, 3, '#1e6a4a');
  T(c, '고속도로 진입로', x + 109, GY - 143, 14, '#f2f4ee', 800); T(c, '들녘마을 · 바람곶 ↗', x + 109, GY - 125, 11, '#f2f4ee', 700);
};
PROP_ART.worklight = (c, x) => {
  const h = 230; c.strokeStyle = '#3a3e52'; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(x - 22, GY); c.lineTo(x - 3, GY - h); c.moveTo(x + 22, GY); c.lineTo(x + 3, GY - h); c.moveTo(x, GY); c.lineTo(x, GY - h); c.stroke();
  R(c, x - 26, GY - h - 4, 52, 4, '#3a3e52');
  for (const [dx, dy] of [[-18, -22], [6, -22], [-18, -4], [6, -4]]) { R(c, x + dx, GY - h + dy - 4, 14, 12, '#2a2e40'); R(c, x + dx + 2, GY - h + dy - 2, 10, 8, '#eef2f8'); }
  Lights.glow(x, GY - h - 4, 120, '#e8f0ff', 0.2); Lights.pool(x, GY + 14, 150, 18, '#e8f0ff', 0.12);
};

BUILD_ART.salon = (c, b, st, x, cam, open) => {
  const base = GY - 168, top = base - 2 * 64 - 8, ex = b.door - cam;
  facadeBody(c, x, top, b.w, GY - top, '#5a606c', '#3c424e');
  floorsUp(c, x, b.w, base, 2, 64, 193, st, { cols: 3 }); roofTop(c, x, top, b.w, 193);
  R(c, x, base, b.w, 38, '#2b3440'); R(c, x, base + 38, b.w, 3, '#88b4b0');
  sign(c, x + 26, base + 6, b.w - 52, 26, b.name, 'teal', 14);
  storefront(c, x + 16, b.w - 32, 122, open, '#343c48', y => {
    R(c, x + 16, y, b.w - 32, 122, vg(c, y, GY, [[0, '#ece8e2'], [1, '#b8b2a8']]));
    // Salon mirrors, pendant lights & styling chairs
    for (let k = 0; k < 3; k++) {
      const mx = x + 36 + k * 74;
      RR(c, mx, y + 20, 40, 56, 8, '#c6dce4');
      c.strokeStyle = '#6a7482'; c.lineWidth = 2; c.beginPath(); c.roundRect(mx, y + 20, 40, 56, 8); c.stroke();
      R(c, mx + 6, y + 24, 8, 44, 'rgba(255,255,255,0.28)');
      R(c, mx + 12, GY - 34, 18, 22, '#2d323c'); R(c, mx + 19, GY - 12, 4, 12, '#6a707a');
    }
    Lights.rect(x + 16, y, b.w - 32, 122, '#fff4e6', 0.14);
  });
  glassDoorF(c, ex, 98, '#343c48', open);
  // Classic matte salon striped pole beside the door
  const px = x + 10, py = GY - 92;
  R(c, px, py - 4, 12, 4, '#c8ccd4'); R(c, px, py + 44, 12, 4, '#c8ccd4');
  R(c, px + 1, py, 10, 44, '#f0eee8');
  for (let i = 0; i < 4; i++) PG(c, [px + 1, py + i * 11, px + 11, py + i * 11 + 4, px + 11, py + i * 11 + 8, px + 1, py + i * 11 + 4], i % 2 ? '#c84a4a' : '#3e6ea8');
};

BUILD_ART.lotto = (c, b, st, x, cam, open) => {
  const h = 158, top = GY - h;
  facadeBody(c, x, top, b.w, h, '#284a48', '#183034');
  R(c, x, top, b.w, 34, '#1b6446'); R(c, x, top + 34, b.w, 3, '#e8c458');
  sign(c, x + 16, top + 6, b.w - 32, 24, '🍀 행운 복권방', 'teal', 13);
  storefront(c, x + 14, b.w - 28, 92, open, '#30544e', y => {
    R(c, x + 14, y, b.w - 28, 92, vg(c, y, GY, [[0, '#f2e4b8'], [1, '#b89a64']]));
    RR(c, x + 28, y + 14, 72, 42, 4, '#243a34');
    T(c, '1등 5천만', x + 64, y + 35, 10, '#ffe078', 800);
    R(c, x + 14, y + 66, b.w - 28, 26, '#483828');
    Lights.rect(x + 14, y, b.w - 28, 92, '#ffe89a', 0.16);
  });
  R(c, x - 4, GY - 110, b.w + 8, 14, '#c89832');
  for (let i = 0; i < b.w; i += 24) R(c, x + i, GY - 110, 12, 14, '#22684a');
};

BUILD_ART.casino = (c, b, st, x, cam, open) => {
  const h = 212, top = GY - h;
  facadeBody(c, x, top, b.w, h, '#2c1c3c', '#160e24');
  R(c, x - 4, top + 8, b.w + 8, 42, '#1c122c');
  c.strokeStyle = '#e8c058'; c.lineWidth = 2; c.strokeRect(x - 2, top + 10, b.w + 4, 38);
  T(c, '★ GOLDEN SLOT LOUNGE ★', x + b.w / 2, top + 29, 14, '#ffd870', 900);
  for (let i = 0; i < 12; i++) E(c, x + 14 + i * ((b.w - 28) / 11), top + 12, 2.5, 2.5, i % 2 ? '#fff0a8' : '#f0a858');
  Lights.glow(x + b.w / 2, top + 28, 170, '#f0b858', 0.22);
  storefront(c, x + 24, b.w - 48, 104, true, '#5a3a6a', y => {
    R(c, x + 24, y, b.w - 48, 104, vg(c, y, GY, [[0, '#2a183a'], [1, '#120a1c']]));
    for (let k = 0; k < 3; k++) {
      const mx = x + 44 + k * 76;
      RR(c, mx, y + 26, 46, 68, 5, '#3c244c');
      RR(c, mx + 6, y + 36, 34, 18, 2, '#ffe89c');
      T(c, '777', mx + 23, y + 45.5, 10, '#c83434', 900);
    }
    Lights.rect(x + 24, y, b.w - 48, 104, '#f8c868', 0.16);
  });
  R(c, x + b.w / 2 - 42, GY - 122, 84, 16, '#9c2c48');
  T(c, '24H OPEN', x + b.w / 2, GY - 114, 9.5, '#fff4dc', 800);
};

PROP_ART.market_manhole = (c, x, st) => {
  const open = typeof G !== 'undefined' && !!G.foundMarket;
  E(c, x, GY + 58, 28, 9, '#22262e');
  E(c, x, GY + 57, 24, 7.5, open ? '#363c48' : '#2d313a');
  c.strokeStyle = open ? 'rgba(232,194,104,0.55)' : 'rgba(255,255,255,0.12)'; c.lineWidth = 1.2;
  c.beginPath(); c.ellipse(x, GY + 57, 20, 6, 0, 0, Math.PI * 2); c.stroke();
  for (let dx = -12; dx <= 12; dx += 6) R(c, x + dx - 1, GY + 55, 2, 4, '#181b22');
};
PROP_ART.npc_grey = () => {};
PROP_ART.npc_grey_alter = () => {};
PROP_ART.npc_white = () => {};

fillArea(AREAS.town, []); // dummies carry no signs, so props may stand in front of them
