'use strict';
// Shared constants, colour math (OKLab) and small drawing helpers. Logical screen is 1280x720.
// Every helper takes the target context first so the same code draws on screen or into caches.

const W = 1280, H = 720;
const FONT = '"Noto Sans CJK KR","Noto Sans KR","Malgun Gothic",sans-serif';
const GY = 534;                      // horizon = where the ground starts (B9)
const WALK_MIN = 574, WALK_MAX = 652; // vertical band the player can move in

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

// cheap integer hash -> [0,1), for per-window decisions that must not allocate
function hash01(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- colour ----
function hx(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const toHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function rgba(c, a) { const v = hx(c); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; }
const s2l = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const l2s = c => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(c, 0), 1 / 2.4) - 0.055);
function toOk(hex) {
  const [r, g, b] = hx(hex).map(s2l);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromOk([L, a, b]) {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return toHex([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(l2s));
}
const OKC = new Map();
const okOf = c => { let v = OKC.get(c); if (!v) { v = toOk(c); OKC.set(c, v); } return v; };
function okMix(c1, c2, t) { if (t <= 0) return c1; if (t >= 1) return c2; const A = okOf(c1), B = okOf(c2); return fromOk(A.map((v, i) => v + (B[i] - v) * t)); }
// expand key stops into many OKLab-interpolated stops so the canvas' sRGB lerp never shows
const OKS = new Map();
function okStops(stops, n = 32) {
  const key = n + ':' + stops.join(';');
  let out = OKS.get(key); if (out) return out;
  if (OKS.size > 400) OKS.clear();
  out = []; OKS.set(key, out);
  for (let i = 0; i <= n; i++) {
    const t = i / n; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const [t0, c0] = stops[k], [t1, c1] = stops[k + 1];
    out.push([t, okMix(c0, c1, t1 === t0 ? 0 : clamp((t - t0) / (t1 - t0), 0, 1))]);
  }
  return out;
}

// ---- drawing ----
function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, col] of stops) g.addColorStop(o, col); return g; }
const vg = (c, y0, y1, stops) => lin(c, 0, y0, 0, y1, stops);
function R(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function RR(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }
function E(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function PG(c, pts, fill) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = fill; c.fill(); }
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function T(c, s, x, y, size, fill, weight = 500, align = 'center', base = 'middle') { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = base; c.fillStyle = fill; c.fillText(s, x, y); }
function mountains(c, y, fill, seed, amp, width) {
  const r = rng(seed); c.fillStyle = fill; c.beginPath(); c.moveTo(-10, y);
  const peaks = []; for (let i = 0; i < Math.ceil(width / 900); i++) peaks.push([(i * 900 + 200 + r() * 500) / width, amp * (0.55 + r() * 0.45)]);
  for (let x = -10; x <= width + 10; x += 8) {
    let h = 4;
    for (const [px, ph] of peaks) { const d = (x / width - px) * width / 1280; h = Math.max(h, ph * Math.exp(-Math.pow(d / 0.11, 2)) + ph * 0.25 * Math.exp(-Math.pow(d / 0.3, 2))); }
    c.lineTo(x, y - h);
  }
  c.lineTo(width + 10, y); c.closePath(); c.fill();
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
