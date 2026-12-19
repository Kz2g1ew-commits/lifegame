'use strict';
// World core: time-of-day palettes, areas, light pass, bitmap cache, far layers, sky and ground, shared building
// parts and props. Areas (town.js, highway.js, farm.js) register their layout and art. Direction: design/DIRECTION.md.

// ---------- time of day ----------
// Two looks only: dusk stands in for daytime, night for night. k = night weight (0 dusk .. 1 night).
function nightK(h) {
  if (h >= 21 || h < 4) return 1;
  if (h < 6.5) return 1 - smooth((h - 4) / 2.5);
  if (h < 18.5) return 0;
  return smooth((h - 18.5) / 2.5);
}
const PAL = {
  dusk: {
    sky: [[0, '#141e5a'], [0.28, '#26286e'], [0.48, '#4a3a86'], [0.64, '#8a5a92'], [0.76, '#c47888'], [0.85, '#e8987a'], [0.92, '#eca060'], [0.965, '#c88428'], [1, '#9d6d0b']],
    ground: [[0, '#a8898a'], [0.25, '#8a7486'], [0.7, '#564e6c'], [1, '#2c2844']], groundTint: ['#2a2050', 0.14, '#0a0820', 0.32],
    seam: ['#d08a40', 0.3, '#e0a878', 0.35], near: ['#3a2050', 0.1], warm: 0.1, vignette: 0.33, stars: 0.2, lights: 0.55,
  },
  night: {
    sky: [[0, '#080023'], [0.47, '#080023'], [0.52, '#04082a'], [0.56, '#011334'], [0.7, '#283258'], [0.83, '#4f527d'], [0.92, '#6c6a98'], [0.965, '#a3844c'], [1, '#9a6a09']],
    ground: [[0, '#a6bcc4'], [0.25, '#8aa8b0'], [0.7, '#5e7a86'], [1, '#3e5462']], groundTint: ['#1a2050', 0.42, '#06081e', 0.62],
    seam: ['#8a6a30', 0.28, '#5c5a7a', 0.35], near: ['#0c1040', 0.3], warm: 0, vignette: 0.42, stars: 1, lights: 1,
  },
};
// mix two palettes of the same shape: numbers lerp, hex colours mix in OKLab, arrays/objects recurse
function mixPal(a, b, k) {
  if (typeof a === 'number') return lerp(a, b, k);
  if (typeof a === 'string') return okMix(a, b, k);
  if (Array.isArray(a)) return a.map((v, i) => mixPal(v, b[i], k));
  const o = {}; for (const key in a) o[key] = mixPal(a[key], b[key], k); return o;
}
let palCache = null;
// the area may override parts of the palette (e.g. a dirt road instead of wet stone)
function palAt(h) {
  const k = AREA.fixedK ?? Math.round(nightK(h) * 200) / 200, key = AREA.id + ':' + k; // underground: no time of day
  if (!palCache || palCache.key !== key) {
    const o = AREA.pal || {};
    palCache = mixPal({ ...PAL.dusk, ...o.dusk }, { ...PAL.night, ...o.night }, k); palCache.k = k; palCache.key = key;
  }
  return palCache;
}

// ---------- areas ----------
// Each area file (town.js, highway.js, farm.js) registers { id, name, w, far, segments, buildings, props, exits, ... }
// in AREAS and its art in BUILD_ART / SEG_BACK / PROP_ART / FAR_ART (actions live in main.js). setArea() swaps the globals.
const AREAS = {}, BUILD_ART = {}, SEG_BACK = {}, PROP_ART = {}, FAR_ART = {};
let AREA = null, WORLD_W = 0, SEGMENTS = [], BUILDINGS = [], PROPS = [];
function setArea(id) { AREA = AREAS[id]; ({ w: WORLD_W, segments: SEGMENTS, buildings: BUILDINGS, props: PROPS } = AREA); }
const segAt = x => SEGMENTS.find(s => x >= s.x0 && x < s.x1) || SEGMENTS[SEGMENTS.length - 1];
// loop areas (the city) wrap around: world x -> screen x takes the nearest copy, distances go the short way
const scr = (x, cam) => (AREA.loop ? (((x - cam - W / 2) % WORLD_W) + WORLD_W * 1.5) % WORLD_W - WORLD_W / 2 + W / 2 : x - cam);
const wdist = (a, b) => { const d = Math.abs(a - b); return AREA.loop ? Math.min(d, WORLD_W - d) : d; };
function isOpen(b, h) { if (!b.open) return true; const [a, z] = b.open; return a <= z ? h >= a && h < z : h >= a || h < z; }
// colour that follows the hour: d at dusk, n at night
const nk = (P, d, n) => okMix(d, n, P.k);

// ---------- lights (queued while drawing the near layer, drawn additively after it is tinted) ----------
const Lights = {
  list: [], clear() { this.list.length = 0; },
  glow(x, y, r, col, a) { this.list.push([0, x, y, r, col, a]); },
  rect(x, y, w, h, col, a) { this.list.push([1, x, y, w, h, col, a]); },
  pool(x, y, rx, ry, col, a) { this.list.push([2, x, y, rx, ry, col, a]); },
  // something solid drawn after a light (a yard wall in front of a lit window): cut the queued rect lights out of
  // that box and drop glows centred inside it, so the light does not shine through
  cover(x, y, w, h) {
    const out = [];
    for (const l of this.list) {
      if (l[0] === 0) { if (!(l[1] > x && l[1] < x + w && l[2] > y && l[2] < y + h)) out.push(l); continue; }
      if (l[0] !== 1) { out.push(l); continue; }
      const [, lx, ly, lw, lh, col, a] = l, ox0 = Math.max(lx, x), ox1 = Math.min(lx + lw, x + w), oy0 = Math.max(ly, y), oy1 = Math.min(ly + lh, y + h);
      if (ox0 >= ox1 || oy0 >= oy1) { out.push(l); continue; }
      if (oy0 > ly) out.push([1, lx, ly, lw, oy0 - ly, col, a]);                      // above the box
      if (oy1 < ly + lh) out.push([1, lx, oy1, lw, ly + lh - oy1, col, a]);          // below
      if (ox0 > lx) out.push([1, lx, oy0, ox0 - lx, oy1 - oy0, col, a]);             // left of it
      if (ox1 < lx + lw) out.push([1, ox1, oy0, lx + lw - ox1, oy1 - oy0, col, a]);  // right of it
    }
    this.list = out;
  },
  record(fn) { const saved = this.list; this.list = []; fn(); const out = this.list; this.list = saved; return out; },
  replay(list, dx, dy = 0) { for (const l of list) { const m = l.slice(); m[1] += dx; m[2] += dy; this.list.push(m); } },
  draw(c, s) {
    if (s <= 0.01) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const l of this.list) {
      if (l[0] === 0) glow(c, l[1], l[2], l[3], l[4], l[5] * s);
      else if (l[0] === 1) R(c, l[1], l[2], l[3], l[4], rgba(l[5], l[6] * s));
      else { c.save(); c.translate(l[1], l[2]); c.scale(1, l[4] / l[3]); glow(c, 0, 0, l[3], l[5], l[6] * s); c.restore(); }
    }
    c.restore();
  },
};

// ---------- bitmap cache: one canvas per id, redrawn only when its key changes ----------
// Lights queued while drawing are stored with it and replayed at the blit position.
const SLOTS = new Map(), SLOT_MAX = 90; // long streets have hundreds of buildings: keep only the recently seen bitmaps
function slot(id, key, w, h, draw) {
  const sc = pxScale; let s = SLOTS.get(id);
  if (s && s.key === key && s.sc === sc) { SLOTS.delete(id); SLOTS.set(id, s); return s; } // keep most recent last
  if (SLOTS.size > SLOT_MAX) for (const k of SLOTS.keys()) { if (SLOTS.size <= SLOT_MAX * 0.75) break; if (k !== id) SLOTS.delete(k); } // drop the oldest
  const cw = Math.ceil(w * sc), ch = Math.ceil(h * sc);
  const cv = s && s.cv.width === cw && s.cv.height === ch ? s.cv : canvas(cw, ch), c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.setTransform(sc, 0, 0, sc, 0, 0);
  s = { key, sc, cv, w, h, lights: Lights.record(() => draw(c)) };
  SLOTS.set(id, s); return s;
}
// draw a slot's crop [sx, sx+w) at logical (x, y), replaying its lights
function blit(c, s, x, y, sx = 0, w = s.w) {
  c.drawImage(s.cv, sx * s.sc, 0, w * s.sc, s.cv.height, x, y, w, s.h);
  Lights.replay(s.lights, x - sx, y);
}

