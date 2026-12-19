'use strict';
// Simple Calm Matte Dark-Slate UI (unified with CYOA: quiet #151a24/#191f2c matte surfaces + 1px hairline border + muted #7ab0e0 accent).
// Zero glare, zero glass distortion, 100% file:// compatible.

const UIC = {
  plate: '#171c27',
  surface: '#1e2432',
  dark: '#131822',
  frame: 'rgba(255,255,255,0.10)',
  border: 'rgba(255,255,255,0.08)',
  accent: '#7ab0e0',
  teal: '#62b8b0',
  text: '#e8edf5',
  dim: '#98a3b6',
  faint: '#687386',
  bad: '#e07a7a',
  good: '#6ec898',
};
const KEYS = { act: ['E', 'A'], run: ['Shift', 'B'], dodge: ['V', 'RB'], menu: ['Tab', '≡'], cancel: ['Esc', 'B'], tabs: ['1~5', 'LB RB'], sort: ['R', 'X'], car: ['C', 'View'], phone: ['P', 'LT'], auto: ['G', 'L3'], wait: ['T', '시계'], speed: ['B', '배속'], move: ['방향키', '십자키'], pick: ['↑↓', '▲▼'] };
const key = k => KEYS[k][Input.state.pad ? 1 : 0];
const pad2 = n => String(n).padStart(2, '0');
const fmtMoney = n => '₩ ' + Math.round(n).toLocaleString('ko-KR');
const clockStr = m => `${pad2(Math.floor(m / 60) % 24)}:${pad2(Math.floor(m % 60))}`;
function phaseName(h) { return h >= 4 && h < 6.5 ? '새벽' : h >= 6.5 && h < 18.5 ? '낮' : h >= 18.5 && h < 21 ? '저녁' : '밤'; }
function textW(c, s, size, weight = 500) { c.font = `${weight} ${size}px ${FONT}`; return c.measureText(s).width; }

function panel(c, x, y, w, h, a = 1, r = 10) {
  const rad = Math.min(r, 12, w * 0.45, h * 0.45);
  const alpha = clamp(0.86 + (a - 1) * 0.14, 0.78, 0.96);
  c.save();
  RR(c, x, y, w, h, rad, `rgba(21,26,36,${alpha.toFixed(2)})`);
  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 1;
  c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, rad); c.stroke();
  c.restore();
}
const capW = (c, s) => Math.max(22, textW(c, s, 11.5, 700) + 12);
function keyCap(c, x, y, s) {
  const w = capW(c, s);
  RR(c, x, y - 10, w, 20, 5, '#252c3b');
  c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1;
  c.beginPath(); c.roundRect(x + 0.5, y - 9.5, w - 1, 19, 5); c.stroke();
  T(c, s, x + w / 2, y + 0.5, 11.5, '#e8edf5', 700);
  return w;
}
// right-aligned row of [key] label pairs ending at x
function hintRow(c, x, y, pairs, fill = UIC.dim) {
  for (let i = pairs.length - 1; i >= 0; i--) {
    const [k, label] = pairs[i], lw = textW(c, label, 12, 500);
    x -= lw; T(c, label, x, y + 0.5, 12, fill, 500, 'left');
    x -= 6 + capW(c, k); keyCap(c, x, y, k); x -= 16;
  }
  return x;
}
function wrappedRows(c, s, maxW, size, weight) {
  c.font = `${weight} ${size}px ${FONT}`;
  const rows = [];
  let line = '';
  for (const word of s.match(/\S+\s*|\s+/g) || []) {
    if (line && c.measureText((line + word).trimEnd()).width > maxW) {
      rows.push(line);
      line = '';
    }
    line += word;
    while (line.length > 1 && c.measureText(line.trimEnd()).width > maxW) {
      let cut = line.length - 1;
      while (cut > 1 && c.measureText(line.slice(0, cut)).width > maxW) cut--;
      rows.push(line.slice(0, cut));
      line = line.slice(cut);
    }
  }
  if (line) rows.push(line);
  return rows;
}
function wrapText(c, s, x, y, maxW, size, lh, fill, weight = 500) {
  wrappedRows(c, s, maxW, size, weight).forEach((line, i) =>
    T(c, line.trimEnd(), x, y + i * lh, size, fill, weight, 'left'));
}
function locName(G, player) { return G.inside ? roomOf(G.inside).name : segAt(player.x).name; }
const areaLoc = (G, player) => (G.inside ? '' : AREA.name + ' · ');

// strip map: segments as bands, doors as ticks, the view as a frame, the player as a dot
const mapX = (G, player) => (G.inside ? G.street.x : player.x);
// clickable regions, rebuilt every frame by the draw code; main.js runs the topmost one under a click
const HITS = [];
const uiHit = (x, y, w, h, fn) => HITS.push({ x, y, w, h, fn });
const hitAt = (mx, my) => { for (let i = HITS.length - 1; i >= 0; i--) { const h = HITS[i]; if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h; } return null; };
// hint row that also registers each hint as a button (fns keyed by label)
function hintRowHit(c, x, y, pairs, fns) {
  const x0 = x;
  for (let i = pairs.length - 1; i >= 0; i--) { const [k, label] = pairs[i], w = capW(c, k) + 6 + textW(c, label, 12, 500); if (fns[label]) uiHit(x - w - 4, y - 14, w + 8, 28, fns[label]); x -= w + 16; }
  hintRow(c, x0, y, pairs);
}
function drawMinimap(c, G, player, x, y, w, labels) {
  const sc = w / WORLD_W, px = mapX(G, player), cam = ((G.inside ? G.street.cam : G.cam) % WORLD_W + WORLD_W) % WORLD_W;
  for (const s of SEGMENTS) {
    RR(c, x + s.x0 * sc + 1, y, (s.x1 - s.x0) * sc - 2, 8, 2, rgba(s.color, 0.85));
    if (labels) T(c, s.name, x + (s.x0 + s.x1) / 2 * sc, y - 16, 14, UIC.text, 600);
  }
  c.strokeStyle = rgba(UIC.text, 0.55); c.lineWidth = 1; c.strokeRect(x + cam * sc + 0.5, y - 3.5, W * sc, 15);
  const tx = G.rider.task && AREA.id === 'town' ? riderTarget() : null;
  if (tx != null) PG(c, [x + tx * sc - 5, y - 7, x + tx * sc + 5, y - 7, x + tx * sc, y + 1], '#e8a040'); // delivery target
  E(c, x + px * sc, y + 4, labels ? 5 : 4, labels ? 5 : 4, '#ffffff');
}

