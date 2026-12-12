'use strict';
// ================= Dedicated Mobile Layout & Virtual Touchpad (touch.js) =================
// - Landscape mobile: matte floating corner analog joystick + action cluster (auto-hides during menus/CYOA)
// - Portrait mobile: top-aligned crisp 16:9 canvas + dedicated lower handheld controller deck (zero HUD overlap!)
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

  const root = document.createElement('div');
  root.id = 'touch-ui';
  root.innerHTML = `
    <div class="t-top" id="t-top">
      <button type="button" class="t-btn t-pill" id="t-menu">메뉴</button>
      <button type="button" class="t-btn t-pill" id="t-phone">폰</button>
      <button type="button" class="t-btn t-pill t-hide" id="t-car">탈것</button>
      <button type="button" class="t-btn t-pill close-btn t-hide" id="t-close">✕ 닫기</button>
    </div>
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
  const elTop = $('t-top'), elQuick = $('t-quick'), elPlay = $('t-play'), elSpecial = $('t-special'), elNav = $('t-nav');
  const qBtns = Array.from(elQuick.querySelectorAll('[data-q]'));
  const elStick = $('t-stick'), elKnob = $('t-knob'), elRun = $('t-run');
  const elAct = $('t-act'), elActLbl = $('t-act-lbl'), elAtk = $('t-atk'), elDdg = $('t-ddg');
  const elMenu = $('t-menu'), elPhone = $('t-phone'), elCar = $('t-car'), elClose = $('t-close');
  const elSpAct = $('t-sp-act'), elSpCancel = $('t-sp-cancel');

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

  bindTap(elAct, () => Input.tapVirt('act'));
  bindTap(elAtk, () => Input.tapVirt('punch'));
  bindTap(elDdg, () => Input.tapVirt('dodge'));
  bindTap(elMenu, () => Input.tapVirt('menu'));
  bindTap(elPhone, () => Input.tapVirt('phone'));
  bindTap(elCar, () => Input.tapVirt('car'));
  bindTap(elClose, () => Input.tapVirt('cancel'));
  bindTap(elSpAct, () => Input.tapVirt('act'));
  bindTap(elSpCancel, () => Input.tapVirt('cancel'));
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
    active = nextActive;
    portrait = nextPortrait;
    document.body.classList.toggle('mobile-mode', active);
    document.body.classList.toggle('mobile-portrait', active && portrait);
    if (!active) resetStick();
    if (changed && typeof resize === 'function') resize();
  }

  addEventListener('touchstart', () => {
    if (!seenTouch) { seenTouch = true; refreshMode(); }
  }, { passive: true, once: false });
  addEventListener('resize', refreshMode);
  addEventListener('orientationchange', () => setTimeout(refreshMode, 120));

  // Sync context-aware visibility & dynamic action labels at ~12Hz (zero DOM thrash!)
  let lastSync = 0, lastActTxt = '', lastStateKey = '';
  function sync(nowSec) {
    if (!active) return;
    if (nowSec - lastSync < 0.08) return;
    lastSync = nowSec;
    if (typeof G === 'undefined') return;

    const uiKind = G.ui ? G.ui.kind : '';
    const inTransit = !!G.transit;
    const inMini = uiKind === 'mini';
    const inTitleOrCyoa = uiKind === 'title' || uiKind === 'cyoa';
    const inModal = !!uiKind && !inMini && !inTitleOrCyoa;
    const showCar = !uiKind && !inTransit && G.cars.length > 0 && !G.inside && !AREA.under && !AREA.noCar;
    const combatReady = !G.inside && !G.driving && (!!G.equip.weapon || ['sewer', 'base', 'mount', 'huntground', 'plant', 'ringarena', 'deepsea', 'prison'].includes(AREA.id));
    const canCancelMini = inMini && G.ui.phase === 'play' && typeof MINI !== 'undefined' && MINI[G.ui.game]?.canCancel?.(G.ui);
    const canSkipTransit = inTransit && G.transit.t >= 1.2;

    const stateKey = `${uiKind}|${inTransit}|${showCar}|${combatReady}|${!!G.inside}|${!!G.driving}|${!!canCancelMini}|${!!canSkipTransit}|${portrait}`;
    if (stateKey !== lastStateKey) {
      lastStateKey = stateKey;
      // Top utility bar
      elMenu.classList.toggle('t-hide', !!uiKind || inTransit);
      elPhone.classList.toggle('t-hide', !!uiKind && uiKind !== 'phone');
      elCar.classList.toggle('t-hide', !showCar);
      elCar.textContent = G.driving ? '내리기' : '탈것';
      elClose.classList.toggle('t-hide', !inModal);

      // Gameplay joystick + action cluster
      const showPlay = !uiKind && !inTransit;
      elPlay.classList.toggle('t-hide', !showPlay);
      elQuick.classList.toggle('show', portrait && showPlay);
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
      elTop.classList.toggle('t-hide', inTitleOrCyoa);
    }

    // Dynamic E interact button label
    if (!uiKind && !inTransit) {
      const lbl = G.action ? G.action.label : '상호작용';
      if (lbl !== lastActTxt) {
        lastActTxt = lbl;
        elActLbl.textContent = lbl.length > 8 ? lbl.slice(0, 8) + '…' : lbl;
        elAct.classList.toggle('ready', !!G.action);
        elAct.classList.toggle('dim', !G.action);
      }
      elRun.querySelector('span:last-child').textContent = G.driving ? '가속' : (runOn ? '달리기 ON' : '달리기');
      // Update portrait 5-slot thumb quickbar labels
      if (portrait && typeof ensureQuick === 'function' && typeof ITEMS !== 'undefined') {
        const q = ensureQuick();
        for (let i = 0; i < 5; i++) {
          const id = q[i], it = id && ITEMS[id], btn = qBtns[i];
          const isEq = !!(id && G.equip.weapon === id);
          const cnt = !it ? 0 : it.cat === 'weapon' ? (isEq || countItem(id) > 0 ? 1 : 0) : countItem(id);
          const lbl = !it ? '-' : it.cat === 'use' ? `${it.name.slice(0, 4)}×${cnt}` : it.name.slice(0, 5);
          const sp = btn.querySelector('.lbl');
          if (sp.textContent !== lbl) sp.textContent = lbl;
          btn.classList.toggle('on', isEq);
          btn.classList.toggle('dim', !it || cnt <= 0);
        }
      }
    }
  }

  return {
    isActive: () => active,
    isPortrait: () => active && portrait,
    refreshMode,
    sync,
  };
})();
TouchUI.refreshMode();