// ---------- far layers: two parallax tiles per area kind and look, repeated sideways, cross-faded by k ----------
// Tiles are periodic (art wraps at the tile edge), so any street length works with fixed memory.
const PAR_A = 0.05, PAR_B = 0.28, YA = 130, TILE_A = 4096, TILE_B = 8192;
const FAR = { scale: 0, sets: {} };
function buildFar(scale) { FAR.scale = scale; FAR.sets = {}; }
function farSet(kind) {
  if (FAR.sets[kind]) return FAR.sets[kind];
  const h = GY + 2 - YA, sa = FAR.scale, sb = Math.min(FAR.scale, 1.25); // layer B is blurred anyway
  const s = { A: {}, B: {}, sa, sb };
  for (const look of ['dusk', 'night']) {
    const a = canvas(TILE_A * sa, h * sa), ca = a.getContext('2d'); ca.scale(sa, sa); ca.translate(0, -YA);
    const raw = canvas(TILE_B * sb, h * sb), cb = raw.getContext('2d'); cb.scale(sb, sb); cb.translate(0, -YA);
    FAR_ART[kind](ca, cb, look === 'night', TILE_A, TILE_B);
    const b = canvas(raw.width, raw.height), cbb = b.getContext('2d'); cbb.filter = `blur(${sb}px)`;
    cbb.drawImage(raw, -raw.width, 0); cbb.drawImage(raw, 0, 0); cbb.drawImage(raw, raw.width, 0); // blur across the seam too
    s.A[look] = a; s.B[look] = b;
  }
  return (FAR.sets[kind] = s);
}
function drawFar(c, cam, k) {
  const set = farSet(AREA.far);
  for (const [L, par, s, T_] of [[set.A, PAR_A, set.sa, TILE_A], [set.B, PAR_B, set.sb, TILE_B]]) {
    for (const [look, a] of [['dusk', Math.min(1, 2 - 2 * k)], ['night', Math.min(1, 2 * k)]]) {
      if (a <= 0.003) continue;
      const img = L[look], hh = img.height / s; c.globalAlpha = a;
      let off = ((cam * par) % T_ + T_) % T_, dx = 0;
      while (dx < W) { const w = Math.min(T_ - off, W - dx); c.drawImage(img, off * s, 0, w * s, img.height, dx, YA, w, hh); dx += w; off = 0; }
    }
    c.globalAlpha = 1;
  }
}
// periodic ridgeline over width w (whole number of cycles), optional tree-crown bumps along the top
function ridge(c, w, base, amp, seed, stops, bumps = 0) {
  const r = rng(seed), q = f => (Math.max(1, Math.round(f * w / (Math.PI * 2))) * Math.PI * 2) / w;
  const ph = [r() * 6, r() * 6, r() * 6], f = [q(0.0013 + r() * 0.0006), q(0.0041 + r() * 0.001), q(0.011)], fb = q(0.09);
  const y = x => base - amp * (0.55 * Math.sin(x * f[0] + ph[0]) + 0.3 * Math.sin(x * f[1] + ph[1]) + 0.15 * Math.sin(x * f[2] + ph[2])) - (bumps ? bumps * Math.abs(Math.sin(x * fb + ph[2])) : 0);
  c.beginPath(); c.moveTo(-10, GY + 2);
  for (let x = -10; x <= w + 10; x += bumps ? 3 : 8) c.lineTo(x, y(x));
  c.lineTo(w + 10, GY + 2); c.closePath(); c.fillStyle = vg(c, base - amp - 10, GY, stops); c.fill();
}
// thin dusk/night cloud bands shared by every area
function farClouds(ca, night, wA, seed = 41) {
  const cr = rng(seed);
  for (let i = 0; i < Math.ceil(wA / 260); i++) {
    const cx = i * 260 + cr() * 140, cy = GY - 120 - cr() * 230, rx = 160 + cr() * 220, ry = 6 + cr() * 6, low = clamp((cy - (GY - 360)) / 240, 0, 1);
    if (cr() < 0.55) continue;
    for (const ox of [-wA, 0, wA]) { // drawn three times so clouds wrap across the tile edge
      ca.save(); ca.filter = 'blur(8px)';
      E(ca, cx + ox, cy, rx, ry, night ? rgba('#141a44', 0.35) : rgba('#3a2c6a', 0.5));
      E(ca, cx + ox - 10, cy + ry * 0.7, rx * 0.85, ry * 0.45, rgba(night ? (low > 0.6 ? '#b0907a' : '#7c74a8') : (low > 0.5 ? '#f0b070' : '#e89a8a'), night ? 0.08 + low * 0.08 : 0.42));
      ca.restore();
    }
  }
}
// distant haze at the foot of a far layer
function farHaze(ca, night, w, hgt = 44) { R(ca, 0, GY - hgt, w, hgt, vg(ca, GY - hgt, GY, night ? [[0, rgba('#5c5a86', 0)], [1, rgba('#7a6878', 0.6)]] : [[0, rgba('#a07888', 0)], [1, rgba('#d89a70', 0.55)]])); }

// ---------- sky + ground ----------
function drawSky(c, P, cam, t) {
  R(c, 0, 0, W, GY, vg(c, 0, GY, okStops(P.sky, 40)));
  if (P.stars > 0.02) { const r = rng(2); for (let i = 0; i < 120; i++) { const x = (((r() * (W + 200) - cam * 0.01) % (W + 200)) + W + 200) % (W + 200) - 100, y = r() * 240, tw = 0.75 + 0.25 * Math.sin(t * (0.6 + r()) + i); R(c, x, y, 1.4, 1.4, `rgba(228,230,255,${(0.2 + r() * 0.6) * (1 - y / 280) * P.stars * tw})`); } }
  if (P.k < 0.98) { // low dusk sun, sinking as night comes
    const a = 1 - P.k, sx = 300 - cam * 0.03, sy = GY - 148 + P.k * 140;
    c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; glow(c, sx, sy, 100, '#ffb060', 0.18); c.restore();
    c.save(); c.globalAlpha = a; E(c, sx, sy, 20, 20, vg(c, sy - 20, sy + 20, [[0, '#ffe0a8'], [1, '#f08a40']])); c.restore();
  }
}
function drawGround(c, P, cam) {
  R(c, 0, GY, W, H - GY, vg(c, GY, H, okStops(P.ground, 24)));
  // soft mirror of everything above the horizon (reflC is filled by main.js), skipped when offscreenFx is OFF
  if (typeof GFX === 'undefined' || GFX.offscreenFx) {
    c.save(); c.beginPath(); c.rect(0, GY, W, 170); c.clip(); c.translate(0, GY * 2); c.scale(1, -1); c.globalAlpha = AREA.refl ?? 0.11; c.drawImage(reflC, 0, 0, W, H); c.restore();
  }
  R(c, 0, GY, W, 170, vg(c, GY, GY + 170, [[0, rgba(P.ground[1][1], 0)], [1, rgba(P.ground[2][1], 0.8)]]));
  R(c, 0, GY, W, H - GY, vg(c, GY, H, [[0, rgba(P.groundTint[0], P.groundTint[1])], [1, rgba(P.groundTint[2], P.groundTint[3])]]));
}
function drawSeam(c, P) {
  R(c, 0, GY, W, 22, vg(c, GY, GY + 22, [[0, rgba(P.seam[0], P.seam[1])], [1, rgba(P.seam[0], 0)]]));
  // Pure vertical gradient replaces full-width ctx.filter='blur(8px)' (eliminates 80ms+ CPU blur stall in Firefox!)
  const a = P.seam[3] * 0.78;
  if (a > 0.004) R(c, 0, GY - 15, W, 30, vg(c, GY - 15, GY + 15, [[0, rgba(P.seam[2], 0)], [0.5, rgba(P.seam[2], a)], [1, rgba(P.seam[2], 0)]]));
}