function drawHUD(c, G, player, P, now) {
  HITS.length = 0;
  domTick(); // intro.js: hide text fields nobody drew this frame
  if (G.ui && INTRO_KINDS.includes(G.ui.kind)) return drawIntroUI(c, G.ui); // title, prologue and CYOA draw over the bare street
  const h = G.minutes / 60;
  const mobHUD = typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive();
  if (!mobHUD) {
  // clock pill (matte dark-slate — click to open Time Wait menu; side chip toggles 1x/2x/4x speed!)
  panel(c, 22, 18, 206, 58, 0.92, 16);
  if (!G.ui && !G.transit && typeof openWaitMenu === 'function') uiHit(22, 18, 206, 58, () => openWaitMenu());
  RR(c, 30, 26, 42, 42, 12, 'rgba(255,255,255,0.10)');
  const ix = 51, iy = 47;
  if (P.k < 0.5) {
    c.save(); c.beginPath(); c.rect(ix - 14, iy - 14, 28, 15); c.clip(); E(c, ix, iy + 1, 10, 10, '#f4b56a'); c.restore();
    R(c, ix - 12, iy + 3, 24, 1.5, '#f4cc88'); R(c, ix - 7, iy + 7, 14, 1.5, 'rgba(244,204,136,0.55)');
  } else {
    c.save(); c.beginPath(); c.rect(ix - 20, iy - 20, 40, 40); c.arc(ix + 5, iy - 3, 9, 0, Math.PI * 2, true); c.clip('evenodd'); E(c, ix, iy, 10, 10, '#f4f0dc'); c.restore();
  }
  T(c, clockStr(G.minutes), 84, 39, 23, UIC.text, 700, 'left');
  T(c, `${G.day}일차 · ${phaseName(h)} · T대기`, 85, 61, 11, UIC.dim, 500, 'left');
  // Compact matte speed & auto-walk chips beside the clock pill (zero visual clutter!)
  if (!G.ui && !G.transit) {
    const tSc = G.timeScale || 1;
    panel(c, 234, 18, 52, 28, 0.90, 9);
    if (tSc > 1) RR(c, 235, 19, 50, 26, 8, 'rgba(122,176,224,0.22)');
    T(c, `${tSc}×`, 260, 32.5, 12.5, tSc > 1 ? UIC.accent : UIC.text, 700);
    if (typeof cycleTimeScale === 'function') uiHit(234, 18, 52, 28, () => cycleTimeScale());
    const aw = player.autoWalk || 0;
    panel(c, 234, 50, 52, 26, 0.90, 9);
    if (aw) RR(c, 235, 51, 50, 24, 8, 'rgba(110,200,152,0.22)');
    T(c, aw ? (aw > 0 ? '자동→' : '←자동') : 'G자동', 260, 63.5, 10.5, aw ? UIC.good : UIC.dim, 700);
    uiHit(234, 50, 52, 26, () => { Input.tapVirt('auto'); });
  }
  // location pill
  const inB = G.inside && BUILDINGS.find(q => q.inside === G.inside), loc = areaLoc(G, player) + locName(G, player), lw = textW(c, loc, 13, 600) + 34;
  panel(c, 22, 86, lw, 30, 0.88, 14); RR(c, 32, 94, 4, 14, 2, inB ? UIC.accent : segAt(player.x).color); T(c, loc, 44, 101.5, 13, UIC.text, 600, 'left');
  // active quest tracker pill under location
  let qy = 124;
  if (G.quests && !G.ui) {
    const qLines = [];
    if (G.quests.q_plant === 'active') qLines.push('의뢰: 바람곶 원전 경비 제압 → 주제어실 안전 정지');
    else if (G.quests.q_plant === 'sabotaged') qLines.push('의뢰: 바람곶 해수욕장 하얀 치어에게 보고 (₩450만)');
    if (G.quests.q_intel === 'active') qLines.push(countItem('secret_doc') ? '의뢰: 하수구 암시장 정보상에게 기밀 문서 전달 (₩550만)' : '의뢰: 7사단 정면 돌파 → 무기고 기밀 금고 탈취');
    if (G.quests.q_rat === 'active') qLines.push(countItem('smuggle_crate') ? '의뢰: 하수구 쥐 수인에게 밀수 화물 전달 (₩320만)' : '의뢰: 하수구 끝 펌프실 거대 쥐 우두머리 처치 → 화물 회수');
    if (G.bmTrauma && G.bmTrauma.active && G.bmTrauma.day === G.day) qLines.push('긴급 의뢰: 지하 암시장 정보상 — 경찰 총상 환자 비밀 처치 (응급 구급 키트 ×1)');
    if (typeof goalProgressText === 'function') {
      const gt = goalProgressText();
      if (gt) qLines.push(gt);
    }
    for (const ql of qLines) {
      const qw = textW(c, ql, 11.5, 600) + 30;
      panel(c, 22, qy, qw, 28, 0.90, 12); RR(c, 30, qy + 7, 3.5, 14, 2, UIC.accent);
      T(c, ql, 41, qy + 14.5, 11.5, UIC.text, 600, 'left');
      qy += 34;
    }
  }
  // money + status glass widget
  const sx = W - 22 - 242;
  panel(c, sx, 18, 242, 114, 0.94, 16);
  RR(c, sx + 10, 26, 222, 30, 10, 'rgba(255,255,255,0.08)');
  T(c, '소지금', sx + 20, 41.5, 11.5, UIC.dim, 600, 'left'); T(c, fmtMoney(G.money), sx + 222, 41.5, 16, '#ffffff', 800, 'right');
  const bx = sx + 74, bw = 114, f = G.hp / G.hpMax;
  T(c, '체력', sx + 16, 70, 11.5, UIC.dim, 600, 'left');
  RR(c, bx, 66, bw, 7, 3.5, 'rgba(255,255,255,0.14)'); if (f > 0.005) RR(c, bx, 66, Math.max(6, bw * f), 7, 3.5, f > 0.3 ? UIC.good : UIC.bad);
  T(c, String(Math.round(G.hp)), sx + 226, 70, 12, UIC.text, 700, 'right');
  const fs = G.sta / (typeof staMaxOf === 'function' ? staMaxOf() : G.staMax);
  T(c, '스태미나', sx + 16, 92, 11.5, UIC.dim, 600, 'left');
  RR(c, bx, 88, bw, 7, 3.5, 'rgba(255,255,255,0.14)'); if (fs > 0.005) RR(c, bx, 88, Math.max(6, bw * fs), 7, 3.5, G.tired ? UIC.bad : '#f0be58');
  T(c, String(Math.round(G.sta)), sx + 226, 92, 12, UIC.text, 700, 'right');
  const fst = G.stress / 100;
  T(c, '스트레스', sx + 16, 114, 11.5, UIC.dim, 600, 'left');
  RR(c, bx, 110, bw, 7, 3.5, 'rgba(255,255,255,0.14)'); if (fst > 0.01) RR(c, bx, 110, Math.max(6, bw * fst), 7, 3.5, G.stress > 50 ? UIC.bad : '#a892e8');
  T(c, String(Math.round(G.stress)), sx + 226, 114, 12, UIC.text, 700, 'right');
  // Equipped firearm ammo badge + active stimpack buffs & addiction pill right under status widget
  let ryHud = 138;
  const ammoId = typeof Combat !== 'undefined' && Combat.ammoFor && Combat.ammoFor(G.equip.weapon);
  if (ammoId && !G.ui) {
    const cnt = typeof countItem === 'function' ? countItem(ammoId) : 0;
    const wName = ITEMS[G.equip.weapon]?.name || '총기';
    const aName = ITEMS[ammoId]?.name || '탄약';
    panel(c, sx, ryHud, 242, 30, 0.90, 12);
    RR(c, sx + 10, ryHud + 7, 3.5, 16, 2, cnt > 0 ? '#f0be58' : UIC.bad);
    T(c, `${wName} · ${aName}`, sx + 20, ryHud + 15.5, 11.5, UIC.dim, 600, 'left');
    T(c, cnt > 0 ? `${cnt}발` : '탄약 없음', sx + 230, ryHud + 15.5, 12.5, cnt > 0 ? '#ffffff' : UIC.bad, 800, 'right');
    ryHud += 35;
  }
  if (!G.ui && typeof restedInfo === 'function') {
    const ri = restedInfo();
    if (ri.active) {
      const col = ri.tier >= 2 ? '#7cc8a8' : '#e8c268';
      const rh = Math.ceil(ri.remMin / 60);
      const timeTxt = ri.remMin >= 60 ? `${rh}시간` : `${ri.remMin}분`;
      const xpPct = Math.round((ri.xpMul - 1) * 100), payPct = Math.round((ri.payMul - 1) * 100);
      panel(c, sx, ryHud, 242, 26, 0.90, 10);
      RR(c, sx + 10, ryHud + 6, 3.5, 14, 2, col);
      T(c, `${ri.label} · XP+${xpPct}% · 급여+${payPct}%`, sx + 20, ryHud + 13.5, 10.5, '#ffffff', 700, 'left');
      T(c, timeTxt, sx + 230, ryHud + 13.5, 10.5, col, 700, 'right');
      ryHud += 30;
    }
  }
  if (!G.ui && G.buffs) {
    for (const [bk, lbl, col] of [['atk', '전투 스팀팩', '#e86666'], ['speed', '아드레날린', '#56c2a8'], ['focus', '각성 집중제', '#6ca4e8']]) {
      const rem = (G.buffs[bk] || 0) - now;
      if (rem > 0.5) {
        panel(c, sx, ryHud, 242, 26, 0.90, 10);
        RR(c, sx + 10, ryHud + 6, 3.5, 14, 2, col);
        T(c, lbl, sx + 20, ryHud + 13.5, 11, '#ffffff', 700, 'left');
        T(c, `${Math.ceil(rem)}초`, sx + 230, ryHud + 13.5, 11, col, 700, 'right');
        ryHud += 30;
      }
    }
  }
  if (!G.ui && (G.addict || 0) >= 25) {
    const ad = Math.round(G.addict);
    const sev = ad >= 80 ? '중증 약물 중독' : ad >= 50 ? '약물 의존 증세' : '약물 잔류';
    const col = ad >= 80 ? UIC.bad : ad >= 50 ? '#f09458' : '#d8c26a';
    panel(c, sx, ryHud, 242, 26, 0.90, 10);
    RR(c, sx + 10, ryHud + 6, 3.5, 14, 2, col);
    T(c, sev, sx + 20, ryHud + 13.5, 11, col, 700, 'left');
    T(c, `${ad}%`, sx + 230, ryHud + 13.5, 11, '#ffffff', 700, 'right');
  }
  // delivery rider: where to go next
  const tk = G.rider.task;
  if (tk && !G.ui) {
    const tx = riderTarget(), d = AREA.id === 'town' && !G.inside ? (((tx - player.x) % WORLD_W) + WORLD_W * 1.5) % WORLD_W - WORLD_W / 2 : null;
    const line1 = tk.stage === 'pickup' ? `픽업 · ${tk.fromName}` : `전달 · ${tk.to}`, line2 = `${fmtMoney(tk.fee)} · ${clockStr(tk.due % 1440)}까지` + (d == null ? '' : ` · ${d < 0 ? '←' : '→'} ${Math.max(10, Math.round(Math.abs(d) / 58 / 10) * 10)}m`);
    const cw = Math.max(textW(c, line1, 14, 700), textW(c, line2, 12, 500)) + 42;
    panel(c, 22, qy, cw, 54, 0.92, 14); RR(c, 32, qy + 11, 3.5, 32, 2, '#f0be58');
    T(c, line1, 44, qy + 18, 14, UIC.text, 700, 'left'); T(c, line2, 44, qy + 38, 12, UIC.dim, 500, 'left');
  }
  } // end !mobHUD (on mobile, native #m-hud displays crisp time/loc/money/stats/quests without cluttering or clipping!)
  // area banner when entering a new part of town
  const bt = now - G.segT;
  if (bt < 3.2 && !G.inside && !G.ui) {
    const a = clamp(Math.min(bt / 0.4, (3.2 - bt) / 0.7), 0, 1), name = segAt(player.x).name, nw = textW(c, name, 22, 700);
    c.save(); c.globalAlpha = a;
    panel(c, W / 2 - nw / 2 - 44, 118, nw + 88, 46, 0.88, 22);
    T(c, name, W / 2, 141.5, 22, '#ffffff', 700);
    c.restore();
  }
  // Transit HUD (when riding cutaway Bus / Subway / Taxi!) vs normal minimap/controls
  if (G.transit) {
    if (!G.ui) {
      const tr = G.transit, prog = clamp(tr.t / Math.max(0.1, tr.dur), 0, 1);
      const remMin = Math.max(1, Math.ceil(tr.totalMins - tr.addedMins));
      const kindTxt = tr.kind === 'subway' ? '초아선 전동차' : tr.kind === 'taxi' ? `택시 이동 중 · 미터기 ${fmtMoney(Math.round(tr.fare * (0.45 + 0.55 * prog) / 100) * 100)}` : (tr.intercity ? '시외버스' : (tr.rush ? '시내버스 (만원)' : '시내버스'));
      const cw = 540, ch = 68, cx0 = (W - cw) / 2, cy0 = H - 86;
      panel(c, cx0, cy0, cw, ch, 0.94, 16);
      RR(c, cx0 + 12, cy0 + 12, 4, 44, 2, tr.kind === 'subway' ? '#48b8b0' : tr.kind === 'taxi' ? '#f0be58' : '#5aa2e6');
      T(c, `${kindTxt}  ·  ${tr.fromName ? tr.fromName + ' → ' : ''}${tr.toName}`, cx0 + 26, cy0 + 22, 13.5, '#ffffff', 700, 'left');
      T(c, `도착까지 약 ${remMin}분`, cx0 + cw - 18, cy0 + 22, 12, UIC.accent, 700, 'right');
      const bx0 = cx0 + 26, bw0 = cw - 44;
      RR(c, bx0, cy0 + 36, bw0, 6, 3, 'rgba(255,255,255,0.14)');
      RR(c, bx0, cy0 + 36, Math.max(8, bw0 * prog), 6, 3, tr.kind === 'subway' ? '#48b8b0' : tr.kind === 'taxi' ? '#f0be58' : '#5aa2e6');
      const tPairs = [[key('phone'), '스마트폰']];
      if (tr.t >= 1.2) tPairs.push([key('act'), '바로 도착']);
      hintRowHit(c, cx0 + cw - 18, cy0 + 55, tPairs, {
        '스마트폰': () => openPhone(),
        '바로 도착': () => finishTransit(true),
      });
    }
  } else if (!mobHUD && !((G.ui?.kind === 'dialog' || G.ui?.kind === 'choice') && Portraits.resolve(G.ui, G.inside))) {
    // minimap pill (desktop only; mobile uses native #m-hud + #t-quick so joystick never overlaps minimap!)
    panel(c, 22, H - 62, 360, 40, 0.88, 16);
    drawMinimap(c, G, player, 34, H - 46, 336, false);
    // 5-slot Quickbar (1~5 keys, 인생게임 6 style!) centered cleanly between minimap & controls pill
    if (!G.ui && typeof ensureQuick === 'function') {
      const q = ensureQuick(), sz = 46, gap = 6, qw = 5 * sz + 4 * gap + 16;
      const qx0 = 404, qy0 = H - 68;
      panel(c, qx0, qy0, qw, 54, 0.90, 14);
      const medCd = Math.max(0, (G.medCdUntil || 0) - now);
      for (let i = 0; i < 5; i++) {
        const sx = qx0 + 8 + i * (sz + gap), sy = qy0 + 4, id = q[i], it = id && ITEMS[id];
        const isEq = !!(id && G.equip.weapon === id);
        const ammoId = it && it.cat === 'weapon' && typeof Combat !== 'undefined' && Combat.ammoFor && Combat.ammoFor(id);
        const cnt = !it ? 0 : it.cat === 'weapon' ? (isEq || countItem(id) > 0 ? 1 : 0) : countItem(id);
        const empty = !it || cnt <= 0;
        RR(c, sx, sy, sz, sz, 9, isEq ? 'rgba(134,197,255,0.24)' : empty ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.10)');
        c.strokeStyle = isEq ? UIC.accent : 'rgba(255,255,255,0.14)';
        c.lineWidth = isEq ? 1.6 : 1;
        c.beginPath(); c.roundRect(sx + 0.5, sy + 0.5, sz - 1, sz - 1, 9); c.stroke();
        uiHit(sx, sy, sz, sz, () => useQuick(i));
        if (it) {
          c.save(); if (empty) c.globalAlpha = 0.35;
          itemIcon(c, id, sx + sz / 2, sy + sz / 2 + 1, 28);
          c.restore();
          if (it.cat === 'use') {
            T(c, String(cnt), sx + sz - 5, sy + sz - 9, 10.5, cnt > 0 ? '#ffffff' : UIC.bad, 800, 'right');
            if (it.med && medCd > 0) {
              const frac = clamp(medCd / 2.5, 0, 1);
              RR(c, sx + 1, sy + sz * (1 - frac), sz - 2, sz * frac - 1, 6, 'rgba(232,102,102,0.45)');
              T(c, medCd.toFixed(1), sx + sz / 2, sy + sz / 2 + 2, 11, '#ffffff', 800);
            }
          } else if (ammoId) {
            const ac = countItem(ammoId);
            T(c, `${ac}`, sx + sz - 5, sy + sz - 9, 10, ac > 0 ? '#f0be58' : UIC.bad, 800, 'right');
          } else if (isEq) {
            E(c, sx + sz - 7, sy + sz - 7, 3.2, 3.2, UIC.accent);
          }
        }
        T(c, String(i + 1), sx + 6, sy + 9, 9.5, isEq ? UIC.accent : UIC.dim, 800, 'left');
      }
    }
    // controls pill (hidden in mobile touch mode since dedicated touch pad provides interactive controls)
    if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive())) {
      const hx0 = W - 34, hy = H - 42, pairs = [[key('act'), '상호작용'], [key('run'), G.driving ? '가속' : '달리기'], [key('menu'), '메뉴']];
      if (!G.inside && !G.driving && (G.equip.weapon || ['sewer', 'base', 'mount', 'huntground', 'plant', 'ringarena', 'deepsea', 'prison'].includes(AREA.id))) {
        pairs.splice(1, 0, ['F', '공격'], [key('dodge'), '회피']);
      }
      if (G.cars.length && !G.inside && !AREA.under && !AREA.noCar) pairs.splice(pairs.length - 1, 0, [key('car'), G.driving ? '내리기' : '탈 것']);
      pairs.splice(pairs.length - 1, 0, [key('phone'), '휴대전화']);
      let tw = 0; for (const [k, l] of pairs) tw += capW(c, k) + 6 + textW(c, l, 12, 600) + 16;
      panel(c, W - 22 - tw - 6, hy - 20, tw + 6, 40, 0.88, 16);
      hintRow(c, hx0, hy, pairs, UIC.text);
    }
  }
  // message toast (lifted cleanly above mobile landscape quickbar so it never overlaps!)
  if (G.msg.until > now && G.msg.text && !G.ui) {
    const a = clamp((G.msg.until - now) / 0.4, 0, 1);
    const maxW = mobHUD ? 620 : W - 80;
    const txt = fitLine(c, G.msg.text, maxW - 44, 13.5, 600);
    const mw = textW(c, txt, 13.5, 600) + 44;
    const ty = (mobHUD && !(typeof TouchUI !== 'undefined' && TouchUI.isPortrait && TouchUI.isPortrait())) ? H - 158 : H - 114;
    c.save(); c.globalAlpha = a;
    panel(c, W / 2 - mw / 2, ty, mw, 38, 0.94, 19);
    T(c, txt, W / 2, ty + 19.5, 13.5, '#ffffff', 600);
    c.restore();
  }
  if (G.ui?.kind === 'dialog') drawDialog(c, G.ui, now);
  if (G.ui?.kind === 'shop') drawShop(c, G, G.ui, now);
  if (G.ui?.kind === 'choice') drawChoice(c, G, G.ui, now);
  if (G.ui?.kind === 'menu') drawMenu(c, G, G.ui, player, now);
  if (G.ui?.kind === 'phone') drawPhone(c, G, G.ui, now);
  if (G.ui?.kind === 'slot') drawSlot(c, G, G.ui, now);
  if (G.ui?.kind === 'salon') drawSalon(c, G, G.ui, now);
  if (G.ui?.kind === 'mini') drawMini(c, G, G.ui, now); // work.js
}

function drawPrompt(c, x, y, label) {
  const cap = key('act'), cw = capW(c, cap), lw = textW(c, label, 13, 600), w = cw + lw + 30, x0 = x - w / 2;
  panel(c, x0, y - 17, w, 34, 0.92, 17);
  keyCap(c, x0 + 10, y, cap); T(c, label, x0 + 19 + cw, y + 0.5, 13, '#ffffff', 600, 'left');
}

