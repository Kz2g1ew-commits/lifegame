'use strict';
// ================= Dedicated Mobile Layout, Native HUD, Retina Auto-Framed Modals & 60fps World Zoom (touch.js) =================
// - Native Mobile Status Bar (#m-hud): crisp native typography for clock/location/money/HP/stamina/stress/quests (zero overlap even on 667px SE!)
// - Zero CSS canvas scaling: canvas#game always renders 1:1 at #game-stage CSS size × native Retina DPR via ctx.setTransform in main.js!
// - Gameplay zoom: True 60fps in-canvas World Camera Zoom (1.0x~1.8x) with ZERO wobble and ZERO HUD clipping!
// - Modal auto-framing: Menu / Phone / Shop / Choice / Minigame / Slot / Salon / Dialog render crisp at Retina DPR with full-bleed background!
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

  const WZ_MIN = 1.0, WZ_MAX = 1.8, WZ_STEPS = [1.0, 1.3, 1.6, 1.8];
  const UZ_MIN = 1.0, UZ_MAX = 2.2, UZ_STEPS = [1.0, 1.35, 1.75, 2.2];
  let worldZoom = clamp(Number((typeof GFX !== 'undefined' && GFX.mobileZoom) || 1.0), WZ_MIN, WZ_MAX);
  let uiZoom = 1.0, uiPanX = 0, uiPanY = 0;
  let lastStageW = 0, lastStageH = 0, lastModalSig = '';
  let maxPanCssX = 0, maxPanCssY = 0;
  let pinchState = null;

  const stageEl = document.getElementById('game-stage');

  // 1) Native Mobile Top Status Bar (#m-hud) mounted BEFORE #game-stage (starts hidden until gameplay!)
  const hudEl = document.createElement('div');
  hudEl.id = 'm-hud';
  hudEl.className = 't-hide';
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
      <button type="button" class="t-btn t-pill" id="t-speed">1×</button>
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
        <div style="display:flex;gap:6px;">
          <button type="button" class="t-btn t-run" id="t-run"><span class="k">SHIFT</span><span>달리기</span></button>
          <button type="button" class="t-btn t-run" id="t-auto" style="min-width:62px;"><span class="k">G</span><span>자동</span></button>
        </div>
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
  const elStick = $('t-stick'), elKnob = $('t-knob'), elRun = $('t-run'), elAuto = $('t-auto');
  const elAct = $('t-act'), elActLbl = $('t-act-lbl'), elAtk = $('t-atk'), elDdg = $('t-ddg');
  const elMenu = $('t-menu'), elPhone = $('t-phone'), elSpeed = $('t-speed'), elCar = $('t-car'), elClose = $('t-close');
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
    if (typeof G !== 'undefined' && !G.ui && !G.transit && typeof openMenu === 'function') openMenu(3);
  });
  bindTap(elClock, () => {
    if (typeof G !== 'undefined' && !G.ui && !G.transit && typeof openWaitMenu === 'function') openWaitMenu();
  });
  bindTap(elSpeed, () => Input.tapVirt('speed'));
  bindTap(elAuto, () => Input.tapVirt('auto'));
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
    if (isModalActive()) setUiZoom(uiZoom > 1.02 ? 1.0 : 1.4);
    else setWorldZoom(worldZoom > 1.02 ? 1.0 : 1.3);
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

  function isModalActive() {
    return typeof G !== 'undefined' && !!G.ui;
  }

  // Exact logical bounding box { x, y, w, h } inside 1280x720 for each UI modal so main.js auto-frames it at full Retina resolution!
  function getModalFrame(U) {
    if (!U) return { x: 0, y: 0, w: W, h: H };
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
        const tm = typeof TALK_MARGIN !== 'undefined' ? TALK_MARGIN : 100;
        const aw = typeof TALK_ART_WIDTH !== 'undefined' ? TALK_ART_WIDTH : 348;
        const wTot = 540 + aw;
        const x0 = W - tm - wTot;
        const y0 = Math.max(60, H - 58 - h - 54);
        return { x: x0 - 12, y: y0, w: wTot + 24, h: Math.min(H - y0 - 16, h + 74) };
      }
      return { x: W - 24 - 456 - 12, y: 128, w: 480, h: Math.min(564, h + 24) };
    }
    if (k === 'dialog') {
      const hasP = typeof Portraits !== 'undefined' && !!Portraits.get(U, G.inside);
      if (hasP) return { x: 84, y: 132, w: W - 168, h: H - 164 };
      return { x: 144, y: H - 290, w: W - 288, h: 256 };
    }
    if (k === 'title' && portrait) return { x: 64, y: 155, w: 540, h: 455 };
    if (k === 'prologue' && portrait) return { x: 140, y: 140, w: W - 280, h: 460 };
    return { x: 0, y: 0, w: W, h: H }; // title (landscape) / prologue (landscape) / cyoa
  }

  // Compute exact #game-stage CSS size (and update --stage-h in portrait) so canvas#game always matches 1:1 with zero CSS blur!
  function getStageSize() {
    if (!active) return { w: innerWidth, h: innerHeight };
    const U = typeof G !== 'undefined' ? G.ui : null;
    const inModal = !!U;
    const inIntro = inModal && (U.kind === 'title' || U.kind === 'cyoa');
    let sw = innerWidth, sh = innerHeight;
    if (portrait) {
      const hudH = hudEl.classList.contains('t-hide') ? 0 : Math.max(54, hudEl.offsetHeight || 68);
      const compactH = innerHeight <= 760;
      const deckMin = U && U.kind === 'prologue' ? 148 : inIntro ? 68 : inModal ? (compactH ? 210 : 228) : (compactH ? 276 : 310);
      const maxFrac = U && U.kind === 'prologue' ? 0.78 : inIntro ? 0.90 : inModal ? 0.58 : 0.48;
      sh = Math.round(clamp(Math.min(innerHeight * maxFrac, innerHeight - hudH - deckMin), 210, innerHeight - hudH - deckMin));
      if (stageEl) stageEl.style.setProperty('--stage-h', sh + 'px');
    } else {
      if (stageEl) stageEl.style.removeProperty('--stage-h');
    }
    lastStageW = sw; lastStageH = sh;
    return { w: sw, h: sh };
  }

  function ensureStageResize() {
    if (!active) return;
    const prevW = lastStageW, prevH = lastStageH;
    const next = getStageSize();
    if (Math.abs(next.w - prevW) > 2 || Math.abs(next.h - prevH) > 2) {
      if (typeof resize === 'function') resize();
    }
  }

  function updateZoomReadout() {
    const modal = isModalActive();
    const val = modal ? uiZoom : worldZoom;
    const minV = modal ? UZ_MIN : WZ_MIN;
    const maxV = modal ? UZ_MAX : WZ_MAX;
    if (elZVal) elZVal.textContent = val.toFixed(1) + '×';
    if (elZoom) elZoom.classList.toggle('on', val > minV + 0.02);
    if (elZOut) elZOut.classList.toggle('dim', val <= minV + 0.01);
    if (elZIn) elZIn.classList.toggle('dim', val >= maxV - 0.01);
  }

  // Called by main.js render() every frame for crisp native-Retina modal framing & clamped panning!
  function getModalView(fitScCss, availW, availH, frW, frH) {
    const z = clamp(uiZoom, UZ_MIN, UZ_MAX);
    uiZoom = z;
    const totalSc = fitScCss * z;
    maxPanCssX = Math.max(0, (frW * totalSc - availW) / 2);
    maxPanCssY = Math.max(0, (frH * totalSc - availH) / 2);
    if (z <= 1.005) { uiPanX = 0; uiPanY = 0; }
    else {
      uiPanX = clamp(uiPanX, -maxPanCssX, maxPanCssX);
      uiPanY = clamp(uiPanY, -maxPanCssY, maxPanCssY);
    }
    return { z, panX: uiPanX, panY: uiPanY };
  }

  function setWorldZoom(z) {
    worldZoom = clamp(Number(z) || 1.0, WZ_MIN, WZ_MAX);
    updateZoomReadout();
  }

  function modalSigOf() {
    if (typeof G === 'undefined' || !G.ui) return '';
    return `${G.ui.kind}|${G.ui.mode || ''}|${G.ui.opts ? G.ui.opts.length : 0}`;
  }

  function setUiZoom(z) {
    lastModalSig = modalSigOf();
    uiZoom = clamp(Number(z) || 1.0, UZ_MIN, UZ_MAX);
    if (uiZoom <= 1.02) { uiPanX = 0; uiPanY = 0; }
    updateZoomReadout();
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

  // Pan zoomed modal in CSS pixels; returns unconsumed dy so scrollable menus seamlessly overflow into scroll
  function panBy(dx, dy) {
    if (!active || !isModalActive() || uiZoom <= 1.02) return dy;
    const prevY = uiPanY;
    uiPanX = clamp(uiPanX + dx, -maxPanCssX, maxPanCssX);
    uiPanY = clamp(uiPanY + dy, -maxPanCssY, maxPanCssY);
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
      worldZoom = clamp(pinchState.z0 * factor, WZ_MIN, WZ_MAX);
      updateZoomReadout();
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
    updateZoomReadout();
  }

  function endPinch() {
    if (!pinchState) return;
    const wasModal = pinchState.modal;
    pinchState = null;
    if (wasModal && uiZoom < 1.06) { uiZoom = 1.0; uiPanX = 0; uiPanY = 0; }
    else if (!wasModal && worldZoom < 1.05) { worldZoom = 1.0; }
    updateZoomReadout();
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
    const turningOn = nextActive && !active;
    active = nextActive;
    portrait = nextPortrait;
    document.body.classList.toggle('mobile-mode', active);
    document.body.classList.toggle('mobile-portrait', active && portrait);
    if (turningOn) {
      worldZoom = clamp(Number((typeof GFX !== 'undefined' && GFX.mobileZoom) || 1.0), WZ_MIN, WZ_MAX);
      uiZoom = 1.0; uiPanX = 0; uiPanY = 0;
    }
    if (!active) {
      resetStick();
      uiZoom = 1.0; uiPanX = 0; uiPanY = 0;
      if (stageEl) stageEl.style.removeProperty('--stage-h');
    }
    updateZoomReadout();
    if (typeof resize === 'function') resize();
  }

  addEventListener('touchstart', () => {
    if (!seenTouch) { seenTouch = true; refreshMode(); }
  }, { passive: true, once: false });
  addEventListener('resize', refreshMode);
  addEventListener('orientationchange', () => setTimeout(refreshMode, 120));

  function mobileSubText() {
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

  // Sync context-aware UI visibility & native HUD values at ~12Hz (zero DOM thrash!)
  let lastSync = -1, lastActTxt = '', lastStateKey = '', lastHudKey = '';
  function sync(nowSec) {
    if (!active) return;
    if (lastSync >= 0 && nowSec - lastSync < 0.08) return;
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
      updateZoomReadout();
    }

    const stateKey = `${uiKind}|${inTransit}|${showCar}|${combatReady}|${!!G.inside}|${!!G.driving}|${!!canCancelMini}|${!!canSkipTransit}|${portrait}`;
    if (stateKey !== lastStateKey) {
      lastStateKey = stateKey;
      // Keep native status HUD visible during gameplay AND dialog/choice/shop/phone/mini! Only hide on title/cyoa or landscape full-screen menu!
      const hideHud = inTitleOrCyoa || (!portrait && uiKind === 'menu');
      hudEl.classList.toggle('t-hide', hideHud);
      document.body.classList.toggle('mobile-cyoa', uiKind === 'cyoa');

      elMenu.classList.toggle('t-hide', !!uiKind || inTransit);
      elPhone.classList.toggle('t-hide', (!!uiKind && uiKind !== 'phone') || inTransit);
      elSpeed.classList.toggle('t-hide', !!uiKind || inTransit);
      elCar.classList.toggle('t-hide', !showCar);
      elCar.textContent = G.driving ? '내리기' : '탈것';
      elClose.classList.toggle('t-hide', !inModal);
      if (elZHint) elZHint.classList.toggle('show', portrait && inTitleOrCyoa);

      const showPlay = !uiKind && !inTransit;
      elPlay.classList.toggle('t-hide', !showPlay);
      elQuick.classList.toggle('show', showPlay);
      if (!showPlay && stickPid !== null) resetStick();

      elAtk.classList.toggle('dim', !!G.inside || !!G.driving);
      elDdg.classList.toggle('dim', !!G.inside || !!G.driving);
      elAtk.classList.toggle('ready', combatReady && !G.inside && !G.driving);

    const inPrologue = uiKind === 'prologue';
    const showSpecial = inMini || inTransit || inPrologue;
    elSpecial.classList.toggle('t-hide', !showSpecial);
    if (inMini) {
      elSpAct.textContent = G.ui.phase === 'intro' ? '▶ 시작 / 선택' : G.ui.phase === 'end' ? '계속하기' : '⚡ 타이밍 실행';
      elSpAct.classList.remove('dim');
      elSpCancel.classList.toggle('t-hide', !(G.ui.phase === 'intro' || canCancelMini));
    } else if (inTransit) {
      elSpAct.textContent = canSkipTransit ? '졸기 (바로 도착)' : '이동 중…';
      elSpAct.classList.toggle('dim', !canSkipTransit);
      elSpCancel.classList.add('t-hide');
    } else if (inPrologue) {
      elSpAct.textContent = '▶ 다음 · 시작하기';
      elSpAct.classList.remove('dim');
      elSpCancel.classList.add('t-hide');
    }

      elNav.classList.toggle('show', portrait && inModal);
      elTop.classList.remove('t-hide');
      updateZoomReadout();
      ensureStageResize();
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
      const sub = mobileSubText();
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
        if (wasShow !== !!sub && portrait) ensureStageResize();
      }
    }

    if (!uiKind && !inTransit) {
      const lbl = G.action ? G.action.label : '상호작용';
      if (lbl !== lastActTxt) {
        lastActTxt = lbl;
        elActLbl.textContent = lbl.length > 8 ? lbl.slice(0, 8) + '…' : lbl;
        elAct.classList.toggle('ready', !!G.action);
        elAct.classList.toggle('dim', !G.action);
      }
      elRun.querySelector('span:last-child').textContent = G.driving ? '가속' : (runOn ? '달리기 ON' : '달리기');
      const awMob = player && player.autoWalk;
      if (elAuto) {
        elAuto.classList.toggle('on', !!awMob);
        elAuto.querySelector('span:last-child').textContent = awMob ? (awMob > 0 ? '자동→' : '←자동') : '자동';
      }
      if (elSpeed) {
        const tsMob = G.timeScale || 1;
        elSpeed.textContent = `${tsMob}×`;
        elSpeed.classList.toggle('on', tsMob > 1);
      }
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
    getStageSize,
    getModalFrame,
    getModalView,
    setWorldZoom,
    setUiZoom,
    stepZoom,
    panBy,
    beginPinch,
    movePinch,
    endPinch,
    refreshMode,
    sync,
  };
})();
TouchUI.refreshMode();