// ---------- sprites cached once (trees) ----------
const SPR = {};
function treeSprite(side, variant = 0, nightKey = 0) {
  const key = 'tree' + side + '_' + variant + '_' + nightKey; if (SPR[key]) return SPR[key];
  const s = 2, c = canvas(120 * s, 194 * s), x = c.getContext('2d'); x.scale(s, s);
  const cx = 60, base = 188, r = rng((side > 0 ? 11 : 12) + variant * 17), ry = [45, 49, 53][variant % 3], rx = [29, 31, 33][variant % 3];
  const cy = base - 108 - (variant % 3) * 3, pw = 58, ph = 22, pt = base - ph, d = side * 8;
  // Planter box (subtle daylight slate vs night navy)
  const pSide = nightKey ? '#081638' : '#263652', pTop = nightKey ? '#2a4890' : '#4a5e80', pRim = nightKey ? '#1e3a7c' : '#364868';
  const pGrad = nightKey ? [[0, '#1a3474'], [0.15, '#132a62'], [1, '#081840']] : [[0, '#3a4c6e'], [0.18, '#2d3d5c'], [1, '#1d2840']];
  PG(x, [cx + side * pw / 2, pt, cx + side * pw / 2 + d, pt - 4, cx + side * pw / 2 + d, base - 4, cx + side * pw / 2, base], pSide);
  R(x, cx - pw / 2, pt, pw, ph, vg(x, pt, base, okStops(pGrad, 8)));
  PG(x, [cx - pw / 2 - 2, pt, cx + pw / 2 + 2, pt, cx + pw / 2 + 2 + d, pt - 4, cx - pw / 2 - 2 + d, pt - 4], pTop);
  R(x, cx - pw / 2 - 2, pt, pw + 4, 2, pRim); E(x, cx + d / 2, pt - 2, pw / 2 - 4, 2.2, '#10141c');
  // Tapered trunk with 2 organic forks + cast canopy shadow on upper trunk
  const tb = pt - 2, tt = cy + ry * 0.36;
  const trBot = nightKey ? '#241a12' : '#4a382c', trTop = nightKey ? '#120e0a' : '#2e221b';
  PG(x, [cx - 4.8, tb, cx + 4.8, tb, cx + 2.4, tt, cx - 2.4, tt], vg(x, tt, tb, [[0, trTop], [1, trBot]]));
  PG(x, [cx - 4.4, tb, cx - 0.8, tb, cx - 0.6, tt + 10, cx - 2.2, tt + 10], nightKey ? '#34271d' : '#634c3c');
  // Two forked branches entering the crown
  x.strokeStyle = trTop; x.lineWidth = 3; x.lineCap = 'round';
  x.beginPath(); x.moveTo(cx - 1, tt + 12); x.lineTo(cx - 11, tt - 8); x.moveTo(cx + 1, tt + 9); x.lineTo(cx + 10, tt - 10); x.stroke();
  // Clean 3-tone matte oval canopy (day vibrant olive-emerald vs night deep teal)
  const B = 90, cv = canvas(B * 2, B * 2), k = cv.getContext('2d'), mx = B, my = B - 4;
  k.fillStyle = nightKey ? '#06180f' : '#1b3828';
  k.beginPath(); k.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2); k.fill();
  for (let i = 0; i < 14; i++) { const t = Math.PI * 2 * i / 14 + r() * 0.2, rad = 7 + r() * 4; k.beginPath(); k.arc(mx + Math.cos(t) * (rx - 4), my + Math.sin(t) * (ry - 5), rad, 0, Math.PI * 2); k.fill(); }
  k.globalCompositeOperation = 'source-atop';
  const lx = mx + side * rx * 0.5, ly = my - ry * 0.55, gl = k.createRadialGradient(lx, ly, 0, lx, ly, ry * 1.3);
  gl.addColorStop(0, nightKey ? '#17503f' : '#4a7a4e');
  gl.addColorStop(0.5, nightKey ? '#0c3328' : '#2f5c3b');
  gl.addColorStop(1, 'rgba(12,51,40,0)'); k.fillStyle = gl; k.fillRect(0, 0, B * 2, B * 2);
  k.fillStyle = vg(k, my + ry * 0.2, my + ry + 8, [[0, 'rgba(2,10,8,0)'], [1, nightKey ? 'rgba(2,10,8,0.75)' : 'rgba(10,24,18,0.58)']]); k.fillRect(0, 0, B * 2, B * 2);
  const rim = canvas(B * 2, B * 2), rc = rim.getContext('2d'); rc.drawImage(cv, 0, 0); rc.globalCompositeOperation = 'destination-out'; rc.drawImage(cv, -side * 2.4, 1.2);
  rc.globalCompositeOperation = 'source-in'; rc.fillStyle = rgba(nightKey ? '#5ad0b8' : '#96c982', 0.28); rc.fillRect(0, 0, B * 2, B * 2);
  k.globalCompositeOperation = 'source-over'; k.drawImage(rim, 0, 0);
  x.drawImage(cv, cx - B, cy - B);
  SPR[key] = c; return c;
}

