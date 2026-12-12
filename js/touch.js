'use strict';
// ================= Dedicated Mobile Layout, Native HUD, Auto-Framed Modals & Smooth World Zoom (touch.js) =================
// - Native Mobile Status Bar (#m-hud): crisp native typography for clock/location/money/HP/stamina/stress/quests (zero tiny PC HUD clutter!)
// - Portrait mobile: Native HUD header + generous responsive game stage + matte handheld controller deck (5-slot quickbar + joystick + buttons)
// - Landscape mobile: Translucent corner HUD + unified top utility/zoom bar + fullscreen stage + bottom-center 5-slot quickbar + thumb controls
// - Gameplay zoom: True 60fps in-canvas World Camera Zoom (1.0x~1.8x) with ZERO wobble and ZERO HUD clipping!
// - Modal auto-framing: Menu / Phone / Shop / Choice / Minigame / Slot / Salon / Dialog automatically scale & center to fill the mobile stage!
// - Desktop: completely hidden unless user enables "항상 켜기" in Tab -> 설정 or passes ?mobile=1

const TouchUI = (() => {
  const hasCoarse = () =>
    (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) ||
    ('ontouchstart' in window && (navigator.maxTouchPoints || 0) > 0);
  let seenTouch = false;
  let active = false;
  let portrait = false;
  let runOn = false;
  let stickPid = null;
  let stickOrigin = { x: 0, y: 0, r: 44 };

  // Separate World Camera Zoom (gameplay, rendered inside main.js at 60fps, zero HUD clipping)
  // vs Optional Modal Inspect Zoom (uiZoom, always starts 1.0x on every modal and auto-resets on close!)
  const WZ_MIN = 1.0, WZ_MAX = 1.8, WZ_STEPS = [1.0, 1.3, 1.6, 1.8];
  const UZ_MIN = 1.0, UZ_MAX = 2.2, UZ_STEPS = [1.0, 1.35, 1.75, 2.2];
  let worldZoom = clamp(Number((typeof GFX !== 'undefined' && GFX.mobileZoom) || 1.0), WZ_MIN, WZ_MAX);
  let uiZoom = 1.0, uiPanX = 0, uiPanY = 0;
  let baseW = 0, baseH = 0, stageW = 0, stageH = 0, curCssScale = 1.0;
  let pinchState = null, resTimer = null, lastResBucket = 0, lastModalSig = '';

  const stageEl = document.getElementById('game-stage');
  const cvEl = document.getElementById('game');

  // 1) Native Mobile Top Status Bar (#m-hud) mounted BEFORE #game-stage
  const hudEl = document.createElement('div');
  hudEl.id = 'm-hud';
  hudEl.innerHTML = `
    <div class="mh-top">
      <div class="mh-left">
        <div class="mh-lrow">
          <span class="mh-clock" id="mh-clock">☀ 12:00</span>
          <span class="mh-day" id="mh-day">1일차</span>
        </div>
        <button type="button" class="mh-loc" id="mh-loc">초아동</button>
      </div>
      <div class="mh-rbox">
        <div class="mh-money" id="mh-money">₩ 0</div>
        <div class="mh-bars">
          <div class="mh-bar">
            <div class="mh-blbl"><span>체력</span><b id="mh-hp-v">100</b></div>
            <div class="mh-track"><div class="mh-fill" id="mh-hp-f" style="width:100%;background:#6ec898"></div></div>
          </div>
          <div class="mh-bar">
            <div class="mh-blbl"><span>스태</span><b id="mh-sta-v">100</b></div>
            <div class="mh-track"><div class="mh-fill" id="mh-sta-f" style="width:100%;background:#f0be58"></div></div>
          </div>
          <div class="mh-bar">
            <div class="mh-blbl"><span>스트</span><b id="mh-str-v">0</b></div>
            <div class="mh-track"><div class="mh-fill" id="mh-str-f" style="width:0%;background:#a892e8"></div></div>
          </div>
        </div>
      </div>
    </div>
    <div class="mh-sub" id="mh-sub"></div>
  `;
  if (stageEl && stageEl.parentNode) stageEl.parentNode.insertBefore(hudEl, stageEl);
  else document.body.prepend(hudEl);

  // 2) Touch Controls Root (#touch-ui)
  const root = document.createElement('div');
  root.id = 'touch-ui';
  root.innerHTML = `
    <div class="t-top" id="t-top">
      <button type="button" class="t-btn t-pill" id="t-menu">메뉴</button>
      <button type="button" class="t-btn t-pill" id="t-phone">폰</button>
      <button type="button" class="t-btn t-pill t-hide" id="t-car">탈것</button>
      <button type="button" class="t-btn t-pill close-btn t-hide" id="t-close">✕ 닫기</button>
      <div class="t-zoom" id="t-zoom" aria-label="화면 확대/축소">
        <button type="button" class="t-btn t-zbtn" id="t-zout">−</button>
        <button type="button" class="t-btn t-zbtn t-zval" id="t-zval">1.0×</button>
        <button type="button" class="t-btn t-zbtn" id="t-zin">+</button>
      </div>
    </div>
    <div class="t-zhint" id="t-zhint">두 손가락으로 확대·축소 · 확대 시 드래그로 이동</div>
    <div class="t-quick" id="t-quick">
      <button type="button" class="t-btn t-qbtn" data-q="0"><span class="k">1</span><span class="lbl">-</span></button>
      <button type="button" class="t-btn t-qbtn" data-q="1"><span class="k">2</span><span class="lbl">-</span></button>
      <button type="button" class="t-btn t-qbtn" data-q="2"><span class="k">3</span><span class="lbl">-</span></button>
      <button type="button" class="t-btn t-qbtn" data-q="3"><span class="k">4</span><span class="lbl">-</span></button>
      <button type="button" class="t-btn t-qbtn" data-q="4"><span class="k">5</span><span class="lbl">-</span></button>
    </div>
    <div class="t-play" id="t-play">
      <div class="t-left">
        <div class="t-stick" id="t-stick"><div class="t-knob" id="t-knob"></div></div>
        <button type="button" class="t-btn t-run" id="t-run"><span class="k">SHIFT</span><span>달리기</span></button>
      </div>
      <div class="t-right">
        <button type="button" class="t-btn t-atk" id="t-atk"><span class="k">F</span><span class="lbl">공격</span></button>
        <button type="button" class="t-btn t-ddg" id="t-ddg"><span class="k">V</span><span class="lbl">회피</span></button>
        <button type="button" class="t-btn t-act" id="t-act"><span class="k">E</span><span class="lbl" id="t-act-lbl">상호작용</span></button>
      </div>
    </div>
    <div class="t-special t-hide" id="t-special">
      <button type="button" class="t-btn t-big ready" id="t-sp-act">⚡ 실행 / 확인</button>
      <button type="button" class="t-btn t-big close-btn t-hide" id="t-sp-cancel">그만두기</button>
    </div>
    <div class="t-nav" id="t-nav">
      <div class="t-dpad">
        <div></div><button type="button" class="t-btn" data-tap="up">▲</button><div></div>
        <button type="button" class="t-btn" data-tap="left">◀</button><div></div><button type="button" class="t-btn" data-tap="right">▶</button>
        <div></div><button type="button" class="t-btn" data-tap="down">▼</button><div></div>
      </div>
      <div class="t-nav-act">
        <button type="button" class="t-btn ready" data-tap="act">확인 · 선택</button>
        <button type="button" class="t-btn close-btn" data-tap="cancel">뒤로 · 닫기</button>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const $ = id => document.getElementById(id);
  const elClock = $('mh-clock'), elDay = $('mh-day'), elLoc = $('mh-loc'), elMoney = $('mh-money');
  const elHpV = $('mh-hp-v'), elHpF = $('mh-hp-f'), elStaV = $('mh-sta-v'), elStaF = $('mh-sta-f'), elStrV = $('mh-str-v'), elStrF = $('mh-str-f'), elSub = $('mh-sub');
  const elTop = $('t-top'), elQuick = $('t-quick'), elPlay = $('t-play'), elSpecial = $('t-special'), elNav = $('t-nav');
  const qBtns = Array.from(elQuick.querySelectorAll('[data-q]'));
  const elStick = $('t-stick'), elKnob = $('t-knob'), elRun = $('t-run');
  const elAct = $('t-act'), elActLbl = $('t-act-lbl'), elAtk = $('t-atk'), elDdg = $('t-ddg');
  const elMenu = $('t-menu'), elPhone = $('t-phone'), elCar = $('t-car'), elClose = $('t-close');
  const elSpAct = $('t-sp-act'), elSpCancel = $('t-sp-cancel');
  const elZoom = $('t-zoom'), elZOut = $('t-zout'), elZVal = $('t-zval'), elZIn = $('t-zin'), elZHint = $('t-zhint');

  function bindTap(el, fn) {
    const down = e => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('down');
      fn();
    };
    const up = () => el.classList.remove('down');
    el.addEventListener('pointerdown', down, { passive: false });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  bindTap(elLoc, () => {
    if (typeof G !== 'undefined' && !G.ui && !G.transit && typeof openMenu === 'function') openMenu(3); // tap location chip -> open Map!
  });
  bindTap(elAct, () => Input.tapVirt('act'));
  bindTap(elAtk, () => Input.tapVirt('punch'));
  bindTap(elDdg, () => Input.tapVirt('dodge'));
  bindTap(elMenu, () => Input.tapVirt('menu'));
  bindTap(elPhone, () => Input.tapVirt('phone'));
  bindTap(elCar, () => Input.tapVirt('car'));
  bindTap(elClose, () => Input.tapVirt('cancel'));
  bindTap(elSpAct, () => Input.tapVirt('act'));
  bindTap(elSpCancel, () => Input.tapVirt('cancel'));
  bindTap(elZOut, () => stepZoom(-1));
  bindTap(elZIn, () => stepZoom(1));
  bindTap(elZVal, () => {
    if (isModalActive()) {
      setUiZoom(uiZoom > 1.02 ? 1.0 : 1.4);
    } else {
      setWorldZoom(worldZoom > 1.02 ? 1.0 : 1.3);
    }
  });
  bindTap(elRun, () => {
    runOn = !runOn;
    elRun.classList.toggle('on', runOn);
    Input.setVirtRun(runOn);
  });
  for (const b of elNav.querySelectorAll('[data-tap]')) {
    const cmd = b.getAttribute('data-tap');
    bindTap(b, () => Input.tapVirt(cmd));
  }
  for (const b of qBtns) {
    const qi = Number(b.getAttribute('data-q'));
    bindTap(b, () => { if (typeof useQuick === 'function') useQuick(qi); });
  }

  // Virtual Analog Joystick (multi-touch safe via pointerId)
  function updateStick(clientX, clientY) {
    const dx = clientX - stickOrigin.x;
    const dy = clientY - stickOrigin.y;
    const r = stickOrigin.r;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, r);
    const ang = Math.atan2(dy, dx);
    const kx = dist > 0.5 ? Math.cos(ang) * clamped : 0;
    const ky = dist > 0.5 ? Math.sin(ang) * clamped : 0;
    elKnob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;
    const norm = clamped / r;
    if (norm < 0.16) {
      Input.setVirt(0, 0);
    } else {
      const scaled = (norm - 0.16) / 0.84;
      Input.setVirt(Math.cos(ang) * scaled, Math.sin(ang) * scaled);
    }
  }
  function resetStick() {
    stickPid = null;
    elStick.classList.remove('active');
    elKnob.style.transform = 'translate3d(0, 0, 0)';
    Input.setVirt(0, 0);
  }
  elStick.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (stickPid !== null) return;
    stickPid = e.pointerId;
    try { elStick.setPointerCapture(stickPid); } catch (_) {}
    const rect = elStick.getBoundingClientRect();
    stickOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, r: rect.width * 0.37 };
    elStick.classList.add('active');
    updateStick(e.clientX, e.clientY);
  }, { passive: false });
  elStick.addEventListener('pointermove', e => {
    if (e.pointerId !== stickPid) return;
    e.preventDefault();
    updateStick(e.clientX, e.clientY);
  }, { passive: false });
  elStick.addEventListener('pointerup', e => { if (e.pointerId === stickPid) resetStick(); });
  elStick.addEventListener('pointercancel', e => { if (e.pointerId === stickPid) resetStick(); });
  addEventListener('blur', resetStick);

  // Is a UI modal currently open?
  function isModalActive() {
    return typeof G !== 'undefined' && !!G.ui;
  }

  // Exact logical bounding box { x, y, w, h } inside 1280x720 for each UI modal so mobile auto-frames it cleanly!
  function getModalFrame(U) {
    if (!U) return null;
    const k = U.kind;
    if (k === 'phone') return { x: 930, y: 132, w: 336, h: 520 };
    if (k === 'menu') return { x: 206, y: 94, w: 868, h: 520 };
    if (k === 'mini') return { x: 326, y: 136, w: 628, h: 388 };
    if (k === 'slot') return { x: 306, y: 112, w: 668, h: 496 };
    if (k === 'salon') return { x: 256, y: 138, w: 768, h: 444 };
    if (k === 'shop') {
      const canSell = !U.eat;
      const sellMode = U.mode === 'sell';
      const allowMil = !!(U.allowMil || (typeof SHOPS !== 'undefined' && SHOPS.guns && U.title === SHOPS.guns.title));
      const n = sellMode && typeof sellableBagSlots === 'function' ? sellableBagSlots(allowMil).length : (U.items ? U.items.length : 1);
      const vis = Math.max(1, Math.min(8, n));
      const h = 74 + (canSell && !U.sellOnly ? 34 : 0) + vis * 50 + 58;
      return { x: W - 24 - 446 - 10, y: 122, w: 466, h: clamp(h + 20, 230, 566) };
    }
    if (k === 'choice') {
      const hasP = typeof Portraits !== 'undefined' && !!Portraits.get(U, G.inside);
      const vis = hasP ? Math.min(7, U.opts.length) : U.opts.length;
      const h = 132 + vis * 54;
      if (hasP) {
        const wTot = 540 + 280;
        const x0 = W - 64 - wTot;
        const y0 = Math.max(70, H - 58 - h - 42);
        return { x: x0 - 12, y: y0, w: wTot + 24, h: Math.min(H - y0 - 20, h + 64) };
      }
      return { x: W - 24 - 456 - 12, y: 128, w: 480, h: Math.min(564, h + 24) };
    }
    if (k === 'dialog') {
      const hasP = typeof Portraits !== 'undefined' && !!Portraits.get(U, G.inside);
      if (hasP) return { x: 48, y: 140, w: W - 96, h: H - 172 };
      return { x: 144, y: H - 304, w: W - 288, h: 272 };
    }
    return { x: 0, y: 0, w: W, h: H }; // title / prologue / cyoa
  }

  function scheduleCrispResize() {
    const b = curCssScale < 1.12 ? 0 : curCssScale < 1.65 ? 1 : 2;
    if (b === lastResBucket) return;
    lastResBucket = b;
    clearTimeout(resTimer);
    resTimer = setTimeout(() => { if (typeof resize === 'function') resize(); }, 140);
  }

  function applyZoomLayout(bw, bh) {
    if (bw) baseW = bw;
    if (bh) baseH = bh;
    if (!baseW || !baseH) {
      baseW = parseFloat(cvEl.style.width) || innerWidth;
      baseH = parseFloat(cvEl.style.height) || innerHeight;
    }
    if (!active) {
      curCssScale = 1.0;
      document.body.classList.remove('mobile-modal');
      if (stageEl) stageEl.style.removeProperty('--stage-h');
      cvEl.style.transform = '';
      return;
    }
    const U = typeof G !== 'undefined' ? G.ui : null;
    const inModal = !!U;
    const inIntro = inModal && (U.kind === 'title' || U.kind === 'prologue' || U.kind === 'cyoa');
    document.body.classList.toggle('mobile-modal', inModal && !inIntro);

    if (portrait) {
      const hudH = hudEl.classList.contains('t-hide') ? 0 : (hudEl.offsetHeight || 66);
      const deckMin = inIntro ? 74 : inModal ? 228 : 284;
      const maxH = inIntro ? Math.max(240, innerHeight - deckMin) : Math.max(240, Math.min(Math.round(innerHeight * (inModal ? 0.57 : 0.49)), innerHeight - hudH - deckMin));
      stageH = Math.round(maxH);
      stageW = innerWidth;
      if (stageEl) stageEl.style.setProperty('--stage-h', stageH + 'px');
    } else {
      stageW = innerWidth;
      stageH = innerHeight;
      if (stageEl) stageEl.style.removeProperty('--stage-h');
    }

    const baseScale = baseW / W;
    if (!inModal) {
      // GAMEPLAY: Cleanly cover the responsive stage centered on W/2 (ZERO pan wobble, ZERO black bars, ZERO HUD clipping!)
      const coverScale = portrait
        ? Math.max(1.0, stageH / Math.max(1, baseH))
        : Math.min(1.22, Math.max(stageW / Math.max(1, baseW), stageH / Math.max(1, baseH)));
      curCssScale = coverScale;
      cvEl.style.transform = Math.abs(coverScale - 1) > 0.005 ? `scale(${coverScale.toFixed(3)})` : '';
      updateZoomReadout(worldZoom, WZ_MIN, WZ_MAX);
    } else {
      // MODAL: Auto-frame the active UI panel so Phone/Shop/Menu/Mini/Choice/Dialog fill the mobile stage cleanly!
      const fr = getModalFrame(U) || { x: 0, y: 0, w: W, h: H };
      const topPad = !portrait && !inIntro ? 48 : 0;
      const availW = Math.max(120, stageW - 8);
      const availH = Math.max(120, stageH - topPad - 8);
      const frCssW = fr.w * baseScale, frCssH = fr.h * baseScale;
      const fitScale = Math.min(availW / Math.max(1, frCssW), availH / Math.max(1, frCssH));
      const z = clamp(uiZoom, UZ_MIN, UZ_MAX);
      uiZoom = z;
      const totalScale = fitScale * z;
      curCssScale = totalScale;
      const fcx = fr.x + fr.w / 2, fcy = fr.y + fr.h / 2;
      const basePanX = (W / 2 - fcx) * baseScale * totalScale;
      const basePanY = (H / 2 - fcy) * baseScale * totalScale;
      const maxUserX = Math.max(0, (frCssW * totalScale - availW) / 2);
      const maxUserY = Math.max(0, (frCssH * totalScale - availH) / 2);
      uiPanX = clamp(uiPanX, -maxUserX, maxUserX);
      uiPanY = clamp(uiPanY, -maxUserY, maxUserY);
      if (z <= 1.005) { uiPanX = 0; uiPanY = 0; }
      const tx = basePanX + uiPanX;
      const ty = basePanY + uiPanY;
      cvEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${totalScale.toFixed(3)})`;
      updateZoomReadout(uiZoom, UZ_MIN, UZ_MAX);
    }
    scheduleCrispResize();
  }

  function updateZoomReadout(val, minV, maxV) {
    if (elZVal) elZVal.textContent = val.toFixed(1) + '×';
    if (elZoom) elZoom.classList.toggle('on', val > minV + 0.02);
    if (elZOut) elZOut.classList.toggle('dim', val <= minV + 0.01);
    if (elZIn) elZIn.classList.toggle('dim', val >= maxV - 0.01);
  }

  function setWorldZoom(z) {
    worldZoom = clamp(Number(z) || 1.0, WZ_MIN, WZ_MAX);
    applyZoomLayout();
  }

  function setUiZoom(z) {
    uiZoom = clamp(Number(z) || 1.0, UZ_MIN, UZ_MAX);
    if (uiZoom <= 1.02) { uiPanX = 0; uiPanY = 0; }
    applyZoomLayout();
  }

  function stepZoom(dir) {
    if (isModalActive()) {
      if (dir > 0) setUiZoom(UZ_STEPS.find(v => v > uiZoom + 0.05) ?? UZ_MAX);
      else { let n = UZ_MIN; for (const v of UZ_STEPS) if (v < uiZoom - 0.05) n = v; setUiZoom(n); }
    } else {
      if (dir > 0) setWorldZoom(WZ_STEPS.find(v => v > worldZoom + 0.05) ?? WZ_MAX);
      else { let n = WZ_MIN; for (const v of WZ_STEPS) if (v < worldZoom - 0.05) n = v; setWorldZoom(n); }
    }
  }

  // Pan zoomed modal; returns unconsumed dy so scrollable menus seamlessly overflow into scroll
  function panBy(dx, dy) {
    if (!active || !isModalActive() || uiZoom <= 1.02) return dy;
    const prevY = uiPanY;
    uiPanX += dx;
    uiPanY += dy;
    applyZoomLayout();
    return dy - (uiPanY - prevY);
  }

  function beginPinch(dist, midX, midY) {
    if (!active || !stageEl) return;
    const sr = stageEl.getBoundingClientRect();
    pinchState = {
      modal: isModalActive(),
      dist: Math.max(12, dist),
      ox0: midX - (sr.left + sr.width / 2),
      oy0: midY - (sr.top + sr.height / 2),
      z0: isModalActive() ? uiZoom : worldZoom,
      px0: uiPanX,
      py0: uiPanY,
    };
  }

  function movePinch(dist, midX, midY) {
    if (!pinchState || !stageEl) return;
    const factor = Math.max(12, dist) / pinchState.dist;
    if (!pinchState.modal) {
      // Smooth 60fps World Camera Zoom (no CSS pan wobble!)
      worldZoom = clamp(pinchState.z0 * factor, WZ_MIN, WZ_MAX);
      updateZoomReadout(worldZoom, WZ_MIN, WZ_MAX);
      return;
    }
    const sr = stageEl.getBoundingClientRect();
    const ox1 = midX - (sr.left + sr.width / 2);
    const oy1 = midY - (sr.top + sr.height / 2);
    const nextZ = clamp(pinchState.z0 * factor, UZ_MIN, UZ_MAX);
    const ratio = nextZ / pinchState.z0;
    uiZoom = nextZ;
    uiPanX = ox1 - (pinchState.ox0 - pinchState.px0) * ratio;
    uiPanY = oy1 - (pinchState.oy0 - pinchState.py0) * ratio;
    applyZoomLayout();
  }

  function endPinch() {
    if (!pinchState) return;
    const wasModal = pinchState.modal;
    pinchState = null;
    if (wasModal && uiZoom < 1.06) { uiZoom = 1.0; uiPanX = 0; uiPanY = 0; applyZoomLayout(); }
    else if (!wasModal && worldZoom < 1.05) { worldZoom = 1.0; updateZoomReadout(worldZoom, WZ_MIN, WZ_MAX); }
    scheduleCrispResize();
  }

  function computeMode() {
    const forceQ = typeof Q !== 'undefined' && Q.get('mobile');
    if (forceQ === '1' || forceQ === 'true') return true;
    if (forceQ === '0' || forceQ === 'false') return false;
    const pref = (typeof GFX !== 'undefined' && GFX.touch) || 'auto';
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return hasCoarse() || seenTouch;
  }

  function refreshMode() {
    const nextActive = computeMode();
    const nextPortrait = innerHeight > innerWidth * 1.05;
    const sc = clamp(Number((typeof GFX !== 'undefined' && GFX.touchScale) || 1.0), 0.75, 1.35);
    root.style.setProperty('--t-scale', String(sc));
    const changed = nextActive !== active || nextPortrait !== portrait;
    const turningOn = nextActive && !active;
    active = nextActive;
    portrait = nextPortrait;
    document.body.classList.toggle('mobile-mode', active);
    document.body.classList.toggle('mobile-portrait', active && portrait);
    if (turningOn) {
      worldZoom = clamp(Number((typeof GFX !== 'undefined' && GFX.mobileZoom) || 1.0), WZ_MIN, WZ_MAX);
      uiZoom = 1.0; uiPanX = 0; uiPanY = 0;
    }
    if (!active) { resetStick(); uiZoom = 1.0; uiPanX = 0; uiPanY = 0; applyZoomLayout(); }
    if (changed && typeof resize === 'function') resize();
    else applyZoomLayout();
  }

  addEventListener('touchstart', () => {
    if (!seenTouch) { seenTouch = true; refreshMode(); }
  }, { passive: true, once: false });
  addEventListener('resize', refreshMode);
  addEventListener('orientationchange', () => setTimeout(refreshMode, 120));

  // Build concise single-line sub-status chip for native Mobile HUD (delivery / ammo / rested / active quest / goal)
  function mobileSubText(nowSec) {
    if (typeof G === 'undefined' || G.ui) return '';
    const parts = [];
    const ammoId = typeof Combat !== 'undefined' && Combat.ammoFor && Combat.ammoFor(G.equip.weapon);
    if (ammoId && typeof countItem === 'function') parts.push(`${ITEMS[G.equip.weapon]?.name || '총기'} ${countItem(ammoId)}발`);
    if (G.rider && G.rider.task) {
      const tk = G.rider.task;
      parts.push(tk.stage === 'pickup' ? `배달 픽업: ${tk.fromName}` : `배달: ${tk.to}`);
    } else if (G.quests) {
      if (G.quests.q_plant === 'active') parts.push('의뢰: 원전 경비 제압 → 주제어실 정지');
      else if (G.quests.q_plant === 'sabotaged') parts.push('의뢰: 하얀 치어에게 보고 (₩450만)');
      else if (G.quests.q_intel === 'active') parts.push(countItem('secret_doc') ? '의뢰: 암시장 정보상 전달 (₩550만)' : '의뢰: 7사단 무기고 기밀 탈취');
      else if (G.quests.q_rat === 'active') parts.push(countItem('smuggle_crate') ? '의뢰: 하수구 쥐 수인 화물 전달' : '의뢰: 하수구 펌프실 대장 쥐 처치');
    }
    if (!parts.length && typeof restedInfo === 'function') {
      const ri = restedInfo();
      if (ri.active) parts.push(`${ri.label} XP+${Math.round((ri.xpMul - 1) * 100)}%`);
    }
    if (!parts.length && typeof goalProgressText === 'function') {
      const gt = goalProgressText();
      if (gt) parts.push(gt);
    }
    return parts.join(' · ');
  }

  // Sync context-aware UI visibility, native HUD values & auto-framed modals at ~12Hz (zero DOM thrash!)
  let lastSync = 0, lastActTxt = '', lastStateKey = '', lastHudKey = '';
  function sync(nowSec) {
    if (!active) return;
    if (nowSec - lastSync < 0.08) return;
    lastSync = nowSec;
    if (typeof G === 'undefined') return;

    const uiKind = G.ui ? G.ui.kind : '';
    const inTransit = !!G.transit;
    const inMini = uiKind === 'mini';
    const inTitleOrCyoa = uiKind === 'title' || uiKind === 'prologue' || uiKind === 'cyoa';
    const inModal = !!uiKind && !inMini && !inTitleOrCyoa;
    const showCar = !uiKind && !inTransit && G.cars.length > 0 && !G.inside && !AREA.under && !AREA.noCar;
    const combatReady = !G.inside && !G.driving && (!!G.equip.weapon || ['sewer', 'base', 'mount', 'huntground', 'plant', 'ringarena', 'deepsea', 'prison'].includes(AREA.id));
    const canCancelMini = inMini && G.ui.phase === 'play' && typeof MINI !== 'undefined' && MINI[G.ui.game]?.canCancel?.(G.ui);
    const canSkipTransit = inTransit && G.transit.t >= 1.2;

    // Reset temporary modal zoom cleanly whenever modal opens/closes/changes!
    const modalSig = uiKind ? `${uiKind}|${G.ui.mode || ''}|${G.ui.opts ? G.ui.opts.length : 0}` : '';
    if (modalSig !== lastModalSig) {
      lastModalSig = modalSig;
      uiZoom = 1.0; uiPanX = 0; uiPanY = 0;
      applyZoomLayout();
    }

    const stateKey = `${uiKind}|${inTransit}|${showCar}|${combatReady}|${!!G.inside}|${!!G.driving}|${!!canCancelMini}|${!!canSkipTransit}|${portrait}`;
    if (stateKey !== lastStateKey) {
      lastStateKey = stateKey;
      // Native Mobile HUD visibility: always shown in portrait gameplay/modals (except title/cyoa); in landscape shown during gameplay only so modals have full clean view!
      const hideHud = inTitleOrCyoa || (!portrait && !!uiKind);
      hudEl.classList.toggle('t-hide', hideHud);

      // Top utility bar
      elMenu.classList.toggle('t-hide', !!uiKind || inTransit);
      elPhone.classList.toggle('t-hide', (!!uiKind && uiKind !== 'phone') || inTransit);
      elCar.classList.toggle('t-hide', !showCar);
      elCar.textContent = G.driving ? '내리기' : '탈것';
      elClose.classList.toggle('t-hide', !inModal);
      if (elZHint) elZHint.classList.toggle('show', portrait && inTitleOrCyoa);

      // Gameplay joystick + action cluster + 5-slot thumb quickbar (BOTH portrait AND landscape!)
      const showPlay = !uiKind && !inTransit;
      elPlay.classList.toggle('t-hide', !showPlay);
      elQuick.classList.toggle('show', showPlay);
      if (!showPlay && stickPid !== null) resetStick();

      // Attack & Dodge styling
      elAtk.classList.toggle('dim', !!G.inside || !!G.driving);
      elDdg.classList.toggle('dim', !!G.inside || !!G.driving);
      elAtk.classList.toggle('ready', combatReady && !G.inside && !G.driving);

      // Special strip for Minigames or Transit
      const showSpecial = inMini || inTransit;
      elSpecial.classList.toggle('t-hide', !showSpecial);
      if (inMini) {
        elSpAct.textContent = G.ui.phase === 'intro' ? '▶ 시작 / 선택' : G.ui.phase === 'end' ? '계속하기' : '⚡ 타이밍 실행';
        elSpCancel.classList.toggle('t-hide', !(G.ui.phase === 'intro' || canCancelMini));
      } else if (inTransit) {
        elSpAct.textContent = canSkipTransit ? '졸기 (바로 도착)' : '이동 중…';
        elSpAct.classList.toggle('dim', !canSkipTransit);
        elSpCancel.classList.add('t-hide');
      }

      // Portrait-only D-pad nav helper when modal UI is open
      elNav.classList.toggle('show', portrait && inModal);
      elTop.classList.remove('t-hide');
      applyZoomLayout();
    }

    // Update Native Mobile HUD values (diff-guarded)
    if (!hudEl.classList.contains('t-hide')) {
      const h = G.minutes / 60;
      const icon = (h >= 6 && h < 19) ? '☀' : '🌙';
      const clk = `${icon} ${clockStr(G.minutes)}`;
      const day = `${G.day}일차`;
      const loc = (typeof areaLoc === 'function' ? areaLoc(G, player) : '') + (typeof locName === 'function' ? locName(G, player) : '');
      const mon = fmtMoney(G.money);
      const hp = Math.round(G.hp), hpPct = clamp(Math.round((G.hp / Math.max(1, G.hpMax)) * 100), 0, 100);
      const staMax = typeof staMaxOf === 'function' ? staMaxOf() : G.staMax;
      const sta = Math.round(G.sta), staPct = clamp(Math.round((G.sta / Math.max(1, staMax)) * 100), 0, 100);
      const str = Math.round(G.stress), strPct = clamp(str, 0, 100);
      const sub = mobileSubText(nowSec);
      const hudKey = `${clk}|${day}|${loc}|${mon}|${hp}|${sta}|${str}|${sub}`;
      if (hudKey !== lastHudKey) {
        lastHudKey = hudKey;
        elClock.textContent = clk;
        elDay.textContent = day;
        elLoc.textContent = loc;
        elMoney.textContent = mon;
        elHpV.textContent = String(hp);
        elHpF.style.width = hpPct + '%';
        elHpF.style.background = hpPct > 30 ? '#6ec898' : '#e07a7a';
        elStaV.textContent = String(sta);
        elStaF.style.width = staPct + '%';
        elStaF.style.background = G.tired ? '#e07a7a' : '#f0be58';
        elStrV.textContent = String(str);
        elStrF.style.width = strPct + '%';
        elStrF.style.background = str > 50 ? '#e07a7a' : '#a892e8';
        elSub.textContent = sub;
        const wasShow = elSub.classList.contains('show');
        elSub.classList.toggle('show', !!sub);
        if (wasShow !== !!sub && portrait) applyZoomLayout();
      }
    }

    // Dynamic E interact button label + 5-slot thumb quickbar labels (BOTH portrait & landscape!)
    if (!uiKind && !inTransit) {
      const lbl = G.action ? G.action.label : '상호작용';
      if (lbl !== lastActTxt) {
        lastActTxt = lbl;
        elActLbl.textContent = lbl.length > 8 ? lbl.slice(0, 8) + '…' : lbl;
        elAct.classList.toggle('ready', !!G.action);
        elAct.classList.toggle('dim', !G.action);
      }
      elRun.querySelector('span:last-child').textContent = G.driving ? '가속' : (runOn ? '달리기 ON' : '달리기');
      if (typeof ensureQuick === 'function' && typeof ITEMS !== 'undefined') {
        const q = ensureQuick();
        for (let i = 0; i < 5; i++) {
          const id = q[i], it = id && ITEMS[id], btn = qBtns[i];
          const isEq = !!(id && G.equip.weapon === id);
          const cnt = !it ? 0 : it.cat === 'weapon' ? (isEq || countItem(id) > 0 ? 1 : 0) : countItem(id);
          const qlbl = !it ? '-' : it.cat === 'use' ? `${it.name.slice(0, 4)}×${cnt}` : it.name.slice(0, 5);
          const sp = btn.querySelector('.lbl');
          if (sp.textContent !== qlbl) sp.textContent = qlbl;
          btn.classList.toggle('on', isEq);
          btn.classList.toggle('dim', !it || cnt <= 0);
        }
      }
    }
  }

  return {
    isActive: () => active,
    isPortrait: () => active && portrait,
    getWorldZoom: () => active ? worldZoom : 1.0,
    getUiZoom: () => active && isModalActive() ? uiZoom : 1.0,
    getCanvasScaleBoost: () => active ? clamp(curCssScale, 1.0, 1.8) : 1.0,
    setWorldZoom,
    setUiZoom,
    stepZoom,
    panBy,
    beginPinch,
    movePinch,
    endPinch,
    applyZoomLayout,
    refreshMode,
    sync,
  };
})();
TouchUI.refreshMode();
