'use strict';
// Keyboard + gamepad. The Gamepad API has no button events, so pads are read once per frame inside the game loop.
// state: x, y (held axes), run, and one-frame edges: act, punch, cancel, menu, up, down, left, right,
// tab (-1/+1: menu tabs), tabTo (direct tab index from number keys), sort, car, phone.

const Input = (() => {
  const keys = new Set(), hit = new Set();
  const BLOCK = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'];
  const typing = e => /^(INPUT|TEXTAREA)$/.test(e.target && e.target.tagName || ''); // name / save-code fields (intro.js)
  addEventListener('keydown', e => { if (typing(e)) return; if (!keys.has(e.code)) hit.add(e.code); keys.add(e.code); if (BLOCK.includes(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  // mouse + touch, in canvas coordinates (the canvas is scaled to the window): hover for the map, clicks & wheel/swipe for menus/CYOA
  const mouse = { x: -1, y: -1, on: false, down: false };
  let clickQ = false, wheelQ = 0, lastTouchTime = 0;
  const toCanvasXY = (clientX, clientY) => {
    const cv = document.getElementById('game'); if (!cv) return;
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    const xf = (typeof UI_XFORM !== 'undefined' && UI_XFORM && UI_XFORM.sc > 0) ? UI_XFORM : null;
    if (xf) {
      mouse.x = (clientX - r.left - xf.tx) / xf.sc;
      mouse.y = (clientY - r.top - xf.ty) / xf.sc;
    } else {
      mouse.x = (clientX - r.left) * W / r.width;
      mouse.y = (clientY - r.top) * H / r.height;
    }
    mouse.on = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= W && mouse.y <= H;
  };
  const toCanvas = e => toCanvasXY(e.clientX, e.clientY);
  addEventListener('mousemove', e => { if (performance.now() - lastTouchTime < 500) return; toCanvas(e); });
  addEventListener('mousedown', e => { if (performance.now() - lastTouchTime < 500) return; if (e.button === 0) { toCanvas(e); clickQ = true; mouse.down = true; } });
  addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
  addEventListener('mouseleave', () => { mouse.on = false; mouse.down = false; });
  addEventListener('wheel', e => { if (typing(e)) return; wheelQ += e.deltaY; }, { passive: true });

  // Direct canvas touch: 2-finger pinch-to-zoom & pan, 1-finger tap, pan (when zoomed), & vertical swipe-scroll
  let cTouch = null, pinching = false;
  const onStageTarget = e => e.target && (e.target.id === 'game' || e.target.id === 'game-stage');
  const isScrollableUI = () => {
    if (typeof G === 'undefined' || !G.ui) return false;
    const k = G.ui.kind;
    if (k === 'cyoa' || k === 'phone' || k === 'shop' || k === 'buy') return true;
    if (k === 'menu' && (G.ui.tab === 2 || G.ui.tab === 3 || G.ui.tab === 4)) return true;
    return false;
  };
  const stageTouches = e => Array.from(e.touches).filter(t => t.target && (t.target.id === 'game' || t.target.id === 'game-stage'));
  addEventListener('touchstart', e => {
    lastTouchTime = performance.now();
    const st = stageTouches(e);
    if (st.length >= 2 && typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive()) {
      cTouch = null; mouse.down = false; pinching = true;
      const a = st[0], b = st[1];
      TouchUI.beginPinch(Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      return;
    }
    if (!onStageTarget(e) || e.changedTouches.length === 0 || pinching) return;
    const t = e.changedTouches[0];
    toCanvasXY(t.clientX, t.clientY);
    mouse.down = true;
    cTouch = { id: t.identifier, sx: t.clientX, sy: t.clientY, lx: t.clientX, ly: t.clientY, moved: false, t0: lastTouchTime };
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (pinching) {
      const st = stageTouches(e);
      if (st.length >= 2 && typeof TouchUI !== 'undefined') {
        const a = st[0], b = st[1];
        TouchUI.movePinch(Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      }
      return;
    }
    if (!cTouch) return;
    for (const t of e.changedTouches) {
      if (t.identifier !== cTouch.id) continue;
      const dx = t.clientX - cTouch.sx, dy = t.clientY - cTouch.sy;
      if (Math.hypot(dx, dy) > 10) cTouch.moved = true;
      const stepX = t.clientX - cTouch.lx, stepY = t.clientY - cTouch.ly;
      cTouch.lx = t.clientX; cTouch.ly = t.clientY;
      if (cTouch.moved) {
        const uiZoomed = typeof TouchUI !== 'undefined' && TouchUI.getUiZoom && TouchUI.getUiZoom() > 1.02;
        if (uiZoomed) {
          const remY = TouchUI.panBy(stepX, stepY);
          if (isScrollableUI() && Math.abs(remY) > 0.1) wheelQ += (-remY) * 1.45;
        } else {
          wheelQ += (-stepY) * 1.45;
        }
      }
      toCanvasXY(t.clientX, t.clientY);
    }
  }, { passive: true });
  addEventListener('touchend', e => {
    lastTouchTime = performance.now();
    if (pinching) {
      if (stageTouches(e).length < 2) {
        pinching = false;
        if (typeof TouchUI !== 'undefined') TouchUI.endPinch();
      }
      return;
    }
    if (!cTouch) return;
    for (const t of e.changedTouches) {
      if (t.identifier !== cTouch.id) continue;
      toCanvasXY(t.clientX, t.clientY);
      if (!cTouch.moved && lastTouchTime - cTouch.t0 < 420) clickQ = true;
      mouse.down = false;
      cTouch = null;
    }
  }, { passive: true });
  addEventListener('touchcancel', () => {
    mouse.down = false; cTouch = null;
    if (pinching) { pinching = false; if (typeof TouchUI !== 'undefined') TouchUI.endPinch(); }
  });

  // Virtual touchpad state injected by touch.js
  const virt = { x: 0, y: 0, run: false };
  const virtEdges = {};
  let padPrev = {}, axPrev = { x: 0, y: 0 };
  let lastTapDir = 0, lastTapAt = 0;
  const s = { x: 0, y: 0, run: false, act: false, punch: false, dodge: false, cancel: false, menu: false, up: false, down: false, left: false, right: false, pad: false, drop: false, auto: false, dblDir: 0, wait: false, speed: false };
  let demo = null, queued = [];
  const anyKey = (...c) => c.some(k => keys.has(k)), anyHit = (...c) => c.some(k => hit.has(k));

  function update() {
    let x = 0, y = 0;
    if (anyKey('ArrowLeft', 'KeyA')) x -= 1; if (anyKey('ArrowRight', 'KeyD')) x += 1;
    if (anyKey('ArrowUp', 'KeyW')) y -= 1; if (anyKey('ArrowDown', 'KeyS')) y += 1;
    let run = anyKey('ShiftLeft', 'ShiftRight');
    let act = anyHit('KeyE', 'Space', 'Enter'), punch = anyHit('KeyF', 'KeyJ'), dodge = anyHit('KeyV', 'KeyK', 'KeyZ');
    let cancel = anyHit('Escape', 'Backspace', 'KeyQ'), menu = anyHit('Tab', 'KeyI', 'Escape');
    let tab = anyHit('BracketLeft', 'PageUp') ? -1 : anyHit('BracketRight', 'PageDown') ? 1 : 0, tabTo = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].findIndex(k => hit.has(k)), sort = anyHit('KeyR'), car = anyHit('KeyC'), phone = anyHit('KeyP'), drop = anyHit('KeyX', 'Delete');
    let auto = anyHit('KeyG'), wait = anyHit('KeyT'), speed = anyHit('KeyB');
    let up = anyHit('ArrowUp', 'KeyW'), down = anyHit('ArrowDown', 'KeyS'), left = anyHit('ArrowLeft', 'KeyA'), right = anyHit('ArrowRight', 'KeyD');
    let dblDir = 0;
    if (left || right) {
      const dNow = right ? 1 : -1, tNow = performance.now();
      if (dNow === lastTapDir && tNow - lastTapAt < 260) { dblDir = dNow; lastTapDir = 0; lastTapAt = 0; }
      else { lastTapDir = dNow; lastTapAt = tNow; }
    }
    if (x || y || run || act || punch || cancel || menu) s.pad = false;

    // Merge virtual touchpad axes & one-frame taps
    if (Math.abs(virt.x) > 0.05) x = virt.x;
    if (Math.abs(virt.y) > 0.05) y = virt.y;
    if (virt.run) run = true;
    if (virtEdges.act) act = true;
    if (virtEdges.punch) punch = true;
    if (virtEdges.dodge) dodge = true;
    if (virtEdges.cancel) cancel = true;
    if (virtEdges.menu) menu = true;
    if (virtEdges.car) car = true;
    if (virtEdges.phone) phone = true;
    if (virtEdges.auto) auto = true;
    if (virtEdges.wait) wait = true;
    if (virtEdges.speed) speed = true;
    if (virtEdges.up) up = true;
    if (virtEdges.down) down = true;
    if (virtEdges.left) left = true;
    if (virtEdges.right) right = true;
    for (const k in virtEdges) delete virtEdges[k];

    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const b = i => (p.buttons[i] ? p.buttons[i].pressed || p.buttons[i].value > 0.5 : false);
      const edge = i => b(i) && !padPrev[p.index + ':' + i];
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      let px = Math.abs(ax) > 0.25 ? ax : 0, py = Math.abs(ay) > 0.35 ? ay : 0;
      if (b(14)) px = -1; if (b(15)) px = 1; if (b(12)) py = -1; if (b(13)) py = 1;
      const sx = Math.sign(Math.round(px)), sy = Math.sign(Math.round(py));
      if (sx && sx !== axPrev.x) { if (sx < 0) left = true; else right = true; }
      if (sy && sy !== axPrev.y) { if (sy < 0) up = true; else down = true; }
      axPrev = { x: sx, y: sy };
      if (edge(8)) car = true; // View / Back
      if (edge(6)) phone = true; // LT
      if (edge(4)) tab = -1; if (edge(5)) tab = 1; if (edge(2)) sort = true; // LB / RB / X
      const prun = b(1) || b(7), pact = edge(0), ppunch = edge(2), pcancel = edge(1), pmenu = edge(9) || edge(3);
      if (px || py || prun || pact || ppunch || pmenu) s.pad = true;
      if (px) x = px; if (py) y = py;
      run = run || prun; act = act || pact; punch = punch || ppunch; cancel = cancel || pcancel; menu = menu || pmenu;
      for (let i = 0; i < p.buttons.length; i++) padPrev[p.index + ':' + i] = b(i);
    }
    if (demo) { x = demo.x || 0; y = demo.y || 0; run = !!demo.run; }
    const out = { x: clamp(x, -1, 1), y: clamp(y, -1, 1), run, act, punch, dodge, cancel, menu, up, down, left, right, tab, tabTo, sort, car, phone, drop, auto, dblDir, wait, speed, click: clickQ, wheel: wheelQ }; clickQ = false; wheelQ = 0;
    if (queued.length) { const q = queued.shift() || {}; for (const k in q) out[k] = q[k]; }
    Object.assign(s, out);
    hit.clear();
  }
  // tests: push one-frame inputs, e.g. Input.push({act: true})
  return {
    state: s, mouse, update,
    setDemo(d) { demo = d; },
    push(q) { queued.push(q); },
    setVirt(ax, ay, run) { virt.x = ax; virt.y = ay; if (run !== undefined) virt.run = !!run; },
    setVirtRun(run) { virt.run = !!run; },
    tapVirt(name) { virtEdges[name] = true; },
  };
})();