// ---------- building parts ----------
const LIT = (seed, k, p) => hash01(seed) < p * (0.45 + 0.55 * k);
// Windows: a trim/lintel above, a frame, a reveal (wall thickness) inside the opening, a protruding sill, and a
// sash type per building (sliding pair with a fly screen, four-pane casement, or security bars). Lit rooms vary:
// curtains, blinds, a lamp and furniture, or a plain ceiling light. Unlit ones show a dim reflection. Matte.
const winLook = n => ({ frame: ['#262c44', '#8a90a4', '#b8bcc8', '#3a3440'][(hash01(n * 5 + 1) * 4) | 0], kind: ['slide', 'slide', 'casement', 'guard'][(hash01(n * 5 + 2) * 4) | 0], lintel: hash01(n * 5 + 3) < 0.6 });
function windowsGrid(c, x, y, w, h, cols, rows, seed, p, st, ww = 0.6, wh = 0.55, look = winLook(seed)) {
  const cw = w / cols, rh = h / rows, FR = look.frame;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const wx = Math.round(x + i * cw + cw * (1 - ww) / 2), wy = Math.round(y + j * rh + rh * (1 - wh) / 2), W_ = Math.round(cw * ww), H_ = Math.round(rh * wh);
    const big = W_ >= 14 && H_ >= 12, sd = seed * 131 + j * 17 + i, v = (hash01(sd * 7 + 3) * 4) | 0;
    if (big) {
      if (look.lintel) { R(c, wx - 5, wy - 9, W_ + 10, 5, rgba('#c8c8d8', 0.2)); R(c, wx - 5, wy - 4, W_ + 10, 2, 'rgba(0,0,16,0.25)'); }
      R(c, wx - 3, wy - 3, W_ + 6, H_ + 6, 'rgba(0,0,16,0.3)'); R(c, wx - 2, wy - 2, W_ + 4, H_ + 4, FR); // shadow line, frame
    }
    if (LIT(sd, st.k, p)) {
      const warm = (i + j + seed) % 3, pal = warm ? [[0, '#f0d4a0'], [0.65, '#d0a070'], [1, '#9a6c4a']] : [[0, '#dce6f0'], [0.65, '#a8bcd4'], [1, '#6a80a0']];
      R(c, wx, wy, W_, H_, vg(c, wy, wy + H_, pal));
      if (big) {
        if (v === 0) { const cc = rgba(pickCurtain(sd), 0.8); R(c, wx, wy, W_ * 0.24, H_, cc); R(c, wx + W_ * 0.76, wy, W_ * 0.24, H_, cc); for (const fx of [wx + W_ * 0.08, wx + W_ * 0.16, wx + W_ * 0.84, wx + W_ * 0.92]) R(c, fx, wy, 1, H_, 'rgba(0,0,16,0.15)'); }
        else if (v === 1) { R(c, wx, wy, W_, H_ * 0.5, rgba('#ece2cc', 0.35)); for (let yy = wy + 2; yy < wy + H_ * 0.5; yy += 3.5) R(c, wx, yy, W_, 1, 'rgba(40,30,20,0.2)'); }
        else if (v === 2) { R(c, wx + W_ * 0.12, wy + H_ * 0.68, W_ * 0.42, H_ * 0.32, 'rgba(50,34,26,0.5)'); R(c, wx + W_ * 0.72, wy + H_ * 0.42, 1.5, H_ * 0.58, 'rgba(50,34,26,0.5)'); E(c, wx + W_ * 0.72, wy + H_ * 0.42, 3, 2.2, '#fff2d6'); }
        else R(c, wx, wy, W_, 2, rgba('#fff6e6', 0.5));
      }
      Lights.rect(wx, wy, W_, H_, warm ? '#f0d2a0' : '#c8e0f0', 0.16);
    } else {
      R(c, wx, wy, W_, H_, vg(c, wy, wy + H_, [[0, '#2c3a6c'], [0.4, '#1c2650'], [1, '#121a3c']]));
      R(c, wx, wy, W_, Math.max(2, H_ * 0.28), rgba('#9aa8d8', 0.07));
      if (big && v === 3) { R(c, wx, wy, W_, H_, rgba(pickCurtain(sd), 0.45)); for (let fx = wx + 3; fx < wx + W_; fx += 5) R(c, fx, wy, 1, H_, 'rgba(0,0,16,0.15)'); }
    }
    if (!big) continue;
    R(c, wx, wy, W_, 4, 'rgba(0,0,16,0.38)'); R(c, wx, wy, 3, H_, 'rgba(0,0,16,0.26)'); R(c, wx + W_ - 2, wy, 2, H_, rgba('#d0d0e8', 0.1)); // reveal: the wall's thickness
    const mid = Math.round(wx + W_ / 2);
    if (look.kind === 'slide' && W_ > 22) { // two sashes: the left one in front, a fly screen over the right half
      R(c, mid - 2, wy, 3, H_, FR); R(c, mid + 2, wy, 1, H_, 'rgba(0,0,16,0.35)');
      R(c, mid + 3, wy + 2, wx + W_ - mid - 5, H_ - 4, rgba('#9098a8', 0.16)); R(c, wx + 4, wy + H_ / 2 - 3, 2, 6, FR);
    } else if (look.kind === 'casement') { R(c, mid - 1, wy, 2, H_, FR); R(c, wx, wy + Math.round(H_ * 0.42), W_, 2, FR); }
    else if (look.kind === 'guard') { // security bars standing proud of the frame
      R(c, wx - 3, wy - 1, W_ + 6, 2, '#3a3e4a'); R(c, wx - 3, wy + H_ - 1, W_ + 6, 2, '#3a3e4a');
      for (let bx = wx + 3; bx < wx + W_ - 1; bx += 6) { R(c, bx, wy, 1.6, H_, 'rgba(40,44,56,0.85)'); R(c, bx + 1.6, wy + 1, 1, H_, 'rgba(0,0,16,0.25)'); }
    }
    if (H_ > 40 && look.kind !== 'guard') R(c, wx, wy + Math.round(H_ * 0.24), W_, 2, FR); // transom on tall windows
    R(c, wx - 4, wy + H_ + 2, W_ + 8, 3, rgba('#c0c4d4', 0.45)); R(c, wx - 4, wy + H_ + 5, W_ + 8, 3, 'rgba(0,0,16,0.28)'); // sill and its shadow
    if (hash01(sd * 3 + 9) < 0.08) { R(c, wx + W_ * 0.2, wy + H_ - 7, 10, 8, '#8a5a40'); E(c, wx + W_ * 0.2 + 5, wy + H_ - 9, 7, 5, '#4a7a46'); } // a pot on the sill
  }
}
const pickCurtain = n => ['#8a5a4a', '#5a6a8a', '#8a7a5a', '#6a4a5a', '#c8b89a'][(hash01(n * 3 + 11) * 5) | 0];
function facadeBody(c, x, y, w, h, top, bot) {
  R(c, x, y, w, h, vg(c, y, y + h, okStops([[0, top], [1, bot]], 8)));
  R(c, x, y, w, 2, rgba('#c8c8e8', 0.25));                 // roof edge catching the sky
  R(c, x - 4, y - 6, w + 8, 6, okMix(top, '#000010', 0.2)); // parapet
  R(c, x, y, 3, h, 'rgba(0,0,20,0.25)'); R(c, x + w - 3, y, 3, h, 'rgba(0,0,20,0.25)');
}
// signs follow subway signage: dark matte plate, lighter rim, white text (DIRECTION.md). Text shrinks to fit.
// The `line` argument is kept for callers but no longer drawn.
const SIGN_LINE = { navy: '#3a6ad0', teal: '#22a495', plum: '#9a5ab8', ochre: '#e8862a', green: '#3a9e48', red: '#d4463a' };
function sign(c, x, y, w, h, text, line = 'navy', size = 18) {
  RR(c, x - 3, y - 1, w + 6, h + 5, 5, 'rgba(0,0,16,0.3)'); RR(c, x - 2, y - 2, w + 4, h + 4, 4, '#3a424e'); R(c, x + 2, y - 2, w - 4, 1, rgba('#ffffff', 0.14)); RR(c, x, y, w, h, 3, '#1c222a'); R(c, x + 2, y, w - 4, 1.5, 'rgba(0,0,0,0.35)'); // shadow line, rim with a lit top edge, plate with a recessed top
  if (!text) return;
  const x0 = x + 8, avail = w - 16; // plain plate and text, no colour dot (user, 12-11)
  c.font = `700 ${size}px ${FONT}`; while (size > 9 && c.measureText(text).width > avail) c.font = `700 ${--size}px ${FONT}`;
  T(c, text, x0 + avail / 2, y + h / 2 + 1, size, '#f2f2ee', 700);
}
function door(c, x, y, w, h, lit) {
  R(c, x - 3, y - 3, w + 6, h + 3, '#1a2048');
  R(c, x, y, w, h, vg(c, y, y + h, [[0, '#0c1430'], [1, '#14304a']]));
  if (lit) Lights.rect(x, y, w, h, '#f0dcb0', 0.35 * lit);
  R(c, x + w / 2 - 0.75, y, 1.5, h, 'rgba(0,0,0,0.3)');
}
function shutter(c, x, y, w, h) {
  R(c, x, y, w, h, vg(c, y, y + h, [[0, '#4a5068'], [1, '#2e3248']]));
  for (let yy = y + 4; yy < y + h; yy += 6) R(c, x, yy, w, 1.5, 'rgba(10,12,30,0.35)');
  R(c, x, y, w, 6, '#262a3e');
}

// ---------- buildings ----------
// Each building is drawn once into its own bitmap in local coordinates (cam = b.x puts its left edge at 0)
// and redrawn only when the night step or open/closed state changes. Art: BUILD_ART[kind](c, b, st, x, cam, open).
const BPAD = 40, K_STEPS = 16;
function drawBuildings(c, cam, st, rec) { // rec: optional list of {s, bx, i0, i1}, so the caller can let a later building hide an earlier one's lights
  for (const b of BUILDINGS) {
    const x = scr(b.x, cam); if (x > W + BPAD || x + b.w < -BPAD) continue;
    const ks = Math.round(st.k * K_STEPS), open = isOpen(b, st.hour);
    const ownTag = b.kind === 'farmhouse' && typeof G !== 'undefined' && (G.startLoc === 'st_farm' || (G.farm && G.farm.lands && G.farm.lands.includes('land_house'))) ? '|own' : '';
    const plotTag = b.kind === 'plot' && typeof G !== 'undefined' && G.farm && Array.isArray(G.farm.plots)
      ? '|p' + G.farm.plots.length + ':' + G.farm.plots.map(p => p ? `${p.seed.slice(5, 7)}${Math.round(p.prog * 4)}${p.fert ? 'f' : ''}` : '_').join('')
      : '';
    const s = slot('b:' + AREA.id + ':' + b.id, ks + '|' + open + ownTag + plotTag, b.w + 2 * BPAD, GY + 4, cc => { cc.translate(BPAD, 0); BUILD_ART[b.kind](cc, b, { k: ks / K_STEPS, open }, 0, b.x, open); });
    const bx = Math.round((x - BPAD) * pxScale) / pxScale;
    c.drawImage(s.cv, bx, 0, s.w, s.h);
    const i0 = Lights.list.length; Lights.replay(s.lights, bx + BPAD); // lights were queued in un-padded local coordinates
    if (rec) rec.push({ s, bx, i0, i1: Lights.list.length });
  }
}