// Dialogue and its choices share the same portrait position, including the hem.
const TALK_MARGIN = 100, TALK_ART_WIDTH = 348;
function drawDialog(c, U, now) {
  const portrait = Portraits.get(U, G.inside);
  const x = portrait ? TALK_MARGIN : 160, w = W - x * 2;
  const lineWidth = w - 68 - (portrait ? TALK_ART_WIDTH : 0);
  const line = U.lines[U.i], n = Math.floor((now - U.t) * 40);
  // Lay out the whole sentence once, so a partially revealed word stays on its line.
  if (U.layout?.line !== line || U.layout.width !== lineWidth) {
    U.layout = { line, width: lineWidth, rows: wrappedRows(c, line, lineWidth, 17, 500) };
  }
  const rows = U.layout.rows;
  const h = Math.max(146, 90 + (rows.length - 1) * 30), y = H - 58 - h;
  if (portrait && !(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) R(c, 0, 0, W, H, 'rgba(8,13,23,0.24)');
  panel(c, x, y, w, h, 1.05, 20);
  if (U.name) {
    const nw = textW(c, U.name, 14, 700) + 34;
    panel(c, x + 22, y - 22, nw, 34, 1.05, 15);
    T(c, U.name, x + 22 + nw / 2, y - 4.5, 14, UIC.accent, 700);
  }
  let remaining = Math.max(0, n);
  for (let i = 0; i < rows.length && remaining > 0; i++) {
    T(c, rows[i].slice(0, remaining).trim(), x + 34, y + 46 + i * 30, 17, UIC.text, 500, 'left');
    remaining -= rows[i].length;
  }
  const end = x + lineWidth + 68;
  T(c, `${U.i + 1} / ${U.lines.length}`, end - 46, y + h - 22, 11, UIC.dim, 600, 'right');
  if (n >= line.length && Math.sin(now * 6) > -0.4) PG(c, [end - 34, y + h - 26, end - 20, y + h - 26, end - 27, y + h - 18], UIC.accent);
  if (portrait) {
    Portraits.draw(c, portrait, W - TALK_MARGIN - TALK_ART_WIDTH / 2, y + h, now);
  }
  uiHit(x, y, w, h, I => { I.act = true; });
  const act = n < line.length ? '표시' : U.i + 1 < U.lines.length ? '다음' : '완료';
  hintRowHit(c, x + 158, y + h - 23, [[key('act'), act], [key('cancel'), '닫기']], {
    [act]: I => { I.act = true; }, '닫기': I => { I.cancel = true; },
  });
}

// ---- item icons: flat matte silhouettes, s = box size ----
const CAT_NAME = { use: '소모품', weapon: '무기', gear: '장비', misc: '기타' }, SLOT_NAME = { weapon: '무기', head: '머리', body: '상의', bottom: '하의', shoes: '신발', acc: '장신구' };
const STAT_NAME = { str: '근력', dex: '민첩', con: '체질', int: '지능', cha: '매력', luk: '행운' };
const itemFx = it => [
  it.atk && `공격 +${it.atk}`,
  it.def && `방어 +${it.def}`,
  it.hp && `체력 +${it.hp}`,
  it.sta && `스태미나 +${it.sta}`,
  it.buff && `${it.buff.label} ${it.buff.dur}초`,
  it.addict && `중독 +${it.addict}`,
  calmOf(it) && `스트레스 -${calmOf(it)}`,
  ...Object.entries(it.bonus || {}).map(([k, v]) => `${STAT_NAME[k]} ${v > 0 ? '+' : ''}${v}`),
  ...Object.entries(it.skillBonus || {}).map(([k, v]) => `${(typeof SKILL_NAME !== 'undefined' && SKILL_NAME[k]) || k} +${v}`),
].filter(Boolean).join(' · ');
function itemIcon(c, id, x, y, s) {
  const it = ITEMS[id], k = s / 28, col = it.color, dk = okMix(col, '#000010', 0.35), lt = okMix(col, '#ffffff', 0.25);
  c.save(); c.translate(x, y); c.scale(k, k);
  switch (it.icon) {
    case 'tri': PG(c, [-11, 8, 11, 8, 0, -10], col); R(c, -6, 2, 12, 6, '#2a3a2e'); break;
    case 'cup': PG(c, [-9, -8, 9, -8, 7, 10, -7, 10], col); R(c, -10, -10, 20, 4, lt); R(c, -8, -1, 16, 4, '#f0e8d8'); break;
    case 'bottle': RR(c, -5, -6, 10, 17, 3, col); R(c, -3, -11, 6, 5, '#e8eef0'); R(c, -5, 0, 10, 5, '#f0f4f4'); break;
    case 'can': RR(c, -6, -9, 12, 19, 2, col); R(c, -6, -9, 12, 2, '#c8ccd0'); R(c, -6, -2, 12, 4, lt); break;
    case 'bowl': E(c, 0, 1, 11, 4, lt); PG(c, [-11, 1, 11, 1, 6, 9, -6, 9], dk); break;
    case 'pack': RR(c, -9, -9, 18, 19, 3, col); R(c, -9, -9, 18, 4, dk); E(c, 0, 2, 4, 3, lt); break;
    case 'shirt': PG(c, [-6, -10, 6, -10, 12, -5, 9, -1, 7, -3, 7, 10, -7, 10, -7, -3, -9, -1, -12, -5], col); E(c, 0, -9, 3, 2, dk); break;
    case 'pants': PG(c, [-7, -10, 7, -10, 8, 10, 2, 10, 0, -2, -2, 10, -8, 10], col); R(c, -7, -10, 14, 3, dk); break;
    case 'skirt': PG(c, [-6, -9, 6, -9, 11, 9, -11, 9], col); R(c, -6, -9, 12, 3, dk); R(c, -4, -5, 1.5, 13, dk); R(c, 2.5, -5, 1.5, 13, dk); break;
    case 'shorts': PG(c, [-8, -9, 8, -9, 9, 4, 2, 4, 0, -1, -2, 4, -9, 4], col); R(c, -8, -9, 16, 3, dk); break;
    case 'shoe': PG(c, [-10, -4, -3, -4, 1, 1, 10, 2, 11, 7, -10, 7], col); R(c, -10, 6, 21, 3, dk); R(c, -4, -1, 5, 2, lt); break;
    case 'vest': PG(c, [-8, -10, -3, -10, 0, -6, 3, -10, 8, -10, 9, 10, -9, 10], col); R(c, -7, 0, 14, 2, dk); R(c, -7, 5, 14, 2, dk); break;
    case 'knife': PG(c, [-11, 1, 2, -2, 11, -5, 3, 3], '#c8ccd2'); RR(c, -12, 0, 10, 5, 2, '#3a2e26'); break;
    case 'pistol': R(c, -11, -6, 20, 6, col); R(c, 9, -5, 3, 3, col); PG(c, [-11, 0, -4, 0, -2, 10, -8, 10], col); R(c, -3, 0, 4, 4, dk); break;
    case 'shotgun': R(c, -13, -4, 18, 4, '#2a2c32'); R(c, -13, 0, 14, 2, '#2a2c32'); PG(c, [4, -4, 13, -2, 13, 6, 8, 6, 4, 1], col); break;
    case 'glove': RR(c, -7, -4, 14, 14, 3, col); for (let i = 0; i < 4; i++) RR(c, -7 + i * 3.6, -11, 3, 8, 1.5, col); R(c, -6, -2, 12, 3, '#4a4e58'); break;
    case 'cap': E(c, 0, 0, 9, 8, col); R(c, -10, 0, 20, 8, '#0c0c12'); R(c, 0, 2, 13, 3, col); break;
    case 'burger': E(c, 0, -3, 12, 7, col); R(c, -12, -2, 24, 3, '#6aa04a'); R(c, -12, 1, 24, 4, '#4a2a1a'); RR(c, -11, 5, 22, 5, 2, col); break;
    case 'fries': for (let i = 0; i < 5; i++) R(c, -7 + i * 3, -11 + (i % 2) * 2, 2.5, 12, '#f0d060'); PG(c, [-9, -2, 9, -2, 7, 10, -7, 10], '#c8302a'); break;
    case 'cupL': PG(c, [-7, -6, 7, -6, 5, 10, -5, 10], '#f0ece4'); R(c, -8, -9, 16, 3, '#3a3a40'); R(c, -6, 0, 12, 5, col); R(c, 2, -14, 2, 6, '#3a3a40'); break;
    case 'cake': PG(c, [-11, 8, 11, 8, 11, -3, -11, 2], col); PG(c, [-11, 2, 11, -3, 8, -6, -13, -1], lt); E(c, 6, -6, 3, 3, '#c8302a'); break;
    case 'stew': E(c, 0, -2, 11, 4, col); PG(c, [-12, -2, 12, -2, 10, 8, -10, 8], '#2a2a30'); R(c, -14, -1, 3, 3, '#2a2a30'); R(c, 11, -1, 3, 3, '#2a2a30'); break;
    case 'plate': E(c, 0, 4, 13, 5, '#ece8e0'); E(c, 0, 2, 8, 4, col); E(c, -2, 0, 4, 2, lt); break;
    case 'roll': for (let i = 0; i < 3; i++) { E(c, -8 + i * 8, 1, 4.5, 4.5, '#1e2a1e'); E(c, -8 + i * 8, 1, 3, 3, '#f0ece0'); E(c, -8 + i * 8, 1, 1.2, 1.2, '#d8803a'); } break;
    case 'noodle': PG(c, [-11, 0, 11, 0, 6, 9, -6, 9], '#e8e4dc'); E(c, 0, 0, 11, 4, col); R(c, 2, -12, 2, 12, '#a87a4a'); R(c, 6, -12, 2, 12, '#a87a4a'); break;
    case 'chicken': E(c, -2, -1, 9, 7, col, -0.5); R(c, 4, 3, 8, 3, '#f0e8d8'); E(c, 12, 4, 2.5, 2.5, '#f0e8d8'); E(c, -4, -3, 3, 2, lt); break;
    case 'watch': R(c, -3, -12, 6, 24, '#5a3a2a'); E(c, 0, 0, 7, 7, col); E(c, 0, 0, 5, 5, '#f0ece4'); R(c, -0.5, -4, 1, 4, '#2a2a30'); break;
    case 'perfume': RR(c, -7, -3, 14, 13, 3, col); R(c, -3, -8, 6, 5, '#c8ccd4'); R(c, -5, 1, 10, 4, lt); break;
    case 'glasses': E(c, -6, 0, 5, 4, col); E(c, 6, 0, 5, 4, col); R(c, -1, -1, 2, 2, col); R(c, -13, -1, 3, 2, col); R(c, 10, -1, 3, 2, col); break;
    case 'pill': RR(c, -10, -4, 20, 9, 4.5, col); R(c, 0, -4, 10, 9, '#c8302a'); RR(c, 0, -4, 10, 9, 4.5, rgba('#c8302a', 0)); R(c, -7, -3, 6, 2, 'rgba(255,255,255,0.5)'); break;
    case 'rifle': R(c, -14, -3, 22, 4, col); R(c, 8, -2, 6, 2, col); PG(c, [-14, -3, -6, -3, -8, 6, -15, 4], '#4a3e2e'); R(c, -2, 1, 4, 7, col); R(c, 2, 1, 3, 5, '#1a1c1a'); break;
    case 'grenade': E(c, 0, 2, 8, 9, col); R(c, -3, -10, 6, 4, '#8a8a80'); PG(c, [2, -9, 9, -6, 9, 4, 6, 4, 6, -5], '#8a8a80'); E(c, -5, -9, 3, 3, '#c8c8c0'); E(c, -5, -9, 1.6, 1.6, '#2a2a2a'); break;
    case 'helmet': c.beginPath(); c.ellipse(0, 3, 12, 11, 0, Math.PI, 0); c.fillStyle = col; c.fill(); R(c, -13, 2, 26, 3, dk); R(c, -6, -4, 4, 2, lt); break;
    case 'ration': RR(c, -9, -10, 18, 20, 2, col); R(c, -9, -10, 18, 4, dk); R(c, -6, -2, 12, 6, '#e8e4d8'); break;
    case 'meat': E(c, -1, 1, 11, 8, col, -0.3); E(c, -3, -1, 6, 3, lt); R(c, 7, -9, 3, 10, '#f0e8d8'); E(c, 8.5, -10, 3, 2.5, '#f0e8d8'); break;
    case 'bird': E(c, -2, 2, 9, 6, col); E(c, 7, -4, 4, 4, '#2a4a3a'); E(c, 8, -4, 1.5, 1.5, '#c8302a'); PG(c, [-10, 1, -15, -6, -13, 4], dk); R(c, -1, 7, 1.5, 5, '#6a5a44'); R(c, 2, 7, 1.5, 5, '#6a5a44'); break;
    case 'pouch': E(c, 0, 3, 9, 8, col); R(c, -4, -8, 8, 5, dk); R(c, -6, -5, 12, 2, '#c8b890'); E(c, -3, 1, 3, 2, lt); break;
    case 'fish': E(c, -2, 0, 11, 5, col); PG(c, [8, 0, 14, -6, 14, 6], col); E(c, -8, -1, 1.5, 1.5, '#101418'); R(c, -6, -5, 10, 1.5, lt); break;
    case 'squid': E(c, 0, -5, 6, 8, col); PG(c, [-6, -10, 0, -16, 6, -10], dk); for (let k = 0; k < 5; k++) R(c, -5 + k * 2.4, 2, 1.4, 8 + (k % 2) * 3, col); break;
    case 'herb': for (let k = 0; k < 5; k++) { c.save(); c.rotate(-0.6 + k * 0.3); E(c, 0, -5, 2.6, 8, k % 2 ? col : dk); c.restore(); } R(c, -1, 2, 2, 8, dk); break;
    case 'root': E(c, 0, -2, 4, 9, col); PG(c, [-3, 5, 0, 12, 3, 5], col); R(c, -6, 2, 5, 1, lt); R(c, 2, 4, 5, 1, lt); for (let k = 0; k < 3; k++) E(c, -3 + k * 3, -12, 1.6, 4, '#5a8a4a'); break;
    case 'mushroom': E(c, 0, -2, 11, 6, col); E(c, -3, -4, 5, 2, lt); R(c, -2, 2, 4, 8, '#d8c8a8'); break;
    default: RR(c, -9, -9, 18, 18, 3, col);
  }
  c.restore();
}
function itemRow(c, G, id, x, ry, w, sel, right) {
  const it = ITEMS[id];
  if (sel) { RR(c, x, ry, w, 44, 10, 'rgba(134,197,255,0.16)'); RR(c, x + 2, ry + 8, 3.5, 28, 2, UIC.accent); }
  RR(c, x + 12, ry + 6, 32, 32, 8, 'rgba(255,255,255,0.10)'); itemIcon(c, id, x + 28, ry + 22, 28);
  T(c, it.name, x + 52, ry + 16, 14, UIC.text, 700, 'left');
  const have = countItem(id) + (equipped().includes(id) ? 1 : 0);
  T(c, `${itemFx(it)} · 보유 ${have}`, x + 52, ry + 33, 10.5, UIC.dim, 500, 'left');
  if (right) T(c, right[0], x + w - 16, ry + 23, 14, right[1], 700, 'right');
}

function drawShop(c, G, U, now) {
  const canSell = !U.eat;
  const sellMode = U.mode === 'sell';
  const allowMil = !!(U.allowMil || (typeof SHOPS !== 'undefined' && U.title === SHOPS.guns.title));
  const sellList = sellMode && typeof sellableBagSlots === 'function' ? sellableBagSlots(allowMil) : [];
  const MAX_VIS = 8, n = sellMode ? sellList.length : U.items.length, vis = Math.max(1, Math.min(MAX_VIS, n));
  const tabH = canSell && !U.sellOnly ? 34 : 0;
  const w = 446, h = 74 + tabH + vis * 50 + 58, x = W - 24 - w, y = 132;
  if (U.scroll == null) U.scroll = 0;
  U.sel = n > 0 ? clamp(U.sel, 0, n - 1) : 0;
  if (U.sel < U.scroll) U.scroll = U.sel;
  if (U.sel >= U.scroll + vis) U.scroll = U.sel - vis + 1;
  U.scroll = clamp(U.scroll, 0, Math.max(0, n - vis));
  panel(c, x, y, w, h, 1.08, 20);
  RR(c, x + 10, y + 10, w - 20, 40, 12, 'rgba(255,255,255,0.08)');
  T(c, U.title, x + 24, y + 30, 16, '#ffffff', 700, 'left');
  if (n > MAX_VIS) T(c, `${U.sel + 1} / ${n}`, x + w - 24, y + 30, 11.5, UIC.dim, 600, 'right');
  if (tabH > 0) {
    const ty = y + 56, tw = (w - 36) / 2;
    [['구매', 'buy'], ['되팔기 (50%)', 'sell']].forEach(([lbl, md], idx) => {
      const bx = x + 14 + idx * (tw + 8), on = (U.mode || 'buy') === md;
      RR(c, bx, ty, tw, 26, 8, on ? 'rgba(134,197,255,0.26)' : 'rgba(255,255,255,0.06)');
      if (on) { c.strokeStyle = 'rgba(134,197,255,0.65)'; c.lineWidth = 1.1; c.beginPath(); c.roundRect(bx + 0.5, ty + 0.5, tw - 1, 25, 8); c.stroke(); }
      T(c, lbl, bx + tw / 2, ty + 13.5, 12, on ? '#ffffff' : UIC.dim, 700);
      uiHit(bx, ty, tw, 26, () => { U.mode = md; U.sel = 0; U.scroll = 0; });
    });
  }
  const listY = y + 60 + tabH;
  if (sellMode) {
    if (!n) {
      T(c, '되팔 수 있는 아이템이 가방에 없다.', x + w / 2, listY + 22, 13, UIC.dim, 500);
    } else {
      for (let k = 0; k < vis; k++) {
        const i = U.scroll + k, entry = sellList[i], ry = listY + k * 50;
        itemRow(c, G, entry.id, x + 14, ry, w - (n > MAX_VIS ? 36 : 28), i === U.sel, [`+${fmtMoney(entry.price)}`, UIC.good]);
        uiHit(x + 14, ry, w - 36, 44, I => { if (U.sel === i) I.act = true; else U.sel = i; });
      }
    }
  } else {
    for (let k = 0; k < vis; k++) {
      const i = U.scroll + k, id = U.items[i], p = typeof shopPriceOf === 'function' ? shopPriceOf(U, ITEMS[id]) : ITEMS[id].price, ry = listY + k * 50;
      itemRow(c, G, id, x + 14, ry, w - (n > MAX_VIS ? 36 : 28), i === U.sel, [fmtMoney(p), G.money >= p ? UIC.text : UIC.bad]);
      uiHit(x + 14, ry, w - 36, 44, I => { if (U.sel === i) I.act = true; else U.sel = i; });
    }
  }
  if (n > MAX_VIS) {
    const trackH = vis * 50 - 6, barH = Math.max(28, trackH * (vis / n)), barY = listY + (trackH - barH) * (U.scroll / (n - vis));
    RR(c, x + w - 14, listY, 4, trackH, 2, 'rgba(255,255,255,0.08)');
    RR(c, x + w - 14, barY, 4, barH, 2, UIC.accent);
  }
  const fy = y + h - 27;
  R(c, x + 18, fy - 20, w - 36, 1, UIC.border);
  const fl = now - U.flashT < 1.6;
  T(c, fl ? U.flash : fmtMoney(G.money), x + 22, fy + 0.5, 13, fl ? UIC.accent : UIC.text, 700, 'left');
  const buyLbl = sellMode ? '1개 팔기' : U.eat ? '먹기' : '사기';
  const hints = [[key('act'), buyLbl], ...(canSell && !U.sellOnly ? [['←→', sellMode ? '구매' : '되팔기']] : []), [key('cancel'), '닫기']];
  hintRowHit(c, x + w - 18, fy, hints, {
    [buyLbl]: I => { I.act = true; },
    '되팔기': () => { U.mode = 'sell'; U.sel = 0; U.scroll = 0; },
    '구매': () => { U.mode = 'buy'; U.sel = 0; U.scroll = 0; },
    '닫기': I => { I.cancel = true; },
  });
}

// pick one of a few paid options (tickets, taxi)
function drawChoice(c, G, U, now) {
  const portrait = Portraits.get(U, G.inside);
  const w = portrait ? 540 : 456;
  const visible = portrait ? Math.min(7, U.opts.length) : U.opts.length;
  if (visible < U.opts.length) U.first = clamp(U.first || 0, U.sel - visible + 1, U.sel);
  const first = U.first || 0;
  const h = 132 + visible * 54, x = portrait ? W - TALK_MARGIN - TALK_ART_WIDTH - w : W - 24 - w;
  const y = portrait ? H - 58 - h : 140;
  if (portrait && !(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) R(c, 0, 0, W, H, 'rgba(8,13,23,0.24)');
  panel(c, x, y, w + (portrait ? TALK_ART_WIDTH : 0), h, 1.08, 20);
  RR(c, x + 10, y + 10, w - 20, 40, 12, 'rgba(255,255,255,0.08)');
  const titleMaxW = w - (visible < U.opts.length ? 112 : 44);
  T(c, typeof fitLine === 'function' ? fitLine(c, U.title, titleMaxW, 16, 700) : U.title, x + 24, y + 30, 16, '#ffffff', 700, 'left');
  if (visible < U.opts.length) {
    T(c, `${U.sel + 1} / ${U.opts.length}`, x + w - 62, y + 30, 12, UIC.dim, 600, 'right');
    for (const [step, label] of [[-1, '▲'], [1, '▼']]) {
      const cx = x + w - 37 + step * 12;
      T(c, label, cx, y + 30, 12, UIC.accent);
      uiHit(cx - 12, y + 12, 24, 36, I => { I[step < 0 ? 'up' : 'down'] = true; });
    }
  }
  U.opts.forEach((o, i) => {
    if (i < first || i >= first + visible) return;
    const ry = y + 60 + (i - first) * 54, sel = i === U.sel;
    uiHit(x + 14, ry, w - 28, 48, I => { if (sel) I.act = true; else U.sel = i; });
    if (sel) { RR(c, x + 14, ry, w - 28, 48, 12, 'rgba(134,197,255,0.16)'); RR(c, x + 16, ry + 10, 3.5, 28, 2, UIC.accent); }
    const textMaxW = w - (o.price ? 132 : 52);
    T(c, typeof fitLine === 'function' ? fitLine(c, o.label, textMaxW, 14, 700) : o.label, x + 32, ry + 17, 14, UIC.text, 700, 'left');
    T(c, typeof fitLine === 'function' ? fitLine(c, o.sub || '', textMaxW, 11, 500) : (o.sub || ''), x + 32, ry + 35, 11, UIC.dim, 500, 'left');
    if (o.price) T(c, fmtMoney(o.price), x + w - 28, ry + 25, 14, G.money >= o.price ? UIC.text : UIC.bad, 700, 'right');
  });
  const fy = y + h - 27;
  R(c, x + 18, fy - 20, w - 36, 1, UIC.border);
  const fl = now - U.flashT < 1.6;
  T(c, fl ? U.flash : fmtMoney(G.money), x + 22, fy + 0.5, 13, fl ? UIC.accent : UIC.text, 700, 'left');
  const hints = [[key('act'), U.opts.some(o => o.price) ? '결제' : '선택']];
  if (!U.noCancel) hints.push([key('cancel'), '닫기']);
  if (portrait) {
    Portraits.draw(c, portrait, W - TALK_MARGIN - TALK_ART_WIDTH / 2, y + h, now);
  }
  hintRowHit(c, x + w - 18, fy, hints, {
    [hints[0][1]]: I => { I.act = true; }, '닫기': I => { I.cancel = true; },
  });
}

function drawMenu(c, G, U, player, now) {
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) R(c, 0, 0, W, H, 'rgba(6,10,20,0.34)');
  const x = 220, y = 104, w = 840, h = 500;
  panel(c, x, y, w, h, 1.12, 24);
  RR(c, x + 14, y + 12, w - 28, 48, 16, 'rgba(255,255,255,0.07)');
  ['가방', '정보', '빌드', '지도', '도감', '저장', '설정'].forEach((t, i) => {
    const tx = x + 30 + i * 68, tw = textW(c, t, 14, 700), on = i === U.tab;
    uiHit(tx - 11, y + 16, tw + 22, 40, () => { U.tab = i; U.sel = 0; });
    if (on) RR(c, tx - 11, y + 18, tw + 22, 36, 11, 'rgba(134,197,255,0.22)');
    T(c, t, tx, y + 36, 14, on ? '#ffffff' : UIC.dim, 700, 'left');
  });
  T(c, fmtMoney(G.money), x + w - 34, y + 36, 15.5, '#ffffff', 700, 'right');
  const cx = x + 40, cy = y + 84;
  let foot;
  if (U.tab === 0) {
    const SZ = 60, GAP = 8, ESZ = 48, EGAP = 6;
    const slotBox = (sx, sy, sz, sel, empty) => {
      RR(c, sx, sy, sz, sz, 10, sel ? 'rgba(134,197,255,0.20)' : empty ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.11)');
      c.strokeStyle = sel ? UIC.accent : 'rgba(255,255,255,0.14)'; c.lineWidth = sel ? 1.6 : 1;
      c.beginPath(); c.roundRect(sx + 0.5, sy + 0.5, sz - 1, sz - 1, 10); c.stroke();
    };
    // equipment column (6 slots: 무기/머리/상의/하의/신발/장신구)
    T(c, '장착', cx, cy + 4, 13, UIC.dim, 700, 'left');
    EQUIP_SLOTS.forEach(([k, name], r) => {
      const sx = cx, sy = cy + 18 + r * (ESZ + EGAP), id = G.equip[k], sel = U.col < 0 && U.row === r;
      uiHit(sx, sy, ESZ, ESZ, I => { if (sel) I.act = true; else { U.col = -1; U.row = r; } }); // click selects, a second click takes it off
      slotBox(sx, sy, ESZ, sel, !id);
      if (id) itemIcon(c, id, sx + ESZ / 2, sy + ESZ / 2 + 2, 30); else T(c, name, sx + ESZ / 2, sy + ESZ / 2, 10.5, UIC.faint, 600);
      if (id) T(c, name, sx + 4, sy + 9, 8.5, UIC.dim, 600, 'left');
    });
    // bag grid
    const gx = cx + ESZ + 38, used = G.bag.slots.filter(Boolean).length;
    T(c, `가방  ${used} / ${BAG_SIZE}`, gx, cy + 4, 13, UIC.dim, 700, 'left');
    G.bag.slots.forEach((sl, i) => {
      const col = i % 6, row = (i / 6) | 0, sx = gx + col * (SZ + GAP), sy = cy + 18 + row * (SZ + GAP);
      slotBox(sx, sy, SZ, U.col === col && U.row === row, !sl); uiHit(sx, sy, SZ, SZ, I => { if (U.col === col && U.row === row) I.act = true; else { U.col = col; U.row = row; } }); // click selects, a second click uses or equips
      if (!sl) return;
      const it = ITEMS[sl.id]; R(c, sx + 6, sy + SZ - 5, SZ - 12, 2, it.cat === 'weapon' ? '#d4463a' : it.cat === 'gear' ? '#3a6ad0' : it.cat === 'misc' ? '#a8885a' : '#3a9e48'); // category tick
      itemIcon(c, sl.id, sx + SZ / 2, sy + SZ / 2 - 2, 40);
      if (sl.n > 1) T(c, String(sl.n), sx + SZ - 6, sy + SZ - 14, 12, UIC.text, 700, 'right');
      const qi = Array.isArray(G.quick) ? G.quick.indexOf(sl.id) : -1;
      if (qi >= 0) { RR(c, sx + 4, sy + 4, 16, 15, 4, 'rgba(134,197,255,0.28)'); T(c, String(qi + 1), sx + 12, sy + 11.5, 10, UIC.accent, 800); }
    });
    // detail
    const dx = gx + 6 * (SZ + GAP) + 20, dw = x + w - 40 - dx, dy = cy + 18;
    const eqIdx = clamp(U.row, 0, EQUIP_SLOTS.length - 1);
    const id = U.col < 0 ? G.equip[EQUIP_SLOTS[eqIdx][0]] : (G.bag.slots[U.row * 6 + U.col] || {}).id;
    panel(c, dx, dy, dw, 4 * (SZ + GAP) - GAP, 0.6);
    if (id) {
      const it = ITEMS[id];
      T(c, it.name, dx + 18, dy + 26, 17, UIC.accent, 700, 'left');
      T(c, CAT_NAME[it.cat] + (it.slot ? ` · ${SLOT_NAME[it.slot]}` : ''), dx + 18, dy + 50, 12, UIC.dim, 600, 'left');
      T(c, itemFx(it), dx + 18, dy + 74, 13, UIC.text, 600, 'left');
      R(c, dx + 18, dy + 90, dw - 36, 1, rgba(UIC.frame, 0.8));
      wrapText(c, it.desc, dx + 18, dy + 112, dw - 36, 13, 21, UIC.dim);
      if (typeof canQuickBind === 'function' && canQuickBind(id)) {
        T(c, '퀵슬롯 등록 (키 1~5 또는 클릭)', dx + 18, dy + 178, 11, UIC.dim, 700, 'left');
        const qArr = ensureQuick();
        for (let qi = 0; qi < 5; qi++) {
          const bx = dx + 18 + qi * 38, by = dy + 190, on = qArr[qi] === id;
          RR(c, bx, by, 32, 26, 7, on ? 'rgba(134,197,255,0.32)' : 'rgba(255,255,255,0.09)');
          if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.3; c.beginPath(); c.roundRect(bx + 0.5, by + 0.5, 31, 25, 7); c.stroke(); }
          T(c, String(qi + 1), bx + 16, by + 13.5, 12, on ? '#ffffff' : UIC.dim, 800);
          uiHit(bx, by, 32, 26, () => {
            const res = bindQuick(qi, id);
            flash(res === 'on' ? `[${qi + 1}] 퀵슬롯에 ${it.name} 등록!` : `[${qi + 1}] 퀵슬롯 해제.`);
          });
        }
      } else if (it.slot && U.col >= 0) { const cur = G.equip[it.slot]; T(c, cur ? `지금: ${ITEMS[cur].name}` : '지금: 비어 있음', dx + 18, dy + 206, 12, UIC.faint, 600, 'left'); }
      if (U.col >= 0) {
        const slotIdx = U.row * 6 + U.col;
        const canDrop = typeof QUEST_ITEMS === 'undefined' || !QUEST_ITEMS.has(id);
        const resell = typeof sellBackPrice === 'function' ? sellBackPrice(id, false) : 0;
        const confirming = U.dropConfirm === slotIdx;
        const by = dy + 232, bw = dw - 36;
        RR(c, dx + 18, by, bw, 30, 7, confirming ? 'rgba(220,76,72,0.34)' : 'rgba(255,255,255,0.07)');
        c.strokeStyle = confirming ? '#e86862' : 'rgba(255,255,255,0.16)'; c.lineWidth = 1.1;
        c.beginPath(); c.roundRect(dx + 18.5, by + 0.5, bw - 1, 29, 7); c.stroke();
        const dropTxt = !canDrop ? '의뢰 물품 (버리기 불가)' : confirming ? '정말 1개 버리기 (클릭/X)' : `1개 버리기 (X)${resell > 0 ? ` · 상점 판매 ${fmtMoney(resell)}` : ''}`;
        T(c, dropTxt, dx + 18 + bw / 2, by + 15.5, 11.5, !canDrop ? UIC.faint : confirming ? '#ffb0a8' : UIC.text, 700);
        if (canDrop) uiHit(dx + 18, by, bw, 30, () => discardBagSlot(slotIdx, U));
      }
    } else T(c, '빈 칸', dx + 18, dy + 26, 15, UIC.faint, 600, 'left');
    const verb = !id ? '선택' : U.col < 0 ? '벗기' : ITEMS[id].cat === 'use' ? '사용' : ITEMS[id].cat === 'misc' ? '살펴보기' : '장착';
    foot = [[key('move'), '이동'], [key('act'), verb], ...(U.col >= 0 && id ? [['X', '버리기']] : []), [key('sort'), '정리'], [key('cancel'), '닫기']];
  } else if (U.tab === 1) {
    drawInfoTab(c, G, U, player, cx, cy);
    foot = [[key('move'), '고르기'], [key('tabs'), '탭'], [key('cancel'), '닫기']];
  } else if (U.tab === 2) {
    drawBuildTab(c, G, U, x + 32, y + 76, w - 64);
    foot = [[key('move'), '선택지 보기'], [key('tabs'), '탭'], [key('cancel'), '닫기']];
  } else if (U.tab === 3) {
    drawAreaMap(c, G, U, player, x + 24, y + 74, w - 48, h - 136, now);
    foot = [[key('move'), '구획 고르기'], [key('tabs'), '탭'], [key('cancel'), '닫기']];
  } else if (U.tab === 4) {
    if (typeof drawCodexTab === 'function') drawCodexTab(c, G, U, x + 30, y + 78, w - 60, h - 142);
    foot = [[key('tabs'), '탭'], [key('cancel'), '닫기']];
  } else if (U.tab === 5) {
    drawSaveTab(c, G, U, x + 40, y + 84, w - 80); // intro.js
    foot = [[key('tabs'), '탭'], [key('cancel'), '닫기']];
  } else {
    drawSettingsTab(c, G, U, x + 40, y + 80, w - 80);
    foot = [[key('tabs'), '탭'], [key('cancel'), '닫기']];
  }
  const fy = y + h - 30;
  R(c, x + 24, fy - 22, w - 48, 1, UIC.frame);
  if (now - U.flashT < 1.6) T(c, U.flash, x + 40, fy + 0.5, 13, UIC.text, 600, 'left');
  hintRowHit(c, x + w - 28, fy, foot, {
    '닫기': () => { G.ui = U.returnTitle ? { kind: 'title', sel: 0 } : null; },
    '정리': () => { U.dropConfirm = null; sortBag(); flash('가방을 정리했다.'); },
    '버리기': () => { if (U.col >= 0) discardBagSlot(U.row * 6 + U.col, U); },
  });
}

function collectBuildEntries(G) {
  const groups = [];
  const pushG = (title, col, items) => { if (items.length) groups.push({ title, col, items }); };
  const traits = G.traits || [];
  const sa = G.selfAlt || {};

  // 1. 기본 배경 & 목표
  const base = [];
  const sp = typeof SPECIES !== 'undefined' && SPECIES.find(s => s.id === G.species);
  if (sp) base.push({ cat: '종족', name: sp.name, fx: sp.fx || [], desc: sp.desc || '', col: '#8ec0e8' });
  const orig = typeof ORIGINS !== 'undefined' && ORIGINS.find(o => o.id === G.origin);
  if (orig) base.push({ cat: '출신', name: orig.name, fx: orig.fx || [], desc: orig.desc || '', col: '#8ec0e8' });
  const loc = typeof START_LOCS !== 'undefined' && START_LOCS.find(l => l.id === G.startLoc);
  if (loc) base.push({ cat: '시작 거점', name: loc.name, fx: loc.fx || [], desc: loc.desc || '', col: '#78c4d8' });
  const sc = typeof SCENARIOS !== 'undefined' && SCENARIOS.find(s => s.id === G.scenario);
  if (sc) base.push({ cat: '목표', name: sc.name, fx: sc.fx || [], desc: sc.desc || '', col: '#e6c884' });
  if (G.story && G.story.branch && typeof STORY_BRANCH_TITLES !== 'undefined') {
    const bt = STORY_BRANCH_TITLES[G.story.branch];
    if (bt) base.push({ cat: '스토리 분기', name: `★ ${bt}`, fx: ['14일차 정체성 선택 완료'], desc: '초아동에서의 삶과 정체성에 대해 스스로 내린 결론입니다.', col: '#e6a4c4' });
  }
  pushG('배경 · 목표', '#8ec0e8', base);

  // 2. 자기 개변 · 식성 · 복장 취향
  const alt = [];
  const so = typeof SELF_ORIGINS !== 'undefined' && SELF_ORIGINS.find(o => o.id === sa.origin);
  if (so) alt.push({ cat: '변화 계기', name: so.name, fx: so.fx || [], desc: so.desc || '', col: '#94c2ee' });
  if (typeof SELF_QUIRKS !== 'undefined') {
    for (const qid of (sa.quirks || [])) {
      const q = SELF_QUIRKS.find(x => x.id === qid);
      if (q) alt.push({ cat: '내면 감각', name: q.name, fx: q.fx || [], desc: q.desc || '', col: '#ee9cb8' });
    }
  }
  const per = typeof PERCEPTIONS !== 'undefined' && PERCEPTIONS.find(p => p.id === sa.perception);
  if (per) alt.push({ cat: '주변 인식', name: per.name, fx: per.fx || [], desc: per.desc || '', col: '#d4be78' });
  const fq = typeof FOOD_QUIRKS !== 'undefined' && FOOD_QUIRKS.find(f => f.id === sa.food || traits.includes(f.id));
  if (fq) alt.push({ cat: '식성', name: fq.name, fx: fq.fx || [], desc: fq.desc || '', col: '#f0a4bc' });
  const sq = typeof STYLE_QUIRKS !== 'undefined' && STYLE_QUIRKS.find(s => s.id === sa.style || traits.includes(s.id));
  if (sq) {
    const liveFx = typeof outfitStyleFx === 'function' ? outfitStyleFx() : null;
    const activeTxt = liveFx && (Object.values(liveFx.stats || {}).some(v => v > 0) || liveFx.speedMul > 1 || liveFx.stressMul < 1)
      ? '현재 의상 보너스 발동 중 ✓' : '현재 의상과 불일치 (백화점 의상으로 조합 가능)';
    alt.push({ cat: '복장 취향', name: sq.name, fx: [...(sq.fx || []), activeTxt], desc: sq.desc || '', col: '#8eb8e8' });
  }
  pushG('자기 개변 · 식성 · 복장', '#e6a4c4', alt);

  // 3. 재능 · 시너지 · 지인 · 동반자
  const spec = [];
  if (typeof CY_SYNERGIES !== 'undefined') {
    for (const sid of (G.synergies || [])) {
      const sy = CY_SYNERGIES.find(x => x.id === sid);
      if (sy) spec.push({ cat: '활성 시너지', name: `★ ${sy.name}`, fx: [sy.fxTxt], desc: `발동 조건: ${sy.reqTxt}`, col: '#7cd4a6' });
    }
  }
  if (typeof POWERS !== 'undefined') {
    for (const p of POWERS) if (traits.includes(p.id)) spec.push({ cat: '재능', name: p.name, fx: p.fx || [], desc: p.desc || '', col: '#86c5ff' });
  }
  if (typeof TIES !== 'undefined') {
    for (const t of TIES) if (traits.includes(t.id)) spec.push({ cat: '지인', name: t.name, fx: t.fx || [], desc: t.desc || '', col: '#a8b8ff' });
  }
  if (typeof COMPANIONS !== 'undefined') {
    for (const p of COMPANIONS) if (G.pet === p.id || traits.includes(p.id)) spec.push({ cat: '동반자', name: p.name.replace(/^동반자 · /, ''), fx: p.fx || [], desc: p.desc || '', col: '#f0be78' });
  }
  pushG('재능 · 시너지 · 인연', '#86c5ff', spec);

  // 4. 장점 · 약점 · 맹세
  const misc = [];
  if (typeof PERKS !== 'undefined') {
    for (const t of PERKS) if (traits.includes(t.id)) misc.push({ cat: '장점', name: t.name, fx: t.fx || [], desc: t.desc || '', col: '#68d4c8' });
  }
  if (typeof COMPLICATIONS !== 'undefined') {
    for (const t of COMPLICATIONS) if (traits.includes(t.id)) misc.push({ cat: t.lp > 0 ? '라이벌' : '인연', name: t.name, fx: t.fx || [], desc: t.desc || '', col: t.lp > 0 ? '#f08278' : '#a8c4f0' });
  }
  if (typeof DRAWBACKS !== 'undefined') {
    for (const t of DRAWBACKS) if (traits.includes(t.id)) misc.push({ cat: t.vow ? '맹세' : '약점', name: t.name, fx: t.fx || [], desc: t.desc || '', col: t.vow ? '#78cc9a' : '#e88888' });
  }
  pushG('장점 · 약점 · 맹세', '#68d4c8', misc);

  const flat = [];
  for (const g of groups) for (const it of g.items) flat.push(it);
  return { groups, flat };
}