// ---------- props: PROP_ART[kind](c, x, p, st) with x on screen ----------
const PROP_REACH = { pole: 640 }; // props that draw far to their right (wires)
function drawProp(c, p, cam, st) { const x = scr(p.x, cam); if (x > -(PROP_REACH[p.kind] || 220) && x < W + 260) PROP_ART[p.kind](c, x, p, st); }
PROP_ART.lamp = (c, x, p, st) => {
  const h = 172;
  // Pedestal base + tapered post (7 -> 4px) + sunlit left edge
  RR(c, x - 7, GY - 10, 14, 10, 2, '#182246'); R(c, x - 6, GY - 10, 4, 10, '#2a3966');
  PG(c, [x - 3.5, GY - 10, x + 3.5, GY - 10, x + 2, GY - h, x - 2, GY - h], '#151e42');
  PG(c, [x - 3.5, GY - 10, x - 1.5, GY - 10, x - 0.8, GY - h, x - 2, GY - h], '#2b3a6a');
  // Curved cantilevered lamp arms
  c.strokeStyle = '#182246'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 1, GY - h + 14); c.quadraticCurveTo(x - 6, GY - h - 2, x - 24, GY - h);
  c.moveTo(x + 1, GY - h + 14); c.quadraticCurveTo(x + 6, GY - h - 2, x + 24, GY - h);
  c.stroke();
  E(c, x, GY - h - 3, 2.5, 3, '#25325e'); // top finial
  // Dual lantern housings (6px hood, diffuser glass, center mullion, bottom cap)
  for (const dx of [-24, 24]) {
    const lx = x + dx, ly = GY - h;
    PG(c, [lx - 11, ly + 4, lx + 11, ly + 4, lx + 7, ly - 2, lx - 7, ly - 2], '#182246');
    R(c, lx - 7, ly - 2, 14, 1.5, '#344678');
    PG(c, [lx - 9, ly + 4, lx + 9, ly + 4, lx + 5.5, ly + 20, lx - 5.5, ly + 20], '#f6e6c0');
    R(c, lx - 0.5, ly + 4, 1, 16, 'rgba(30,36,60,0.45)');
    RR(c, lx - 5, ly + 19, 10, 3, 1, '#182246');
    Lights.glow(lx, ly + 11, 24, '#ffe2a8', 0.17);
  }
  Lights.pool(x, GY + 14, 66, 9, '#ffdca0', 0.13);
};
PROP_ART.tree = (c, x, p, st) => {
  const v = Math.floor(hash01((p.x || 0) + 19) * 3);
  const nkKey = st && st.k > 0.55 ? 1 : 0;
  const s = treeSprite(p.side, v, nkKey); c.drawImage(s, x - 60, GY - 188, 120, 194);
};
PROP_ART.bus = (c, x, p, st) => {
  // Pedestal base, lit pole edge, matte framed BUS roundel + route timetable board
  RR(c, x - 9, GY - 6, 18, 6, 2, '#1d2648');
  R(c, x - 2.5, GY - 120, 5, 114, '#1e2752'); R(c, x - 2.5, GY - 120, 1.5, 114, '#36467e');
  // Route timetable plate below roundel
  RR(c, x - 18, GY - 98, 36, 44, 3, '#25315c'); RR(c, x - 16, GY - 96, 32, 40, 2, '#eef2f8');
  R(c, x - 16, GY - 96, 32, 9, '#234a9e');
  for (let i = 0; i < 4; i++) R(c, x - 12, GY - 82 + i * 6.5, 24 - (i % 2) * 5, 2, i === 0 ? '#2b54aa' : '#8a94a8');
  // Framed circular BUS sign
  E(c, x, GY - 128, 21, 21, '#25315c'); E(c, x, GY - 128, 19, 19, '#e8eef8');
  T(c, 'BUS', x, GY - 128, 11.5, '#1a3c98', 800);
};
PROP_ART.bench = (c, x, p, st) => {
  const by = GY + 22; // feet cleanly on the promenade curb, well behind the player's walk lane
  E(c, x, by, 68, 5, 'rgba(0,4,16,0.34)');
  // Graceful cast-iron curved legs & armrests (drawn behind slats)
  const iron = '#192138', ironHi = '#2c395c';
  for (const dir of [-1, 1]) {
    const lx = x + dir * 48;
    c.strokeStyle = iron; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(lx - dir * 2, by - 64); c.bezierCurveTo(lx + dir * 2, by - 44, lx + dir * 2, by - 24, lx - dir * 3, by - 2);
    c.moveTo(lx + dir * 2, by - 28); c.quadraticCurveTo(lx + dir * 9, by - 16, lx + dir * 6, by - 2);
    c.stroke();
    // Curved armrest loop
    c.beginPath(); c.moveTo(lx - dir * 1, by - 40); c.bezierCurveTo(lx + dir * 12, by - 42, lx + dir * 12, by - 28, lx + dir * 2, by - 27); c.stroke();
    RR(c, lx - 6, by - 3.5, 12, 3.5, 1, iron);
  }
  // Rounded seat plank (lit top edge + shaded front lip)
  RR(c, x - 59, by - 31, 118, 6, 2, '#8c674a');
  R(c, x - 57, by - 31, 114, 2, '#a67f5e');
  RR(c, x - 59, by - 26, 118, 4.5, 1.5, '#593e2c');
  // 3 rounded backrest wooden slats with top highlight, underside shadow & mounting bolts
  for (let i = 0; i < 3; i++) {
    const sy = by - 61 + i * 10;
    RR(c, x - 56, sy, 112, 7.5, 2, vg(c, sy, sy + 7.5, [[0, '#855f46'], [0.7, '#6b4a36'], [1, '#523728']]));
    R(c, x - 54, sy, 108, 1.5, 'rgba(255,236,210,0.18)');
    for (const bx of [x - 46, x + 46]) E(c, bx, sy + 3.8, 1.5, 1.5, ironHi);
  }
};
// ---------- cars: the dealer sells them (town.js), the player summons one with the car key (main.js) ----------
const CARS = {
  city: { name: '시티카', price: 5000000, w: 150, h: 56, color: '#c8ccd2', speed: 1000, kind: 'hatch', desc: '작고 가볍다. 골목에 세우기 좋다.' },
  sedan: { name: '세단', price: 10000000, w: 196, h: 56, color: '#2e3c5c', speed: 1300, kind: 'sedan', desc: '무난한 중형 세단.' },
  suv: { name: 'SUV', price: 15000000, w: 200, h: 70, color: '#4e5248', speed: 1200, kind: 'suv', desc: '높고 튼튼하다. 시골길에도 문제없다.' },
  scooter: { name: '배달 스쿠터', price: 300000, w: 78, h: 48, color: '#d8d4c8', speed: 820, kind: 'bike', desc: '125cc 스쿠터. 짐칸이 달려 있다. 배달 일을 하려면 필요하다.' },
  sports: { name: '스포츠카', price: 50000000, w: 204, h: 48, color: '#b23a32', speed: 1800, kind: 'sports', desc: '낮고 빠르다. 기름을 많이 먹는다.' },
};
const CAR_SCALE = 1.45; // cars next to people and doors: CARS sizes are drawn at this scale
// Side view, x = centre, y = ground, face = 1 (front to the right) or -1; spin turns the wheels; lit = lamps on.
// Each body is one smooth silhouette from normalised points (u: 0 rear .. 1 front, v: 0 ground .. 1 roof).
// Modern cues, matte: flush glass with blacked-out pillars, slim LED lamps, a full-width tail bar, alloy wheels.
// Modern 2020s Korean Automotive Silhouettes (normalised u: 0 rear..1 front, v: 0 ground..1 roof)
// Upgraded with bezier fastback rooflines, seamless LED DRL lightbars, multi-spoke machined alloys, brake rotors & aero!
function uvPath(c, cmds, P) {
  c.beginPath();
  for (const cmd of cmds) {
    if (cmd[0] === 'M') { const [x, y] = P(cmd[1], cmd[2]); c.moveTo(x, y); }
    else if (cmd[0] === 'L') { const [x, y] = P(cmd[1], cmd[2]); c.lineTo(x, y); }
    else if (cmd[0] === 'C') {
      const [x1, y1] = P(cmd[1], cmd[2]), [x2, y2] = P(cmd[3], cmd[4]), [x3, y3] = P(cmd[5], cmd[6]);
      c.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    } else if (cmd[0] === 'Q') {
      const [x1, y1] = P(cmd[1], cmd[2]), [x2, y2] = P(cmd[3], cmd[4]);
      c.quadraticCurveTo(x1, y1, x2, y2);
    }
  }
  c.closePath();
}