function drawBuildTab(c, G, U, X, Y, MW) {
  const { groups, flat } = collectBuildEntries(G);
  if (!flat.length) {
    T(c, '선택된 CYOA 항목이 없습니다.', X + MW / 2, Y + 140, 14, UIC.dim, 600);
    return;
  }
  U.buildSel = clamp(U.buildSel || 0, 0, flat.length - 1);
  T(c, `${G.name || '나'}의 CYOA 선택지 · 총 ${flat.length}개 항목`, X, Y + 4, 13.5, '#e8edf5', 700, 'left');
  T(c, '항목을 클릭하거나 방향키로 선택하면 상세 효과를 확인할 수 있습니다', X + MW, Y + 4, 11, UIC.dim, 500, 'right');

  // Top chip area (compact 4-group flow, height ~254px)
  let cy = Y + 22, idx = 0;
  for (const g of groups) {
    T(c, g.title, X, cy + 7, 11, g.col, 700, 'left');
    cy += 17;
    let cx = X;
    const chipH = 24, gapX = 6, gapY = 5;
    for (const it of g.items) {
      const myIdx = idx++;
      const label = it.name;
      const cw = Math.min(220, textW(c, label, 11.5, 700) + 18);
      if (cx + cw > X + MW && cx > X) { cx = X; cy += chipH + gapY; }
      const on = U.buildSel === myIdx;
      RR(c, cx, cy, cw, chipH, 6, on ? 'rgba(134,197,255,0.26)' : 'rgba(255,255,255,0.06)');
      c.strokeStyle = on ? it.col : 'rgba(255,255,255,0.11)';
      c.lineWidth = on ? 1.4 : 1;
      c.beginPath(); c.roundRect(cx + 0.5, cy + 0.5, cw - 1, chipH - 1, 6); c.stroke();
      T(c, label, cx + cw / 2, cy + chipH / 2 + 0.5, 11.5, on ? '#ffffff' : it.col, 700);
      uiHit(cx, cy, cw, chipH, () => { U.buildSel = myIdx; });
      cx += cw + gapX;
    }
    cy += chipH + 10;
  }

  // Bottom detail panel (pinned cleanly above footer!)
  const cur = flat[U.buildSel];
  const dy = Y + 280, dh = 86;
  RR(c, X, dy, MW, dh, 8, UIC.surface);
  c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1;
  c.beginPath(); c.roundRect(X + 0.5, dy + 0.5, MW - 1, dh - 1, 8); c.stroke();
  RR(c, X + 10, dy + 12, 3, dh - 24, 1.5, cur.col);
  T(c, `[${cur.cat}]  ${cur.name}`, X + 22, dy + 18, 14, cur.col, 800, 'left');
  const fxLine = (cur.fx || []).join('  ·  ');
  if (fxLine) T(c, fxLine, X + 22, dy + 40, 12, '#dce8f6', 700, 'left');
  if (cur.desc) wrapText(c, cur.desc, X + 22, dy + 60, MW - 36, 11.5, 16, UIC.dim);
}

function drawSettingsTab(c, G, U, X, Y, MW) {
  if (typeof GFX === 'undefined') return;
  const fps = typeof _fpsVal === 'number' ? _fpsVal : 60;
  const isFF = typeof IS_FIREFOX !== 'undefined' && IS_FIREFOX;
  T(c, '그래픽 · GPU 성능 설정', X, Y + 6, 15.5, '#eef3fa', 700, 'left');
  T(c, `현재 ${fps} FPS · 해상도 ${cv.width}×${cv.height}${isFF ? ' · Firefox 감지됨 (직접 렌더 권장)' : ''}`, X + MW, Y + 6, 12, fps < 35 ? '#f08878' : '#7cd4a6', 700, 'right');
  T(c, '파이어폭스 등 브라우저에서 랙이 느껴지면 오프스크린 GPU 합성과 해상도를 끄거나 낮추세요. (자동 저장)', X, Y + 28, 12, UIC.dim, 500, 'left');

  // 4 quick presets
  const presets = [
    ['high', '고화질 (기본)', '1.5× · GPU 합성 ON'],
    ['mid',  '균형 (1×)',    '720p · 캐릭터 직렌더'],
    ['fast', '파이어폭스 · 저사양', '720p · 오프스크린 OFF'],
    ['low',  '초경량 (30fps)', '0.75× · 시민 OFF'],
  ];
  const pg = 10, pw = (MW - pg * 3) / 4;
  presets.forEach(([id, label, sub], i) => {
    const px = X + i * (pw + pg), py = Y + 44;
    const pr = GFX_PRESETS[id];
    const active = pr && GFX.res === pr.res && GFX.offscreenFx === pr.offscreenFx && GFX.charLight === pr.charLight && GFX.citizens === pr.citizens && GFX.fpsCap === pr.fpsCap;
    RR(c, px, py, pw, 42, 8, active ? 'rgba(122,176,224,0.24)' : 'rgba(255,255,255,0.06)');
    c.strokeStyle = active ? '#7ab0e0' : 'rgba(255,255,255,0.12)'; c.lineWidth = active ? 1.4 : 1;
    c.beginPath(); c.roundRect(px + 0.5, py + 0.5, pw - 1, 41, 8); c.stroke();
    T(c, label, px + pw / 2, py + 15, 12.2, active ? '#ffffff' : UIC.text, 700);
    T(c, sub, px + pw / 2, py + 31, 10.2, active ? '#a8d0f4' : UIC.dim, 500);
    uiHit(px, py, pw, 42, () => { applyGfxPreset(id); flash(`[${label}] 프리셋을 적용했습니다.`); });
  });

  // 5 individual GPU / compositing toggles
  const rows = [
    {
      label: '내부 렌더 해상도',
      desc: '낮출수록 GPU/CPU 픽셀 채우기 부하가 제곱으로 감소 (720p 추천)',
      opts: [[0.75, '0.75×'], [1.0, '1.0× (720p)'], [1.5, '1.5× (1080p)']],
      val: GFX.res,
      set: v => { GFX.res = v; saveGfx(); },
    },
    {
      label: '오프스크린 조명 · 반사 합성 (GPU)',
      desc: '끄면 단일 캔버스 직접 렌더링 (파이어폭스 프레임 4~6배 향상)',
      opts: [[false, 'OFF (직접 렌더)'], [true, 'ON (고급 야경)']],
      val: GFX.offscreenFx,
      set: v => { GFX.offscreenFx = v; saveGfx(); },
    },
    {
      label: '주인공 림라이트 · 바닥 반사 (오프스크린)',
      desc: '끄면 주인공 오프스크린 버퍼 합성 생략',
      opts: [[false, 'OFF (직접 렌더)'], [true, 'ON']],
      val: GFX.charLight,
      set: v => { GFX.charLight = v; saveGfx(); },
    },
    {
      label: '거리 보행 시민 밀도',
      desc: '도심·해변·들녘 보행 시민 수 조절',
      opts: [[0, '끄기'], [1, '보통 (50%)'], [2, '전체 (100%)']],
      val: GFX.citizens,
      set: v => { GFX.citizens = v; saveGfx(); },
    },
    {
      label: '최대 프레임 (FPS 상한)',
      desc: '저사양·배터리 절약 시 30 FPS로 CPU 부하 절반 감축',
      opts: [[30, '30 FPS'], [60, '60 FPS']],
      val: GFX.fpsCap,
      set: v => { GFX.fpsCap = v; saveGfx(); },
    },
    {
      label: '모바일 전용 레이아웃 · 터치패드',
      desc: '자동(터치 기기 감지) · PC에서도 미리보기/전환 가능',
      opts: [['auto', '자동'], ['on', '항상 켜기'], ['off', '끄기']],
      val: GFX.touch || 'auto',
      set: v => { GFX.touch = v; saveGfx(); if (typeof TouchUI !== 'undefined') TouchUI.refreshMode(); },
    },
    {
      label: '터치패드 크기 배율',
      desc: '화면 크기·손 크기에 맞춰 조이스틱과 버튼 크기 조절',
      opts: [[0.8, '0.8× 작게'], [1.0, '1.0× 보통'], [1.2, '1.2× 크게']],
      val: Number(GFX.touchScale || 1.0),
      set: v => { GFX.touchScale = v; saveGfx(); if (typeof TouchUI !== 'undefined') TouchUI.refreshMode(); },
    },
    {
      label: '모바일 기본 월드 줌',
      desc: '플레이 화면 카메라 확대 배율 (UI·메뉴는 자동 맞춤, ±·핀치로 언제든 조절)',
      opts: [[1.0, '1.0× 기본'], [1.3, '1.3× 확대'], [1.6, '1.6× 근접']],
      val: Number(GFX.mobileZoom || 1.0),
      set: v => { GFX.mobileZoom = v; saveGfx(); if (typeof TouchUI !== 'undefined' && TouchUI.setWorldZoom) TouchUI.setWorldZoom(v); },
    },
  ];
  rows.forEach((row, idx) => {
    const ry = Y + 88 + idx * 34;
    RR(c, X, ry, MW, 30, 7, 'rgba(255,255,255,0.045)');
    T(c, row.label, X + 12, ry + 10, 11.4, '#e8edf5', 700, 'left');
    T(c, row.desc, X + 12, ry + 22, 9.4, UIC.dim, 500, 'left');
    let bx = X + MW - 8;
    for (let j = row.opts.length - 1; j >= 0; j--) {
      const [v, txt] = row.opts[j];
      const bw = Math.max(66, textW(c, txt, 10.6, 700) + 16);
      bx -= bw;
      const on = row.val === v;
      RR(c, bx, ry + 4, bw, 22, 6, on ? 'rgba(122,176,224,0.32)' : 'rgba(255,255,255,0.07)');
      if (on) { c.strokeStyle = '#7ab0e0'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(bx + 0.5, ry + 4.5, bw - 1, 21, 6); c.stroke(); }
      T(c, txt, bx + bw / 2, ry + 15.5, 10.6, on ? '#ffffff' : UIC.dim, 700);
      uiHit(bx, ry + 4, bw, 22, () => { row.set(v); flash(`${row.label}: ${txt}`); });
      bx -= 6;
    }
  });
}