function drawAlloyWheel(c, wx, wy, r, spin, style = 'twin5', caliper = false) {
  // Deep shadow wheel arch & wide low-profile tire
  E(c, wx, wy, r, r, '#111318');
  E(c, wx, wy, r * 0.90, r * 0.90, '#1c1f27');
  // Outer machined alloy rim lip
  E(c, wx, wy, r * 0.72, r * 0.72, '#3a404d');
  E(c, wx, wy, r * 0.65, r * 0.65, '#171a22');
  // Ventilated steel brake rotor
  E(c, wx, wy, r * 0.48, r * 0.48, '#5a606c');
  E(c, wx, wy, r * 0.42, r * 0.42, '#454a56');
  // Curved brake caliper (sports crimson or subtle gunmetal)
  c.save();
  c.strokeStyle = caliper ? '#d8362e' : '#323846';
  c.lineWidth = r * 0.22; c.lineCap = 'round';
  c.beginPath(); c.arc(wx, wy, r * 0.44, -0.55, 0.55); c.stroke();
  c.restore();

  if (style === 'aero') {
    // EV aero disc with 5 machined geometric pockets
    for (let s = 0; s < 5; s++) {
      const a = spin + s * Math.PI * 0.4;
      c.save(); c.translate(wx, wy); c.rotate(a);
      PG(c, [r * 0.16, -r * 0.10, r * 0.62, -r * 0.22, r * 0.62, r * 0.08, r * 0.16, r * 0.06], '#b4bcc8');
      c.restore();
    }
  } else {
    // Twin-5 / Y-spoke machined alloy spokes
    const spk = style === 'yspoke' ? 5 : 5;
    c.strokeStyle = '#c4ccd8'; c.lineWidth = style === 'yspoke' ? 1.45 : 1.75; c.lineCap = 'round';
    c.beginPath();
    for (let s = 0; s < spk; s++) {
      const a = spin + s * (Math.PI * 2 / spk);
      const spread = style === 'yspoke' ? 0.22 : 0.14;
      for (const d of [-spread, spread]) {
        c.moveTo(wx + Math.cos(a + d * 0.45) * r * 0.16, wy + Math.sin(a + d * 0.45) * r * 0.16);
        c.lineTo(wx + Math.cos(a + d) * r * 0.63, wy + Math.sin(a + d) * r * 0.63);
      }
    }
    c.stroke();
  }
  // Center hubcap + lug dots
  E(c, wx, wy, r * 0.16, r * 0.16, '#262b36');
  E(c, wx, wy, r * 0.09, r * 0.09, '#9aa4b4');
}

const CAR_SPECS = {
  hatch: { // Modern Pixel-DRL EV Hatchback (Ioniq / Casper style)
    body: [
      ['M', 0.02, 0.14], ['L', 0.00, 0.44], ['C', 0.01, 0.74, 0.05, 0.90, 0.14, 0.96],
      ['C', 0.28, 1.02, 0.48, 1.02, 0.58, 0.95], ['C', 0.67, 0.86, 0.74, 0.70, 0.81, 0.62],
      ['C', 0.92, 0.58, 0.99, 0.48, 1.00, 0.28], ['L', 0.98, 0.14],
    ],
    glass: [
      ['M', 0.08, 0.64], ['C', 0.12, 0.88, 0.18, 0.93, 0.30, 0.94],
      ['L', 0.55, 0.93], ['C', 0.64, 0.86, 0.70, 0.72, 0.76, 0.62], ['L', 0.08, 0.64],
    ],
    wheels: [0.16, 0.84], R: 0.26, pillars: [0.46], style: 'aero', clad: true, twoDoor: false,
  },
  sedan: { // Sleek 2020s Korean Fastback Sedan (Grandeur / K5 seamless horizon DRL)
    body: [
      ['M', 0.02, 0.13], ['L', 0.00, 0.48], ['L', 0.04, 0.62],
      ['C', 0.18, 0.72, 0.30, 0.98, 0.48, 1.00], ['C', 0.61, 1.01, 0.69, 0.85, 0.76, 0.64],
      ['C', 0.88, 0.58, 0.97, 0.50, 1.00, 0.32], ['L', 0.98, 0.13],
    ],
    glass: [
      ['M', 0.19, 0.65], ['C', 0.30, 0.90, 0.45, 0.96, 0.57, 0.93],
      ['L', 0.72, 0.64], ['L', 0.19, 0.65],
    ],
    wheels: [0.16, 0.82], R: 0.25, pillars: [0.49], style: 'twin5', twoDoor: false,
  },
  suv: { // Modern Muscular Korean SUV (EV9 / Santa Fe style bold stance + roof rails)
    body: [
      ['M', 0.02, 0.18], ['L', 0.00, 0.54], ['C', 0.01, 0.84, 0.04, 0.96, 0.12, 0.99],
      ['L', 0.64, 0.99], ['C', 0.72, 0.90, 0.76, 0.76, 0.81, 0.66],
      ['C', 0.92, 0.64, 0.99, 0.56, 1.00, 0.36], ['L', 0.98, 0.18],
    ],
    glass: [
      ['M', 0.07, 0.67], ['L', 0.11, 0.92], ['L', 0.62, 0.93], ['L', 0.77, 0.66],
    ],
    wheels: [0.16, 0.82], R: 0.25, pillars: [0.30, 0.54], style: 'twin5', clad: true, roofRail: true, twoDoor: false,
  },
  sports: { // Sleek Mid-Engine Modern Supercar (low wedge, side intake, swan-neck wing, diffuser!)
    body: [
      ['M', 0.01, 0.12], ['L', 0.00, 0.60], ['L', 0.10, 0.69],
      ['C', 0.24, 0.74, 0.40, 0.99, 0.55, 1.00], ['C', 0.66, 0.99, 0.74, 0.76, 0.80, 0.58],
      ['C', 0.90, 0.50, 0.97, 0.36, 1.00, 0.22], ['L', 0.98, 0.11],
    ],
    glass: [
      ['M', 0.31, 0.68], ['C', 0.42, 0.93, 0.53, 0.95, 0.62, 0.91],
      ['L', 0.75, 0.62], ['L', 0.31, 0.68],
    ],
    wheels: [0.18, 0.81], R: 0.28, pillars: [], style: 'yspoke', caliper: true, twoDoor: true,
  },
};