// ---- info tab (menu tab 2): three columns, then one description line set for whatever is picked.
// Left: stats radar. Middle: skills as bars (0~100). Right: body gauges and a few plain facts. Counts (shifts, bag hits,
// study sessions, running) live in the description of the stat or skill they belong to, not in the main view.
const STAT_DOES = {
  str: '공격력(근력 × 2), 골프 비거리, 짐 운반 속도를 올린다.',
  dex: '버거·카페·골프·낚시 판정 폭과 의료/개발 정밀도를 올린다.',
  con: '최대 체력, 짐 운반 속도, 원전·병원 전문직 요건에 쓰인다.',
  int: '공부·자격시험·개발·원전·의료 판정 폭과 귀한 약초 확률을 올린다.',
  cha: '별무리 카페·초아 백화점 VIP 응대 판정 폭과 급여 배율을 올린다.',
  luk: '귀한 물고기·약초·복권·카지노 확률을 올린다. 병원·도서관 자선 기부로 최대 +5까지 올릴 수 있다.',
};
const SKILL_DOES = {
  serve: '카페 음료 판정 폭과 시급 배율이 오른다.',
  cook: '버거 쌓기 판정 시간과 시급 배율이 오른다.',
  carry: '공사장·축사·농사 운반 속도와 일당 배율이 오른다.',
  drive: '라이더 배달 단가 배율이 오른다.',
  sales: '초아 백화점 명품관 VIP 응대 판정 폭과 급여 배율이 오른다.',
  coding: '달빛게임즈 디버깅·바람곶 원전 제어 판정 폭과 급여 배율이 오른다.',
  finance: '20 이상에서 주식 실시간 매매 시그널이 해금된다.',
  medical: '연합병원 진료·암시장 총상 처치 판정 폭, 급여 배율, 전문의 임용에 쓰인다.',
  fish: '낚시 챔질·감기 칸이 넓어지고 55 이상에서 심해 탐사가 해금된다.',
  golf: '골프 임팩트 존이 넓어지고 35 이상에서 초아 프로 오픈에 출전할 수 있다.',
};
const infoItems = () => [...STATS.map(([k, n]) => ({ t: 'stat', k, n })), ...SKILLS.map(([k, n]) => ({ t: 'skill', k, n }))];
const jobCount = id => (id === 'rider' ? (G.rider.done || G.jobs.rider ? [`${G.rider.done}건`, G.rider.earned || 0] : null) : G.jobs[id] ? [`${G.jobs[id].shifts}번`, G.jobs[id].earned || 0] : null);
function infoText(it) { // → [headline, what it does, counts]
  if (it.t === 'stat') {
    const k = it.k, v = statOf(k), b = G.stats[k], need = b < STAT_MAX ? STAT_NEED(b) : 0, xp = (G.xp && G.xp[k]) || 0;
    const head = `${it.n} ${v}${v !== b ? ` (기본 ${b})` : ''}` + (k === 'luk' ? '' : b >= STAT_MAX ? ' · 최고치' : ` · 다음 +1까지 연습 ${xp.toFixed(1)} / ${need}시간`);
    const cnt = Object.keys(JOBS).filter(j => JOBS[j].stats.includes(k)).map(j => { const r = jobCount(j); return r && `${JOBS[j].place} ${r[0]}`; }).filter(Boolean);
    if (k === 'str') cnt.push(`샌드백 ${G.bagHits}번`);
    if (k === 'con') cnt.push(G.stats.con < 18 ? `달리기 ${Math.floor(G.exercise)} / ${EXERCISE_NEED()}초 → 체질 +1` : '달리기로는 18까지');
    if (k === 'int') cnt.push(`공부 ${G.study}회`);
    return [head, STAT_DOES[k], cnt.length ? cnt.join(' · ') : '아직 연습한 것이 없다.'];
  }
  const k = it.k, v = Math.floor(G.skill[k] || 0), jobs = Object.keys(JOBS).filter(j => JOBS[j].skill === k);
  const head = `${it.n} ${v} / 100` + (jobs.length ? ` · 수입 배율 ${mulText(skillMul(k))} (100이면 ×2.1)` : '');
  const cnt = jobs.map(j => { const r = jobCount(j); return r && `${JOBS[j].place} ${r[0]} · 번 돈 ${fmtMoney(r[1])}`; }).filter(Boolean);
  const hint = k === 'fish' ? '원양어선 뱃전에서 낚시하면 오른다.' : k === 'golf' ? '푸른언덕 CC에서 라운딩하면 오른다.' : k === 'finance' ? '주식 매도 수익 실현 시 오른다.' : '아직 해 본 적이 없다.';
  return [head, SKILL_DOES[k] || '', cnt.length ? cnt.join(' · ') : hint];
}
function drawInfoTab(c, G, U, player, cx, cy) {
  const items = infoItems(), sel = clamp(U.info || 0, 0, items.length - 1), cur = items[sel];
  const box = (bx, by, bw, bh, title) => { RR(c, bx, by, bw, bh, 6, UIC.surface); T(c, title, bx + 14, by + 16, 12, UIC.dim, 800, 'left'); };
  // stats radar: base (filled) and with equipment (outline)
  box(cx - 16, cy - 6, 290, 272, '능력치');
  const rx = cx + 129, ry = cy + 136, rr = 80, n = STATS.length, ang = i => -Math.PI / 2 + i * Math.PI * 2 / n;
  const pt = (i, v) => [rx + Math.cos(ang(i)) * rr * v, ry + Math.sin(ang(i)) * rr * v];
  for (let g = 1; g <= 4; g++) { c.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = pt(i, g / 4); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.strokeStyle = rgba(UIC.frame, g === 4 ? 0.9 : 0.45); c.lineWidth = 1; c.stroke(); }
  for (let i = 0; i < n; i++) { const [px, py] = pt(i, 1); c.beginPath(); c.moveTo(rx, ry); c.lineTo(px, py); c.strokeStyle = rgba(UIC.frame, 0.45); c.stroke(); }
  const shape = (vals, fill, stroke) => { c.beginPath(); vals.forEach((v, i) => { const [px, py] = pt(i, clamp(v / STAT_MAX, 0, 1)); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } };
  shape(STATS.map(([k]) => G.stats[k]), rgba('#3a6ad0', 0.35), rgba('#6a8ae0', 0.8));
  shape(STATS.map(([k]) => statOf(k)), null, UIC.accent);
  STATS.forEach(([k, name], i) => {
    const [px, py] = pt(i, 1.3), v = statOf(k), d = v - G.stats[k], on = cur.t === 'stat' && cur.k === k;
    if (on) { RR(c, px - 26, py - 18, 52, 36, 10, 'rgba(134,197,255,0.22)'); c.strokeStyle = UIC.accent; c.lineWidth = 1.2; c.beginPath(); c.roundRect(px - 25.5, py - 17.5, 51, 35, 10); c.stroke(); }
    T(c, name, px, py - 7, 12, on ? UIC.accent : UIC.dim, 700); T(c, String(v), px, py + 9, 14, on ? '#ffffff' : d > 0 ? UIC.good : d < 0 ? UIC.bad : UIC.text, 800);
    uiHit(px - 26, py - 18, 52, 36, () => { U.info = i; });
  });
  R(c, cx + 158, cy + 8, 12, 3, rgba('#6a8ae0', 0.9)); T(c, '기본', cx + 174, cy + 10, 10, UIC.dim, 500, 'left'); // legend, top right of the box
  R(c, cx + 202, cy + 8, 12, 3, UIC.accent); T(c, '장비 포함', cx + 218, cy + 10, 10, UIC.dim, 500, 'left');
  // skills: compact bars fitting all 8 skills cleanly
  const sx = cx + 290, sw = 220; box(sx, cy - 6, sw, 272, '기술 (장비 보정 포함)');
  SKILLS.forEach(([k, name], i) => {
    const ty = cy + 28 + i * 26.5, v = typeof skillOf === 'function' ? skillOf(k) : (G.skill[k] || 0), idx = STATS.length + i, on = sel === idx;
    if (on) RR(c, sx + 6, ty - 10, sw - 12, 24, 7, 'rgba(134,197,255,0.16)');
    T(c, name, sx + 14, ty, 11.5, on ? UIC.accent : v >= 1 ? UIC.text : UIC.dim, 700, 'left');
    T(c, String(Math.floor(v)), sx + sw - 14, ty, 11.5, v >= 1 ? UIC.text : UIC.faint, 800, 'right');
    RR(c, sx + 14, ty + 7.5, sw - 28, 4, 2, 'rgba(255,255,255,0.14)');
    if (v >= 1) RR(c, sx + 14, ty + 7.5, Math.max(5, (sw - 28) * clamp(v / 100, 0, 1)), 4, 2, on ? UIC.accent : UIC.teal);
    uiHit(sx + 6, ty - 10, sw - 12, 24, () => { U.info = idx; });
  });
  // body and plain facts
  const bx = sx + sw + 20, bw = cx + 776 - bx; box(bx, cy - 6, bw, 272, '상태');
  const bar = (label, v, max, col, ty) => {
    T(c, label, bx + 14, ty, 12, UIC.dim, 600, 'left'); T(c, String(Math.round(v)), bx + bw - 14, ty, 12, UIC.text, 700, 'right');
    RR(c, bx + 14, ty + 9, bw - 28, 5, 2.5, 'rgba(255,255,255,0.14)'); if (v > 0) RR(c, bx + 14, ty + 9, Math.max(5, (bw - 28) * clamp(v / max, 0, 1)), 5, 2.5, col);
  };
  bar('체력', G.hp, G.hpMax, G.hp / G.hpMax > 0.3 ? UIC.good : UIC.bad, cy + 32);
  const curStaMax = typeof staMaxOf === 'function' ? staMaxOf() : G.staMax;
  bar('스태미나', G.sta, curStaMax, G.tired ? UIC.bad : '#e8c040', cy + 60);
  bar('스트레스', G.stress, 100, G.stress > 50 ? UIC.bad : '#b89ad8', cy + 88);
  T(c, '공격력', bx + 14, cy + 118, 12, UIC.dim, 600, 'left'); T(c, String(attackOf()), bx + bw / 2 - 8, cy + 118, 12, UIC.text, 700, 'right');
  T(c, '방어력', bx + bw / 2 + 8, cy + 118, 12, UIC.dim, 600, 'left'); T(c, String(defenceOf()), bx + bw - 14, cy + 118, 12, UIC.text, 700, 'right');
  R(c, bx + 14, cy + 134, bw - 28, 1, rgba(UIC.frame, 0.6));
  const rent = rentDue();
  [['날짜', `${G.day}일차 ${clockStr(G.minutes)}`], ['위치', locName(G, player)], ['탈 것', G.car ? CARS[G.car].name + (G.cars.length > 1 ? ` 외 ${G.cars.length - 1}` : '') : '없음'],
    ['무기', G.equip.weapon ? ITEMS[G.equip.weapon].name : '맨손'], ['방세', G.week.owed ? `밀림 ${fmtMoney(G.week.owed)}` : rent ? `${G.week.next}일차 ${fmtMoney(rent)}` : '없음'], ...(weeklyIncome() ? [['임대 수입', `주 ${fmtMoney(weeklyIncome())}`]] : [])]
    .forEach(([k, v], i) => { const ty = cy + 152 + i * 21; T(c, k, bx + 14, ty, 12, UIC.dim, 500, 'left'); T(c, v, bx + bw - 14, ty, 12, G.week.owed && k === '방세' ? UIC.bad : UIC.text, 600, 'right'); });
  // description of the picked stat or skill: what it is, what it does, what you've done for it
  const [hd, does, cnt] = infoText(cur), dy = cy + 278;
  RR(c, cx - 16, dy, 792, 76, 6, UIC.surface);
  T(c, hd, cx, dy + 18, 14, UIC.accent, 700, 'left');
  T(c, does, cx, dy + 40, 12, UIC.text, 500, 'left');
  T(c, cnt, cx, dy + 60, 12, UIC.dim, 500, 'left');
}

// ---- area map (menu tab 3): crisp rectilinear urban street grid / angular transit cartography ----
function drawAreaMap(c, G, U, player, X, Y, MW, MH, now) {
  const segs = SEGMENTS, loop = !!AREA.loop, mw = MW - 272, px = mapX(G, player), here = segAt(px);
  const cx = X + mw / 2, cy = Y + MH / 2 + 12;
  const isMount = ['mount', 'herbvalley', 'huntground'].includes(AREA.id);
  const country = ['country', 'mount', 'sea', 'open'].includes(AREA.far), under = !!AREA.under;
  const placed = []; // label plates already drawn; a new one that would overlap steps away (ny = -1 up, 1 down)
  const lab = (t, x, y, sz, col, wt, al = 'center', ny = -1) => {
    const tw = textW(c, t, sz, wt), x0 = al === 'left' ? x : al === 'right' ? x - tw : x - tw / 2;
    const hit = yy => placed.some(r => x0 - 5 < r[0] + r[2] && r[0] < x0 + tw + 5 && yy - sz / 2 - 4 < r[1] + r[3] && r[1] < yy + sz / 2 + 4);
    for (let k = 0; k < 4 && hit(y); k++) y += ny * (sz + 6);
    placed.push([x0 - 5, y - sz / 2 - 4, tw + 10, sz + 8]);
    RR(c, x0 - 5, y - sz / 2 - 4, tw + 10, sz + 8, 5, 'rgba(14,19,30,0.92)');
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x0 - 4.5, y - sz / 2 - 3.5, tw + 9, sz + 7, 5); c.stroke();
    T(c, t, x, y, sz, col, wt, al);
  };

  // Build crisp rectilinear / 45°-chamfered polyline path instead of circular/wavy shapes
  const pts = loop
    ? (() => {
        const lx = X + 88, rx = X + mw - 88, ty = Y + 64, by = Y + MH - 52, ch = 16;
        // Clockwise rectilinear urban ring avenue starting top-left (초아 산책로)
        return [
          [lx + ch, ty], [rx - ch, ty], [rx, ty + ch],
          [rx, by - ch], [rx - ch, by], [lx + ch, by],
          [lx, by - ch], [lx, ty + ch], [lx + ch, ty],
        ];
      })()
    : isMount
    ? (() => {
        // Ascending mountain hiking trail climbing steadily from lower-left trailhead to upper-right summit
        const x0 = X + 64, x1 = X + mw - 64, span = x1 - x0;
        return [
          [x0, Y + MH - 58],
          [x0 + span * 0.24, Y + MH - 74],
          [x0 + span * 0.46, Y + MH - 126],
          [x0 + span * 0.72, Y + MH - 188],
          [x1, Y + 72],
        ];
      })()
    : (() => {
        // Crisp angular stepped route (realistic highway / trail / underground line)
        const x0 = X + 68, x1 = X + mw - 68, span = x1 - x0;
        return [
          [x0, cy + 28],
          [x0 + span * 0.24, cy + 28],
          [x0 + span * 0.34, cy - 26],
          [x0 + span * 0.66, cy - 26],
          [x0 + span * 0.76, cy + 16],
          [x1, cy + 16],
        ];
      })();

  const segLens = [];
  let totalLen = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(l);
    totalLen += l;
  }
  const at = (v, o = 0) => {
    const frac = loop ? (((v % WORLD_W) + WORLD_W) % WORLD_W) / WORLD_W : clamp(v / WORLD_W, 0, 1);
    let d = frac * totalLen;
    for (let i = 0; i < segLens.length; i++) {
      const l = segLens[i];
      if (d <= l || i === segLens.length - 1) {
        const t = l > 0 ? clamp(d / l, 0, 1) : 0;
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const ux = (x1 - x0) / Math.max(1, l), uy = (y1 - y0) / Math.max(1, l);
        // Outward normal for clockwise loop is (uy, -ux); for left-to-right route is (0, 1)
        const nx = loop ? uy : -uy, ny = loop ? -ux : ux;
        return [x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o, nx, ny];
      }
      d -= l;
    }
    return [cx, cy, 0, -1];
  };

  // Matte architectural city-grid cartography canvas
  c.save();
  RR(c, X, Y, mw, MH, 10, under ? '#10141f' : country ? '#131d1f' : '#131926');
  c.beginPath(); c.roundRect(X, Y, mw, MH, 10); c.clip();

  // Crisp rectilinear city blocks OR topographic elevation contours for mountain areas
  if (isMount) {
    // Layered topographic contour curves rising toward the upper-right peak (매봉 정상 812m)
    const pkX = X + mw - 64, pkY = Y + 72;
    for (let k = 6; k >= 1; k--) {
      const rx = k * 82, ry = k * 54;
      c.fillStyle = k % 2 ? 'rgba(66,112,78,0.11)' : 'rgba(52,92,68,0.09)';
      c.beginPath(); c.ellipse(pkX, pkY, rx, ry, -0.22, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(138,186,144,0.18)'; c.lineWidth = 1;
      c.beginPath(); c.ellipse(pkX, pkY, rx, ry, -0.22, 0, Math.PI * 2); c.stroke();
    }
    if (AREA.id === 'mount') {
      // Mountain brook winding across valley + branch offshoots to 약초 골짜기 & 깊은 사냥터
      const [vx, vy] = at(3800);
      c.strokeStyle = 'rgba(72,158,190,0.48)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(vx - 60, Y + MH); c.quadraticCurveTo(vx, vy + 24, vx + 45, Y + 18); c.stroke();
      const [hx, hy] = at(4250);
      c.strokeStyle = 'rgba(114,202,148,0.65)'; c.lineWidth = 2.5; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 24, hy - 54); c.stroke();
      lab('↗ 약초 골짜기', hx - 28, hy - 64, 9.5, '#8ee6b4', 700, 'center');
      const [dx, dy] = at(6480);
      c.strokeStyle = 'rgba(224,132,102,0.65)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + 34, dy + 54); c.stroke();
      c.setLineDash([]);
      lab('↘ 깊은 사냥터', dx + 38, dy + 66, 9.5, '#f0a68c', 700, 'center', 1);
      // Summit peak marker
      PG(c, [pkX, pkY - 22, pkX - 9, pkY - 8, pkX + 9, pkY - 8], '#e8d89c');
    }
  } else {
    const stepX = 44, stepY = 36;
    c.strokeStyle = under ? 'rgba(255,255,255,0.035)' : country ? 'rgba(120,165,135,0.05)' : 'rgba(140,168,214,0.065)';
    c.lineWidth = 1;
    for (let gx = X + 22; gx < X + mw; gx += stepX) { c.beginPath(); c.moveTo(gx, Y); c.lineTo(gx, Y + MH); c.stroke(); }
    for (let gy = Y + 22; gy < Y + MH; gy += stepY) { c.beginPath(); c.moveTo(X, gy); c.lineTo(X + mw, gy); c.stroke(); }
    for (let gy = Y + 26; gy < Y + MH - 12; gy += stepY) {
      for (let gx = X + 26; gx < X + mw - 12; gx += stepX) {
        const r = hash01(gx * 3 + gy * 7);
        if (r < 0.58) R(c, gx, gy, stepX - 10, stepY - 10, under ? 'rgba(255,255,255,0.03)' : country ? (r < 0.28 ? 'rgba(72,132,96,0.12)' : 'rgba(98,124,84,0.10)') : 'rgba(120,148,196,0.085)');
      }
    }
  }

  if (loop) {
    // Crisp straight canalized river (초아천) along north edge with angular bridge piers
    R(c, X, Y + 10, mw, 22, 'rgba(64,126,192,0.52)');
    R(c, X, Y + 10, mw, 2, 'rgba(130,190,240,0.32)');
    R(c, X, Y + 30, mw, 2, 'rgba(30,60,100,0.60)');
    for (const bx of [X + 110, cx, X + mw - 110]) R(c, bx - 7, Y + 8, 14, 26, 'rgba(92,108,136,0.65)');
    T(c, '초아천', X + 44, Y + 21, 10.5, '#d8ecff', 700);

    // Secondary orthogonal inner cross-avenues inside the loop
    const lx = X + 88, rx = X + mw - 88, ty = Y + 64, by = Y + MH - 52;
    c.strokeStyle = 'rgba(92,110,142,0.30)'; c.lineWidth = 5;
    c.beginPath();
    c.moveTo(cx, ty); c.lineTo(cx, by);
    c.moveTo(lx, cy + 4); c.lineTo(rx, cy + 4);
    c.stroke();

    // Orthogonal transit-map style subway line (초아선)
    const ms = (typeof METRO !== 'undefined' ? METRO : []).map(m => {
      const [mx, my] = at(m.town, -22);
      return [mx, my];
    });
    if (ms.length > 1) {
      c.strokeStyle = '#5ac6bc'; c.lineWidth = 3; c.lineJoin = 'miter';
      c.beginPath();
      c.moveTo(ms[0][0], ms[0][1]);
      for (let i = 1; i < ms.length; i++) {
        const [px_, py_] = ms[i - 1], [nx_, ny_] = ms[i];
        c.lineTo(nx_, py_);
        c.lineTo(nx_, ny_);
      }
      c.stroke();
      ms.forEach(([mx, my]) => {
        R(c, mx - 5, my - 5, 10, 10, '#ffffff');
        R(c, mx - 3, my - 3, 6, 6, '#2e8a80');
      });
      T(c, '초아선 (지하철)', cx + 10, cy - 10, 10, '#8ee8dc', 700, 'left');
    }

    // Crisp angular highway exit ramp (국도)
    const on = AREA.props.find(p => p.kind === 'onramp');
    if (on) {
      const [ox, oy] = at(on.x);
      c.strokeStyle = 'rgba(130,152,190,0.62)'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(ox, oy); c.lineTo(X + 34, oy); c.lineTo(X + 18, Y + 52); c.lineTo(X - 4, Y + 52); c.stroke();
      lab('국도 · 들녘마을', X + 10, Y + 72, 10, UIC.dim, 600, 'left');
    }
    // Crisp straight rail track out of 초아역
    const sb = AREA.buildings.find(b => b.kind === 'station');
    if (sb) {
      const [sx, sy] = at(sb.door);
      c.setLineDash([4, 4]); c.strokeStyle = 'rgba(215,228,248,0.50)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 24, Y + 48); c.lineTo(X + mw + 4, Y + 48); c.stroke();
      c.setLineDash([]);
      lab('열차 · 들녘역', X + mw - 10, Y + 48, 10, UIC.dim, 600, 'right', 1);
    }
  }

  // Main angular roadway casing, asphalt surface, and crisp lane dashes
  const drawRoadPath = () => {
    c.beginPath();
    pts.forEach(([rx_, ry_], i) => (i ? c.lineTo(rx_, ry_) : c.moveTo(rx_, ry_)));
    if (loop) c.closePath();
  };
  c.lineCap = isMount ? 'round' : 'square'; c.lineJoin = isMount ? 'round' : 'miter';
  if (isMount) {
    // Earthen mountain hiking trail instead of asphalt city road!
    drawRoadPath(); c.strokeStyle = 'rgba(18,24,16,0.75)'; c.lineWidth = 14; c.stroke();
    drawRoadPath(); c.strokeStyle = '#7e6649'; c.lineWidth = 9; c.stroke();
    drawRoadPath(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(242,226,192,0.58)'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]);
  } else {
    drawRoadPath(); c.strokeStyle = 'rgba(6,10,18,0.90)'; c.lineWidth = 17; c.stroke();
    drawRoadPath(); c.strokeStyle = '#596b8c'; c.lineWidth = 11; c.stroke();
    drawRoadPath(); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.2; c.stroke(); c.setLineDash([]);
  }

  // District colour shoulder strips along the road
  for (const sg of segs) {
    c.beginPath();
    const steps = 28;
    for (let k = 0; k <= steps; k++) {
      const v = sg.x0 + 40 + (sg.x1 - sg.x0 - 80) * (k / steps);
      const [bx, by] = at(v, loop ? 11 : 10);
      k ? c.lineTo(bx, by) : c.moveTo(bx, by);
    }
    c.strokeStyle = sg.color; c.lineWidth = 3.5; c.stroke();
  }
  c.restore();

  c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1;
  c.beginPath(); c.roundRect(X + 0.5, Y + 0.5, mw - 1, MH - 1, 10); c.stroke();

  // Crisp square compass badge
  { const kx = X + 24, ky = Y + MH - 26; RR(c, kx - 12, ky - 12, 24, 24, 5, 'rgba(16,22,34,0.90)'); c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1; c.beginPath(); c.roundRect(kx - 11.5, ky - 11.5, 23, 23, 5); c.stroke(); PG(c, [kx, ky - 8, kx + 3.5, ky, kx - 3.5, ky], UIC.accent); PG(c, [kx, ky + 8, kx + 3.5, ky, kx - 3.5, ky], UIC.dim); T(c, 'N', kx, ky - 18, 9.5, UIC.text, 700); }
  if (!loop && AREA.exits) { const ex = AREA.exits; if (ex.left) { const [lx, ly] = at(0); lab('← ' + AREAS[ex.left.area].name, lx - 8, ly - 24, 11, UIC.dim, 600, 'left'); } if (ex.right) { const [qx, qy] = at(WORLD_W); lab(AREAS[ex.right.area].name + ' →', qx + 8, qy - 24, 11, UIC.dim, 600, 'right'); } }

  // District nodes (crisp rounded squares on the grid road) + labels
  const m = Input.mouse; let hov = null;
  const sel = segs.find(sg => sg.id === U.mapSel), labs = [];
  segs.forEach((sg, i) => {
    const mid = (sg.x0 + sg.x1) / 2, [sx, sy, dx, dy] = at(mid);
    if (m.on && Math.hypot(m.x - sx, m.y - sy) < 16) hov = sg;
    uiHit(sx - 15, sy - 15, 30, 30, () => { U.mapSel = sg.id; });
    const big = sg === hov || sg === sel;
    const sz = big ? 11 : 8;
    if (big) RR(c, sx - 15, sy - 15, 30, 30, 7, rgba(UIC.accent, 0.25));
    RR(c, sx - sz - 2, sy - sz - 2, (sz + 2) * 2, (sz + 2) * 2, 4, '#e8e6f2');
    RR(c, sx - sz, sy - sz, sz * 2, sz * 2, 3, sg.color);
    labs.push(() => {
      const [lx, ly] = loop ? at(mid, 30) : [sx, sy + (i % 2 ? 38 : -36)];
      const al = !loop || Math.abs(dx) < 0.35 ? 'center' : dx > 0 ? 'left' : 'right';
      lab(sg.name, lx + (al === 'left' ? -4 : al === 'right' ? 4 : 0), ly, 11.5, big ? UIC.accent : sg === here ? UIC.text : UIC.dim, big || sg === here ? 700 : 500, al, loop ? (dy > 0 ? 1 : -1) : (i % 2 ? 1 : -1));
    });
  });
  labs.forEach(f => f());

  // Delivery target & player marker
  const tx = G.rider.task && AREA.id === 'town' ? riderTarget() : null;
  if (tx != null) { const [qx, qy] = at(tx); PG(c, [qx, qy - 9, qx + 7, qy, qx, qy + 9, qx - 7, qy], '#e8a040'); }
  { const [qx, qy] = at(px), r = 9 + 3.5 * (0.5 + 0.5 * Math.sin(now * 4)); E(c, qx, qy, r, r, rgba('#ffffff', 0.22)); E(c, qx, qy, 6, 6, '#ffffff'); E(c, qx, qy, 3, 3, UIC.accent); }

  // Right info panel for the selected district: ALL buildings scrollable + interactive pins on the road map!
  const S = hov || sel || here, ix = X + mw + 16, iw = MW - mw - 16;
  const hh = G.minutes / 60, rows = [];
  for (const b of AREA.buildings) {
    const bm = b.door ?? b.x + b.w / 2;
    if (!b.name || b.hidden || b.kind === 'frame' || bm < S.x0 || bm >= S.x1) continue;
    const can = b.door != null && (!!b.inside || !!BUILD_ACT[b.kind]);
    rows.push({ name: b.name, hrs: b.open ? `${pad2(b.open[0])}~${pad2(b.open[1] % 24 || 24)}시` : b.door != null ? '항상' : '', can, open: b.open ? isOpen(b, hh) : true, x: bm });
  }
  for (const st of AREA.stops || []) if (st.x >= S.x0 && st.x < S.x1) rows.push({ name: '버스 · 택시 정류장', hrs: '항상', can: true, open: true, x: st.x });

  // Plot individual building dots directly along the road map!
  const selBldIdx = rows.length ? clamp(U.mapBld || 0, 0, rows.length - 1) : -1;
  const selBld = selBldIdx >= 0 ? rows[selBldIdx] : null;
  for (const b of AREA.buildings) {
    const bm = b.door ?? b.x + b.w / 2;
    if (!b.name || b.hidden || b.kind === 'frame') continue;
    const [bx_, by_] = at(bm, loop ? -10 : -9);
    const inSel = bm >= S.x0 && bm < S.x1;
    E(c, bx_, by_, inSel ? 3.4 : 2.3, inSel ? 3.4 : 2.3, inSel ? '#f0be58' : 'rgba(216,226,242,0.45)');
  }
  if (selBld) {
    const [bx_, by_] = at(selBld.x, loop ? -10 : -9);
    const pulse = 7 + 2.5 * (0.5 + 0.5 * Math.sin(now * 6));
    E(c, bx_, by_, pulse, pulse, 'rgba(240,190,88,0.28)');
    E(c, bx_, by_, 5, 5, '#f0be58');
    E(c, bx_, by_, 2.2, 2.2, '#141926');
  }

  panel(c, ix, Y, iw, MH, 0.6, 8);
  T(c, AREA.name, ix + 18, Y + 20, 11, UIC.faint, 600, 'left');
  RR(c, ix + 18, Y + 34, 6, 20, 2, S.color); T(c, S.name, ix + 32, Y + 45, 16, UIC.text, 700, 'left');
  const navX = selBld ? selBld.x : (S.x0 + S.x1) / 2;
  const signedD = AREA.loop ? ((((navX - px) % WORLD_W) + WORLD_W * 1.5) % WORLD_W - WORLD_W / 2) : (navX - px);
  const absM = Math.max(10, Math.round(Math.abs(signedD) / 58 / 10) * 10);
  const dirTxt = Math.abs(signedD) < 280 ? '바로 근처' : `${signedD < 0 ? '← 왼쪽' : '→ 오른쪽'} 약 ${absM}m`;
  T(c, fitLine(c, selBld ? `${selBld.name} · ${dirTxt}` : (S === here ? '지금 여기에 있다' : dirTxt), iw - 36, 11, 600), ix + 18, Y + 69, 11, selBld ? '#f0be58' : (S === here ? UIC.accent : UIC.dim), 600, 'left');
  R(c, ix + 18, Y + 83, iw - 36, 1, rgba(UIC.frame, 0.9));

  const MAX_MAP_ROWS = 10, rn = rows.length;
  if (U.mapScroll == null) U.mapScroll = 0;
  if (selBldIdx >= 0) {
    if (selBldIdx < U.mapScroll) U.mapScroll = selBldIdx;
    if (selBldIdx >= U.mapScroll + MAX_MAP_ROWS) U.mapScroll = selBldIdx - MAX_MAP_ROWS + 1;
  }
  U.mapScroll = clamp(U.mapScroll, 0, Math.max(0, rn - MAX_MAP_ROWS));
  if (!rn) T(c, '들를 만한 곳이 없다.', ix + 18, Y + 106, 12, UIC.faint, 500, 'left');
  for (let k = 0; k < MAX_MAP_ROWS && U.mapScroll + k < rn; k++) {
    const idx = U.mapScroll + k, r0 = rows[idx], ry_ = Y + 100 + k * 21.5, isSel = idx === selBldIdx;
    if (isSel) RR(c, ix + 10, ry_ - 9.5, iw - (rn > MAX_MAP_ROWS ? 26 : 20), 19, 5, 'rgba(240,190,88,0.16)');
    uiHit(ix + 10, ry_ - 9.5, iw - 24, 19, () => { U.mapSel = S.id; U.mapBld = idx; });
    E(c, ix + 20, ry_, 2.8, 2.8, isSel ? '#f0be58' : (r0.can ? UIC.accent : rgba(UIC.text, 0.35)));
    T(c, fitLine(c, r0.name, iw - 92, 11.5, isSel ? 700 : 600), ix + 29, ry_, 11.5, isSel ? '#ffffff' : r0.open ? (r0.can ? UIC.text : UIC.dim) : UIC.faint, isSel ? 700 : 600, 'left');
    if (r0.hrs) T(c, r0.open ? r0.hrs : '닫힘', ix + iw - (rn > MAX_MAP_ROWS ? 22 : 16), ry_, 10, r0.open ? UIC.dim : UIC.bad, 500, 'right');
  }
  if (rn > MAX_MAP_ROWS) {
    const tY = Y + 92, tH = MAX_MAP_ROWS * 21.5, bH = Math.max(22, tH * (MAX_MAP_ROWS / rn)), bY = tY + (tH - bH) * (U.mapScroll / (rn - MAX_MAP_ROWS));
    RR(c, ix + iw - 12, tY, 3.5, tH, 2, 'rgba(255,255,255,0.08)');
    RR(c, ix + iw - 12, bY, 3.5, bH, 2, '#f0be58');
  }
  E(c, ix + 20, Y + MH - 18, 3, 3, '#f0be58'); T(c, '←→ 구역 · ↑↓/클릭 건물 핀 보기', ix + 29, Y + MH - 18, 10, UIC.faint, 500, 'left');
}

// ---- character appearance customizer (menu tab 4: 외형) ----
function drawLookTab(c, G, U, X, Y, MW, MH, now) {
  const L = G.look || (G.look = CharRig.loadLook());
  const setLook = (k, v) => { L[k] = v; CharRig.saveLook(L); };

  // Left preview card with live animated 3x HD rigged character
  const pw = 236, ph = MH;
  panel(c, X, Y, pw, ph, 0.72, 8);
  RR(c, X + 8, Y + 8, pw - 16, ph - 52, 6, '#284a54');
  R(c, X + 8, Y + ph - 98, pw - 16, 54, 'rgba(10,20,28,0.28)');

  const pvFace = U.pvFace || 1;
  const pvAnim = U.pvAnim || 'idle';
  const cfg = CharRig.configFromGame(G);
  c.save();
  c.beginPath(); c.roundRect(X + 8, Y + 8, pw - 16, ph - 52, 6); c.clip();
  CharRig.drawInScene(c, cfg, pvAnim, now, X + pw / 2, Y + ph - 64, 272, pvFace, null, {});
  c.restore();

  // Preview pose & flip mini-buttons
  const pvBtns = [['대기', 'idle'], ['걷기', 'walk'], ['달리기', 'run'], ['조준', 'aim']];
  pvBtns.forEach(([lbl, an], i) => {
    const bx = X + 10 + i * 44, by = Y + ph - 36, bw = 40, bh = 24, on = pvAnim === an;
    RR(c, bx, by, bw, bh, 7, on ? 'rgba(134,197,255,0.28)' : 'rgba(255,255,255,0.09)');
    if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.1; c.beginPath(); c.roundRect(bx + 0.5, by + 0.5, bw - 1, bh - 1, 7); c.stroke(); }
    T(c, lbl, bx + bw / 2, by + 12.5, 11, on ? '#ffffff' : UIC.dim, 600);
    uiHit(bx, by, bw, bh, () => { U.pvAnim = an; });
  });
  {
    const fx = X + pw - 48, fy = Y + ph - 36;
    RR(c, fx, fy, 38, 24, 7, 'rgba(255,255,255,0.10)');
    T(c, '반전', fx + 19, fy + 12.5, 11, UIC.text, 600);
    uiHit(fx, fy, 38, 24, () => { U.pvFace = -(U.pvFace || 1); });
  }

  // Right controls column
  const rx = X + pw + 16, rw = MW - pw - 16;
  let ry = Y + 2;
  const chipRow = (label, opts, cur, onPick) => {
    T(c, label, rx, ry + 10, 11.5, UIC.dim, 600, 'left');
    let cx = rx + 66;
    for (const [val, txt] of opts) {
      const cw = Math.max(40, textW(c, txt, 11, 600) + 14), on = cur === val;
      RR(c, cx, ry, cw, 21, 7, on ? 'rgba(134,197,255,0.26)' : 'rgba(255,255,255,0.08)');
      if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.1; c.beginPath(); c.roundRect(cx + 0.5, ry + 0.5, cw - 1, 20, 7); c.stroke(); }
      T(c, txt, cx + cw / 2, ry + 10.5, 11, on ? '#ffffff' : UIC.dim, 600);
      uiHit(cx, ry, cw, 21, () => onPick(val));
      cx += cw + 4;
    }
    ry += 25;
  };
  const swatchRow = (label, pal, cur, onPick) => {
    T(c, label, rx, ry + 9.5, 11.5, UIC.dim, 700, 'left');
    let cx = rx + 66;
    for (const col of pal) {
      const on = (cur || '').toLowerCase() === col.toLowerCase();
      if (on) RR(c, cx - 2, ry - 2, 23, 23, 5, UIC.accent);
      RR(c, cx, ry, 19, 19, 4, col);
      uiHit(cx - 2, ry - 2, 23, 23, () => onPick(col));
      cx += 25;
    }
    ry += 24;
  };

  const inCyoa = U.kind === 'cyoa';
  chipRow('체형', [['f', '여성'], ['m', '남성']], L.body, v => setLook('body', v));
  chipRow('헤어 1', [['bob', '단발'], ['short', '숏컷'], ['part', '가르마'], ['long', '장발'], ['pony', '포니테일']], L.hair, v => setLook('hair', v));
  chipRow('헤어 2', [['twin', '트윈테일'], ['wave', '웨이브'], ['halfup', '하프업'], ['bun', '만두머리'], ['none', '민머리']], L.hair, v => setLook('hair', v));
  swatchRow('머리색', CharRig.HAIR_PAL, L.hairColor, v => setLook('hairColor', v));
  chipRow('눈 · 표정', [['cool', '쿨 반눈'], ['wide', '또렷'], ['sharp', '진지']], L.eyeStyle, v => setLook('eyeStyle', v));
  {
    let mx = rx + 260, my = ry - 25;
    for (const [val, txt] of [['neutral', '무표정'], ['smile', '미소'], ['cat', '고양이ω']]) {
      const cw = Math.max(40, textW(c, txt, 11, 600) + 12), on = L.mouth === val;
      RR(c, mx, my, cw, 21, 7, on ? 'rgba(134,197,255,0.26)' : 'rgba(255,255,255,0.08)');
      if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.1; c.beginPath(); c.roundRect(mx + 0.5, my + 0.5, cw - 1, 20, 7); c.stroke(); }
      T(c, txt, mx + cw / 2, my + 10.5, 11, on ? '#ffffff' : UIC.dim, 600);
      uiHit(mx, my, cw, 21, () => setLook('mouth', val));
      mx += cw + 4;
    }
  }
  swatchRow('눈동자', CharRig.EYE_PAL, L.eyeColor, v => setLook('eyeColor', v));
  swatchRow('피부톤', CharRig.SKIN_PAL, L.skinTint, v => setLook('skinTint', v));
  if (!inCyoa) {
    chipRow('귀', [['none', '인간'], ['cat', '고양이'], ['fox', '여우'], ['dog', '강아지'], ['rabbit', '토끼'], ['elf', '엘프']], L.kemoEars, v => { setLook('kemoEars', v); setLook('humanEar', v === 'none'); });
    chipRow('꼬리', [['none', '없음'], ['cat', '고양이'], ['fox', '여우'], ['dog', '강아지'], ['rabbit', '토끼']], L.kemoTail, v => setLook('kemoTail', v));
  }

  if (inCyoa) {
    // Lock ears/tail (driven exclusively by Species card) & outfits (bought in-game)
    RR(c, rx, ry + 8, rw - 10, 84, 6, UIC.surface);
    T(c, '귀 · 꼬리는 아래 [종족] 선택지에 따라 자동 적용됩니다.', rx + 14, ry + 28, 12, UIC.accent, 700, 'left');
    T(c, '기본 복장(후드·청바지·운동화)으로 시작하며, 의류·신발은 게임 내 초아 백화점에서 구매해 착용합니다.', rx + 14, ry + 50, 11, UIC.dim, 500, 'left');
    T(c, '헤어스타일과 머리색은 게임 내 초아 헤어살롱에서 언제든 변경할 수 있습니다.', rx + 14, ry + 70, 11, UIC.faint, 500, 'left');
  } else {
    chipRow('하의', [['pants', '긴바지'], ['skirt', '치마'], ['shorts', '반바지']], L.bottom, v => setLook('bottom', v));
    const tx0 = rx + 228, ty0 = ry - 25;
    for (const [k, lbl, xOff] of [['socks', '양말', 0], ['shoes', '신발', 54]]) {
      const on = !!L[k], bx = tx0 + xOff, bw = lbl.length * 11 + 16;
      RR(c, bx, ty0, bw, 21, 7, on ? 'rgba(134,197,255,0.26)' : 'rgba(255,255,255,0.08)');
      if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.1; c.beginPath(); c.roundRect(bx + 0.5, ty0 + 0.5, bw - 1, 20, 7); c.stroke(); }
      T(c, lbl, bx + bw / 2, ty0 + 10.5, 11, on ? '#ffffff' : UIC.dim, 600);
      uiHit(bx, ty0, bw, 21, () => setLook(k, !L[k]));
    }
    const curBody = G.equip.body && ITEMS[G.equip.body] ? ITEMS[G.equip.body].name : '기본 후드티';
    T(c, `※ 현재 착용 의상: ${curBody} (옷은 초아 백화점에서 구매 → 가방 탭에서 장착)`, rx, Y + MH - 12, 11, UIC.dim, 600, 'left');
  }
}