function drawCar(c, id, x, y, face, spin = 0, lit = 0) {
  if (CARS[id].kind === 'bike') return drawBike(c, id, x, y, face, spin, lit);
  const C = CARS[id], S = CAR_SPECS[C.kind] || CAR_SPECS.sedan, k = CAR_SCALE, w = C.w, h = C.h, L = -w / 2;
  const P = (u, v) => [L + u * w, -v * h];
  const R0 = S.R * h, col = C.color, dk = okMix(col, '#000010', 0.42), lt = okMix(col, '#ffffff', 0.24);

  // Soft dual-layer ground contact shadow
  E(c, x, y + 2, w * 0.50 * k, 6.5, 'rgba(0,4,14,0.44)');
  E(c, x, y + 2, w * 0.42 * k, 3.2, 'rgba(0,2,8,0.58)');

  c.save(); c.translate(x, y); c.scale(face * k, k);

  // Rear swan-neck wing for sports supercar / roof spoiler for hatch / roof rails for SUV
  if (C.kind === 'sports') {
    R(c, L + w * 0.05, -h * 0.83, 2.6, h * 0.20, '#181c24');
    PG(c, [L - w * 0.02, -h * 0.86, L + w * 0.12, -h * 0.82, L + w * 0.11, -h * 0.77, L - w * 0.02, -h * 0.81], '#1a1e28');
    R(c, L - w * 0.02, -h * 0.86, w * 0.13, 1.4, col);
  } else if (C.kind === 'hatch') {
    PG(c, [L + w * 0.04, -h * 0.94, L + w * 0.16, -h * 0.98, L + w * 0.16, -h * 0.92, L + w * 0.06, -h * 0.88], '#1b1f29');
  } else if (S.roofRail) {
    RR(c, L + w * 0.14, -h * 1.03, w * 0.46, 2.8, 1.4, '#8e96a4');
  }

  // Main painted body silhouette with smooth 3-plane metallic matte sheen
  uvPath(c, S.body, P);
  c.fillStyle = vg(c, -h, 0, [[0, lt], [0.36, col], [0.72, okMix(col, '#000010', 0.18)], [1, dk]]);
  c.fill();

  // Body surface sculpting, intakes, cladding, character creases & modern LED lighting (clipped to body!)
  c.save(); uvPath(c, S.body, P); c.clip();
  // Upper shoulder highlight band
  R(c, L, -h * 0.66, w, h * 0.08, rgba('#ffffff', 0.11));
  // Sculpted ascending modern character crease line (highlight + shadow pair)
  c.strokeStyle = rgba('#ffffff', 0.22); c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(L + w * 0.06, -h * 0.50); c.quadraticCurveTo(L + w * 0.48, -h * 0.44, L + w * 0.90, -h * 0.40); c.stroke();
  c.strokeStyle = 'rgba(0,0,16,0.24)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(L + w * 0.06, -h * 0.47); c.quadraticCurveTo(L + w * 0.48, -h * 0.41, L + w * 0.90, -h * 0.37); c.stroke();

  // Lower cladding / carbon side skirt / rear diffuser / front splitter
  if (S.clad) {
    R(c, L, -h * 0.26, w, h * 0.26, '#1c2028');
    R(c, L, -h * 0.26, w, 1.5, rgba('#ffffff', 0.10));
  } else {
    R(c, L, -h * 0.18, w, h * 0.18, '#161a22');
    // Rear diffuser fins + front carbon chin splitter
    for (let f = 0; f < 3; f++) R(c, L + 4 + f * 6, -h * 0.18, 2, h * 0.10, '#2c3240');
    R(c, L + w * 0.88, -h * 0.15, w * 0.13, 3.2, '#10131a');
  }

  // Sports car sculpted side air intake vent
  if (C.kind === 'sports') {
    PG(c, [L + w * 0.27, -h * 0.52, L + w * 0.42, -h * 0.56, L + w * 0.38, -h * 0.22, L + w * 0.29, -h * 0.26], '#12151d');
    R(c, L + w * 0.30, -h * 0.41, w * 0.10, 1.6, dk);
  }

  // Modern 2020s LED Headlight DRL + Tail Lightbar per body style
  if (C.kind === 'hatch') {
    // Pixel LED DRL cluster + vertical rear pixel tail
    for (let p = 0; p < 4; p++) R(c, L + w * (0.91 + p * 0.022), -h * 0.48, 2.4, 2.2, '#eef8ff');
    R(c, L + w * 0.01, -h * 0.78, 3, h * 0.24, '#e03832');
  } else if (C.kind === 'sedan') {
    // Seamless horizon DRL bar + wrap-around sleek LED tail strip
    c.strokeStyle = '#eef8ff'; c.lineWidth = 2.0;
    c.beginPath(); c.moveTo(L + w * 0.87, -h * 0.54); c.lineTo(L + w * 0.995, -h * 0.44); c.stroke();
    R(c, L + w * 0.92, -h * 0.39, w * 0.07, 4, '#202634');
    c.strokeStyle = '#e6342c'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(L, -h * 0.54); c.lineTo(L + w * 0.11, -h * 0.58); c.stroke();
  } else if (C.kind === 'suv') {
    // Bold H-shape / angular LED DRL + vertical modern LED tail
    R(c, L + w * 0.91, -h * 0.58, w * 0.09, 2.4, '#eef8ff');
    R(c, L + w * 0.94, -h * 0.58, 2.4, h * 0.16, '#eef8ff');
    R(c, L + w * 0.01, -h * 0.72, 3.5, h * 0.24, '#e0362e');
  } else {
    // Supercar sharp Y-signature DRL + razor-thin full rear red LED bar
    c.strokeStyle = '#f2fbff'; c.lineWidth = 2.0;
    c.beginPath(); c.moveTo(L + w * 0.86, -h * 0.46); c.lineTo(L + w * 0.985, -h * 0.32); c.stroke();
    c.beginPath(); c.moveTo(L + w * 0.92, -h * 0.40); c.lineTo(L + w * 0.89, -h * 0.32); c.stroke();
    R(c, L, -h * 0.58, w * 0.09, 2.6, '#ff3830');
  }
  c.restore();

  // Flush dark-tinted greenhouse glass + chrome/black upper arch trim + diagonal sky reflection
  uvPath(c, S.glass, P);
  c.fillStyle = vg(c, -h, -h * 0.60, [[0, '#2c3952'], [0.55, '#182032'], [1, '#0e131e']]);
  c.fill();
  c.save(); uvPath(c, S.glass, P); c.clip();
  PG(c, [L + w * 0.28, -h, L + w * 0.39, -h, L + w * 0.27, 0, L + w * 0.16, 0], rgba('#cce0ff', 0.12));
  PG(c, [L + w * 0.46, -h, L + w * 0.51, -h, L + w * 0.39, 0, L + w * 0.34, 0], rgba('#cce0ff', 0.07));
  for (const u of S.pillars) R(c, L + u * w - 2.2, -h, 4.4, h, '#090c12');
  c.restore();
  // Thin upper window chrome trim on sedan/SUV
  if (C.kind === 'sedan' || C.kind === 'suv') {
    c.strokeStyle = rgba('#dbe4f2', 0.36); c.lineWidth = 1.1;
    uvPath(c, S.glass, P); c.stroke();
  }

  // Sculpted side mirror + flush pop-out door handles + accurate door seams (2-door vs 4-door!)
  const mirX = C.kind === 'sports' ? 0.72 : 0.73, mirY = C.kind === 'suv' ? 0.67 : 0.65;
  RR(c, L + w * mirX - 5, -h * mirY - 3, 11, 5.5, 2.5, col);
  R(c, L + w * mirX - 4, -h * mirY + 1, 9, 2, '#12151e');
  const seamUs = S.twoDoor ? [0.38, 0.72] : [0.24, 0.49, 0.73];
  for (const u of seamUs) R(c, L + u * w, -h * 0.62, 1, h * 0.42, 'rgba(0,0,16,0.28)');
  const handleUs = S.twoDoor ? [0.43] : [0.33, 0.58];
  for (const u of handleUs) RR(c, L + u * w, -h * 0.55, 9, 2.2, 1, rgba('#eef4ff', 0.32));

  // Recessed wheel arches + machined multi-spoke alloy wheels!
  for (let wi = 0; wi < S.wheels.length; wi++) {
    const u = S.wheels[wi], wx = L + u * w, rW = C.kind === 'sports' && wi === 0 ? R0 * 1.05 : R0, wy = -rW;
    c.beginPath(); c.arc(wx, wy, rW + 3.2, Math.PI, 0); c.lineTo(wx + rW + 3.2, -h * 0.12); c.lineTo(wx - rW - 3.2, -h * 0.12); c.closePath();
    c.fillStyle = '#07090e'; c.fill();
    drawAlloyWheel(c, wx, wy, rW, spin, S.style, !!S.caliper);
  }
  c.restore();

  if (lit > 0.05) {
    const hw = w * k / 2, ly = y - h * k * 0.44;
    Lights.glow(x + face * hw, ly, 56, '#edf6ff', 0.52 * lit);
    Lights.pool(x + face * (hw + 128), y + 4, 165, 16, '#eef4ff', 0.26 * lit);
    Lights.glow(x - face * hw, ly - 4, 30, '#ff3a2e', 0.44 * lit);
  }
}