// ---- Animated 3-Reel Casino Slot Machine UI (Apple Liquid Glass) ----
function drawSlot(c, G, U, now) {
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) R(c, 0, 0, W, H, 'rgba(6,10,20,0.42)');
  const w = 640, h = 472, x = (W - w) / 2, y = (H - h) / 2;
  panel(c, x, y, w, h, 1.12, 24);
  RR(c, x + 16, y + 14, w - 32, 56, 16, 'rgba(255,255,255,0.07)');
  T(c, '★ GOLDEN SLOT LOUNGE ★', x + w / 2, y + 32, 19, '#ffffff', 800);
  T(c, `소지금 ${fmtMoney(G.money)}   ·   행운 ${statOf('luk')}   ·   오늘 잔여 ${casinoPlaysLeft()}/${CASINO_DAILY_CAP}회`, x + w / 2, y + 54, 12, UIC.dim, 500);

  RR(c, x + 28, y + 82, w - 56, 28, 10, 'rgba(255,255,255,0.06)');
  T(c, '777 ×50 · 💎×3 ×18 · 🔔×3 ×8 · 🍋×3 ×4.5 · 🍒×3 ×3 · 7×2 ×2.0 · 2개 ×0.72', x + w / 2, y + 96.5, 11, UIC.dim, 600);

  const rx0 = x + 64, ry0 = y + 122, rw = 152, rh = 148, rgap = 28;
  for (let i = 0; i < 3; i++) {
    const rx = rx0 + i * (rw + rgap);
    RR(c, rx, ry0, rw, rh, 16, 'rgba(255,255,255,0.10)');
    c.strokeStyle = U.lastWin > 0 && !U.spinning ? UIC.accent : 'rgba(255,255,255,0.24)'; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(rx + 0.5, ry0 + 0.5, rw - 1, rh - 1, 16); c.stroke();
    const sym = SLOT_SYMS[U.reels[i]] || SLOT_SYMS[0];
    const jitter = U.spinning && !U.stopped[i] ? Math.sin(now * 60 + i * 2) * 14 : 0;
    T(c, sym.icon, rx + rw / 2, ry0 + rh / 2 + jitter, sym.id === 'seven' ? 68 : 56, sym.col, 900);
    T(c, sym.name, rx + rw / 2, ry0 + rh - 16, 11, UIC.dim, 600);
  }

  const winGlow = U.lastWin > 0 && !U.spinning;
  RR(c, x + 44, y + 286, w - 88, 38, 12, winGlow ? 'rgba(134,197,255,0.22)' : 'rgba(255,255,255,0.07)');
  T(c, U.msg, x + w / 2, y + 305.5, 14, winGlow ? '#ffffff' : UIC.text, 700);

  T(c, '베팅 금액', x + 44, y + 344, 12, UIC.dim, 600, 'left');
  SLOT_BETS.forEach((b, i) => {
    const bx = x + 114 + i * 122, on = U.betI === i;
    RR(c, bx, y + 330, 112, 30, 10, on ? 'rgba(134,197,255,0.28)' : 'rgba(255,255,255,0.08)');
    if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.2; c.beginPath(); c.roundRect(bx + 0.5, y + 330.5, 111, 29, 10); c.stroke(); }
    T(c, fmtMoney(b), bx + 56, y + 345.5, 12.5, on ? '#ffffff' : UIC.dim, 700);
    if (!U.spinning) uiHit(bx, y + 330, 112, 30, () => { U.betI = i; });
  });

  const canSpin = !U.spinning && G.money >= SLOT_BETS[U.betI];
  RR(c, x + 150, y + 384, 220, 48, 16, canSpin ? 'rgba(134,197,255,0.34)' : 'rgba(255,255,255,0.07)');
  if (canSpin) { c.strokeStyle = 'rgba(200,234,255,0.68)'; c.lineWidth = 1.4; c.beginPath(); c.roundRect(x + 150.5, y + 384.5, 219, 47, 16); c.stroke(); }
  T(c, U.spinning ? '회전 중...' : '스핀! (E)', x + 260, y + 408.5, 16, canSpin ? '#ffffff' : UIC.faint, 800);
  if (canSpin) uiHit(x + 150, y + 384, 220, 48, () => slotSpin(U));

  RR(c, x + 388, y + 384, 112, 48, 16, 'rgba(255,255,255,0.10)');
  T(c, '나가기', x + 444, y + 408.5, 14, UIC.text, 600);
  if (!U.spinning) uiHit(x + 388, y + 384, 112, 48, () => { G.ui = null; });
}

// ---- Hair Salon UI (초아 헤어살롱: hairstyle & hair color ONLY) ----
function drawSalon(c, G, U, now) {
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) R(c, 0, 0, W, H, 'rgba(6,10,20,0.44)');
  const w = 740, h = 420, x = (W - w) / 2, y = (H - h) / 2;
  const L = G.look || (G.look = CharRig.loadLook());
  panel(c, x, y, w, h, 1.08, 16);
  RR(c, x + 14, y + 12, w - 28, 46, 12, 'rgba(255,255,255,0.06)');
  T(c, '초아 헤어살롱 · 스타일링', x + 30, y + 35, 16, '#ffffff', 700, 'left');
  T(c, `소지금 ${fmtMoney(G.money)}`, x + w - 30, y + 35, 13.5, UIC.text, 700, 'right');

  // Left live mirror preview
  const px = x + 22, py = y + 72, pw = 228, ph = 326;
  panel(c, px, py, pw, ph, 0.8, 10);
  RR(c, px + 8, py + 8, pw - 16, ph - 48, 8, '#28404c');
  R(c, px + 8, py + ph - 94, pw - 16, 54, 'rgba(10,18,26,0.32)');
  const cfg = CharRig.configFromGame(G);
  c.save();
  c.beginPath(); c.roundRect(px + 8, py + 8, pw - 16, ph - 48, 8); c.clip();
  CharRig.drawInScene(c, cfg, 'idle', now, px + pw / 2, py + ph - 52, 260, U.pvFace || 1, null, {});
  c.restore();
  RR(c, px + 68, py + ph - 32, 92, 24, 7, 'rgba(255,255,255,0.10)');
  T(c, '방향 반전', px + 114, py + ph - 19.5, 11, UIC.text, 600);
  uiHit(px + 68, py + ph - 32, 92, 24, () => { U.pvFace = -(U.pvFace || 1); });

  // Right hairstyle + hair color controls ONLY
  const rx = px + pw + 24, rw = x + w - 24 - rx;
  let ry = py + 12;
  T(c, '미용실에서는 헤어스타일과 염색만 변경할 수 있습니다.', rx, ry, 12, UIC.dim, 500, 'left');
  ry += 28;

  const chipRow = (label, opts, cur, onPick) => {
    T(c, label, rx, ry + 13, 12, UIC.dim, 700, 'left');
    let cx = rx + 68;
    for (const [val, txt] of opts) {
      const cw = Math.max(52, textW(c, txt, 12, 600) + 18), on = cur === val;
      RR(c, cx, ry, cw, 28, 7, on ? 'rgba(122,176,224,0.26)' : 'rgba(255,255,255,0.07)');
      if (on) { c.strokeStyle = UIC.accent; c.lineWidth = 1.2; c.beginPath(); c.roundRect(cx + 0.5, ry + 0.5, cw - 1, 27, 7); c.stroke(); }
      T(c, txt, cx + cw / 2, ry + 14.5, 12, on ? '#ffffff' : UIC.dim, 600);
      uiHit(cx, ry, cw, 28, () => onPick(val));
      cx += cw + 6;
    }
    ry += 38;
  };

  chipRow('헤어 1', [['bob', '단발'], ['short', '숏컷'], ['part', '가르마'], ['long', '장발'], ['pony', '포니테일']], L.hair, v => { L.hair = v; });
  chipRow('헤어 2', [['twin', '트윈테일'], ['wave', '웨이브'], ['halfup', '하프업'], ['bun', '만두머리'], ['none', '민머리']], L.hair, v => { L.hair = v; });

  T(c, '머리색', rx, ry + 14, 12, UIC.dim, 700, 'left');
  let sx = rx + 68;
  for (const col of CharRig.HAIR_PAL) {
    const on = (L.hairColor || '').toLowerCase() === col.toLowerCase();
    if (on) RR(c, sx - 2, ry + 1, 28, 28, 6, UIC.accent);
    RR(c, sx, ry + 3, 24, 24, 5, col);
    uiHit(sx - 2, ry + 1, 28, 28, () => { L.hairColor = col; });
    sx += 31;
  }
  ry += 50;

  const changed = L.hair !== U.origHair || L.hairColor !== U.origColor;
  RR(c, rx, ry, rw, 58, 8, UIC.surface);
  T(c, '시술 비용 (커트 · 염색 포함)', rx + 14, ry + 20, 12, UIC.dim, 600, 'left');
  T(c, fmtMoney(SALON_FEE), rx + rw - 14, ry + 20, 15, G.money >= SALON_FEE ? '#ffffff' : UIC.bad, 800, 'right');
  T(c, changed ? '미리보기 중 · 시술하기를 누르면 확정됩니다.' : '원하는 스타일이나 색상을 골라 보세요.', rx + 14, ry + 42, 11.5, changed ? UIC.accent : UIC.faint, 500, 'left');

  const by = y + h - 62;
  const canPay = changed && G.money >= SALON_FEE;
  RR(c, rx, by, 196, 40, 10, canPay ? 'rgba(122,176,224,0.32)' : 'rgba(255,255,255,0.06)');
  if (canPay) { c.strokeStyle = UIC.accent; c.lineWidth = 1.2; c.beginPath(); c.roundRect(rx + 0.5, by + 0.5, 195, 39, 10); c.stroke(); }
  T(c, `시술하기 (${fmtMoney(SALON_FEE)})`, rx + 98, by + 20.5, 13, canPay ? '#ffffff' : UIC.faint, 700);
  if (canPay) uiHit(rx, by, 196, 40, () => {
    G.money -= SALON_FEE; G.minutes += 40;
    CharRig.saveLook(L);
    G.ui = null;
    const react = typeof selfAltReaction === 'function' ? selfAltReaction('salon') : '';
    say(`초아 헤어살롱에서 새 헤어스타일로 단장했다!${react}`, 3.5);
  });

  RR(c, rx + 208, by, 108, 40, 10, 'rgba(255,255,255,0.09)');
  T(c, '되돌리기', rx + 262, by + 20.5, 12.5, UIC.text, 600);
  uiHit(rx + 208, by, 108, 40, () => { L.hair = U.origHair; L.hairColor = U.origColor; });

  RR(c, rx + 328, by, 108, 40, 10, 'rgba(255,255,255,0.09)');
  T(c, '나가기', rx + 382, by + 20.5, 12.5, UIC.text, 600);
  uiHit(rx + 328, by, 108, 40, () => { L.hair = U.origHair; L.hairColor = U.origColor; G.ui = null; });
}