// Modern sleek urban commuter scooter (curved front fairing, fork & fender, 6-spoke wheels, charcoal hardcase!)
function drawBike(c, id, x, y, face, spin, lit) {
  const C = CARS[id], k = CAR_SCALE, w = C.w, h = C.h, L = -w / 2, col = C.color, dk = okMix(col, '#000010', 0.42), r = 9;
  const P = (u, v) => [L + u * w, -v * h];
  E(c, x, y + 2, w * 0.50 * k, 5, 'rgba(0,4,12,0.44)');
  c.save(); c.translate(x, y); c.scale(face * k, k);

  // Rear exhaust muffler pipe
  RR(c, L + w * 0.08, -h * 0.28, w * 0.24, 5.5, 2.5, '#2b303c');
  R(c, L + w * 0.07, -h * 0.27, 4, 3.5, '#7c8494');

  // Modern 6-spoke wheels with front brake disc & red caliper
  for (let wi = 0; wi < 2; wi++) {
    const wx = L + (wi === 0 ? 0.17 : 0.84) * w, wy = -r;
    E(c, wx, wy, r, r, '#111318');
    E(c, wx, wy, r * 0.64, r * 0.64, '#363c48');
    E(c, wx, wy, r * 0.56, r * 0.56, '#181c24');
    if (wi === 1) { E(c, wx, wy, r * 0.40, r * 0.40, '#6c7482'); R(c, wx - 1, wy - 4, 3, 4.5, '#d83830'); }
    c.strokeStyle = '#c4ccd8'; c.lineWidth = 1.25; c.beginPath();
    for (let s = 0; s < 6; s++) { const a = spin + s * Math.PI / 3; c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * r * 0.55, wy + Math.sin(a) * r * 0.55); }
    c.stroke();
    E(c, wx, wy, 1.8, 1.8, '#9aa4b4');
  }

  // Front telescopic fork & curved front fender
  c.strokeStyle = '#7c8494'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(L + w * 0.84, -r); c.lineTo(L + w * 0.79, -h * 0.92); c.stroke();
  c.strokeStyle = col; c.lineWidth = 3;
  c.beginPath(); c.arc(L + w * 0.84, -r, r + 2.5, Math.PI * 1.15, Math.PI * 1.88); c.stroke();

  // Sleek sculpted scooter fairing + swept rear wedge cowl
  uvPath(c, [
    ['M', 0.05, 0.42], ['L', 0.12, 0.54], ['L', 0.52, 0.50], ['L', 0.58, 0.28], ['L', 0.70, 0.28],
    ['C', 0.72, 0.62, 0.76, 0.88, 0.83, 0.93], ['C', 0.91, 0.82, 0.93, 0.54, 0.95, 0.34],
    ['L', 0.80, 0.22], ['L', 0.26, 0.22],
  ], P);
  c.fillStyle = vg(c, -h, 0, [[0, okMix(col, '#ffffff', 0.22)], [0.55, col], [1, dk]]);
  c.fill();

  // Matte black step-through floorboard, sculpted dual-tier seat, tinted flyscreen & handlebars
  RR(c, L + w * 0.30, -h * 0.28, w * 0.42, 4, 2, '#1f232c');
  uvPath(c, [['M', 0.13, 0.55], ['Q', 0.24, 0.66, 0.44, 0.62], ['L', 0.54, 0.54], ['L', 0.13, 0.55]], P);
  c.fillStyle = '#1d2029'; c.fill();
  // Tinted mini windshield + handlebar + side mirror
  PG(c, [L + w * 0.79, -h * 0.92, L + w * 0.84, -h * 1.16, L + w * 0.87, -h * 1.12, L + w * 0.83, -h * 0.92], rgba('#2c3c56', 0.78));
  R(c, L + w * 0.75, -h * 1.10, w * 0.12, 2.8, '#232834');
  R(c, L + w * 0.78, -h * 1.24, 1.5, 8, '#3a404c'); RR(c, L + w * 0.74, -h * 1.28, 7, 4, 1.5, '#1d222c');

  // V-shaped LED DRL headlight & angular red LED tail strip
  c.strokeStyle = '#eef8ff'; c.lineWidth = 2.0;
  c.beginPath(); c.moveTo(L + w * 0.86, -h * 0.84); c.lineTo(L + w * 0.93, -h * 0.76); c.lineTo(L + w * 0.88, -h * 0.68); c.stroke();
  c.strokeStyle = '#e6362e'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(L + w * 0.05, -h * 0.48); c.lineTo(L + w * 0.11, -h * 0.53); c.stroke();

  // Modern matte charcoal delivery hardcase with silver reflector strip & rack mount
  R(c, L + w * 0.02, -h * 0.64, w * 0.22, 3, '#262b36');
  RR(c, L - w * 0.05, -h * 1.10, w * 0.33, h * 0.48, 5, '#272d3a');
  RR(c, L - w * 0.04, -h * 1.09, w * 0.31, h * 0.12, 4, '#384052');
  R(c, L - w * 0.05, -h * 0.88, w * 0.33, 2.4, '#e0483c');
  R(c, L - w * 0.02, -h * 0.78, w * 0.27, 1.5, rgba('#dce6f4', 0.35));

  c.restore();
  drawRider(c, x, y, face, lit);
  if (lit > 0.05) { const hw = w * k / 2; Lights.glow(x + face * w * 0.38 * k, y - h * k * 0.78, 38, '#edf6ff', 0.5 * lit); Lights.pool(x + face * (hw + 95), y + 4, 118, 12, '#eef4ff', 0.22 * lit); }
}
function drawRider(c, x, y, face = 1, lit = 0) {
  if (typeof CharRig !== 'undefined' && typeof G !== 'undefined') {
    const cfg = CharRig.configFromGame(G);
    const P = typeof palAt === 'function' ? palAt(G.minutes / 60) : null;
    const light = CharRig.sceneLight(P, typeof _streetLights !== 'undefined' ? _streetLights : null, x, y, false, null, G.cam);
    CharRig.drawInScene(c, cfg, 'scooter', typeof now === 'number' ? now : 0, x - face * 10, y - 4, 134, face, light, {}, true);
    return;
  }
  const oy = y - 65;
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, oy, 60, '#fff4e0', 0.2); c.restore();
  const g = c.createRadialGradient(x - 4, oy - 5, 2, x, oy, 15); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dce2f4'); E(c, x, oy, 15, 15, g);
}
PROP_ART.vending = (c, x, p, st) => {
  // Ground shadow + 2 leveling feet + rounded body with shaded right bevel
  E(c, x + 3, GY + 3, 40, 5, 'rgba(0,4,16,0.28)');
  R(c, x - 28, GY - 5, 8, 5, '#181e2c'); R(c, x + 20, GY - 5, 8, 5, '#181e2c');
  RR(c, x - 35, GY - 142, 70, 138, 4, '#2a3a6a');
  RR(c, x + 29, GY - 142, 6, 138, 2, '#1d294d'); // shaded right side
  R(c, x - 33, GY - 142, 62, 2.5, 'rgba(255,255,255,0.16)');
  // Illuminated display bay with 2 shelves × 5 detailed cans + selection buttons
  RR(c, x - 29, GY - 134, 54, 72, 2, '#1c2640');
  R(c, x - 27, GY - 132, 50, 68, '#d8e9f2');
  Lights.rect(x - 27, GY - 132, 50, 68, '#e0f4ff', 0.52); Lights.glow(x, GY - 92, 108, '#c8e8ff', 0.32);
  const canCols = ['#c85648', '#448fb0', '#dfb24a', '#5da064', '#7e6cb4'];
  for (let row = 0; row < 2; row++) {
    const sy = GY - 104 + row * 31;
    for (let i = 0; i < 5; i++) {
      const cx = x - 24 + i * 9.6, col = canCols[(i + row * 2) % 5];
      R(c, cx, sy - 18, 7.5, 16, col);
      R(c, cx + 0.5, sy - 19.5, 6.5, 2, '#cfd6de'); // aluminum can lid
      R(c, cx, sy - 12, 7.5, 4, 'rgba(255,255,255,0.45)'); // drink label band
      E(c, cx + 3.8, sy + 2.5, 1.8, 1.2, i === 1 && row === 0 ? '#e85a4a' : '#4a6484'); // push button dot
    }
    R(c, x - 27, sy - 1.5, 50, 2, '#7d92a8'); // shelf bar
  }
  // Coin/card reader panel on lower-right + recessed pickup chute at bottom
  RR(c, x + 8, GY - 58, 16, 22, 2, '#1b243d');
  R(c, x + 11, GY - 55, 10, 4, '#4e6288'); // card tap / bill slot
  R(c, x + 14, GY - 48, 3, 5, '#0f1424'); // coin slot
  RR(c, x - 28, GY - 54, 32, 20, 2, '#151c30'); // recessed dispense bay
  R(c, x - 26, GY - 52, 28, 5, '#0b101e'); // inner shadow
  R(c, x - 25, GY - 42, 26, 2, '#2d3a5c'); // push flap lip
};

// ---------- segment backdrops (between the horizon and the walkway), drawn before the near layer ----------
// horizontal band whose two ends fade out over fw px, so scenery doesn't stop with a hard edge at a segment boundary
function bandFade(c, a, b, y, h, fill, fw = 240) {
  fw = Math.min(fw, (b - a) / 2); const n = 12, sw = fw / n;
  c.fillStyle = fill;
  for (let i = 0; i < n; i++) { c.globalAlpha = (i + 0.5) / n; c.fillRect(a + i * sw, y, sw + 0.5, h); c.fillRect(b - (i + 1) * sw - 0.5, y, sw + 0.5, h); }
  c.globalAlpha = 1; c.fillRect(a + fw, y, b - a - 2 * fw, h);
}
// 0 at a segment's ends, 1 inside: hills and ridges sink to the baseline near the boundaries
const edgeK = (s, u, fw = 500) => smooth(clamp((u - s.x0) / fw, 0, 1)) * smooth(clamp((s.x1 - u) / fw, 0, 1));
// Lights queued here are drawn right away, so they stay behind the buildings (car headlights, crane lamps...).
function drawSegmentBacks(c, cam, st, P) {
  const saved = Lights.list; Lights.list = [];
  if (AREA.ground) AREA.ground(c, cam, st, P);
  for (const s of SEGMENTS) { if (!s.back) continue; const cs = s.x0 - scr(s.x0, cam); if (s.x1 - cs > -200 && s.x0 - cs < W + 200) SEG_BACK[s.back](c, s, cs, st, P); }
  if (AREA.overlay) AREA.overlay(c, cam, st, P);
  Lights.draw(c, P.lights); Lights.list = saved;
}
