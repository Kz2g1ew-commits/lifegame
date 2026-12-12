'use strict';
// Game loop: player movement (a glowing white circle stands in for the character), camera, actions, UI state.

const cv = document.getElementById('game'), ctx = cv.getContext('2d', { alpha: false });
const nearC = document.createElement('canvas'), nctx = nearC.getContext('2d');
const propC = document.createElement('canvas'), pctx = propC.getContext('2d'); // props alone: they hide building lights behind them
const lightC = document.createElement('canvas'), lctx = lightC.getContext('2d');
const reflC = canvas(W / 4, H / 4), rctx = reflC.getContext('2d'); // quarter size: upscaling it back is the blur

// Graphics / GPU performance settings (persisted in localStorage; Firefox defaults to fast single-canvas direct mode!)
const GFX_KEY = 'lifegame_gfx_v1';
const IS_FIREFOX = typeof navigator !== 'undefined' && /firefox/i.test(navigator.userAgent || '');
const IS_MOBILE = typeof navigator !== 'undefined' && (/(android|iphone|ipad|ipod|mobile)/i.test(navigator.userAgent || '') || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches));
const GFX_PRESETS = {
  high: { res: 1.5,  offscreenFx: true,  charLight: true,  citizens: 2, fpsCap: 60 },
  mid:  { res: 1.0,  offscreenFx: true,  charLight: false, citizens: 1, fpsCap: 60 },
  fast: { res: 1.0,  offscreenFx: false, charLight: false, citizens: 1, fpsCap: 60 },
  low:  { res: 0.75, offscreenFx: false, charLight: false, citizens: 0, fpsCap: 30 },
};
const GFX = (() => {
  const def = { ...((IS_FIREFOX || IS_MOBILE) ? GFX_PRESETS.fast : GFX_PRESETS.high), touch: 'auto', touchScale: 1.0, mobileZoom: 1.0 };
  try {
    const s = JSON.parse(localStorage.getItem(GFX_KEY) || 'null');
    if (s && typeof s === 'object') Object.assign(def, s);
  } catch (_) {}
  return def;
})();
function saveGfx() {
  try { localStorage.setItem(GFX_KEY, JSON.stringify(GFX)); } catch (_) {}
  resize();
}
function applyGfxPreset(name) {
  if (!GFX_PRESETS[name]) return;
  Object.assign(GFX, GFX_PRESETS[name]);
  saveGfx();
}
let _fpsVal = 60, _fpsAcc = 0, _fpsCnt = 0;

let pxScale = 1, lightScale = 0.5, cvDpr = 1;
window.UI_XFORM = { sc: 1, tx: 0, ty: 0 };
function resize() {
  const mob = typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive();
  const dprRaw = Math.min(2, devicePixelRatio || 1);
  if (mob && typeof TouchUI.getStageSize === 'function') {
    // Mobile: canvas matches exact #game-stage CSS size × native Retina DPR (ZERO CSS transform blur!)
    const st = TouchUI.getStageSize();
    const dpr = (GFX.res || 1.0) <= 0.75 ? Math.min(1.25, dprRaw) : dprRaw;
    cv.style.width = st.w + 'px'; cv.style.height = st.h + 'px';
    cv.style.transform = '';
    cv.width = Math.max(1, Math.round(st.w * dpr));
    cv.height = Math.max(1, Math.round(st.h * dpr));
    cvDpr = cv.width / Math.max(1, st.w);
    nearC.width = propC.width = cv.width; nearC.height = propC.height = cv.height;
    lightC.width = Math.max(1, Math.round(cv.width * 0.5)); lightC.height = Math.max(1, Math.round(cv.height * 0.5));
    pxScale = Math.max(cv.width / W, cv.height / H);
    lightScale = lightC.width / W;
    const fs = clamp(pxScale, 1, 1.5);
    if (Math.abs(fs - FAR.scale) > 0.2) buildFar(fs);
    return;
  }
  const s = Math.min(innerWidth / W, innerHeight / H);
  const baseW = Math.floor(W * s), baseH = Math.floor(H * s);
  cv.style.width = baseW + 'px'; cv.style.height = baseH + 'px';
  cv.style.transform = '';
  const maxRes = GFX.res || 1.5;
  const sc = clamp(s * dprRaw, 0.75, maxRes);
  cv.width = Math.round(W * sc); cv.height = Math.round(H * sc);
  cvDpr = cv.width / Math.max(1, baseW);
  nearC.width = propC.width = cv.width; nearC.height = propC.height = cv.height;
  lightC.width = Math.max(1, Math.round(cv.width * 0.5)); lightC.height = Math.max(1, Math.round(cv.height * 0.5));
  pxScale = cv.width / W;
  lightScale = lightC.width / W;
  const fs = clamp(pxScale, 1, 1.5);
  if (Math.abs(fs - FAR.scale) > 0.2) buildFar(fs);
}
addEventListener('resize', resize);
resize();

const Q = new URLSearchParams(location.search);
const TIME_RATE = Q.has('rate') ? +Q.get('rate') : 1; // game minutes per real second
const WALK = 250, RUN = 480;
// cat: use (consumable, stacks) | weapon | gear. icon: shape drawn in bag slots (ui.js itemIcon).
// Weapons and gear go to G.equip[slot]; atk/def/bonus feed the info screen (ui.js).
const ITEMS = {
  gimbap: { cat: 'use', icon: 'tri', name: '삼각김밥', price: 1000, hp: 15, sta: 8, color: '#e8e0d0', desc: '참치마요. 한 끼로는 조금 부족하다.' },
  ramen: { cat: 'use', icon: 'cup', name: '컵라면', price: 1500, hp: 22, sta: 10, color: '#d86a4a', desc: '뜨거운 물만 있으면 어디서든.' },
  drink: { cat: 'use', icon: 'bottle', name: '이온음료', price: 1000, hp: 8, sta: 30, color: '#6ab0d8', desc: '뛰고 난 뒤에 마시면 좋다.' },
  coffee: { cat: 'use', icon: 'can', name: '캔커피', price: 1500, hp: 6, sta: 20, color: '#8a5a3a', desc: '달다. 정신이 조금 든다.' },
  udon: { cat: 'use', icon: 'bowl', name: '휴게소 우동', price: 5000, hp: 35, sta: 20, color: '#e8d8b0', desc: '국물이 진하다. 오래 걸은 몸에 딱이다.' },
  walnut: { cat: 'use', icon: 'pack', name: '호두과자', price: 5000, hp: 18, sta: 14, color: '#b0784a', desc: '한 봉지에 열두 개. 따뜻할 때 먹어야 한다.' },
  hoodie: { cat: 'gear', slot: 'body', icon: 'shirt', name: '후드티', price: 25000, def: 1, color: '#5a6a8a', desc: '오래 입어서 목이 늘어났다. 기본으로 입기 편하다.' },
  jeans: { cat: 'gear', slot: 'bottom', icon: 'pants', name: '데님 청바지', price: 35000, def: 1, color: '#3b4f74', desc: '어디에나 받쳐 입기 좋은 기본 청바지.' },
  skirt: { cat: 'gear', slot: 'bottom', icon: 'skirt', name: '플리츠 치마', price: 42000, def: 1, bonus: { cha: 1 }, skillBonus: { serve: 6 }, color: '#3a3e54', desc: '단정하고 활동적인 주름 치마. 접객 인상이 좋아진다.' },
  shorts: { cat: 'gear', slot: 'bottom', icon: 'shorts', name: '카고 반바지', price: 32000, def: 1, bonus: { dex: 1 }, skillBonus: { carry: 6 }, color: '#586452', desc: '주머니가 넉넉한 활동용 반바지.' },
  slacks: { cat: 'gear', slot: 'bottom', icon: 'pants', name: '테일러드 슬랙스', price: 85000, def: 1, bonus: { cha: 1, int: 1 }, skillBonus: { sales: 10, finance: 8 }, color: '#2b303e', desc: '칼주름이 잡힌 정장 바지. 백화점·금융 실무에 어울린다.' },
  sneakers: { cat: 'gear', slot: 'shoes', icon: 'shoe', name: '캔버스 운동화', price: 38000, def: 1, color: '#e4e6ec', desc: '가볍고 발이 편한 기본 운동화.' },
  loafers: { cat: 'gear', slot: 'shoes', icon: 'shoe', name: '가죽 로퍼', price: 95000, def: 1, bonus: { cha: 1 }, skillBonus: { sales: 8 }, color: '#46322a', desc: '차분한 광택의 가죽 구두. 정장과 잘 어울린다.' },
  runshoes: { cat: 'gear', slot: 'shoes', icon: 'shoe', name: '러닝화', price: 78000, def: 1, bonus: { dex: 1, con: 1 }, skillBonus: { drive: 6 }, color: '#3c78a8', desc: '쿠션이 좋아 오래 뛰어도 발이 덜 피곤하다.' },
  boots: { cat: 'gear', slot: 'shoes', icon: 'shoe', name: '전술 전투화', price: 140000, def: 3, bonus: { str: 1 }, color: '#2c2e32', desc: '발목을 단단히 잡아 주는 중무장용 전투화.' },
  knife: { cat: 'weapon', slot: 'weapon', icon: 'knife', name: '잭나이프', price: 50000, atk: 16, bonus: { dex: 1 }, color: '#9aa0a8', desc: '접으면 주머니에 들어간다. 맨손보다 훨씬 날카롭다.' },
  pistol: { cat: 'weapon', slot: 'weapon', icon: 'pistol', name: '권총', price: 1000000, atk: 48, color: '#3a3e48', desc: '일련번호가 갈려 있다. 탄창 하나가 딸려 온다.' },
  shotgun: { cat: 'weapon', slot: 'weapon', icon: 'shotgun', name: '산탄총', price: 1500000, atk: 82, bonus: { dex: -1 }, color: '#5a4636', desc: '총열을 짧게 잘랐다. 근거리에서 압도적인 파괴력을 낸다.' },
  vest: { cat: 'gear', slot: 'body', icon: 'vest', name: '방탄조끼', price: 600000, def: 18, bonus: { dex: -1 }, color: '#4a5a46', desc: '경찰 납품 불량품이라고 한다. 무겁다.' },
  gloves: { cat: 'gear', slot: 'acc', icon: 'glove', name: '전술 장갑', price: 100000, def: 2, bonus: { str: 1 }, color: '#2e3036', desc: '손등에 보호대가 들어 있다.' },
  cap: { cat: 'gear', slot: 'head', icon: 'cap', name: '검은 모자', price: 30000, def: 1, bonus: { cha: 1 }, color: '#24262e', desc: '눌러 쓰면 얼굴이 잘 안 보인다.' },
  // eat-in and delivery food (eat.js rooms, phone.js delivery)
  bset: { cat: 'use', icon: 'burger', name: '한입버거 세트', price: 7000, hp: 45, sta: 22, color: '#c8873a', desc: '버거, 감자튀김, 콜라. 배가 든든하다.' },
  cheese: { cat: 'use', icon: 'burger', name: '치즈버거', price: 4000, hp: 28, sta: 15, color: '#d8a040', desc: '얇은 패티 두 장에 치즈 한 장.' },
  fries: { cat: 'use', icon: 'fries', name: '감자튀김', price: 2000, hp: 12, sta: 6, color: '#e8c050', desc: '갓 튀겼을 때가 제일 맛있다.' },
  cola: { cat: 'use', icon: 'cupL', name: '콜라', price: 2000, hp: 2, sta: 15, color: '#8a2a2a', desc: '얼음 가득. 탄산이 세다.' },
  americano: { cat: 'use', icon: 'cupL', name: '아메리카노', price: 4000, sta: 28, color: '#4a3020', desc: '진하게 내렸다. 잠이 확 깬다.' },
  latte: { cat: 'use', icon: 'cupL', name: '카페라테', price: 5000, hp: 6, sta: 24, color: '#c8a070', desc: '우유 거품이 부드럽다.' },
  cake: { cat: 'use', icon: 'cake', name: '치즈케이크', price: 5000, hp: 20, sta: 14, color: '#f0dca0', desc: '꾸덕하다. 커피랑 같이 먹으면 좋다.' },
  kimchi: { cat: 'use', icon: 'stew', name: '김치찌개', price: 8000, hp: 42, sta: 26, color: '#c8402a', desc: '돼지고기가 넉넉하다. 공깃밥 포함.' },
  doenjang: { cat: 'use', icon: 'stew', name: '된장찌개', price: 8000, hp: 40, sta: 26, color: '#a87a3a', desc: '두부와 애호박이 들었다. 공깃밥 포함.' },
  jeyuk: { cat: 'use', icon: 'plate', name: '제육볶음', price: 10000, hp: 48, sta: 30, color: '#b8452e', desc: '불맛이 난다. 상추에 싸 먹는다.' },
  sundubu: { cat: 'use', icon: 'stew', name: '순두부찌개', price: 8000, hp: 42, sta: 26, color: '#d85a3a', desc: '날계란을 깨 넣어 준다.' },
  tteok: { cat: 'use', icon: 'plate', name: '떡볶이', price: 4000, hp: 22, sta: 14, color: '#c8302a', desc: '달고 맵다. 어묵 몇 장이 같이 나온다.' },
  gimbap2: { cat: 'use', icon: 'roll', name: '김밥 한 줄', price: 3000, hp: 20, sta: 14, color: '#2a3a2a', desc: '썰어서 은박지에 싸 준다.' },
  ramyeon: { cat: 'use', icon: 'noodle', name: '라면', price: 4000, hp: 24, sta: 16, color: '#c8702a', desc: '계란 하나 풀었다.' },
  sundae: { cat: 'use', icon: 'plate', name: '순대', price: 5000, hp: 24, sta: 16, color: '#4a2a2a', desc: '간이랑 허파도 조금 섞어 준다.' },
  pasta: { cat: 'use', icon: 'plate', name: '크림 파스타', price: 15000, hp: 45, sta: 34, color: '#e8dcb8', desc: '베이컨과 버섯이 든 크림소스.' },
  risotto: { cat: 'use', icon: 'plate', name: '버섯 리소토', price: 15000, hp: 45, sta: 34, color: '#c8b48a', desc: '쌀알이 살짝 씹힌다.' },
  steak: { cat: 'use', icon: 'plate', name: '스테이크', price: 30000, hp: 60, sta: 45, color: '#6a3a2a', desc: '미디엄으로 구웠다. 오늘은 사치를 부렸다.' },
  chicken: { cat: 'use', icon: 'chicken', name: '후라이드 치킨', price: 20000, hp: 70, sta: 38, color: '#c87a3a', desc: '한 마리. 혼자 먹기엔 조금 많다.' },
  jjajang: { cat: 'use', icon: 'noodle', name: '짜장면', price: 7000, hp: 38, sta: 22, color: '#3a2a1e', desc: '랩을 벗기면 김이 확 오른다.' },
  jjamppong: { cat: 'use', icon: 'noodle', name: '짬뽕', price: 8000, hp: 42, sta: 24, color: '#b8402a', desc: '국물이 맵고 진하다.' },
  // department store: clothes and accessories raise stats AND skills while worn!
  tshirt: { cat: 'gear', slot: 'body', icon: 'shirt', name: '코튼 반팔티', price: 25000, def: 1, bonus: { dex: 1 }, skillBonus: { cook: 8, carry: 8 }, color: '#e6e8ee', desc: '활동하기 편한 기본 반팔티. 조리와 운반 동작이 가볍다.' },
  sweater: { cat: 'gear', slot: 'body', icon: 'shirt', name: '오버핏 맨투맨', price: 40000, def: 1, bonus: { con: 1 }, skillBonus: { coding: 10 }, color: '#647692', desc: '도톰하고 편한 맨투맨. 오래 앉아 코딩·공부하기 좋다.' },
  shirt: { cat: 'gear', slot: 'body', icon: 'shirt', name: '옥스퍼드 셔츠', price: 55000, def: 1, bonus: { cha: 1, int: 1 }, skillBonus: { sales: 12, serve: 8 }, color: '#dfe4ec', desc: '다림질이 잘 돼 있다. 접객·영업 인상이 확 올라간다.' },
  jacket: { cat: 'gear', slot: 'body', icon: 'shirt', name: '테일러드 울 재킷', price: 220000, def: 2, bonus: { cha: 2, int: 2 }, skillBonus: { sales: 20, finance: 15 }, color: '#3a3e52', desc: '어깨선이 반듯한 고급 재킷. 백화점·금융 실무에 제격.' },
  cardigan: { cat: 'gear', slot: 'body', icon: 'shirt', name: '캐멀 가디건', price: 85000, def: 1, bonus: { cha: 2, int: 1 }, skillBonus: { serve: 14, coding: 8 }, color: '#c8a67e', desc: '부드러운 니트 가디건. 카페와 사무실 모두 어울린다.' },
  dress: { cat: 'gear', slot: 'body', icon: 'shirt', name: '크림 원피스', price: 120000, def: 1, bonus: { cha: 3 }, skillBonus: { sales: 18, serve: 12 }, color: '#ede4d4', desc: '산뜻한 민소매 플리츠 원피스. 단골과 손님 호감이 크게 오른다.' },
  swimsuit: { cat: 'gear', slot: 'body', icon: 'shirt', name: '수영복', price: 55000, def: 0, bonus: { dex: 2, cha: 1 }, skillBonus: { fish: 15 }, color: '#28526a', desc: '바다와 어선에서 입기 좋은 기능성 수영복. 낚시·수영 보정.' },
  sunglass: { cat: 'gear', slot: 'head', icon: 'glasses', name: '선글라스', price: 80000, bonus: { cha: 1, luk: 1 }, color: '#2a2a30', desc: '렌즈가 짙다. 카지노나 거리에서 폼이 난다.' },
  watch: { cat: 'gear', slot: 'acc', icon: 'watch', name: '손목시계', price: 150000, bonus: { cha: 1, luk: 1 }, skillBonus: { finance: 10 }, color: '#c8b88a', desc: '가죽 줄. 시간 감각과 투자 감각을 함께 다져 준다.' },
  perfume: { cat: 'gear', slot: 'acc', icon: 'perfume', name: '향수', price: 100000, bonus: { cha: 2 }, skillBonus: { sales: 10 }, color: '#c8a0b8', desc: '은은한 우디 향. 가까이 가야 난다.' },
  secret_doc: { cat: 'misc', icon: 'pack', name: '7사단 기밀 문서', price: 0, mil: true, color: '#8a3232', desc: '봉인 도장이 찍힌 군사 기밀 철. 암시장 정보상이 찾던 물건이다.' },
  // hospital pharmacy (combat-usable recovery + high-risk tactical stimpacks with addiction!)
  painkiller: { cat: 'use', icon: 'pill', name: '강력 진통제', price: 3500, hp: 40, med: true, color: '#e8e4dc', desc: '전투 중에도 즉시 복용 가능. 체력 +40 빠르게 회복.' },
  bandage: { cat: 'use', icon: 'pack', name: '응급 구급 키트', price: 6000, hp: 75, med: true, color: '#f0ece4', desc: '전투 중에도 즉시 처치 가능. 체력 +75 대폭 회복.' },
  vitamin: { cat: 'use', icon: 'pill', name: '고농축 피로회복제', price: 5000, sta: 60, med: true, color: '#e8a040', desc: '전투 중·현장에서 즉시 복용. 스태미나 +60 회복.' },
  stim_atk:   { cat: 'use', icon: 'pill', name: '전투용 스팀팩', price: 35000, hp: 30, med: true, buff: { id: 'atk', dur: 90, label: '전투 각성' }, addict: 28, color: '#e05252', desc: '90초간 공격력 +18 · 공격속도 +25% · 체력 +30. 남용 시 약물 중독(+28)!' },
  stim_speed: { cat: 'use', icon: 'pill', name: '아드레날린 주사', price: 28000, sta: 50, med: true, buff: { id: 'speed', dur: 90, label: '초고속 이동' }, addict: 24, color: '#56c2a8', desc: '90초간 이동속도 +28% · 달리기 스태미나 소모 절반 · STA +50. 중독(+24)!' },
  stim_focus: { cat: 'use', icon: 'pill', name: '각성 집중제', price: 30000, sta: 25, med: true, buff: { id: 'focus', dur: 120, label: '초집중 상태' }, addict: 22, color: '#6ca4e8', desc: '120초간 미니게임 판정 +25% · 공부/숙련 효율 +30%. 중독(+22)!' },
  smuggle_crate: { cat: 'misc', icon: 'pack', name: '밀수 의료·전자 화물', price: 0, color: '#7a5c44', desc: '하수구 펌프실에서 되찾은 밀수 화물 상자. 지하 쥐 수인에게 전달하자.' },
  rat_pelt:      { cat: 'misc', icon: 'pouch', name: '시궁쥐 가죽', price: 6000, color: '#786c66', desc: '하수구 시궁쥐에게서 벗긴 튼튼한 가죽. 암시장 장물아비가 사 들인다.' },
  rat_boss_pelt: { cat: 'misc', icon: 'pouch', name: '거대 쥐 모피', price: 120000, color: '#584a54', desc: '하수구 거대 쥐 우두머리의 두꺼운 특수 모피. 암시장에서 비싸게 팔린다.' },
  // firearm ammunition (stackable up to 60 in bag; bought at black market or looted at military armory)
  ammo_pistol:  { cat: 'misc', icon: 'pack', name: '9mm 권총탄',   price: 600,  ammo: 'pistol',  stackMax: 60, color: '#c8b26a', desc: '권총용 탄약. 뒷골목 총포상에서 12발 묶음으로 구매 가능.' },
  ammo_shotgun: { cat: 'misc', icon: 'pack', name: '12G 산탄',     price: 1500, ammo: 'shotgun', stackMax: 60, color: '#c85848', desc: '산탄총용 12게이지 탄약. 근접 화력이 압도적이다.' },
  ammo_rifle:   { cat: 'misc', icon: 'pack', name: '5.56mm 소총탄', price: 900,  ammo: 'rifle',   stackMax: 60, color: '#8a9a68', desc: '소총·기관총·저격총 겸용 군용 탄약.' },
  ammo_fuel:    { cat: 'misc', icon: 'pack', name: '압축 연료 카트리지', price: 1200, ammo: 'flamethrower', stackMax: 60, color: '#d46a3c', desc: '화염방사기용 고압 연료통.' },
  ammo_pack_pistol:  { cat: 'misc', icon: 'pack', name: '9mm 권총탄 (24발)',   price: 14000, grants: ['ammo_pistol', 24],  color: '#c8b26a', desc: '권총 탄약 24발 묶음.' },
  ammo_pack_shotgun: { cat: 'misc', icon: 'pack', name: '12G 산탄 (12발)',     price: 18000, grants: ['ammo_shotgun', 12], color: '#c85848', desc: '산탄총 탄약 12발 묶음.' },
  ammo_pack_rifle:   { cat: 'misc', icon: 'pack', name: '5.56mm 소총탄 (30발)', price: 25000, grants: ['ammo_rifle', 30],  color: '#8a9a68', desc: '소총·기관총·저격총용 30발 탄약통.' },
  ammo_pack_fuel:    { cat: 'misc', icon: 'pack', name: '화염방사 연료통 (25회)', price: 26000, grants: ['ammo_fuel', 25], color: '#d46a3c', desc: '화염방사기용 고압 연료 25회분.' },
  // army base lockers (facility.js); mil: taken back if the military police catch you
  rifle: { cat: 'weapon', slot: 'weapon', icon: 'rifle', name: '소총', price: 0, atk: 54, bonus: { dex: -1 }, mil: true, color: '#2a2e2a', desc: '부대 무기고에서 들고 나온 군용 돌격소총. 빠른 연사로 제압한다.' },
  bayonet: { cat: 'weapon', slot: 'weapon', icon: 'knife', name: '대검', price: 0, atk: 24, mil: true, color: '#3a3e36', desc: '소총에 꽂는 군용 대검. 근접전에서 날이 매섭다.' },
  harpoon: { cat: 'weapon', slot: 'weapon', icon: 'knife', name: '수중 작살', price: 95000, atk: 36, bonus: { dex: 1 }, color: '#4c88a8', desc: '바닷속 심해 탐사 전용 작살. 해양 포식자 상대로 추가 피해(+40%)를 준다.' },
  champ_glove: { cat: 'gear', slot: 'acc', icon: 'gloves', name: '챔피언 글러브', price: 0, def: 4, bonus: { str: 2, con: 1 }, color: '#d84238', desc: '초아 체육관 관장을 꺾고 받은 챔피언 글러브. 근력+2 · 체질+1 · 방어+4.' },
  longsword: { cat: 'weapon', slot: 'weapon', icon: 'knife', name: '장검', price: 300000, atk: 42, bonus: { str: 1 }, color: '#b8c4d4', desc: '균형이 잘 잡힌 직검. 긴 리치와 방어 관통(25%) 위력을 낸다.' },
  mg: { cat: 'weapon', slot: 'weapon', icon: 'rifle', name: '기관총', price: 5000000, atk: 56, bonus: { dex: -2 }, color: '#3a4240', desc: '탄통이 달린 경기관총. 고속 연사로 중장갑 표적을 제압한다.' },
  sniper: { cat: 'weapon', slot: 'weapon', icon: 'rifle', name: '저격총', price: 4000000, atk: 235, bonus: { dex: -1 }, color: '#4c5844', desc: '방탄 관통(80%) 볼트액션 저격소총. 최강의 단발 관통 화력.' },
  flamethrower: { cat: 'weapon', slot: 'weapon', icon: 'rifle', name: '화염방사기', price: 6000000, atk: 64, bonus: { dex: -2 }, color: '#b84836', desc: '압축 연료통이 달린 중화기. 근거리 관통 지속 화력을 뿜는다.' },
  grenade: { cat: 'use', icon: 'grenade', name: '수류탄', price: 0, throw: true, mil: true, color: '#4a5a3a', desc: '안전핀을 뽑으면 몇 초 뒤 터진다. 아무 데서나 쓸 물건이 아니다.' },
  hardhat: { cat: 'gear', slot: 'head', icon: 'helmet', name: '안전모', price: 0, def: 1, site: true, color: '#e8b830', desc: '현장 입구 선반에 걸려 있는 안전모. 일이 끝나면 선반에 돌려놓는다.' }, // csite.js; never goes in the bag
  helmet: { cat: 'gear', slot: 'head', icon: 'helmet', name: '방탄 헬멧', price: 0, def: 4, bonus: { cha: -1 }, mil: true, color: '#4e5a3e', desc: '무겁고 답답하지만 머리는 확실히 지켜 준다.' },
  ration: { cat: 'use', icon: 'ration', name: '전투식량', price: 0, hp: 35, sta: 10, mil: true, color: '#6a6a48', desc: '물 붓고 기다리면 비빔밥이 된다. 맛은 그럭저럭.' },
  skincare: { cat: 'use', icon: 'pack', name: '스킨케어 세트', price: 200000, perm: { cha: 1 }, color: '#e8d0d8', desc: '꾸준히 바르면 인상이 달라진다. 매력이 영구히 1 오른다 (최대 +2).' },
};
const CAT_ORDER = { weapon: 0, gear: 1, use: 2, misc: 3 }, STACK = 10, BAG_SIZE = 24;
const SHOPS = {
  shelf: { title: '먹을거리 진열대', items: ['gimbap', 'ramen'] },
  fridge: { title: '음료 냉장고', items: ['drink', 'coffee'] },
  rest: { title: '반달 휴게소 매점', items: ['udon', 'walnut', 'coffee'] },
  village: { title: '들녘상회', items: ['gimbap', 'ramen', 'drink'] },
  guns: { title: '뒷골목 총포상', items: ['knife', 'longsword', 'pistol', 'shotgun', 'sniper', 'mg', 'flamethrower', 'ammo_pack_pistol', 'ammo_pack_shotgun', 'ammo_pack_rifle', 'ammo_pack_fuel', 'vest', 'gloves', 'cap', 'boots'] },
  cafe: { title: '별무리 카페', items: ['americano', 'latte', 'cake'], eat: true }, // eat: served at a table, eaten on the spot
  burger: { title: '한입버거', items: ['bset', 'cheese', 'fries', 'cola'], eat: true },
  korean: { title: '들마루 식당', items: ['kimchi', 'doenjang', 'jeyuk', 'sundubu'], eat: true },
  western: { title: '초아 키친', items: ['pasta', 'risotto', 'steak'], eat: true },
  snack: { title: '골목분식', items: ['tteok', 'gimbap2', 'ramyeon', 'sundae'], eat: true },
  pharm: { title: '원내 약국', items: ['painkiller', 'bandage', 'vitamin', 'stim_atk', 'stim_speed', 'stim_focus'] },
  clothes: { title: '초아 백화점 · 패션 의류', items: ['tshirt', 'sweater', 'shirt', 'cardigan', 'dress', 'swimsuit', 'jacket', 'jeans', 'skirt', 'shorts', 'slacks', 'sneakers', 'loafers', 'runshoes', 'sunglass'] },
  beauty: { title: '초아 백화점 · 화장품', items: ['skincare', 'perfume', 'watch'] },
};
Object.assign(ITEMS, PLACE_ITEMS); Object.assign(SHOPS, PLACE_SHOPS); // beach.js
// ---- bag: fixed slots (null = empty), consumables stack up to STACK ----
const countItem = id => G.bag.slots.reduce((n, s) => n + (s && s.id === id ? s.n : 0), 0);
const stacks = id => ITEMS[id].cat === 'use' || ITEMS[id].cat === 'misc'; // misc: tools and goods to sell (mount.js), stack but can't be used
const stackMaxOf = id => (ITEMS[id] && ITEMS[id].stackMax) || (stacks(id) ? STACK : 1);
function addItem(id, n = 1) {
  const it = ITEMS[id];
  if (it && it.grants) return addItem(it.grants[0], it.grants[1] * n);
  if (typeof codexMark === 'function') codexMark(id);
  const st = stackMaxOf(id), sl = G.bag.slots;
  for (const s of sl) if (s && s.id === id && s.n < st) { const k = Math.min(n, st - s.n); s.n += k; n -= k; if (!n) return true; }
  for (let i = 0; i < sl.length && n; i++) if (!sl[i]) { const k = Math.min(n, st); sl[i] = { id, n: k }; n -= k; }
  return n === 0;
}
const bagRoom = id => {
  const it = ITEMS[id];
  if (it && it.grants) return bagRoom(it.grants[0]);
  const st = stackMaxOf(id);
  return G.bag.slots.some(s => !s || (s.id === id && stacks(id) && s.n < st));
};
const QUEST_ITEMS = new Set(['secret_doc', 'smuggle_crate', 'vip_parcel', 'wet_contrab']);
const MIL_PAWN = { rifle: 450000, bayonet: 60000, helmet: 90000, grenade: 40000 };
function sellBackPrice(id, allowMil = false) {
  const it = ITEMS[id];
  if (!it || QUEST_ITEMS.has(id) || it.site) return 0;
  if (it.mil) return allowMil ? (MIL_PAWN[id] || 0) : 0;
  if (!(it.price > 0)) return 0;
  return Math.max(500, Math.round(it.price * 0.50 / 100) * 100);
}
function sellableBagSlots(allowMil = false) {
  const out = [];
  for (let i = 0; i < G.bag.slots.length; i++) {
    const sl = G.bag.slots[i];
    if (!sl) continue;
    const price = sellBackPrice(sl.id, allowMil);
    if (price > 0) out.push({ idx: i, id: sl.id, n: sl.n, price });
  }
  return out;
}
function cleanupQuickIfGone(id) {
  if (!Array.isArray(G.quick)) return;
  if (countItem(id) <= 0 && !equipped().includes(id)) {
    G.quick = G.quick.map(q => (q === id ? null : q));
  }
}
function discardBagSlot(idx, U) {
  const sl = G.bag.slots[idx];
  if (!sl) return flash('비어 있는 칸이다.');
  const it = ITEMS[sl.id];
  if (QUEST_ITEMS.has(sl.id) || it.site) return flash('진행 중인 의뢰·현장 물품은 버릴 수 없다.');
  const valuable = (it.price || 0) >= 50000 || it.cat === 'weapon' || it.cat === 'gear' || it.mil;
  if (valuable && U && U.dropConfirm !== idx) {
    U.dropConfirm = idx;
    return flash(`정말 [${it.name}]을(를) 버릴까? 한 번 더 누르면 버린다.`);
  }
  if (U) U.dropConfirm = null;
  const id = sl.id;
  if (--sl.n <= 0) G.bag.slots[idx] = null;
  cleanupQuickIfGone(id);
  flash(`[${it.name}] 1개를 버렸다.`);
}
function sortBag() { // merge stacks, then weapons, gear, consumables; empty slots at the end
  const tot = {}; for (const s of G.bag.slots) if (s) tot[s.id] = (tot[s.id] || 0) + s.n;
  G.bag.slots = Array(BAG_SIZE).fill(null);
  Object.keys(tot).sort((a, b) => CAT_ORDER[ITEMS[a].cat] - CAT_ORDER[ITEMS[b].cat] || ITEMS[b].price - ITEMS[a].price || a.localeCompare(b)).forEach(id => addItem(id, tot[id]));
}
// stats: base (CYOA later) + equipment bonuses; attack/defence derive from them
const STATS = [['str', '근력'], ['dex', '민첩'], ['con', '체질'], ['int', '지능'], ['cha', '매력'], ['luk', '행운']], STAT_MAX = 30;
const EQUIP_SLOTS = [['weapon', '무기'], ['head', '머리'], ['body', '상의'], ['bottom', '하의'], ['shoes', '신발'], ['acc', '장신구']];
const equipped = () => EQUIP_SLOTS.map(([k]) => G.equip[k]).filter(Boolean);
const statOf = k => {
  const sf = typeof outfitStyleFx === 'function' ? outfitStyleFx() : null;
  const stBonus = sf && sf.stats ? (sf.stats[k] || 0) : 0;
  return Math.max(1, G.stats[k] + equipped().reduce((n, id) => n + ((ITEMS[id].bonus || {})[k] || 0), 0) + stBonus);
};
// Outfit style preference bonuses & trade-offs (style_fem / style_neat / style_casual)
function outfitStyleFx() {
  const eq = (typeof G !== 'undefined' && G.equip) || {};
  const b = eq.body, bt = eq.bottom, sh = eq.shoes, hd = eq.head;
  const out = { stats: {}, stressMul: 1, speedMul: 1, runDrainMul: 1, studyMul: 1 };
  if (typeof hasTrait !== 'function') return out;
  if (hasTrait('style_fem')) {
    if (['dress', 'cardigan'].includes(b) || bt === 'skirt') { out.stats.cha = 2; out.stressMul = 0.88; }
    else if (b === 'vest' || sh === 'boots' || hd === 'helmet') { out.stressMul = 1.15; }
  }
  if (hasTrait('style_neat')) {
    if (['shirt', 'jacket'].includes(b) || bt === 'slacks' || sh === 'loafers') { out.stats.int = 1; out.stats.cha = 1; out.studyMul = 1.10; }
    else if (b === 'hoodie' || b === 'swimsuit' || bt === 'shorts') { out.stats.cha = -1; }
  }
  if (hasTrait('style_casual')) {
    const casTop = ['hoodie', 'tshirt', 'sweater'].includes(b);
    const casBot = ['jeans', 'shorts'].includes(bt);
    const casShoe = ['sneakers', 'runshoes'].includes(sh);
    if ((casTop && casBot) || casShoe) { out.speedMul = 1.06; out.runDrainMul = 0.85; }
    if (['jacket', 'dress'].includes(b)) { out.runDrainMul *= 1.10; }
  }
  return out;
}
const skillOf = k => (G.skill[k] || 0) + equipped().reduce((n, id) => n + ((ITEMS[id].skillBonus || {})[k] || 0), 0);
const hasBuff = id => !!(G.buffs && (G.buffs[id] || 0) > now);
const isNightNow = () => { const h = (G.minutes / 60) % 24; return h >= 20 || h < 5; };
const attackOf = () => {
  const strNow = statOf('str');
  const wpn = G.equip.weapon;
  const isGun = ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(wpn);
  const strAtk = isGun
    ? Math.round(strNow * 1.1)
    : Math.round(strNow * 1.5 + Math.max(0, strNow - 8) * 1.0);
  const base = strAtk + equipped().reduce((n, id) => n + (ITEMS[id].atk || 0), 0)
    + (typeof hasTrait === 'function' ? (hasTrait('brawler') ? 6 : 0) + (hasTrait('pw_wildsense') ? 10 : 0) + (hasTrait('tie_black') ? 5 : 0) : 0)
    + (G.origin === 'orig_vet' ? 4 : 0) + (G.scenario === 'sc_outlaw' ? 3 : 0)
    + (hasTrait('pk_fighter') && !G.equip.weapon ? 6 : 0)
    + (typeof codexCombatBonus === 'function' ? codexCombatBonus().atk : 0)
    + (hasBuff('atk') ? 18 : 0) - ((G.addict || 0) >= 80 ? 6 : 0);
  const nocMul = (typeof hasTrait === 'function' && hasTrait('vow_nocturnal') && isNightNow()) ? 1.12 : 1;
  return Math.max(4, Math.round(base * nocMul));
};
const defenceOf = () => statOf('con') + equipped().reduce((n, id) => n + (ITEMS[id].def || 0), 0)
  + (typeof codexCombatBonus === 'function' ? codexCombatBonus().def : 0)
  + (typeof hasTrait === 'function' && hasTrait('pw_ironbody') ? 6 : 0);
const josa = (w, a, b) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
const TV_LINES = ['뉴스: 이번 주 밤 기온이 평년보다 조금 높다고 합니다.', '드라마: "그때 초아역 앞에서 잡았어야 했는데..."', '예능: 달빛 상점가 골목분식 떡볶이 편 재방송이 나온다.', '날씨: 내일도 맑음. 바닷바람은 저녁에 좀 불겠다.'];

setArea(Q.has('area') && AREAS[Q.get('area')] ? Q.get('area') : 'town');
const G = {
  day: 1, minutes: (Q.has('time') ? +Q.get('time') : 17) * 60, money: 100000, hp: 82, hpMax: 100, sta: 100, staMax: 100, tired: false, bagHits: 0, // hp: mostly for fights; sta: running and effort
  bag: { slots: Array(BAG_SIZE).fill(null) }, equip: { weapon: null, head: null, body: 'hoodie', bottom: 'jeans', shoes: 'sneakers', acc: null },
  look: CharRig.loadLook(),
  stats: { str: 6, dex: 7, con: 6, int: 7, cha: 5, luk: 5 }, traits: [], name: '나', origin: null, species: 'sp_human', scenario: 'sc_chill', metroStation: 0, metroPaid: false, // intro.js CYOA sets these
  cars: [], car: null, driving: false, wheel: 0, // start on foot: earn scooter -> city -> sedan -> sports!
  inside: null, street: { x: 0, cam: 0 }, tvOn: false, sbag: { a: 0, v: 0 }, ui: null, action: null,
  msg: { text: '', until: 0 }, seg: null, segT: 0, cam: 0, fade: null, study: 0, lastSleepAt: -9999, medCdUntil: 0, lottoDay: { day: 1, n: 0 }, transit: null, quick: [null, null, null, null, null],
  buffs: { atk: 0, speed: 0, focus: 0 }, addict: 0, startLoc: 'st_apt', synergies: [], goalsDone: {}, statsLog: { bear: 0, ginseng: 0, bluefin: 0, gambleDay: 1 },
  wrapOff: 0, // loop areas: how far the camera has wrapped, so sky and far layers keep moving smoothly
  stress: 0, exercise: 0, exGains: 0, perm: { cha: 0 }, // stress lowers max HP; running long enough raises 체질
  skill: { serve: 0, cook: 0, carry: 0, drive: 0, fish: 0, sales: 0, coding: 0, finance: 0, medical: 0, golf: 0 }, xp: {}, certs: [], site: { on: false, carrying: false, trips: 0, earned: 0, day: 0 }, // work.js
  week: { next: 1 + 7, owed: 0 }, estate: [], // rent day and owned property (work.js)
  baseLoot: { ...BASE_STOCK }, jobs: {}, port: {}, orders: [], rider: { on: false, task: null, next: 0, done: 0, earned: 0 }, mkt: null, quests: {}, // phone.js + quests
};
const player = { x: Q.has('x') ? +Q.get('x') : AREA.id === 'town' ? 6010 : 240, y: 612, face: 1, run: false, moving: false, t: 0, actAnim: null, actT: 0, actDur: 0 };
let _streetLights = [];
let now = 0;
addItem('drink');
// ---- 5-slot combat & life quickbar (1~5 keys, 인생게임 6 style!) ----
const canQuickBind = id => !!(id && ITEMS[id] && (ITEMS[id].cat === 'weapon' || (ITEMS[id].cat === 'use' && !ITEMS[id].throw && !ITEMS[id].perm)));
function ensureQuick() { if (!Array.isArray(G.quick) || G.quick.length !== 5) G.quick = [null, null, null, null, null]; return G.quick; }
function autoFillQuick() {
  const q = ensureQuick();
  const want = [];
  if (G.equip.weapon && canQuickBind(G.equip.weapon)) want.push(G.equip.weapon);
  for (const s of G.bag.slots) if (s && ITEMS[s.id]?.cat === 'weapon' && !want.includes(s.id)) want.push(s.id);
  for (const id of ['bandage', 'painkiller', 'vitamin', 'drink']) if (countItem(id) > 0 && !want.includes(id)) want.push(id);
  for (let i = 0; i < 5; i++) q[i] = want[i] || null;
}
function bindQuick(idx, id) {
  const q = ensureQuick();
  if (idx < 0 || idx > 4 || !canQuickBind(id)) return false;
  if (q[idx] === id) { q[idx] = null; return 'off'; }
  for (let i = 0; i < 5; i++) if (q[i] === id) q[i] = null;
  q[idx] = id;
  return 'on';
}
function useQuick(idx) {
  if (G.ui || G.fade || G.transit) return;
  const q = ensureQuick(), id = q[idx];
  if (!id || !ITEMS[id]) return say(`${idx + 1}번 퀵슬롯이 비어 있다. (가방에서 무기·약품 선택 후 1~5로 등록)`, 2.2);
  const it = ITEMS[id];
  if (it.cat === 'weapon') {
    if (AREA && (AREA.id === 'ringarena' || AREA.id === 'prison')) {
      return say('이 구역에서는 무기를 꺼낼 수 없다! 맨손으로 싸워야 한다.', 2.4);
    }
    if (typeof hasTrait === 'function' && hasTrait('vow_pacifist') && ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(id)) {
      return say('비살상 맹세 중이라 총기류는 장착할 수 없다.', 2.5);
    }
    if (G.equip.weapon === id) {
      if (!addItem(id)) return say('가방이 꽉 차서 무기를 집어넣을 수 없다.', 2);
      G.equip.weapon = null;
      return say(`${it.name} 해제 (맨손)`, 1.6);
    }
    const bi = G.bag.slots.findIndex(s => s && s.id === id);
    if (bi < 0) return say(`가방에 ${it.name}${josa(it.name, '이', '가')} 없다.`, 2);
    const old = G.equip.weapon;
    G.equip.weapon = id;
    G.bag.slots[bi] = old ? { id: old, n: 1 } : null;
    const ammoId = typeof Combat !== 'undefined' && Combat.ammoFor && Combat.ammoFor(id);
    const ammoTxt = ammoId ? ` (탄약 ${countItem(ammoId)}발)` : '';
    return say(`${it.name} 장착!${ammoTxt}`, 1.8);
  }
  if (it.cat === 'use') {
    if (countItem(id) <= 0) return say(`${it.name}${josa(it.name, '이', '가')} 다 떨어졌다.`, 2);
    const noEat = canEatFood(id, it);
    if (noEat) return say(noEat, 2.5);
    const fighting = typeof Combat !== 'undefined' && Combat.inCombat && Combat.inCombat();
    if (fighting && !it.med) return say('전투 중에는 식사할 수 없다! 진통제·구급 키트만 사용 가능.', 2.2);
    if (fighting && it.med && now < (G.medCdUntil || 0)) return say(`약품 사용 대기 중 (${(G.medCdUntil - now).toFixed(1)}초)`, 1.5);
    takeItem(id, 1);
    if (fighting && it.med) G.medCdUntil = now + 2.5;
    const cm = eatAll(it, id);
    return say(`${it.name} 사용!${fxText(it, cm, id)} (남은 ${countItem(id)}개)`, 2.2);
  }
}
autoFillQuick();
initMarket();
ROOMS.home.acts.push({ x: 400, id: 'parcel', label: '문 앞 배달 가져오기', when: () => hasArrivedOrderFor('home') });
if (ROOMS.rooftop) ROOMS.rooftop.acts.push({ x: 392, id: 'parcel', label: '문 앞 배달 가져오기', when: () => hasArrivedOrderFor('rooftop') });
// stress 0..100: work adds it, sleep, rest and a good meal take it off. Above 50 it eats into max HP.
const addStress = v => { G.stress = clamp(G.stress + (v > 0 ? v * stressMul() : v), 0, 100); }; // traits: 강심장 / 예민함 (intro.js)
// Unwinding (rests, food, swims, views) wears off within a day: each one counts for 0.7× the one before it, back to
// full after a night's sleep. Returns what was actually taken off, for the message.
const relax = v => {
  const R = G.relax && G.relax.day === G.day ? G.relax : (G.relax = { day: G.day, n: 0 });
  const mul = (typeof hasTrait === 'function' ? (hasTrait('pw_zen') ? 1.5 : 1) * (hasTrait('regular') ? 1.4 : 1) * (hasTrait('pet_cat') ? 1.25 : 1) * (hasTrait('tie_white_alter') && AREA.id === 'beach' ? 2.0 : 1) : 1);
  const d = Math.max(0.5, v * mul * 0.7 ** R.n); R.n++; addStress(-d); return Math.round(d * 10) / 10;
};
// Paid meals & cafe drinks have their own gentler decay (0.82^n) separate from free benches so dining out always feels worthwhile!
const relaxMeal = v => {
  const M = G.mealCalmDay && G.mealCalmDay.day === G.day ? G.mealCalmDay : (G.mealCalmDay = { day: G.day, n: 0 });
  const mul = (typeof hasTrait === 'function' ? (hasTrait('pw_zen') ? 1.5 : 1) * (hasTrait('regular') ? 1.4 : 1) * (hasTrait('pet_cat') ? 1.25 : 1) : 1);
  const d = Math.max(1, v * mul * 0.82 ** M.n); M.n++; addStress(-d); return Math.round(d * 10) / 10;
};
const calmMsg = d => (d >= 1 ? ` 스트레스 -${Math.round(d)}` : ' 기분은 그대로다.');
const restedInfo = () => {
  const r = G.rested;
  if (!r || !r.until) return { active: false, tier: 0, remMin: 0, xpMul: 1, payMul: 1, stressMul: 1, staBonus: 0, label: '' };
  const cur = (G.day - 1) * 1440 + G.minutes;
  const rem = Math.max(0, Math.round(r.until - cur));
  if (rem <= 0) return { active: false, tier: 0, remMin: 0, xpMul: 1, payMul: 1, stressMul: 1, staBonus: 0, label: '' };
  const t2 = r.tier >= 2;
  return {
    active: true, tier: t2 ? 2 : 1, remMin: rem,
    xpMul: t2 ? 1.35 : 1.25,
    payMul: t2 ? 1.15 : 1.10,
    stressMul: t2 ? 0.70 : 0.80,
    staBonus: t2 ? 25 : 15,
    label: t2 ? '특급 숙면' : '숙면 버프',
  };
};
const staMaxOf = () => Math.max(40, (G.staMax || 100) + restedInfo().staBonus - ((G.addict || 0) >= 80 ? 25 : (G.addict || 0) >= 50 ? 15 : 0));
function restRecover(baseSta, baseCalm = 0, capKey = null, maxUses = 0) {
  if (capKey && maxUses > 0) {
    const D = G.dailyCap && G.dailyCap.day === G.day ? G.dailyCap : (G.dailyCap = { day: G.day, counts: {} });
    const used = D.counts[capKey] || 0;
    if (used >= maxUses) return { ok: false, sta: 0, calm: 0, left: 0 };
    D.counts[capKey] = used + 1;
    const prev = G.sta;
    G.sta = Math.min(staMaxOf(), G.sta + baseSta);
    const calm = baseCalm ? relax(baseCalm) : 0;
    return { ok: true, sta: Math.round(G.sta - prev), calm, left: maxUses - D.counts[capKey] };
  }
  const R = G.restDay && G.restDay.day === G.day ? G.restDay : (G.restDay = { day: G.day, n: 0 });
  const gain = Math.max(4, Math.round(baseSta * 0.7 ** R.n));
  R.n++;
  const prev = G.sta;
  G.sta = Math.min(staMaxOf(), G.sta + gain);
  const calm = baseCalm ? relax(baseCalm) : 0;
  return { ok: true, sta: Math.round(G.sta - prev), calm, left: -1, decayed: R.n > 2 };
}
const hpMaxOf = () => Math.max(40, Math.round(100 + (G.stats.con - 6) * 5 - Math.max(0, G.stress - 50) * 0.6
  + (typeof hasTrait === 'function' ? (hasTrait('pw_ironbody') ? 40 : 0) - (hasTrait('fragile') ? 20 : 0) : 0)
  - ((G.addict || 0) >= 80 ? 25 : 0)));
const EXERCISE_NEED = () => Math.round((60 + G.exGains * 30) * (typeof hasTrait === 'function' && hasTrait('pw_ironbody') ? 0.5 : 1)); // seconds of running for the next 체질 point
function hospitalize(cause = null) { // fainted: outer areas evacuate to rural 들녘 보건지소 (prevents city warp exploit!), unpaid fees go to weekly debt!
  if (cause === 'ranger' && typeof sendToPrison === 'function') {
    return sendToPrison('공무집행방해 · 밀렵 단속 저항', 270, 2200000);
  }
  const outer = ['farm', 'mount', 'herbvalley', 'huntground', 'highway', 'beach', 'ocean', 'deepsea'].includes(AREA.id);
  const rescue = ['mount', 'herbvalley', 'huntground', 'ocean', 'deepsea'].includes(AREA.id);
  const totalBill = rescue ? 300000 : outer ? 180000 : 150000;
  fade(() => {
    if (typeof Combat !== 'undefined') Combat.clearProjectiles();
    G.driving = false; G.rider.task = null;
    if (outer) {
      goArea('farm', doorOf('farm', 'rclinic'));
      player.y = 612;
    } else {
      goArea('town', doorOf('town', 'hospital'));
      enterRoom(BUILDINGS.find(b => b.id === 'hospital'), 620);
    }
    const paid = Math.min(G.money, totalBill);
    const unpaid = totalBill - paid;
    G.money -= paid;
    if (unpaid > 0 && G.week) G.week.owed = (G.week.owed || 0) + unpaid;
    G.minutes += 360; G.hp = Math.round(hpMaxOf() * 0.45); G.sta = 35; addStress(15);
    const opener = cause === 'site_accident'
      ? '정신 드세요? 공사장 낙하물에 머리를 맞아서 실려 오셨어요. 현장에선 안전모 꼭 쓰셔야죠!'
      : cause === 'gun'
      ? '어휴, 총상이라니... 진짜 큰일 날 뻔했어요.'
      : cause === 'animal'
      ? '정신 드세요? 야생 짐승한테 크게 당해서 구조대가 실어 왔어요.'
      : '눈 뜨셨네요. 길에서 쓰러져 계신 걸 누가 신고해 줘서 겨우 옮겨 왔어요.';
    const feeLine = unpaid > 0
      ? `응급·이송비 총 ${fmtMoney(totalBill)} 중 ${fmtMoney(paid)} 수납, 미납액 ${fmtMoney(unpaid)}은 주간 고지서로 청구됩니다.`
      : `응급${rescue ? ' 구조·이송' : ''} 치료비 ${fmtMoney(paid)}이 수납 처리됐습니다.`;
    dialog(outer ? '들녘 보건지소 의사' : '간호사', [opener, outer ? '외곽이라 일단 가까운 들녘 보건지소에서 급한 처치부터 했습니다.' : '일단 급한 처치는 다 해 뒀으니까 며칠은 좀 사리면서 다니세요.', feeLine]);
  });
}

const upLv = id => (G.upgrades && G.upgrades[id]) || 0;
const hasUp = id => upLv(id) > 0;
const CHARITY_COSTS = [1500000, 3000000, 5000000, 8000000, 12000000];
function openCharityMenu() {
  G.perm = G.perm || {};
  const done = G.perm.luk || 0;
  const maxL = CHARITY_COSTS.length;
  const opts = [];
  if (done >= maxL) {
    opts.push({ label: `💖 초아동 자선 기부 완료 (${done}/${maxL}단계)`, sub: '영구 행운 +5 최대치 달성! 초아동 명예 후원자입니다.', price: 0, run: () => dialog('초아동 자선 기금', ['그동안 보내 주신 따뜻한 후원 덕분에 초아동 복지관이 번듯하게 섰습니다. 언제나 행운이 함께하길 빕니다!']) });
  } else {
    const cost = CHARITY_COSTS[done];
    opts.push({
      label: `💖 초아동 자선 기부 ${done + 1}단계 (영구 행운 +1)`,
      sub: `현재 행운 ${statOf('luk')} · 누적 기부 ${done}/${maxL}회 · 스트레스 -15 동시 해소`,
      price: cost,
      run: () => fade(() => {
        G.perm.luk = done + 1;
        G.stats.luk = Math.min(STAT_MAX, G.stats.luk + 1);
        addStress(-15);
        dialog('초아동 자선 기금', [
          `감사합니다! ${fmtMoney(cost)} 기부가 초아동 아동·의료 복지 기금으로 전달되었습니다.`,
          `마음이 한결 따뜻해지며 묘하게 운이 트이는 기분이 든다. (영구 행운 +1 → 현재 ${statOf('luk')} · 스트레스 -15)`,
        ]);
      }),
    });
  }
  opts.push({ label: '돌아가기', sub: '', price: 0, run: () => {} });
  choose(`초아동 자선 기부 모금함 · 행운 ${statOf('luk')} (${done}/${maxL})`, opts);
}
function openClinicUpgrades() {
  G.upgrades = G.upgrades || {};
  const nLv = upLv('nootropic');
  const nPrice = nLv === 0 ? 3500000 : 7000000;
  const hasRef = hasUp('reflex');
  const hasCalm = hasUp('calm_clinic');
  choose('초아 연합병원 · 고가 전문 클리닉 (영구 성장 시술)', [
    {
      label: nLv >= 2 ? '🧠 인지 기능 강화 처방 (최대 2단계 완료)' : `🧠 인지 기능 강화 처방 ${nLv + 1}단계 (누트로픽 임상)`,
      sub: nLv >= 2 ? '적용 중: 모든 능력치·숙련 XP 영구 +40%' : `영구 효과: 모든 능력치·숙련 학습 XP +20% (현재 +${nLv * 20}% → +${(nLv + 1) * 20}%)`,
      price: nLv >= 2 ? 0 : nPrice,
      run: () => {
        if (nLv >= 2) return say('이미 인지 기능 강화 처방을 2단계까지 마쳤다.', 2.5);
        fade(() => {
          G.minutes += 120; G.upgrades.nootropic = nLv + 1;
          dialog('초아 연합병원 전문의', [`인지 기능 강화 ${nLv + 1}단계 처방이 완료되었습니다.`, `앞으로 공부·훈련·업무 숙련 성장 속도가 영구적으로 +${(nLv + 1) * 20}% 빨라집니다!`]);
        });
      },
    },
    {
      label: hasRef ? '⚡ 신경 반사 바이오피드백 (수료 완료)' : '⚡ 신경 반사 교정 훈련 (바이오피드백)',
      sub: hasRef ? '적용 중: 모든 미니게임 판정 폭 영구 +18%' : '영구 효과: 모든 작업·시험·낚시·골프 미니게임 판정 폭 +18%',
      price: hasRef ? 0 : 4000000,
      run: () => {
        if (hasRef) return say('이미 신경 반사 교정 훈련을 마쳤다.', 2.5);
        fade(() => {
          G.minutes += 120; G.upgrades.reflex = 1;
          dialog('초아 연합병원 전문의', ['신경 반사 바이오피드백 훈련을 마쳤습니다!', '손끝 감각과 집중 반응이 또렷해져 모든 미니게임 판정 폭이 영구 +18% 넓어집니다.']);
        });
      },
    },
    {
      label: hasCalm ? '🌿 심신 안정 클리닉 코스 (수료 완료)' : '🌿 심신 안정 클리닉 프로그램',
      sub: hasCalm ? '적용 중: 모든 활동 스트레스 누적 영구 -20%' : '영구 효과: 일·공부·전투 등 모든 스트레스 누적량 영구 -20%',
      price: hasCalm ? 0 : 3000000,
      run: () => {
        if (hasCalm) return say('이미 심신 안정 프로그램을 수료했다.', 2.5);
        fade(() => {
          G.minutes += 90; G.upgrades.calm_clinic = 1; addStress(-25);
          dialog('초아 연합병원 전문의', ['심신 안정 클리닉 프로그램을 수료하셨습니다.', '앞으로 어떤 활동을 해도 스트레스 누적량이 영구적으로 20% 줄어듭니다.']);
        });
      },
    },
  ]);
}
function onNewDay() {
  if (G.day % 7 === 0 && typeof weeklyBaseResupply === 'function') weeklyBaseResupply();
  if (typeof hasTrait === 'function' && hasTrait('vow_gambler')) {
    const lastG = (G.statsLog && G.statsLog.gambleDay) || 1;
    if (G.day - lastG >= 3) {
      addStress(6);
      say('도박사의 피: 며칠째 판을 못 굴려 손이 근질거린다… (스트레스 +6)', 3.5);
    }
  }
}
function sleepAt(msg, stressDrop = 30, tier = 1) {
  const curAbs = (G.day - 1) * 1440 + G.minutes;
  if (G.lastSleepAt > -9000 && curAbs - G.lastSleepAt < 360) {
    return say('방금 일어나서 아직 눈이 말똥말똥하다. 최소 6시간은 활동하고 자자.', 3);
  }
  fade(() => {
    let rolled = false;
    if (G.minutes >= 8 * 60) { G.day++; rolled = true; }
    G.minutes = 8 * 60;
    G.lastSleepAt = (G.day - 1) * 1440 + G.minutes;
    G.rested = { until: G.lastSleepAt + 720, tier: tier >= 2 ? 2 : 1 };
    addStress(-stressDrop);
    G.relax = null; G.mealCalmDay = null; G.studyDay = null; G.gymDay = null; G.restDay = null;
    G.hpMax = hpMaxOf(); G.hp = G.hpMax; G.sta = staMaxOf(); G.tvOn = false;
    if (rolled) onNewDay();
    const ri = restedInfo();
    const buffMsg = ` [${ri.label} 12시간: XP +${Math.round((ri.xpMul - 1) * 100)}% · 급여 +${Math.round((ri.payMul - 1) * 100)}% · 스트레스 -${Math.round((1 - ri.stressMul) * 100)}% · 최대 STA +${ri.staBonus}]`;
    say(msg + buffMsg, 4.8);
  });
}
const shopPriceOf = (U, it) => {
  let p = it.price;
  if (U && U.title === SHOPS.guns.title) {
    if (G.quests && G.quests.q_rat === 'done') p = Math.round(p * 0.85 / 100) * 100;
    if (it.grants && typeof hasSynergy === 'function' && hasSynergy('syn_fixer')) p = Math.round(p * 0.80 / 100) * 100;
  }
  if (U && (U.title === SHOPS.clothes.title || U.title === SHOPS.beauty.title) && typeof hasAffPassive === 'function' && hasAffPassive('white')) {
    p = Math.round(p * 0.85 / 100) * 100;
  }
  if (U && U.title === SHOPS.pharm.title && typeof hasAffPassive === 'function' && hasAffPassive('nurse')) {
    p = Math.round(p * 0.85 / 100) * 100;
  }
  if (U && (U.title === SHOPS.shelf.title || U.title === SHOPS.fridge.title) && typeof hasAffPassive === 'function' && hasAffPassive('clerk')) {
    p = Math.round(p * 0.85 / 100) * 100;
  }
  if (U && (U.title === SHOPS.cafe.title || U.title === SHOPS.western.title) && typeof hasAffPassive === 'function' && hasAffPassive('cafe')) {
    p = Math.round(p * 0.80 / 100) * 100;
  }
  if (U && (U.title === SHOPS.burger.title || U.title === SHOPS.snack.title || U.title === SHOPS.korean.title) && typeof hasAffPassive === 'function' && hasAffPassive('diner')) {
    p = Math.round(p * 0.85 / 100) * 100;
  }
  return p;
};
const say = (s, d = 3) => { G.msg.text = s; G.msg.until = now + d; };
const fade = fn => { if (!G.fade) G.fade = { t: 0, fn, done: false }; };
const openUI = (kind, o) => { G.ui = { kind, sel: 0, flash: '', flashT: -9, t: now, ...o }; };
const dialog = (name, lines, onDone) => openUI('dialog', { name, lines, i: 0, onDone });
const openShop = id => openUI('shop', SHOPS[id]);
const openMenu = (tab = 0) => openUI('menu', { tab, col: 0, row: 0 });
const choose = (title, opts, extra) => openUI('choice', { title, opts, ...extra }); // opts: [{ label, sub, price, run }]
const flash = s => { if (!G.ui) return say(s, 2.5); G.ui.flash = s; G.ui.flashT = now; };
const cycle = (sel, n, I) => (sel + (I.down ? 1 : 0) - (I.up ? 1 : 0) + n) % n;
const roomOf = id => ROOMS[id];
const worldW = () => (G.inside ? roomOf(G.inside).w : WORLD_W);
const camFor = x => { const c = x - W / 2 + player.face * (G.driving ? 300 : 90); return !G.inside && AREA.loop ? c : clamp(c, 0, worldW() - W); };

function enterRoom(b, x) {
  G.street = { x: b.door, cam: AREA.loop ? b.door - W / 2 + 90 : clamp(b.door - W / 2 + 90, 0, WORLD_W - W) }; // come back out facing the door
  const RM = roomOf(b.inside);
  G.inside = b.inside; player.x = x ?? RM.door; player.y = 642; player.face = 1;
  pushOut(RM, player);
  G.cam = camFor(player.x);
  // Unlock alley manhole shortcut in 달빛 상점가 once player discovers underground black market!
  if (b.inside === 'market' && !G.foundMarket) {
    G.foundMarket = true;
    say('지하 암시장의 비밀 통로를 파악했다! 앞으로 달빛 상점가 뒷골목 맨홀 지름길로 바로 드나들 수 있다.', 5);
  }
  // Sudden underworld medical emergency quest if player holds nurse or doctor license!
  if (b.inside === 'market' && typeof hasCert === 'function' && (hasCert('nurse_lic') || hasCert('doc_lic'))) {
    if (G.bmTrauma && G.bmTrauma.day !== G.day) G.bmTrauma = null;
    const ready = !G.bmTrauma && (!G.bmDocDay || G.day - G.bmDocDay >= 2);
    if (ready && (!G.bmDocDay || Math.random() < 0.6)) {
      G.bmTrauma = { day: G.day, active: true, isDoc: hasCert('doc_lic') };
      say('⚠ 암시장 안쪽 정보상 자리에서 다급한 신음 소리가 들린다… (정보상에게 말 걸기)', 5);
    }
  }
}
function exitRoom() {
  G.inside = null; player.x = G.street.x; player.y = 600; G.cam = G.street.cam;
}
// switch to another area (walking off an edge, or riding there)
function goArea(id, x, face = 1) {
  if (G.barn && id !== 'barnwork') { G.barn.carrying = null; G.barn.on = false; }
  setArea(id); G.inside = null; player.x = x; player.face = face; player.y = clamp(player.y, WALK_MIN, WALK_MAX);
  G.wrapOff = 0; G.cam = camFor(x); G.seg = null;
  if (typeof Combat !== 'undefined') Combat.resetArea(id, G.minutes);
}
const travel = (id, x, mins, msg) => fade(() => { goArea(id, x); G.minutes += mins; say(msg); });
const doorOf = (area, id) => AREAS[area].buildings.find(b => b.id === id).door;
const TRAIN_FARM = { label: '들녘역 (들녘마을)', sub: '완행 기차 · 약 50분', price: 20000, run: () => startTransit({ kind: 'subway', fromName: '초아역', toName: '들녘역', destArea: 'farm', destX: doorOf('farm', 'fstation'), destFace: 1, mins: 50, fare: 20000, arriveMsg: '기차를 타고 들녘역에 내렸다.' }) };
const TRAIN_TOWN = { label: '초아역 (초아동)', sub: '완행 기차 · 약 50분', price: 20000, run: () => startTransit({ kind: 'subway', fromName: '들녘역', toName: '초아역', destArea: 'town', destX: doorOf('town', 'station'), destFace: 1, mins: 50, fare: 20000, arriveMsg: '기차를 타고 초아역에 내렸다.' }) };
// Direct highway destinations accessible by intercity bus or taxi (eliminates empty highway walking/driving grind!)
const HIGHWAY_DESTS = [
  { name: '매봉산 등산로 입구', area: 'mount',   x: 260,    busFare: 2500, busMin: 26, taxiFare: 18000, taxiMin: 15 },
  { name: '바람곶 해수욕장',    area: 'beach',   x: 240,    busFare: 3500, busMin: 35, taxiFare: 26000, taxiMin: 22 },
  { name: '바람곶 원전 정문',   area: 'highway', x: 99480,  busFare: 3500, busMin: 32, taxiFare: 24000, taxiMin: 20 },
  { name: '제7사단 위병소 앞',  area: 'highway', x: 73370,  busFare: 0,    busMin: 0,  taxiFare: 22000, taxiMin: 18 },
  { name: '들녘마을 어귀',      area: 'farm',    x: 760,    busFare: 3000, busMin: 38, taxiFare: 28000, taxiMin: 24 },
];
const BUS_FARE = 1500;
function startTransit(opts) {
  const kind = opts.kind || 'bus';
  const sceneryArea = kind === 'subway' ? 'tracks' : (opts.intercity ? 'highway' : 'town');
  const startSceneryX = kind === 'subway'
    ? ((opts.destMetroIdx ?? 1) >= (G.metroStation ?? 0) ? 1400 : 7600)
    : (sceneryArea === 'highway' ? (opts.destArea === 'town' ? 102000 : 14000) : player.x);
  let dir = 1;
  if (kind === 'subway') dir = (opts.destMetroIdx ?? 1) >= (G.metroStation ?? 0) ? 1 : -1;
  else if (sceneryArea === 'highway') dir = opts.destArea === 'town' ? -1 : 1;
  else if (AREA.id === 'town' && opts.destArea === 'town') {
    const fw = ((opts.destX - player.x) % AREAS.town.w + AREAS.town.w) % AREAS.town.w;
    dir = fw <= AREAS.town.w / 2 ? 1 : -1;
  }
  const speed = kind === 'subway' ? 1360 : kind === 'taxi' ? (opts.intercity ? 1480 : 1220) : (opts.intercity ? 1040 : 860);
  const dur = clamp(3.6 + (opts.mins || 15) * 0.085, 3.8, 7.2);
  fade(() => {
    G.driving = false; G.inside = null; G.ui = null;
    setArea(sceneryArea);
    if (typeof Combat !== 'undefined') Combat.clearProjectiles();
    player.x = startSceneryX; player.y = 612; player.face = dir;
    G.wrapOff = 0; G.cam = AREA.loop ? startSceneryX - W / 2 : clamp(startSceneryX - W / 2, 0, WORLD_W - W);
    G.transit = {
      kind, intercity: !!opts.intercity,
      fromName: opts.fromName || '', toName: opts.toName || '',
      destArea: opts.destArea, destX: opts.destX, destFace: opts.destFace || 1,
      destMetroIdx: opts.destMetroIdx,
      sceneryArea, sceneryX: startSceneryX, dir, speed, dur, t: 0,
      totalMins: opts.mins || 15, addedMins: 0,
      rush: !!opts.rush, fare: opts.fare || 0,
      wheel: 0, evDone: false,
      arriveMsg: opts.arriveMsg || `${opts.toName}에 도착했다.`,
    };
  });
}
function finishTransit(skipped = false) {
  const T = G.transit;
  if (!T || G.fade) return;
  const rem = Math.max(0, T.totalMins - T.addedMins);
  fade(() => {
    G.minutes += rem;
    while (G.minutes >= 1440) { G.minutes -= 1440; G.day++; onNewDay(); }
    if (T.destMetroIdx != null) G.metroStation = T.destMetroIdx;
    if (T.kind === 'bus') addStress(T.rush ? 4 : 1);
    G.transit = null; G.ui = null;
    goArea(T.destArea, T.destX, T.destFace);
    const extra = T.kind === 'bus' && T.rush ? ' 출퇴근 만원 버스라 좀 지쳤다.' : skipped ? ' (잠깐 눈 붙이니 벌써 도착했다)' : '';
    say(T.arriveMsg + extra, 3.5);
  });
}
function cityRide(kind) {
  const taxi = kind === 'taxi', here = AREA.stops.reduce((a, s) => (wdist(player.x, s.x) < wdist(player.x, a.x) ? s : a)), h = G.minutes / 60 % 24;
  if (!taxi && h < 5) return say('막차가 끊겼다. 첫차는 5시. 택시를 타자.', 3);
  const rush = (h >= 7 && h < 9) || (h >= 18 && h < 20), wait = 3 + Math.floor(Math.random() * 8), night = h < 4;
  const opts = AREA.stops.filter(s => s !== here).map(s => {
    const d = wdist(here.x, s.x), mins = Math.round(taxi ? 3 + d / 2500 : wait + 6 + d / 1200);
    const fare = taxi ? Math.round((3000 + Math.round(d / 5000) * 1000) * (night ? 1.2 : 1) / 100) * 100 : BUS_FARE;
    return taxi
      ? { label: s.name, sub: `택시 · 약 ${mins}분${night ? ' · 심야 할증' : ''}`, price: fare, run: () => startTransit({ kind: 'taxi', fromName: here.name, toName: s.name, destArea: 'town', destX: s.x + 70, mins, fare, arriveMsg: `택시를 타고 ${s.name}에 내렸다.` }) }
      : { label: s.name, sub: `시내버스 · 약 ${mins}분${rush ? ' · 만원 버스' : ''}`, price: fare, run: () => startTransit({ kind: 'bus', fromName: here.name, toName: s.name, destArea: 'town', destX: s.x - 70, mins, rush, fare, arriveMsg: `버스를 타고 ${s.name}에 내렸다.` }) };
  });
  for (const hd of HIGHWAY_DESTS) {
    if (!taxi && !hd.busFare) continue;
    const fare = taxi ? Math.round(hd.taxiFare * (night ? 1.2 : 1) / 100) * 100 : hd.busFare;
    const mins = taxi ? hd.taxiMin : hd.busMin;
    opts.push({
      label: `[외곽] ${hd.name}`,
      sub: `${taxi ? '직통 택시' : '시외버스'} · 약 ${mins}분${taxi && night ? ' · 심야 할증' : ''}`,
      price: fare,
      run: () => startTransit({ kind: taxi ? 'taxi' : 'bus', intercity: true, fromName: here.name, toName: hd.name, destArea: hd.area, destX: hd.x, mins, rush: !taxi && rush, fare, arriveMsg: `${taxi ? '택시' : '시외버스'}를 타고 ${hd.name}에 내렸다.` }),
    });
  }
  choose(`${taxi ? '택시 승강장' : '버스 정류장'} · ${here.name}`, opts);
}
function outerReturnRide(fromLabel) {
  const h = G.minutes / 60 % 24, night = h < 4, busOk = h >= 5;
  const opts = [];
  if (busOk) opts.push({ label: '시외버스 · 초아역 앞', sub: '약 32분 · 초아동 복귀', price: 3500, run: () => startTransit({ kind: 'bus', intercity: true, fromName: fromLabel, toName: '초아역', destArea: 'town', destX: AREAS.town.stops[0].x - 70, mins: 32, fare: 3500, arriveMsg: '시외버스를 타고 초아역 앞에 내렸다.' }) });
  opts.push({ label: '콜택시 · 초아역 앞', sub: `약 20분${night ? ' · 심야 할증' : ''}`, price: Math.round(24000 * (night ? 1.2 : 1) / 100) * 100, run: () => startTransit({ kind: 'taxi', intercity: true, fromName: fromLabel, toName: '초아역', destArea: 'town', destX: AREAS.town.stops[0].x + 70, mins: 20, fare: 24000, arriveMsg: '택시를 타고 초아역 앞에 내렸다.' }) });
  if (AREA.id !== 'beach') opts.push({ label: '콜택시 · 바람곶 해수욕장', sub: '약 15분', price: 18000, run: () => startTransit({ kind: 'taxi', intercity: true, fromName: fromLabel, toName: '바람곶 해변', destArea: 'beach', destX: 240, mins: 15, fare: 18000, arriveMsg: '택시를 타고 바람곶 해변에 내렸다.' }) });
  if (AREA.id !== 'mount') opts.push({ label: '콜택시 · 매봉산 입구', sub: '약 14분', price: 16000, run: () => startTransit({ kind: 'taxi', intercity: true, fromName: fromLabel, toName: '매봉산 입구', destArea: 'mount', destX: 260, mins: 14, fare: 16000, arriveMsg: '택시를 타고 매봉산 입구에 내렸다.' }) });
  choose(`${fromLabel} 정류장`, opts);
}
const firstTrain = fn => () => (G.minutes / 60 < 5 ? say('첫차는 새벽 5시에 있다.') : fn());

// summon the car (outdoors only) or get out; it is left parked out of sight
function toggleCar() {
  if (G.driving) { G.driving = false; return say('차에서 내렸다.', 2); }
  if (typeof hasTrait === 'function' && hasTrait('vow_walker')) return say('뚜벅이 맹세 중이라 자가 차량·스쿠터를 운전할 수 없다.', 2.5);
  if (!G.cars.length) return say('가진 차가 없다.', 2);
  if (G.inside || AREA.under || AREA.noCar) return say('여기서는 차를 부를 수 없다.', 2);
  const ride = id => { G.car = id; G.driving = true; say(`${CARS[id].name}${josa(CARS[id].name, '을', '를')} 불러 탔다.`, 2); };
  if (G.cars.length === 1) return ride(G.cars[0]);
  choose('탈 것 부르기', G.cars.map(id => ({ label: CARS[id].name, sub: CARS[id].desc, price: 0, run: () => ride(id) })));
}
const dealerMenu = () => {
  const opts = Object.keys(CARS).filter(id => !G.cars.includes(id)).map(id => ({ label: CARS[id].name, sub: `${CARS[id].desc} · 최고 ${Math.round(CARS[id].speed / 10)}km/h`, price: CARS[id].price, run: () => { G.cars.push(id); G.car = id; say(`${CARS[id].name} 계약 완료. ${key('car')} 키로 불러 탈 수 있다.`, 4); } }));
  if (!opts.length) return dialog('딜러', ['전시차는 다 가져가셨네요. 신차 들어오면 연락드릴게요.']);
  choose('초아 모터스 · 전시장', opts);
};

// ---- actions ----
const PROP_ACT = {
  taxi: ['택시 타기', () => cityRide('taxi')],
  bus: ['버스 타기', () => cityRide('bus')],
  onramp: ['고속도로 쪽으로 걸어가기', () => fade(() => { goArea('highway', 240); say('국도 갓길로 들어섰다. 들녘마을까지는 한참 걸어야 한다.', 4); })],
  market_manhole: () => G.foundMarket
    ? ['암시장 비밀 맨홀로 내려가기', () => fade(() => { enterRoom({ inside: 'market', door: 38120 }); say('뒷골목 맨홀 지름길을 통해 지하 암시장으로 바로 내려왔다.', 3); })]
    : null,
  busstop: ['버스·콜택시 이용하기', () => outerReturnRide(AREA.name)],
  board: ['열차 타기', () => choose(`초아선 · ${METRO[G.metroStation].name}`, METRO.map((m, i) => ({ m, i })).filter(o => o.i !== G.metroStation).map(({ m, i }) => {
    const mins = 4 + 3 * Math.abs(i - G.metroStation);
    return { label: m.name, sub: `초아선 · 약 ${mins}분`, price: 0, run: () => startTransit({ kind: 'subway', fromName: METRO[G.metroStation].name, toName: m.name, destArea: 'metro', destX: 1580, destMetroIdx: i, mins, fare: 0, arriveMsg: `${m.name} 승강장에 내렸다.` }) };
  }))],
  bench: ['앉아서 쉬기', () => fade(() => { G.minutes += 30; const r = restRecover(30, 3); say(`강바람을 쐬며 30분 쉬었다. (스태미나 +${r.sta})` + calmMsg(r.calm)); })],
  vending: ['음료 뽑기 ₩1,000', () => { if (G.money < 1000) return say('돈이 모자라다.'); if (!bagRoom('drink')) return say('가방이 꽉 찼다.'); G.money -= 1000; addItem('drink'); say('덜컹. 이온음료를 뽑았다.', 2); }],
  npc_rat_girl: ['하수구 쥐 수인에게 말 걸기', () => {
    const q = G.quests || (G.quests = {});
    const opts = [];
    if (q.q_rat === 'active' && countItem('smuggle_crate')) {
      opts.push({ label: '📦 밀수 의료·전자 화물 건네기 (의뢰 완료)', sub: '보상 ₩3,200,000 + 스팀팩 ×2 + 암시장 총포상 영구 15% 할인 + 하수구 잠자리', price: 0, run: () => {
        takeItem('smuggle_crate', 1);
        q.q_rat = 'done';
        G.money += 3200000;
        addItem('stim_atk', 2);
        addStress(-10);
        dialog('하수구 쥐 수인', [
          '오— 진짜로 그 괴물 쥐 떼를 뚫고 화물을 통째로 들고 왔네?! 대단한데!',
          '약속대로 수고비 ₩3,200,000에 비상용 전투 스팀팩 2개 얹어 줄게.',
          '그리고 위층 총포상 아저씨한테 말 넣어 뒀어. 앞으론 영구 15% 단골 할인 들어가고, 옆에 있는 내 간이 침대도 언제든 무료로 써!',
        ]);
      } });
    } else if (!q.q_rat) {
      opts.push({ label: '하수구 의뢰 얘기 듣기', sub: '밀수 화물 회수 의뢰 · 먼저 내용 확인', price: 0, run: () => {
        dialog('하수구 쥐 수인', [
          '어이, 지상 사람. 여기까지 내려올 배짱이면 일거리 하나 들어 볼래?',
          '원래 우리 지하 밀수 라인으로 들어오던 고가 의료·전자 화물 상자가 하나 있거든.',
          '근데 어젯밤에 하수구 동쪽 끝 펌프실(오른쪽 끝)에 덩치 미친 거대 쥐 우두머리가 둥지를 틀어 버렸어.',
          '저 녀석을 제압하고 펌프실 화물 상자만 회수해 오면 ₩3,200,000 + 전투용 스팀팩 2개 + 위층 총포상 영구 15% 할인까지 걸어 줄게.',
        ], () => {
          choose('하수구 쥐 수인 · 밀수 화물 회수 의뢰', [
            { label: '의뢰를 수락한다', sub: '하수구 동쪽 끝 거대 쥐 우두머리 처치 → 화물 회수 · ₩320만 + 할인', price: 0, run: () => {
              q.q_rat = 'active';
              if (typeof Combat !== 'undefined') Combat.resetArea('sewer', G.minutes, true);
              say('의뢰 수락! 하수구 오른쪽 끝 펌프실의 거대 쥐 우두머리를 쓰러뜨리고 화물을 회수하자!', 4);
            } },
            { label: '장비 챙겨서 다시 올게', sub: '나중에 수락', price: 0, run: () => say('총포상이나 병원에서 장비·약품을 챙긴 뒤 다시 와도 된다.', 2.5) },
          ]);
        });
      } });
    } else if (q.q_rat === 'active') {
      opts.push({ label: '화물 위치 다시 묻기', sub: '진행 중', price: 0, run: () => dialog('하수구 쥐 수인', ['여기서 오른쪽으로 쭉 끝까지 가면 배수 펌프실이야.', '거대 쥐 우두머리가 꽤 튼튼하니까 퀵슬롯에 무기랑 구급약 세팅하고 들어가!']) });
    }
    opts.push({ label: '이 지하 구역 얘기 듣기', sub: '잡담', price: 0, run: () => dialog('하수구 쥐 수인', [
      '지상 애들은 여기가 그냥 냄새나는 하수구인 줄 아는데, 초아동 뒷세계 물류 절반은 여기로 돌아가.',
      '바로 옆 사다리 올라가면 암시장 총포상이랑 정보상 언니가 있고, 튼튼한 약 필요하면 지상 연합병원 약국에서 스팀팩도 파니까 참고해.',
    ]) });
    choose('하수구 쥐 수인', opts);
  }],
  sewercot: () => {
    if (G.startLoc !== 'st_sewer' && !(G.quests && G.quests.q_rat === 'done')) {
      return ['간이 침대 살펴보기', () => say('하수구 쥐 수인의 잠자리다. 의뢰를 돕거나 아지트로 시작하면 쓸 수 있을 것 같다.', 3)];
    }
    return ['하수구 아지트에서 잠자기', () => sleepAt('하수구 간이 침대에서 눈을 붙였다. 습하지만 안전한 밤이었다.', 25)];
  },
  smugglebox: () => {
    if (!(G.quests && G.quests.q_rat === 'active') || countItem('smuggle_crate')) return null;
    return ['밀수 화물 상자 회수하기', () => {
      const bossAlive = typeof Combat !== 'undefined' && Combat.getActors().some(a => a.cdKey === 'sewer:ratboss' && a.state !== 'dead');
      if (bossAlive) {
        return say('거대 쥐 우두머리를 먼저 제압해야 화물을 챙길 수 있다!', 3);
      }
      if (!addItem('smuggle_crate')) return say('가방이 꽉 찼다! 한 칸 비우고 챙기자.', 3);
      say('밀수 의료·전자 화물을 회수했다! 사다리 옆 하수구 쥐 수인에게 가져가자!', 4);
    }];
  },
  npc_black: ['검은 맨투맨 여인에게 말 걸기', () => {
    const qIntel = G.quests && G.quests.q_intel;
    choose('검은 맨투맨 여인', [
      { label: '저 끝 문, 뭐 하는 곳이야?', sub: '승강장 끝 출입문', price: 0, run: () => dialog('검은 맨투맨 여인', [
        '어, 거기? 그냥 "관계자 외 출입금지"래. 자물쇠는 늘 덜 잠겨 있더라만.',
        '들어가면 선로 옆 점검 통로가 쭉 나와. 열차 지나갈 때만 벽에 딱 붙으면 별일 없어.',
        '한참 걷다 보면 바닥에 하수구 점검구가 보일 거야. 그 밑으로 내려가서 쥐새끼들 좀 피해 가다 보면... 지상엔 없는 물건 파는 데가 나오지.',
        '뭐, 내가 가보라고 한 건 아니고. 괜히 호기심 생겨서 내려가는 애들이 꽤 있길래.',
      ]) },
      { label: '여기서 뭐 하고 있어?', sub: '잡담', price: 0, run: () => dialog('검은 맨투맨 여인',
        qIntel
          ? ['오, 벌써 밑에 다녀온 눈치네. 거기 여우 정보상 입이 좀 무겁지?', '그래도 돈값은 확실히 해. 위험한 일 맡았으면 장비 단단히 챙겨 가.']
          : ['그냥 바람 쐬는 중. 지상보다 여기가 조용하잖아.', '낮에 번듯한 가게에서 파는 거 말고, 진짜 필요한 물건이나 돈 되는 일거리 찾는 거면... 가끔은 어두운 데도 내려가 봐야지.', '물론 맨손으로 내려갔다가 쥐한테 물려도 난 모른다?']) },
    ]);
  }],
  npc_white: () => {
    const deptBld = AREAS.town?.buildings?.find(b => b.id === 'dept');
    if (deptBld && !isOpen(deptBld, G.minutes / 60)) return null;
    return ['백화점 오너에게 말 걸기', () => choose('백화점 오너', [
      { label: '백화점 구경하는 중이에요', sub: '인사 나누기', price: 0, run: () => dialog('백화점 오너',
        G.jobs.dept
          ? ['어머, 우리 백화점 직원이네! 요즘 명품관 쪽 분위기 좋다고 들었어.', '너무 무리하지 말고 쉬엄쉬엄 해~ 마주치면 또 인사해!']
          : ['안녕~ 여기 초아 백화점, 사실 내 거야. 밖에서 보면 꽤 번듯하지?', '시간 괜찮으면 안에도 한 번 쓱 둘러보고 가! 괜찮은 옷이랑 소품들 신경 써서 들여놨거든.', '아, 혹시 번듯한 일자리 찾고 있으면 안쪽 안내 데스크에서 명품관 직원도 뽑고 있어. 매력 키우고 서비스 자격증 있으면 언제든 환영이야~']) },
      { label: '건물이 정말 크네요', sub: '잡담', price: 0, run: () => dialog('백화점 오너', [
        '후훗, 초아동에서 제일 목 좋은 자리에 세웠지.',
        '꼭 뭐 안 사도 괜찮아. 구경만 하다 가도 좋으니까 편하게 들러~',
      ]) },
    ])];
  },
  npc_grey: ['후드 쓴 시민에게 말 걸기', () => choose('후드 쓴 시민', [
    { label: '초아동에서 뭐부터 하면 좋아?', sub: '동네 팁 묻기', price: 0, run: () => dialog('후드 쓴 시민', [
      '으음... 처음 왔어? 급하게 돈 벌 거면 달빛 상점가 카페나 한입버거 알바, 아니면 새벽 현장 일용직이 무난해.',
      '거기 헤어살롱이랑 복권방, 카지노도 다 몰려 있어서 하루 종일 시간 보내기 좋거든.',
      '걷기 귀찮으면 정류장에서 버스나 택시 타고, 돈 좀 모이면 초아 모터스에서 스쿠터 뽑아. 배달 알바가 은근 쏠쏠해.',
    ]) },
    { label: '여기서 뭐 하고 있어?', sub: '잡담', price: 0, run: () => dialog('후드 쓴 시민', [
      '그냥 역 앞 어슬렁거리다가 들마루 식당 가서 국밥 한 그릇 먹고... 가끔 휴대폰으로 초아 증권 들여다봐.',
      '예전엔 이상한 코인 판쳐서 난리였는데 다 막히고 나서는 차라리 속 편하더라. 장 열릴 때만 슬쩍 보고 말지.',
    ]) },
  ])],
  npc_grey_alter: ['책 든 독서가에게 말 걸기', () => choose('책 든 독서가', [
    { label: '자격증이나 취직 얘기 좀 들을 수 있을까요?', sub: '진로 조언 듣기', price: 0, run: () => dialog('책 든 독서가', [
      '도서관에 공부하러 오셨나요? 여기서 지능이랑 화술을 쌓고 자격증을 따 두면 선택지가 확 넓어져요.',
      '서비스·바리스타 2급은 백화점이나 카페에서 바로 쓰이고, 정보처리·컴활을 따면 디지털단지 IT 회사에도 지원할 수 있어요.',
      '더 큰 벌이를 노리신다면 원전안전기사까지 도전해 보세요. 대신 체질도 챙겨야 하니까 틈틈이 운동도 같이 하셔야 해요.',
    ]) },
    { label: '무슨 책 읽고 계세요?', sub: '잡담', price: 0, run: () => dialog('책 든 독서가', [
      '초아동 도시 경제사 정리본이에요. 몇 년 전만 해도 조용한 동네였는데, 디지털단지랑 백화점이 들어서면서 확 커졌더라고요.',
      '머리 식힐 겸 도서관 안에서 책만 천천히 넘겨도 스트레스가 꽤 풀려요. 시간 되실 때 한 번 들러 보세요.',
    ]) },
  ])],
};
// per building kind: () => [label, fn]. Kinds not listed: enter if it has a room, else just look.
const BUILD_ACT = {
  station: () => ['역 이용하기', () => choose('초아역', [ // train and subway share one station
    { label: '기차표 사기', sub: '들녘역 방면 · 첫차 5시', price: 0, run: firstTrain(() => choose('초아역 매표소', [TRAIN_FARM])) },
    { label: '지하철 타러 내려가기', sub: '초아선 대합실', price: 0, run: () => fade(() => { G.metroStation = 0; G.metroPaid = false; goArea('metro', 240); say('초아역 지하 대합실로 내려왔다.', 2); }) },
  ])],
  fstation: () => ['기차표 사기', () => choose('들녘역 (무인역)', [TRAIN_TOWN])],
  apt: b => (!G.startLoc || G.startLoc === 'st_apt' || (G.estate && G.estate.includes('home')))
    ? ['들어가기', () => fade(() => { enterRoom(b); say('햇살맨션 101호에 들어왔다.', 2); })]
    : ['초인종 누르기', () => say('잠겨 있다. (도심 원룸 출발 또는 초아 부동산에서 햇살맨션 101호 매입 시 입주 가능)', 3.5)],
  villa: () => ['초인종 누르기', () => say('아무도 나오지 않는다.')],
  frealty: () => ['매물 보기', () => dialog('들녘 부동산', ['어이구, 손님이네. 앉아요, 앉아.', '길가 밭 300평 · 200만 원. 물 대기 좋아.', '저수지 옆 논 600평 · 400만 원.', '빈 농가 · 1,000만 원. 지붕만 손보면 돼.', '돈 마련되면 다시 와요. 도장은 그때 찍지.'])],
  clubhouse: () => ['둘러보기', () => dialog('푸른언덕 CC', ['회원제 골프장입니다. 회원이 아니면 들어갈 수 없습니다.', '캐디·코스 관리 직원은 수시로 뽑고 있어요.'])],
  restarea: () => ['매점 가기', () => openShop('rest')],
  guardpost: () => {
    const qActive = G.quests && G.quests.q_intel === 'active';
    if (qActive) {
      return ['7사단 위병소 (작전)', () => choose('제7사단 위병소', [
        { label: '🔥 정면 돌파하기! (전투 돌입)', sub: '낮/밤 상관없이 강행 돌파 · 무장 군인 교전 → 무기고 기밀 금고', price: 0, run: () => fade(() => {
          goArea('base', 240);
          G.baseRaid = true;
          say('위병소를 정면으로 돌파했다! 경보가 울린다 — 무장 병력을 뚫고 무기고 기밀 금고로!', 4);
        }) },
        ...(G.minutes < 5 * 60 ? [{ label: '새벽 몰래 잠입하기', sub: '00~05시 · 경비 회피 시도', price: 0, run: () => fade(() => { goArea('base', 240); G.baseRaid = false; say('위병이 졸고 있다. 6시 기상 전엔 빠져나와야 한다.', 4); }) }] : []),
      ])];
    }
    return G.minutes < 5 * 60
      ? ['몰래 들어가기', () => fade(() => { goArea('base', 240); G.baseRaid = false; say('위병이 초소 안에서 꾸벅꾸벅 졸고 있다. 6시 기상 전엔 빠져나와야 한다.', 4); })]
      : ['위병에게 말 걸기', () => dialog('위병', ['거기, 멈추십시오. 여기서부턴 군사보호구역입니다.', '민간인 출입 통제니까 빨리 돌아가세요.', '(하품을 꾹 참느라 눈가가 젖어 있다. 새벽엔 거의 잘 것 같은데...)'])];
  },
  barn: () => ['축사 둘러보기', () => dialog('농장 주인', ['한우 마흔 마리 돌보다 보면 하루가 휙 가요. 아침저녁 사료에 깔짚까지.', '송아지 들여다 2년 반은 키워야 경매장에 내보내는데, 시세가 매번 도박이야.'])],
  barrack: () => ['생활관 들여다보기', () => say('코 고는 소리가 복도까지 들린다. 들어가면 바로 들킨다.', 3)],
  mess: () => ['취사장 문 당겨 보기', () => say('잠겨 있다. 아침 준비는 5시부터인 것 같다.', 3)],
  armory: b => ['무기고 문 열고 들어가기', () => {
    if (G.baseRaid && typeof Combat !== 'undefined' && Combat.aliveNear(5460, 1500) > 0) {
      return say('무기고 주변 무장 병력을 먼저 제압해야 문을 열 수 있다!', 3);
    }
    fade(() => { enterRoom(b); say('자물쇠가 걸려만 있고 잠겨 있지 않았다. 안이 서늘하다.', 3); });
  }],
  ammo: () => ['탄약고 철문 살펴보기', () => say('자물쇠가 두 개나 걸려 있다. 열 방법이 없다.', 3)],
  plantgate: () => ['정문 경비실', () => choose('바람곶 원자력발전소 정문', [
    { label: '견학 출입증 받고 들어가기', sub: G.minutes >= 9 * 60 && G.minutes < 18 * 60 ? '본관 견학 동선 · 9시~18시' : '견학은 9시~18시에만 된다', price: 0, run: () => {
      if (G.minutes < 9 * 60 || G.minutes >= 18 * 60) return dialog('경비원', ['견학은 낮 9시부터 저녁 6시까지만 받습니다.', '그때 다시 오세요.']);
      fade(() => { goArea('plant', 300); say('방문객 출입증을 목에 걸고 본관 로비로 들어왔다.', 3); });
    } },
    { label: G.jobs.plant ? '제어실 교대 근무하기' : '발전 운전원 지원하기', sub: G.jobs.plant ? '시급 ₩65,000 · 08~20시' : '조건: 지능 19 · 체질 15 · 원전안전기사', price: 0, run: () => workAt('plant') },
  ])],
  lotto: () => ['복권 사기', () => {
    const luk = statOf('luk');
    const pJack = (0.00018 + luk * 0.000055) * 100;
    const pAny = (0.00018 + luk * 0.000055 + 0.0040 + luk * 0.00048 + 0.0440 + luk * 0.0022 + 0.2500 + luk * 0.0035) * 100;
    choose(`행운 복권방 · 현재 행운 ${luk} (전체 당첨 ${pAny.toFixed(1)}%)`, [
      { label: '즉석 스피또 복권 긁기', sub: `당첨 ${pAny.toFixed(1)}% · 1등 ₩100만 (${pJack.toFixed(3)}%) · 2등 ₩12.5만 · 3등 ₩2만`, price: 5000, run: () => scratchLotto(1) },
      { label: '프리미엄 골든 복권 긁기', sub: `당첨 ${pAny.toFixed(1)}% · 1등 ₩1,000만 (${pJack.toFixed(3)}%) · 2등 ₩125만 · 3등 ₩20만`, price: 50000, run: () => scratchLotto(2) },
    ]);
  }],
  salon: () => ['헤어 스타일 바꾸기', () => openSalon()],
  prcenter: () => ['둘러보기', () => dialog('에너지 홍보관', ['원자로 모형과 터빈 단면이 전시돼 있다.', '"전기 한 줄이 집까지 오는 길"이라는 안내문이 붙어 있다.'])],
  plot: () => ['밭 살펴보기', () => dialog('', ['비어 있는 밭이다. 풀이 조금 올라와 있다.', '매매 팻말이 꽂혀 있다. 역 앞 들녘 부동산에 물어보면 된다.'])],
  greenhouse: () => ['들여다보기', () => say('남의 비닐하우스다. 상추가 줄지어 자라고 있다.')],
  coop: () => ['둘러보기', () => dialog('농자재 판매소', ['비료, 방제약, 씨앗, 농기구를 판다.', '땅이 생기면 여기서 필요한 걸 사면 된다.'])],
  vstore: () => ['물건 사기', () => openShop('village')],
  hall: () => ['게시판 보기', () => dialog('마을회관 게시판', ['이번 주 일손 구함 · 비닐하우스 정리 · 하루 8만 원', '저수지 낚시는 해 지기 전까지만.'])],
  dealer: () => ['차 둘러보기', dealerMenu],
  metroin: b => ['지하철역으로 내려가기', () => fade(() => { G.metroStation = b.station; G.metroPaid = false; goArea('metro', 240); say(`${METRO[b.station].name} 대합실로 내려왔다.`, 2); })],
  mexit: () => ['지상으로 올라가기', () => fade(() => { const m = METRO[G.metroStation]; goArea('town', m.town); say(`${m.name} 출구로 나왔다.`, 2); })],
  mdoor: () => ['문틈으로 들어가기', () => fade(() => { goArea('tracks', 240); say('선로 옆 점검 통로다. 열차가 지나갈 때는 벽에 붙자.', 4); })],
  hatch: () => ['점검구 열고 내려가기', () => fade(() => { goArea('sewer', 240); say('하수 냄새가 코를 찌른다.', 3); })],
  ladder: b => ['사다리 올라가기', () => fade(() => { enterRoom(b); say('바닥 구멍으로 올라오니 어느 건물 지하실이다.', 3); })],
  farmhouse: () => G.startLoc === 'st_farm'
    ? ['들녘 빈집에서 잠자기', () => sleepAt('시골 빈집 마루에서 풀벌레 소리를 들으며 푹 잤다.', 34)]
    : ['대문 두드리기', () => say('빈집이다. 대문에 매매 종이가 붙어 있다.')],
};
Object.assign(BUILD_ACT, FAC_ACT); // plant route stops (facility.js)
Object.assign(BUILD_ACT, PLACE_ACT.build); Object.assign(PROP_ACT, PLACE_ACT.prop); // places.js
function buildingAction(b) {
  if (!isOpen(b, G.minutes / 60)) return [b.closedLabel || '영업 종료', () => say(`${b.name}: 지금은 문을 닫았다. (${b.open[0]}시~${b.open[1]}시)`)];
  if (BUILD_ACT[b.kind]) return BUILD_ACT[b.kind](b);
  if (!b.inside) return ['둘러보기', () => say(`${b.name}: 아직 준비 중인 곳이다.`)];
  return ['들어가기', () => fade(() => { enterRoom(b); say(`${roomOf(b.inside).name}에 들어왔다.`, 2); })];
}
const ROOM_ACT = {
  exit: () => fade(exitRoom),
  clerk: () => dialog('점원', ['어서 오세요~', '삼각김밥이랑 라면은 오른쪽 선반에 있고, 음료수는 저쪽 냉장고예요.', '고르셨으면 이쪽으로 가져오시면 돼요!']),
  shelf: () => openShop('shelf'),
  fridge: () => openShop('fridge'),
  dealer: () => openShop('guns'),
  stairs: () => say('위층 철문은 밖에서 단단히 잠겨 있다. 폐건물 쪽으로 이어지나 보다.', 3),
  fence: () => choose('장물아비', [
    { label: '사냥감·전리품 팔기', sub: '웅담 · 사향 · 고기 · 하수구 가죽', price: 0, run: () => sellLoot('장물아비에게 넘기기', 1, '"산짐승 부산물이나 하수구 가죽 구해 왔으면 보여 줘 봐. 두말 안 하고 현금 쳐 줄게."') },
    { label: '중고 장비·물품 처분 (50% · 군용품 포함)', sub: '가방 속 불필요한 무기·옷·군용품·잡화 즉시 현금화', price: 0, run: () => openUI('shop', { title: '장물아비 · 중고 매입', items: [], mode: 'sell', sellOnly: true, allowMil: true }) },
    { label: '이야기', sub: '장물아비', price: 0, run: () => dialog('장물아비', ['뭐 팔 거 있어? 어디서 났는진 안 물어봐.', '대신 눈탱이 칠 생각은 마. 시세 반값이면 양심적인 편이거든.']) },
  ]),
  broker: () => {
    G.quests = G.quests || {};
    const st = G.quests.q_intel;
    if (st === 'active' && countItem('secret_doc')) {
      takeItem('secret_doc', 1);
      G.quests.q_intel = 'done';
      G.money += 5500000;
      addStress(-10);
      return dialog('정보상', [
        '어머... 진짜 7사단 정면을 뚫고 이걸 가져왔어?! 너 보통내기가 아니네.',
        '봉인도 깔끔하게 그대로네. 약속대로 현금 ₩5,500,000 바로 챙겨 줄게.',
        '이제 초아동 바닥에서 네 이름 꽤나 굴러다니겠다. 또 재밌는 건 생기면 불러 줄게.',
      ]);
    }
    if (G.bmTrauma && G.bmTrauma.day !== G.day) G.bmTrauma = null;
    const hasTrauma = !!(G.bmTrauma && G.bmTrauma.active && (hasCert('nurse_lic') || hasCert('doc_lic')));
    const isDocTrauma = hasTrauma && hasCert('doc_lic');
    const traumaBasePay = isDocTrauma ? 1850000 : 950000;
    const traumaSBonus = isDocTrauma ? 350000 : 200000;
    choose('암시장 정보상', [
      ...(hasTrauma ? [{
        label: '🩸 [긴급 돌발 의뢰] 경찰 총상 환자 비밀 응급 처치',
        sub: `${isDocTrauma ? '전문의 중증 총상 수술' : '간호사 긴급 총상 지혈'} · 보수 ${fmtMoney(traumaBasePay)} · 응급 구급 키트 ×1 필요`,
        price: 0,
        run: () => {
          dialog('정보상', [
            '어머, 마침 딱 잘 내려왔어!! 병원 면허 있는 사람이 급해서 애타게 찾고 있었거든.',
            isDocTrauma
              ? '방금 항구 쪽에서 경찰 단속에 걸려 도망친 거래처 사람이 복부에 총알이 박힌 채로 기어 내려왔어. 동맥까지 스쳤는지 출혈이 심해.'
              : '방금 항구 쪽에서 경찰 단속에 걸려 도망친 거래처 사람이 어깨에 총알이 박힌 채로 기어 내려왔어. 병원 응급실 가면 바로 경찰에 인계되니까 절대 못 가.',
            `응급 구급 키트 1개만 챙겨서 지금 여기서 총알 빼고 지혈·봉합 좀 해 줘. 무사히 살려 주면 입막음 사례금 현금 ${fmtMoney(traumaBasePay)} 바로 쏴 줄게. (완벽 처치 시 보너스 +${fmtMoney(traumaSBonus)})`,
          ], () => choose('경찰 총상 환자 비밀 응급 처치를 맡을까?', [
            {
              label: `수술을 맡는다 (${countItem('bandage') >= 1 ? '구급 키트 보유 ✓' : '응급 구급 키트 ×1 부족!'})`,
              sub: `90분 · STA -25 · 응급 구급 키트 ×1 소모 · ${isDocTrauma ? '2라운드 정밀 처치' : '1라운드 긴급 처치'} (실패 시 보수 없음)`,
              price: 0,
              run: () => {
                if (countItem('bandage') < 1) return dialog('정보상', ['응급 구급 키트가 없잖아! 편의점이나 병원 약국에서 하나 사 와. 일단 압박 붕대로 버티고 있을 테니까 오늘 안에 빨리 내려와!']);
                if (G.sta < 25) return say('스태미나가 모자라(25 이상 필요) 수술에 집중할 수 없다.', 3);
                startMini('medical', '암시장 긴급 총상 처치 · 비밀 수술', 'medical', (g, U) => {
                  fade(() => {
                    takeItem('bandage', 1);
                    G.minutes += 90;
                    G.sta = clamp(G.sta - 25, 0, staMaxOf());
                    G.bmTrauma = null;
                    G.bmDocDay = G.day;
                    const acc = U.acc || 0;
                    if (acc >= 0.55) {
                      const bonus = g === 'S' ? traumaSBonus : 0;
                      const pay = traumaBasePay + bonus;
                      G.money += pay;
                      addStress(16);
                      const ups = [['medical', gainSkill('medical', isDocTrauma ? 5.0 : 3.5)], ['int', train('int', 1.2)], ['dex', train('dex', 1.0)]];
                      dialog('정보상', [
                        '휴… 맥박 돌아왔네. 진짜 살렸어!! 역시 정식 의료 면허가 다르긴 다르구나.',
                        `약속대로 입막음 사례금 현금 ${fmtMoney(pay)}${bonus ? ' (완벽 처치 보너스 포함!)' : ''} 바로 챙겨 줄게.`,
                        '오늘 일은 여기 지하에서 없었던 일이다? 또 급한 환자 생기면 연락할게.',
                      ]);
                      say(`🩸 암시장 총상 처치 성공! +${fmtMoney(pay)}${upText(ups)}`, 5);
                    } else {
                      addStress(24);
                      const ups = [['medical', gainSkill('medical', 1.0)]];
                      dialog('정보상', [
                        '젠장, 출혈이 제대로 안 잡히잖아…! 맥박이 너무 약해졌어.',
                        '일단 급한 대로 지혈대만 묶고 다른 은신처로 빼돌릴게. 오늘은 사례금 못 줘. 이쯤에서 올라가 줘.',
                      ]);
                      say(`⚠ 암시장 총상 처치 실패… 극심한 긴장감으로 스트레스 +24${upText(ups)}`, 4.5);
                    }
                  });
                }, isDocTrauma ? 2 : 1, { trauma: true, noRough: true, isDoctor: isDocTrauma, startLabel: '비밀 응급 처치 시작 (구급 키트 ×1)' });
              },
            },
            {
              label: '거절한다 ("불법 총상 환자는 못 만져")',
              sub: '면허를 지킨다 · 이번 의뢰 취소',
              price: 0,
              run: () => {
                G.bmTrauma = null;
                G.bmDocDay = G.day;
                dialog('정보상', ['하긴, 정식 면허 걸린 일이니 무리하지 않는 게 맞지.', '알았어, 다른 쪽에 급히 연락해 볼게. 못 본 걸로 해 줘.']);
              },
            },
          ]));
        },
      }] : []),
      ...(st !== 'done' ? [{
        label: st === 'active' ? '의뢰 진행 확인 (7사단 기밀 문서)' : '🔥 특별 의뢰: 7사단 기밀 문서 탈취',
        sub: st === 'active' ? '고속도로 7사단 정면 돌파 → 무기고 금고 털기' : '보수 ₩5,500,000 · 정면 돌파 전투 가능!',
        price: 0,
        run: () => {
          if (st === 'active') return dialog('정보상', ['고속도로 쪽 7사단 위병소로 가 봐. 이제 낮에도 정면 돌파로 밀고 들어갈 수 있을 거야.', '무기고 안쪽 지휘부 금고에서 기밀 문서 챙겨서 나한테 들고 오면 ₩5,500,000 바로 쏜다.']);
          dialog('정보상', [
            '호오, 큰 건에 관심 좀 있네? 고속도로 쪽 제7사단 군부대 무기고 안쪽 금고에 기밀 작전 문서가 하나 묶여 있거든.',
            '돈 좀 되는 쪽에서 그걸 꽤 비싸게 부르더라고. 새벽에 살금살금 잠입하든, 총 챙겨서 대낮에 위병소 정면 돌파로 뚫고 들어가든 방식은 네 자유야.',
            '대신 무장 병력이 만만치 않을 테니까 방탄조끼랑 화력은 단단히 챙겨야 할 거야. 문서만 가져오면 현찰 ₩5,500,000 바로 쏴 줄게. 어때, 받아 볼래?',
          ], () => choose('7사단 기밀 문서 의뢰를 수락할까?', [
            { label: '수락한다 ("문서 빼 올게")', sub: '보수 ₩5,500,000 · 7사단 위병소 정면 돌파 / 새벽 잠입 → 무기고 금고', price: 0, run: () => {
              G.quests.q_intel = 'active';
              dialog('정보상', ['좋았어, 거래 성립! 고속도로 7사단 위병소로 가면 바로 진입할 수 있을 거야. 몸 조심하고, 물건 들고 다시 와.']);
            } },
            { label: '아직 준비가 덜 됐다 (보류)', sub: '나중에 다시 말 걸기', price: 0, run: () => say('정보상: "무리해서 눕는 것보단 낫지. 준비되면 또 내려와."', 3) },
          ]));
        },
      }] : []),
      { label: '이야기 나누기', sub: '정보상', price: 0, run: () => dialog('정보상', ['어머, 새 얼굴이네. 여기 길은 어떻게 알고 내려왔어?', '화끈한 물건 필요하면 저쪽 아저씨한테 가 봐. 카드는 안 받지만.', '뭐, 산이나 부대 쪽 돌아가는 사정 궁금해지면 또 들러.']) },
    ]);
  },
  intelbox: () => {
    if (countItem('secret_doc')) return say('이미 기밀 문서를 손에 넣었다.', 2);
    if (!addItem('secret_doc')) return say('가방이 꽉 찼다! 한 칸 비우고 챙기자.', 3);
    say('7사단 기밀 문서를 손에 넣었다! 이제 하수구 암시장 정보상에게 가져가자!', 4);
  },
  sandbag: () => {
    if (G.sta < 3) return say('팔이 안 올라간다. 숨 좀 돌리고 치자.');
    const gd = G.gymDay && G.gymDay.day === G.day ? G.gymDay : (G.gymDay = { day: G.day, n: 0 });
    if (gd.n >= 40) return say('오늘은 팔 근육이 한계에 달했다(40/40회). 근성장을 위해 푹 자고 내일 다시 치자.', 3);
    G.sbag.v += 1.5; G.bagHits++; gd.n++;
    G.sta = clamp(G.sta - 3, 0, staMaxOf()); G.minutes += 2;
    player.actAnim = 'punch'; player.actT = 0; player.actDur = 0.42;
    const over = gd.n > 25;
    addStress(over ? 1.0 : 0.4);
    const uStr = typeof train === 'function' ? train('str', over ? 0.08 : 0.16) : 0;
    const uCon = typeof train === 'function' ? train('con', over ? 0.04 : 0.08) : 0;
    say(`퍽! 샌드백 ${G.bagHits}번째 (오늘 ${gd.n}/40${over ? ' · 근피로' : ''}).${upText([['str', uStr], ['con', uCon]])}`, uStr || uCon ? 3 : 1.5);
  },
  ring: () => say('빈 링에 로프만 팽팽하다. 아직 스파링 상대는 없다.'),
  coach: () => dialog('관장님', ['자세부터 잡자. 샌드백 100개 채워 봐.', `지금 ${G.bagHits}개 쳤네. ${G.bagHits >= 100 ? '오, 꽤 버티는데? 폼 좀 올라왔다.' : '아직 한참 남았어. 어깨 힘 빼고!'}`, '지치면 무리하지 말고 편의점 가서 뭐 좀 먹고 와.']),
  tv: () => { G.tvOn = !G.tvOn; say(G.tvOn ? 'TV ' + TV_LINES[(Math.random() * TV_LINES.length) | 0] : 'TV를 껐다.', 4); },
  desk: () => dialog('', ['책상 위 가계부를 슬쩍 훑어봤다.', `현재 수중에 ${fmtMoney(G.money)}. ${G.money >= 200000 ? '일단 이번 주 방세 걱정은 덜었다.' : '방세 날 전까지 좀 더 벌어야겠다.'}`]),
  librarian: () => choose('초아 시립도서관 안내 데스크', [
    { label: '열람실 · 자격증 시험장 안내 듣기', sub: '도서관 사서', price: 0, run: () => dialog('사서', ['안녕하세요, 열람실과 자격증 시험장은 밤 10시까지 운영해요.', '공부는 책상 어디서나 가능하고, 국가·공인 자격증 시험은 오른쪽 끝 [자격증 시험장] 문에서 바로 응시하실 수 있어요.', '조용히만 해 주시면 오래 계셔도 괜찮아요.']) },
    { label: `💖 초아동 자선 기부 모금함 (영구 행운 +1 · ${(G.perm && G.perm.luk) || 0}/5)`, sub: '도서관 앞 지역 복지 모금 · 기부 단계마다 영구 행운 +1 + 스트레스 -15', price: 0, run: () => openCharityMenu() },
  ]),
  study: () => studyAt(), // work.js: the 깨달음 minigame
  examhall: () => openExamHall(), // work.js: official certification exam hall minigame
  books: () => dialog('', ['책장에 꽂힌 책들을 훑어봤다.', '「자격증 벼락치기」, 「초보 귀농 일지」, 「현장 안전 실무」... 꽤 낡았는데 손때가 많이 탔다.']),
  bed: () => {
    const ownHome = G.estate && G.estate.includes('home');
    sleepAt(ownHome ? '내 집에서 마음 편히 푹 잤다. 피로와 스트레스가 싹 풀렸다.' : '기절하듯 푹 잤다. 몸이 한결 가볍다.', ownHome ? 45 : 30, ownHome ? 2 : 1);
  },
  order: a => openShop(a.shop),
  shopOpen: a => openShop(a.shop),
  work: a => workAt(a.job),
  parcel: () => pickupOrders(G.inside || 'home'),
  treat: () => {
    const isStaff = !!(G.jobs.nurse || G.jobs.doctor);
    const treatPrice = isStaff ? 12500 : 25000;
    const detoxPrice = isStaff ? 40000 : 80000;
    const opts = [];
    if (G.hp < G.hpMax || G.sta < staMaxOf() - 5) {
      opts.push({ label: '진료 및 수액 처치 받기', sub: `약 1시간 · 체력·스태미나 완쾌 + 스트레스 완화${isStaff ? ' (직원 50% 할인)' : ''}`, price: treatPrice, run: () => fade(() => { G.minutes += 60; G.hp = G.hpMax; G.sta = staMaxOf(); say('수액까지 맞고 나니 몸이 한결 가볍다.' + calmMsg(relax(8)), 3); }) });
    }
    if ((G.addict || 0) > 0) {
      opts.push({ label: `약물 해독 치료 (현재 중독도 ${Math.round(G.addict)}%)`, sub: `약 90분 · 중독 증세 완전 제거 + 체력·스태미나 회복${isStaff ? ' (직원 50% 할인)' : ''}`, price: detoxPrice, run: () => fade(() => { G.minutes += 90; G.addict = 0; G.hpMax = hpMaxOf(); G.hp = G.hpMax; G.sta = staMaxOf(); say('혈액 해독 처치를 마쳤다! 약물 중독 증세가 깨끗이 사라졌다.' + calmMsg(relax(10)), 4); }) });
    }
    opts.push({ label: G.jobs.nurse ? '병동 간호사 교대 근무' : '병동 간호사 지원하기', sub: G.jobs.nurse ? '기본 시급 ₩45,000 · 24시간 교대 · 의학 숙련' : '조건: 지능 16 · 체질 13 · 간호사 면허', price: 0, run: () => workAt('nurse') });
    opts.push({ label: G.jobs.doctor ? '전문의 진료 근무 (최고직)' : '전문의 지원하기 (최고 전문직)', sub: G.jobs.doctor ? '기본 시급 ₩95,000 · 24시간 교대 · 의학 숙련' : '조건: 지능 22 · 체질 16 · 의학 55 · 의사 면허', price: 0, run: () => workAt('doctor') });
    opts.push({ label: '🧠 고가 전문 클리닉 (인지·신경·안정 영구 시술)', sub: '후반 성장 만회: 학습 XP +20~40% · 판정 +18% · 스트레스 -20%', price: 0, run: () => openClinicUpgrades() });
    opts.push({ label: `💖 초아동 자선 기부 (영구 행운 +1 · ${(G.perm && G.perm.luk) || 0}/5)`, sub: '지역 의료·복지 기부로 영구 행운 상승 + 스트레스 해소', price: 0, run: () => openCharityMenu() });
    choose(`초아 연합병원 · 접수${(G.addict || 0) >= 50 ? ` [중독 ${Math.round(G.addict)}%]` : ''}`, opts);
  },
  locker: a => baseLocker(a.box),
  deptinfo: () => {
    const hasBrand = hasUp('brand');
    choose('초아 백화점 안내 데스크', [
      { label: G.jobs.dept ? '명품관 근무 시작하기' : '백화점 정직원 지원하기', sub: G.jobs.dept ? `기본 시급 ${fmtMoney(JOBS.dept.wage)} · 영업 숙련` : '조건: 매력 11 · 접객 28 · 서비스·바리스타 2급', price: 0, run: () => workAt('dept') },
      { label: hasBrand ? '✨ VIP 퍼스널 브랜딩 컨설팅 (수료 완료)' : '✨ VIP 퍼스널 브랜딩 · 이미지 컨설팅', sub: hasBrand ? '적용 중: 모든 직업·알바 시급 영구 +15% · 매력 +2' : '영구 효과: 모든 직업·알바 시급 +15% + 영구 매력 +2 (후반 성장 만회)', price: hasBrand ? 0 : 4500000, run: () => {
        if (hasBrand) return say('이미 VIP 퍼스널 브랜딩 컨설팅을 마쳤다.', 2.5);
        fade(() => {
          G.minutes += 90; G.upgrades = G.upgrades || {}; G.upgrades.brand = 1;
          G.stats.cha = Math.min(STAT_MAX, G.stats.cha + 2);
          dialog('백화점 VIP 컨설턴트', ['퍼스널 브랜딩·이미지 컨설팅이 끝났습니다! 분위기가 확 달라지셨네요.', '앞으로 모든 알바·직업 시급이 영구적으로 +15% 오르고 매력도 +2 상승합니다.']);
        });
      } },
      { label: '층별 안내 묻기', sub: '안내 직원', price: 0, run: () => dialog('안내 직원', ['어서 오세요, 초아 백화점입니다.', '화장품이랑 시계는 1층 매대에 있고, 옷이랑 선글라스는 안쪽 코너로 가시면 돼요.', '위층은 한창 리뉴얼 공사 중이라 좀 시끄러울 수 있어요.']) },
    ]);
  },
  escal: () => say('위층은 리뉴얼 공사 가림막으로 막혀 있다.', 2.5),
  clinic: () => say('내과·정형외과·영상의학과 진료실 문이다. 접수와 상담은 앞쪽 카운터 간호사에게 문의하자.', 3),
  rest: () => fade(() => { G.minutes += 30; const r = restRecover(25, 2); say(`대기실 의자에서 30분 쉬었다. (스태미나 +${r.sta})` + calmMsg(r.calm), 2.5); }),
  slot: () => openSlot(),
  bunny: () => {
    const cLeft = casinoPlaysLeft();
    const luk = statOf('luk');
    const diceP = Math.min(0.48, 0.34 + luk * 0.011);
    const roulP = Math.min(0.35, 0.24 + luk * 0.009);
    return choose(`골든 라운지 바니걸 · 행운 ${luk} · 오늘 잔여 ${cLeft}/${CASINO_DAILY_CAP}회`, [
      { label: '하이롤러 주사위 대결 (2.2배)', sub: `현재 승률 ${(diceP * 100).toFixed(1)}% (기대수익 ${(diceP * 220).toFixed(0)}%) · 승리 시 ₩220,000 (10분)`, price: 100000, run: () => {
        if (!consumeCasinoPlay()) { G.money += 100000; return say(`오늘 카지노 이용 한도(${CASINO_DAILY_CAP}회)를 다 채웠다. 내일 다시 오자.`, 3); }
        if (G.statsLog) G.statsLog.gambleDay = G.day;
        const winP = Math.min(0.48, 0.34 + statOf('luk') * 0.011);
        const gm = typeof hasTrait === 'function' && hasTrait('vow_gambler') ? 1.6 : 1;
        G.minutes += 10;
        if (Math.random() < winP) { G.money += 220000; addStress(-3 * gm); dialog('바니걸 딜러', ['우와, 깔끔하게 이기셨어요! 오늘 손끝이 살아 있으시네요~', '상금 ₩220,000 바로 정산해 드렸어요. 한 판 더 가실래요?']); }
        else { addStress(2.5); dialog('바니걸 딜러', ['아깝다~ 눈 하나 차이였는데! 다음 판엔 꼭 복수하세요♪']); }
      } },
      { label: 'VIP 럭키 룰렛 베팅 (3배)', sub: `현재 승률 ${(roulP * 100).toFixed(1)}% (기대수익 ${(roulP * 300).toFixed(0)}%) · 승리 시 ₩1,500,000 (15분)`, price: 500000, run: () => {
        if (!consumeCasinoPlay()) { G.money += 500000; return say(`오늘 카지노 이용 한도(${CASINO_DAILY_CAP}회)를 다 채웠다. 내일 다시 오자.`, 3); }
        if (G.statsLog) G.statsLog.gambleDay = G.day;
        const winP = Math.min(0.35, 0.24 + statOf('luk') * 0.009);
        const gm = typeof hasTrait === 'function' && hasTrait('vow_gambler') ? 1.6 : 1;
        G.minutes += 15;
        if (Math.random() < winP) { G.money += 1500000; addStress(-8 * gm); dialog('바니걸 딜러', ['대박!! 잭팟 컬러에 정확히 멈췄어요!!', '₩1,500,000 축하드려요! 오늘 라운지 주인공은 손님이시네요♪']); }
        else { addStress(4.5); dialog('바니걸 딜러', ['흐앗, 한 칸 옆으로 굴러갔네요... 잠깐 숨 돌리고 다시 노려 봐요!']); }
      } },
      { label: '하우스 칵테일 한 잔', sub: '스태미나 +25 · 스트레스 해소', price: 15000, run: () => {
        G.minutes += 10; G.sta = Math.min(staMaxOf(), G.sta + 25);
        say('시원한 칵테일 한 잔으로 기분이 한결 풀렸다.' + calmMsg(relax(6)), 3);
      } },
      { label: '이야기 나누기', sub: '바니걸 딜러', price: 0, run: () => dialog('바니걸 딜러', [
        '어서 오세요~ 골든 슬롯 라운지에 오신 걸 환영해요♪',
        '안쪽 슬롯머신은 언제든 돌리실 수 있고, 큰 판 원하시면 여기 테이블에서 저랑 승부하시면 돼요.',
        `행운이 높을수록 당첨률이 올라가지만, 과몰입 방지로 하루 ${CASINO_DAILY_CAP}회까지만 이용 가능해요!`,
      ]) },
    ]);
  },
  table: () => ROOM_ACT.bunny(),
  reader_npc: () => choose('책 든 독서가', [
    { label: '자격증이나 취직 얘기 좀 들을 수 있을까요?', sub: '진로 조언 듣기', price: 0, run: () => dialog('책 든 독서가', [
      '도서관에 공부하러 오셨나요? 여기서 지능이랑 화술을 쌓고 자격증을 따 두면 선택지가 확 넓어져요.',
      '서비스·바리스타 2급은 백화점이나 카페에서 바로 쓰이고, 정보처리·컴활을 따면 디지털단지 IT 회사에도 지원할 수 있어요.',
      '더 큰 벌이를 노리신다면 원전안전기사나 전문의까지 도전해 보세요. 대신 체질도 챙겨야 하니까 틈틈이 운동도 같이 하셔야 해요.',
    ]) },
    { label: '무슨 책 읽고 계세요?', sub: '잡담', price: 0, run: () => dialog('책 든 독서가', [
      '초아동 도시 경제사 정리본이에요. 몇 년 전만 해도 조용한 동네였는데, 디지털단지랑 백화점이 들어서면서 확 커졌더라고요.',
      '조용한 서가 사이에서 책만 천천히 넘겨도 스트레스가 꽤 풀려요. 시간 되실 때 또 같이 읽어요.',
    ]) },
  ]),
};
Object.assign(ROOM_ACT, PLACE_ACT.room); // places.js
// the one action the player is standing at: { label, run } or null. Computed once per frame.
function findAction() {
  let best = null, bd = 1e9;
  const near = (x, r, get) => { const d = G.inside ? Math.abs(player.x - x) : wdist(player.x, x); if (d < r && d < bd) { bd = d; best = get; } };
  const rd = riderAction(); if (rd) return { label: rd[0], run: rd[1], ride: true }; // delivery steps come first and keep you on the scooter
  if (G.inside) {
    const RM = roomOf(G.inside);
    const parentB = BUILDINGS.find(q => q.inside === G.inside);
    const closedRoom = parentB && parentB.open && !isOpen(parentB, G.minutes / 60);
    for (const a of RM.acts) {
      if (!a.when || a.when()) {
        // Measure distance to the furniture block's full span if this hotspot sits inside one, so standing at any side of a bed/table/counter triggers cleanly!
        const bl = (RM.blocks || []).find(q => a.x >= q.x0 && a.x <= q.x1);
        const d = bl ? (player.x < bl.x0 ? bl.x0 - player.x : player.x > bl.x1 ? player.x - bl.x1 : 0) : Math.abs(player.x - a.x);
        const r = a.reach || 54;
        if (d < r && d < bd) {
          bd = d;
          best = () => {
            if (closedRoom && a.id !== 'exit') {
              return [`${parentB.name} 영업 종료`, () => say(`${parentB.name}: 영업 시간(${parentB.open[0]}~${parentB.open[1]}시)이 끝났다. 이제 나가자.`, 3)];
            }
            return [typeof a.label === 'function' ? a.label() : a.label, () => ROOM_ACT[a.id](a)];
          };
        }
      }
    }
  }
  else {
    for (const b of BUILDINGS) if (b.door != null) near(b.door, 46, () => buildingAction(b));
    for (const p of PROPS) if (PROP_ACT[p.kind]) { const a = typeof PROP_ACT[p.kind] === 'function' ? PROP_ACT[p.kind](p) : PROP_ACT[p.kind]; if (a) near(p.x, 50, () => a); } // a function gets the prop (per-spot state) and may return null
    if (AREA.gate && !G.metroPaid) near(AREA.gate.x - 80, 60, () => ['교통카드 찍기 ₩1,000', () => { if (G.money < 1000) return say('잔액이 모자라다.'); G.money -= 1000; G.metroPaid = true; say('삑. 개찰구가 열렸다.', 2); }]);
  }
  if (!best) return null;
  const [label, run] = best();
  return { label, run };
}

// Food preference categories for CYOA food quirks (food_sweet / food_spicy / food_picky / food_veg)
const FOOD_SWEET = new Set(['americano', 'latte', 'cake', 'walnut', 'coffee', 'drink', 'cola', 'cotton', 'icecream']);
const FOOD_SPICY = new Set(['tteok', 'sundae', 'ramyeon', 'ramen', 'kimchi', 'jeyuk', 'sundubu', 'jjamppong']);
const FOOD_MEAT  = new Set(['jeyuk', 'steak', 'sundae', 'bset', 'cheese', 'chicken', 'skewer']);
const FOOD_FAST  = new Set(['gimbap', 'ramen', 'bset', 'cheese', 'fries', 'cola']);
const FOOD_HEAVY = new Set(['jeyuk', 'steak', 'kimchi', 'doenjang', 'sundubu', 'udon', 'pajeon', 'bset', 'cheese', 'sundae', 'chicken', 'jjajang', 'jjamppong', 'clamgrill']);
const FOOD_WEST  = new Set(['pasta', 'risotto', 'steak', 'americano', 'latte', 'cake']);

function canEatFood(id, it) {
  if (!it || it.med || it.perm || it.throw) return '';
  if (typeof hasTrait === 'function' && hasTrait('food_veg') && FOOD_MEAT.has(id)) {
    return '채식·담백 지향 중이라 고기 메뉴는 손이 가지 않는다.';
  }
  return '';
}
function foodQuirkFx(id, it) {
  const fx = { mul: 1, calmMul: 1, extraStress: 0, note: '' };
  if (!it || it.med || it.perm || it.throw || typeof hasTrait !== 'function') return fx;
  if (hasTrait('food_sweet')) {
    if (FOOD_SWEET.has(id)) { fx.mul *= 1.45; fx.calmMul *= 1.45; fx.note = ' (취향 적중!)'; }
    else if (FOOD_HEAVY.has(id)) { fx.mul *= 0.75; fx.note = ' (입맛에 무거움)'; }
  }
  if (hasTrait('food_spicy')) {
    if (FOOD_SPICY.has(id)) { fx.mul *= 1.40; fx.calmMul *= 1.40; fx.note = ' (취향 적중!)'; }
    else if (FOOD_WEST.has(id)) { fx.mul *= 0.75; fx.note = ' (조금 느끼함)'; }
  }
  if (hasTrait('food_picky') && FOOD_FAST.has(id)) {
    fx.mul *= 0.50; fx.extraStress += 4; fx.note = ' (즉석식 기피 · 스트레스 +4)';
  }
  if (hasTrait('food_veg') && !FOOD_MEAT.has(id)) {
    fx.mul *= 1.20; fx.calmMul *= 1.25;
  }
  return fx;
}

const eat = (it, id = null) => {
  const gut = hasTrait('gut');
  const fq = foodQuirkFx(id, it);
  const k = (gut ? 1.35 : 1) * fq.mul;
  G.hp = clamp(G.hp + Math.round((it.hp || 0) * k), 0, G.hpMax);
  const staGain = Math.round((it.sta || 0) * k) + (gut && !it.med && (it.hp || 0) >= 12 ? 8 : 0);
  G.sta = clamp(G.sta + staGain, 0, staMaxOf());
  if (fq.extraStress) addStress(fq.extraStress);
  if (it.buff) {
    G.buffs = G.buffs || { atk: 0, speed: 0, focus: 0 };
    const durMul = typeof hasTrait === 'function' && hasTrait('pk_tol') ? 1.20 : 1;
    G.buffs[it.buff.id] = now + Math.round(it.buff.dur * durMul);
  }
  if (it.addict) {
    const prev = G.addict || 0;
    const addAmt = Math.round(it.addict * (typeof hasTrait === 'function' && hasTrait('pk_tol') ? 0.60 : 1));
    G.addict = clamp(prev + addAmt, 0, 100);
    if (G.addict >= 80 && prev < 80) say('⚠ 약물 과다 복용! 중증 중독 증세(체력·스태미나·공격력 저하) — 병원 해독 필요!', 4.5);
    else if (G.addict >= 50 && prev < 50) say('⚠ 약물 의존 증세가 나타나기 시작했다. 병원에서 해독 치료를 받자.', 4);
  }
};
const fxText = (it, calm = calmOf(it), id = null) => {
  const gut = hasTrait('gut'), fq = foodQuirkFx(id, it), k = (gut ? 1.35 : 1) * fq.mul;
  const tol = typeof hasTrait === 'function' && hasTrait('pk_tol');
  const hpG = Math.round((it.hp || 0) * k);
  const staG = Math.round((it.sta || 0) * k) + (gut && !it.med && (it.hp || 0) >= 12 ? 8 : 0);
  const bfDur = it.buff ? Math.round(it.buff.dur * (tol ? 1.20 : 1)) : 0;
  const bf = it.buff ? ` [${it.buff.label} ${bfDur}초]` : '';
  const adAmt = it.addict ? Math.round(it.addict * (tol ? 0.60 : 1)) : 0;
  const ad = adAmt ? ` · 중독 +${adAmt}` : '';
  return `${hpG ? ` 체력 +${hpG}` : ''}${staG ? ` 스태미나 +${staG}` : ''}${calm >= 1 ? ` 스트레스 -${Math.round(calm)}` : ''}${bf}${ad}${fq.note}`;
};
const eatAll = (it, id = null) => {
  const fq = foodQuirkFx(id, it);
  eat(it, id);
  const baseCalm = calmOf(it);
  return baseCalm ? relaxMeal(baseCalm * fq.calmMul) : 0;
};
// ---- luck-scaled lottery & animated 3-reel casino slot machine ----
const LOTTO_DAILY_CAP = 20;
const CASINO_DAILY_CAP = 15;
function casinoPlaysLeft() {
  const C = G.casinoDay && G.casinoDay.day === G.day ? G.casinoDay : (G.casinoDay = { day: G.day, n: 0 });
  return Math.max(0, CASINO_DAILY_CAP - C.n);
}
function consumeCasinoPlay() {
  if (casinoPlaysLeft() <= 0) return false;
  G.casinoDay.n++;
  return true;
}
function scratchLotto(tier) {
  const L = G.lottoDay && G.lottoDay.day === G.day ? G.lottoDay : (G.lottoDay = { day: G.day, n: 0 });
  const ticketCost = tier === 2 ? 50000 : 5000;
  if (L.n >= LOTTO_DAILY_CAP) {
    G.money += ticketCost; // refund since choose() already deducted price
    return say(`오늘 복권 구매 한도(${LOTTO_DAILY_CAP}장)를 다 채웠다. 내일 다시 오자.`, 3);
  }
  L.n++;
  if (G.statsLog) G.statsLog.gambleDay = G.day;
  G.minutes += 5;
  const luk = statOf('luk'), mult = tier === 2 ? 10 : 1;
  const r = Math.random();
  const pJack = 0.00018 + luk * 0.000055; // 200x (₩100만 / ₩1,000만)
  const pBig  = pJack + (0.0040 + luk * 0.00048); // 25x (₩12.5만 / ₩125만)
  const pMid  = pBig + (0.0440 + luk * 0.0022);   // 4x (₩2만 / ₩20만)
  const pSm   = pMid + (0.2500 + luk * 0.0035);   // 1.5x (₩7,500 / ₩7.5만)
  let prize = 0, msg = `아쉽게도 꽝... (오늘 ${L.n}/${LOTTO_DAILY_CAP}장)`;
  if (r < pJack)     { prize = 1000000 * mult; msg = `🎉 1등 대박 당첨!! ${fmtMoney(prize)} 획득!! (${L.n}/${LOTTO_DAILY_CAP})`; }
  else if (r < pBig) { prize = 125000 * mult;  msg = `✨ 2등 고액 당첨! ${fmtMoney(prize)} 획득! (${L.n}/${LOTTO_DAILY_CAP})`; }
  else if (r < pMid) { prize = 20000 * mult;   msg = `🍀 3등 당첨! ${fmtMoney(prize)} 획득! (${L.n}/${LOTTO_DAILY_CAP})`; }
  else if (r < pSm)  { prize = 7500 * mult;    msg = `소액 당첨! ${fmtMoney(prize)} 회수. (${L.n}/${LOTTO_DAILY_CAP})`; }
  const gm = typeof hasTrait === 'function' && hasTrait('vow_gambler') ? 1.6 : 1;
  if (prize > 0) { G.money += prize; addStress(-Math.min(10, prize >= 100000 * mult ? 8 : 2) * gm); }
  else addStress(1);
  say(msg, 4);
}

const SLOT_SYMS = [
  { id: 'cherry', icon: '🍒', col: '#f06878', name: '체리', mul3: 3.0  },
  { id: 'lemon',  icon: '🍋', col: '#f2dc64', name: '레몬', mul3: 4.5  },
  { id: 'bell',   icon: '🔔', col: '#f2b84c', name: '벨',   mul3: 8.0  },
  { id: 'gem',    icon: '💎', col: '#70d8f8', name: '다이아', mul3: 18.0 },
  { id: 'seven',  icon: '7',  col: '#ff5248', name: '럭키 7', mul3: 50.0 },
];
const SLOT_BETS = [10000, 50000, 200000, 1000000];
const SALON_FEE = 15000;
function openSalon() {
  const L = G.look || (G.look = CharRig.loadLook());
  openUI('salon', { origHair: L.hair, origColor: L.hairColor, pvFace: 1, pvAnim: 'idle' });
}
function openSlot() {
  openUI('slot', { betI: 0, reels: [0, 2, 4], target: [0, 2, 4], spinning: false, spinT: 0, stopped: [true, true, true], lastWin: 0, msg: `행운 ${statOf('luk')} 적용 · 오늘 잔여 ${casinoPlaysLeft()}/${CASINO_DAILY_CAP}회` });
}
function slotPickSym(luk) {
  const effL = Math.min(12, luk);
  const ws = [39, 30, 18 + effL * 0.32, 9 + effL * 0.42, 3 + effL * 0.48];
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ws.length; i++) if ((r -= ws[i]) <= 0) return i;
  return 0;
}
function slotSpin(U) {
  if (U.spinning) return;
  if (casinoPlaysLeft() <= 0) { U.msg = `오늘 카지노 한도(${CASINO_DAILY_CAP}회)를 모두 사용했습니다!`; return; }
  const bet = SLOT_BETS[U.betI];
  if (G.money < bet) { U.msg = '잔액이 모자랍니다!'; return; }
  consumeCasinoPlay();
  G.money -= bet;
  if (G.statsLog) G.statsLog.gambleDay = G.day;
  G.minutes += 3;
  const luk = Math.min(12, statOf('luk'));
  const t = [slotPickSym(luk), slotPickSym(luk), slotPickSym(luk)];
  if (t[0] === t[1] && t[2] !== t[0] && Math.random() < Math.min(0.28, 0.04 + luk * 0.018)) t[2] = t[0];
  else if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2] && Math.random() < Math.min(0.20, luk * 0.013)) t[1] = t[0];
  U.target = t;
  U.spinning = true;
  U.spinT = 0;
  U.stopped = [false, false, false];
  U.lastWin = 0;
  U.msg = '릴 회전 중... 행운을 빕니다!';
}
function slotTick(dt) {
  const U = G.ui;
  if (!U || U.kind !== 'slot' || !U.spinning) return;
  U.spinT += dt;
  const stopAt = [0.65, 1.15, 1.65];
  for (let i = 0; i < 3; i++) {
    if (!U.stopped[i]) {
      if (U.spinT >= stopAt[i]) { U.stopped[i] = true; U.reels[i] = U.target[i]; }
      else U.reels[i] = Math.floor(U.spinT * 18 + i * 2) % SLOT_SYMS.length;
    }
  }
  if (U.stopped[0] && U.stopped[1] && U.stopped[2]) {
    U.spinning = false;
    const [a, b, c] = U.reels, bet = SLOT_BETS[U.betI];
    let mul = 0;
    if (a === b && b === c) mul = SLOT_SYMS[a].mul3;
    else if (a === b || b === c || a === c) mul = (a === 4 && b === 4) || (b === 4 && c === 4) || (a === 4 && c === 4) ? 2.0 : 0.72;
    const win = Math.round(bet * mul);
    U.lastWin = win;
    if (win > 0) {
      G.money += win;
      const gm = typeof hasTrait === 'function' && hasTrait('vow_gambler') ? 1.6 : 1;
      addStress((mul >= 15 ? -10 : mul >= 2 ? -2 : 0.5) * (mul >= 2 ? gm : 1));
      U.msg = mul >= 40 ? `🎰 MEGA JACKPOT!! +${fmtMoney(win)}!!` : mul >= 7 ? `🔥 BIG WIN!! +${fmtMoney(win)}!` : mul >= 1 ? `✨ 당첨! +${fmtMoney(win)}` : `부분 환급 +${fmtMoney(win)}`;
    } else {
      addStress(1.5);
      U.msg = '꽝! 다음 판에 노려 보세요.';
    }
  }
}

// ---- UI input ----
const UI_INPUT = { ...WORK_UI, ...INTRO_UI, // work.js: minigames, intro.js: title and CYOA
  phone: (U, I) => phoneInput(U, I),
  slot(U, I) {
    if (!U.spinning && (I.left || I.right)) U.betI = (U.betI + (I.right ? 1 : -1) + SLOT_BETS.length) % SLOT_BETS.length;
    if (I.act) slotSpin(U);
    if (!U.spinning && (I.cancel || I.menu)) G.ui = null;
  },
  salon(U, I) {
    if (I.cancel || I.menu) {
      G.look.hair = U.origHair;
      G.look.hairColor = U.origColor;
      G.ui = null;
    }
  },
  dialog(U, I) {
    if (I.act) {
      if ((now - U.t) * 40 < U.lines[U.i].length) U.t = -999;
      else if (++U.i >= U.lines.length) { const fn = U.onDone; G.ui = null; if (fn) fn(); }
      else U.t = now;
    }
    else if (I.cancel) G.ui = null;
  },
  shop(U, I) {
    const canSell = !U.eat;
    const allowMil = !!(U.allowMil || U.title === SHOPS.guns.title);
    if (canSell && !U.sellOnly && (I.left || I.right)) {
      U.mode = U.mode === 'sell' ? 'buy' : 'sell';
      U.sel = 0; U.scroll = 0;
    }
    if (U.mode === 'sell') {
      const list = sellableBagSlots(allowMil);
      if (list.length) U.sel = cycle(clamp(U.sel, 0, list.length - 1), list.length, I);
      else U.sel = 0;
      if (I.act) {
        if (!list.length) flash('되팔 수 있는 아이템이 가방에 없다.');
        else {
          const entry = list[clamp(U.sel, 0, list.length - 1)];
          const sl = G.bag.slots[entry.idx];
          if (sl && sl.id === entry.id) {
            const it = ITEMS[entry.id];
            if (--sl.n <= 0) G.bag.slots[entry.idx] = null;
            cleanupQuickIfGone(entry.id);
            G.money += entry.price;
            flash(`${it.name} 1개 판매 (+${fmtMoney(entry.price)})`);
            const nextLen = sellableBagSlots(allowMil).length;
            if (U.sel >= nextLen) U.sel = Math.max(0, nextLen - 1);
          }
        }
      }
      if (I.cancel || I.menu) G.ui = U.returnTitle ? { kind: 'title', sel: 0 } : null;
      return;
    }
    U.sel = cycle(U.sel, U.items.length, I);
    if (I.act) {
      const id = U.items[U.sel], it = ITEMS[id];
      const price = typeof shopPriceOf === 'function' ? shopPriceOf(U, it) : it.price;
      if (G.money < price) flash('돈이 모자라다.');
      else if (U.eat) {
        const noEat = canEatFood(id, it);
        if (noEat) { flash(noEat); return; }
        G.money -= price; G.minutes += 15; const cm = eatAll(it, id); flash(`${it.name}${josa(it.name, '을', '를')} 먹었다.${fxText(it, cm, id)}`);
      }
      else if (!bagRoom(id)) flash('가방이 꽉 찼다. 정리하거나 버리기/되팔기로 비우자.');
      else {
        G.money -= price; addItem(id);
        const bonusAmmo = { pistol: ['ammo_pistol', 12], shotgun: ['ammo_shotgun', 6], sniper: ['ammo_rifle', 10], mg: ['ammo_rifle', 30] }[id];
        if (bonusAmmo) { addItem(bonusAmmo[0], bonusAmmo[1]); flash(`${it.name}${josa(it.name, '을', '를')} 샀다. (기본 탄약 ${bonusAmmo[1]}발 포함)`); }
        else flash(`${it.name}${josa(it.name, '을', '를')} 샀다.`);
      }
    }
    if (I.cancel || I.menu) G.ui = U.returnTitle ? { kind: 'title', sel: 0 } : null;
  },
  choice(U, I) {
    U.sel = cycle(U.sel, U.opts.length, I);
    if (I.act) { const o = U.opts[U.sel]; if (G.money < o.price) flash('돈이 모자라다.'); else { G.money -= o.price; G.ui = null; o.run(); } }
    else if (!U.noCancel && (I.cancel || I.menu)) G.ui = null;
  },
  menu(U, I) {
    const tabs = 7; if (I.tab) { U.tab = (U.tab + I.tab + tabs) % tabs; U.sel = 0; }
    // In Bag tab (tab 0), keys 1~5 bind the selected weapon/consumable to Quickslots 1~5!
    if (U.tab === 0 && I.tabTo >= 0 && I.tabTo < 5) {
      const c0 = U.col ?? 0, r0 = U.row ?? 0;
      const selId = c0 < 0 ? G.equip[EQUIP_SLOTS[clamp(r0, 0, EQUIP_SLOTS.length - 1)][0]] : (G.bag.slots[r0 * 6 + c0] || {}).id;
      if (canQuickBind(selId)) {
        const res = bindQuick(I.tabTo, selId);
        flash(res === 'on' ? `[${I.tabTo + 1}] 퀵슬롯에 ${ITEMS[selId].name} 등록!` : `[${I.tabTo + 1}] 퀵슬롯 해제.`);
      } else if (I.tabTo < tabs) {
        U.tab = I.tabTo;
      }
    } else if (I.tabTo >= 0 && I.tabTo < tabs) {
      U.tab = I.tabTo;
    }
    if (U.tab === 2 && (I.left || I.right || I.up || I.down) && typeof collectBuildEntries === 'function') {
      const N = collectBuildEntries(G).flat.length;
      if (N > 0) U.buildSel = ((U.buildSel || 0) + (I.right || I.down ? 1 : -1) + N) % N;
    }
    if (U.tab === 3) {
      if (I.left || I.right) {
        const i = SEGMENTS.findIndex(sg => sg.id === U.mapSel), j = i < 0 ? SEGMENTS.indexOf(segAt(mapX(G, player))) : i;
        U.mapSel = SEGMENTS[(j + (I.right ? 1 : -1) + SEGMENTS.length) % SEGMENTS.length].id;
        U.mapBld = 0; U.mapScroll = 0;
      }
      if (I.up || I.down) {
        const S = SEGMENTS.find(sg => sg.id === U.mapSel) || segAt(mapX(G, player));
        let cnt = 0;
        for (const b of AREA.buildings) { const bm = b.door ?? b.x + b.w / 2; if (b.name && !b.hidden && b.kind !== 'frame' && bm >= S.x0 && bm < S.x1) cnt++; }
        for (const st of AREA.stops || []) if (st.x >= S.x0 && st.x < S.x1) cnt++;
        if (cnt > 0) U.mapBld = ((U.mapBld || 0) + (I.down ? 1 : -1) + cnt) % cnt;
      }
    }
    if (U.tab === 4 && (I.left || I.right) && typeof CODEX_CATS !== 'undefined') { U.codexCat = ((U.codexCat || 0) + (I.right ? 1 : -1) + CODEX_CATS.length) % CODEX_CATS.length; }
    if (U.tab === 1) { const N = STATS.length + SKILLS.length; U.info = ((U.info || 0) + (I.down || I.right ? 1 : 0) - (I.up || I.left ? 1 : 0) + N) % N; } // info: pick a stat or skill to read about
    if (U.tab === 0) {
      // cursor: col -1 = equipment column (rows 0..EQUIP_SLOTS-1), cols 0..5 = bag grid (rows 0..3)
      const c = U.col ?? 0, r = U.row ?? 0;
      const nc = clamp(c + (I.right ? 1 : 0) - (I.left ? 1 : 0), -1, 5);
      const maxR = nc < 0 ? EQUIP_SLOTS.length - 1 : 3;
      const nr = clamp(r + (I.down ? 1 : 0) - (I.up ? 1 : 0), 0, maxR);
      if (nc !== c || nr !== r) U.dropConfirm = null;
      U.col = nc; U.row = nr;
      if (I.sort) { U.dropConfirm = null; sortBag(); flash('가방을 정리했다.'); }
      if (I.drop) {
        if (U.col < 0) flash('장착 중인 장비는 먼저 벗은 뒤 버릴 수 있다.');
        else discardBagSlot(U.row * 6 + U.col, U);
      }
      if (I.act) {
        if (U.col < 0) { // take off
          const k = EQUIP_SLOTS[U.row][0], id = G.equip[k];
          if (!id) flash('비어 있는 칸이다.'); else if (ITEMS[id].site) { G.equip[k] = G.site.prevHead || null; G.site.prevHead = null; flash('안전모를 벗었다. 현장 선반에 돌려놓는다.'); } else if (!addItem(id)) flash('가방에 자리가 없다.'); else { G.equip[k] = null; flash(`${ITEMS[id].name}${josa(ITEMS[id].name, '을', '를')} 벗었다.`); }
        } else {
          const i = U.row * 6 + U.col, sl = G.bag.slots[i], it = sl && ITEMS[sl.id];
          if (!sl) flash('비어 있는 칸이다.');
          else if (it.cat === 'misc') flash(`${it.name}${josa(it.name, '은', '는')} 쓰는 물건이 아니다.`);
          else if (it.cat === 'use') {
            if (it.throw) { flash('여기서 던질 수는 없다. 아무 데서나 쓸 물건이 아니다.'); return; }
            if (it.perm && Object.keys(it.perm).every(k => (G.perm[k] || 0) >= 2)) { flash('이미 충분히 관리하고 있다. 더 발라도 효과가 없다.'); return; }
            const noEat = canEatFood(sl.id, it);
            if (noEat) { flash(noEat); return; }
            const fighting = typeof Combat !== 'undefined' && Combat.inCombat && Combat.inCombat();
            if (fighting && !it.med) { flash('전투 중에는 식사할 수 없다! 진통제·구급 키트만 사용 가능.'); return; }
            if (fighting && it.med && now < (G.medCdUntil || 0)) { flash(`약품 사용 대기 중 (${(G.medCdUntil - now).toFixed(1)}초)`); return; }
            if (--sl.n <= 0) G.bag.slots[i] = null;
            if (fighting && it.med) G.medCdUntil = now + 2.5;
            if (it.perm) { for (const [k, v] of Object.entries(it.perm)) { G.perm[k] = (G.perm[k] || 0) + v; G.stats[k] += v; } flash(`${it.name}${josa(it.name, '을', '를')} 썼다. ${Object.keys(it.perm).map(k => STAT_NAME[k]).join('·')} +1`); }
            else { const cm = eatAll(it, sl.id); flash(`${it.name}${josa(it.name, '을', '를')} ${it.med ? '사용했다' : '먹었다'}.${fxText(it, cm, sl.id)}`); }
          } else { // equip, the old one goes into this slot (site hardhat returns to the rack instead of bag)
            if (it.cat === 'weapon' && AREA && (AREA.id === 'ringarena' || AREA.id === 'prison')) {
              flash('이 구역에서는 무기를 꺼낼 수 없다! 맨손으로 싸워야 한다.'); return;
            }
            if (it.cat === 'weapon' && typeof hasTrait === 'function' && hasTrait('vow_pacifist') && ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(sl.id)) {
              flash('비살상 맹세 중이라 총기류는 장착할 수 없다.'); return;
            }
            const old = G.equip[it.slot]; G.equip[it.slot] = sl.id;
            if (old && ITEMS[old].site) {
              const prev = G.site.prevHead; G.site.prevHead = null;
              G.bag.slots[i] = prev ? { id: prev, n: 1 } : null;
            } else {
              G.bag.slots[i] = old ? { id: old, n: 1 } : null;
            }
            if (it.slot === 'body') { G.look.topOverride = false; CharRig.saveLook(G.look); }
            const react = typeof selfAltReaction === 'function' ? selfAltReaction('equip', sl.id) : '';
            flash(`${it.name}${josa(it.name, '을', '를')} ${it.cat === 'weapon' ? '들었다' : '착용했다'}.${react}`);
          }
        }
      }
    }
    if (I.cancel || I.menu) G.ui = U.returnTitle ? { kind: 'title', sel: 0 } : null;
  },
};

// ---- update ----
function update(dt) {
  now += dt;
  Input.update();
  const I = Input.state;
  if (typeof TouchUI !== 'undefined') TouchUI.sync(now);
  if (G.fade) { const f = G.fade; f.t += dt; if (!f.done && f.t >= 0.35) { f.fn(); f.done = true; } if (f.t >= 0.7) G.fade = null; }
  if (!G.ui) { G.minutes += dt * TIME_RATE; if (G.minutes >= 1440) { G.minutes -= 1440; G.day++; onNewDay(); } }
  const locked = !!G.ui || !!G.fade || player.actAnim === 'pull'; // crouched over a plant: stand still until it's out
  if (I.click && !G.fade) { const h = hitAt(Input.mouse.x, Input.mouse.y); if (h) h.fn(I); } // menus AND live quickslots take mouse clicks
  { const cur = Input.mouse.on && hitAt(Input.mouse.x, Input.mouse.y) ? 'pointer' : ''; if (cv.style.cursor !== cur) cv.style.cursor = cur; }
  if (G.ui && !G.fade) UI_INPUT[G.ui.kind](G.ui, I);

  // Live "인생게임 6"-style cutaway side-scrolling transit ride (bus / subway / taxi)!
  if (G.transit) {
    const T = G.transit;
    const scrollMul = G.ui ? 0.42 : 1.0;
    // The entire vehicle is mirrored for westbound trips. Spin in vehicle space.
    T.wheel += T.speed * scrollMul * dt / TRANSIT_WHEEL_RADIUS[T.kind];
    T.sceneryX += T.dir * T.speed * scrollMul * dt;
    if (AREA.loop && (T.sceneryX < 0 || T.sceneryX >= WORLD_W)) {
      const d = T.sceneryX < 0 ? WORLD_W : -WORLD_W;
      T.sceneryX += d; G.wrapOff -= d;
    } else if (!AREA.loop) {
      if (T.sceneryX < 900) T.sceneryX = WORLD_W - 1400;
      else if (T.sceneryX > WORLD_W - 1400) T.sceneryX = 900;
    }
    player.x = T.sceneryX;
    G.cam = AREA.loop ? T.sceneryX - W / 2 : clamp(T.sceneryX - W / 2, 0, WORLD_W - W);
    if (G.ui && G.ui.kind === 'phone') marketTick(dt);
    if (!G.ui && !G.fade) {
      T.t += dt;
      const targetAdded = Math.min(T.totalMins, (T.t / T.dur) * T.totalMins);
      const dm = targetAdded - T.addedMins;
      if (dm > 0) {
        G.minutes += dm; T.addedMins = targetAdded;
        while (G.minutes >= 1440) { G.minutes -= 1440; G.day++; onNewDay(); }
      }
      marketTick(dt); ordersTick(); weekTick();
      if (!T.evDone && T.t >= T.dur * 0.44) {
        T.evDone = true;
        if (T.kind === 'bus' && !T.rush) { G.sta = Math.min(staMaxOf(), G.sta + 8); say('창가 빈자리에 앉아 잠깐 눈을 붙였다. (스태미나 +8)', 2.6); }
        else if (T.kind === 'bus' && T.rush) { say('출퇴근 만원 버스... 손잡이를 꽉 잡고 버텼다.', 2.4); }
        else if (T.kind === 'subway') { relax(1); say('터널 불빛이 창밖으로 스쳐 지나간다. 잠깐 숨을 돌렸다.', 2.4); }
        else if (T.kind === 'taxi') { G.sta = Math.min(staMaxOf(), G.sta + 6); say('뒷좌석에 기대 창밖을 바라보며 편하게 이동 중이다. (스태미나 +6)', 2.4); }
      }
      if (I.phone) openPhone();
      else if (T.t >= 1.2 && I.act) finishTransit(true);
      else if (T.t >= T.dur) finishTransit(false);
    }
    G.action = null;
    return;
  }

  const vx = locked ? 0 : I.x, vy = locked ? 0 : I.y;
  if (G.sta <= 0) G.tired = true; else if (G.sta >= 8) G.tired = false; // snappy ~16s recovery instead of 90s lockout!
  if (G.ui && G.ui.kind === 'phone') marketTick(dt);
  if (G.ui && G.ui.kind === 'slot') slotTick(dt);
  if (!G.ui) {
    marketTick(dt); ordersTick(); riderTick(); siteTick(); weekTick();
    const ws = !G.inside && AREA.workStress || 0;
    const hNow = (G.minutes / 60) % 24;
    const insom = typeof hasTrait === 'function' && hasTrait('insomnia');
    const addict = G.addict || 0;
    if (addict > 0) G.addict = Math.max(0, addict - (dt * TIME_RATE) * (8 / 1440));
    const addictStress = addict >= 80 ? 4 / 60 : 0;
    const basePassive = ws ? ws / 60 : (insom || addict >= 50) ? (insom && (hNow >= 22 || hNow < 5) ? 1 / 120 : 0) : -(G.species === 'sp_dog' ? 1.5 : 1) / 240;
    addStress(dt * TIME_RATE * (basePassive + addictStress));
    if (typeof checkGoals === 'function') checkGoals();
    if (typeof storyTick === 'function') storyTick();
  }
  G.hpMax = hpMaxOf(); G.hp = Math.min(G.hp, G.hpMax);
  G.sta = Math.min(G.sta, staMaxOf());
  if (G.hp <= 0 && !G.fade) hospitalize();
  if (!G.ui) baseTick();
  if (G.driving && (G.inside || AREA.under)) G.driving = false;
  player.run = !G.driving && !G.site.carrying && I.run && !G.tired && Math.abs(vx) > 0.05; // no running under a load
  player.moving = Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05;
  if (vx) player.face = vx > 0 ? 1 : -1;
  if (player.moving) player.t += dt * (player.run ? 1.15 : G.site.carrying && !G.driving ? carrySpeed() * (I.run && !G.tired ? CARRY_HURRY : 1) : 1.0); // steps keep up with a load's pace
  if (player.after && now >= player.after.at) { const f = player.after.fn; player.after = null; f(); } // a result that waits for its animation (herbs)
  if (player.actAnim) { player.actT += dt; if (player.actT >= player.actDur) { player.actAnim = null; player.actT = 0; } }
  // Combat Dodge Roll (V / K / Z): short invulnerability + smooth rigged 360-degree roll (zero laggy afterimage passes!)
  if (player.dodgeCd > 0) player.dodgeCd = Math.max(0, player.dodgeCd - dt);
  const agileDodge = G.species === 'sp_rabbit' || (typeof hasTrait === 'function' && hasTrait('pw_wildsense'));
  if (!locked && !G.driving && !G.inside && !G.site.carrying && !(G.barn && G.barn.carrying) && I.dodge && !(player.dodgeCd > 0) && !(player.dodgeT > 0)) {
    const staCost = agileDodge ? 8 : 10;
    if (G.sta < staCost) {
      say('스태미나가 모자라 회피할 수 없다!', 1.5);
    } else {
      G.sta = Math.max(0, G.sta - staCost);
      player.dodgeDir = Math.abs(vx) > 0.05 ? Math.sign(vx) : player.face;
      player.face = player.dodgeDir;
      player.dodgeDur = 0.34;
      player.dodgeT = 0.34;
      player.dodgeCd = 0.88 * (agileDodge ? 0.80 : 1);
      if (typeof Combat !== 'undefined') {
        Combat.grantInvuln(0.36 + (typeof hasTrait === 'function' && hasTrait('pk_fighter') ? 0.08 : 0));
        Combat.spawnDodgeEffect(player.x, player.y, player.dodgeDir);
      }
    }
  }
  if (!locked && !G.driving && !(player.dodgeT > 0) && I.punch) {
    const ok = typeof Combat === 'undefined' || Combat.playerAttack(G, player, { attackOf, gotLoot, say });
    if (ok) {
      const gun = ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(G.equip.weapon);
      player.actAnim = gun ? 'aim' : 'punch'; player.actT = 0; player.actDur = gun ? 0.36 : 0.34;
    }
  }
  if (player.run && G.stats.con < 18) { G.exercise += dt; if (G.exercise >= EXERCISE_NEED()) { G.exercise = 0; G.exGains++; G.stats.con++; say('자주 달린 덕분에 체질이 1 올랐다. 최대 체력이 늘었다.', 4); } } // running counts as exercise
  const hurry = !G.driving && G.site.carrying && I.run && !G.tired && Math.abs(vx) > 0.05; // quick step under a load (work.js)
  const spdBuff = hasBuff('speed');
  const walkVow = typeof hasTrait === 'function' && hasTrait('vow_walker');
  const nocDay = typeof hasTrait === 'function' && hasTrait('vow_nocturnal') && !isNightNow();
  const sf = outfitStyleFx();
  const runDrain = -1 * (spdBuff ? 0.5 : 1) * (walkVow ? 0.8 : 1) * (nocDay ? 1.35 : 1) * sf.runDrainMul;
  G.sta = clamp(G.sta + (player.run ? runDrain : hurry ? -2 * (nocDay ? 1.35 : 1) : staMaxOf() / 200) * dt, 0, staMaxOf());
  const footMul = (spdBuff ? 1.28 : 1) * (walkVow ? 1.12 : 1) * sf.speedMul * (AREA.id === 'deepsea' ? (typeof hasTrait === 'function' && hasTrait('pk_diver') ? 0.94 : 0.84) : 1);
  const spd = G.driving ? CARS[G.car].speed * (I.run ? 1.35 : 1) : (player.run ? RUN : G.site.carrying ? WALK * carrySpeed() * (hurry ? CARRY_HURRY : 1) : WALK) * footMul;
  if (G.driving) G.wheel += vx * spd * dt / 16;
  if (player.dodgeT > 0) {
    player.dodgeT = Math.max(0, player.dodgeT - dt);
    const rollPh = 1 - player.dodgeT / Math.max(0.01, player.dodgeDur || 0.34);
    // Natural roll burst: faster mid-roll, eases cleanly into standing recovery
    const burst = 0.65 + 0.55 * Math.sin(rollPh * Math.PI);
    const dSpd = (AREA.id === 'deepsea' ? 400 : 475) * burst * (agileDodge ? 1.18 : 1);
    const nextX = player.x + player.dodgeDir * dSpd * dt;
    player.x = AREA.loop ? nextX : clamp(nextX, AREA.minWalkX ?? 60, AREA.maxWalkX ?? (WORLD_W - 60));
    if (AREA.loop && (player.x < 0 || player.x >= WORLD_W)) { const d = player.x < 0 ? WORLD_W : -WORLD_W; player.x += d; G.cam += d; G.wrapOff -= d; }
    if (player.dodgeT <= 0 && typeof Combat !== 'undefined') Combat.spawnDodgeEffect(player.x, player.y, -player.dodgeDir);
  } else if (G.inside) {
    const RM = roomOf(G.inside);
    player.x = clamp(player.x + vx * spd * 0.8 * dt, RM.side + 50, RM.w - RM.side - 50);
    player.y = clamp(player.y + vy * spd * 0.45 * dt, ROOM_MIN, ROOM_MAX);
    pushOut(RM, player);
  } else {
    const px0 = player.x;
    const minX = AREA.minWalkX ?? 60, maxX = AREA.maxWalkX ?? (WORLD_W - 60);
    player.x = AREA.loop ? player.x + vx * spd * dt : clamp(player.x + vx * spd * dt, minX, maxX);
    if (AREA.loop && (player.x < 0 || player.x >= WORLD_W)) { const d = player.x < 0 ? WORLD_W : -WORLD_W; player.x += d; G.cam += d; G.wrapOff -= d; } // walk around the loop
    const gt = AREA.gate; // fare gates: closed to the right until paid; walking back out through them uses the fare up
    if (gt) {
      const gl = gt.x - 52;
      if (!G.metroPaid && px0 <= gl && player.x > gl) { player.x = gl; if (!G.msg.text || now > G.msg.until) say('개찰구가 닫혀 있다. 교통카드를 찍어야 한다.', 2); }
      if (G.metroPaid && px0 >= gl && player.x < gl) G.metroPaid = false;
      if (Math.abs(player.x - gt.x) < 70) { const ln = GATE_LANES.reduce((a, l) => (Math.abs(l - player.y) < Math.abs(a - player.y) ? l : a)); player.y = ln + clamp(player.y - ln, -8, 8); } // walk through a lane, not a cabinet
    }
    if (AREA.minPerPx && !G.driving) G.minutes += Math.abs(player.x - px0) * AREA.minPerPx * 0.35; // gentle distance-time without 15-hour highway double-counting
    const ex = AREA.exits || {};
    if (!locked && ex.left && vx < -0.05 && player.x <= 61) fade(() => goArea(ex.left.area, ex.left.x, -1));
    if (!locked && ex.right && vx > 0.05 && player.x >= WORLD_W - 61) fade(() => goArea(ex.right.area, ex.right.x, 1));
    player.y = clamp(player.y + vy * spd * 0.4 * dt, WALK_MIN, WALK_MAX);
    const s = segAt(player.x); if (s.id !== G.seg) { G.seg = s.id; G.segT = now; }
  }
  const bag = G.sbag; bag.v += (-bag.a * 30 - bag.v * 2.4) * dt; bag.a += bag.v * dt;
  if (!G.ui && !G.fade) {
    if (typeof sparringTick === 'function') sparringTick(dt);
    if (typeof barnTick === 'function') barnTick(dt);
    if (typeof deepSeaTick === 'function') deepSeaTick(dt);
    if (typeof prisonTick === 'function') prisonTick(dt);
    if (typeof companionTick === 'function') companionTick(dt);
    if (typeof citizensTick === 'function') citizensTick(dt);
    if (typeof festivalTick === 'function') festivalTick(dt);
  }
  if (typeof Combat !== 'undefined') Combat.update(dt, AREA.id, G, player, { defenceOf, attackOf, hospitalize, gotLoot, say });
  G.cam += (camFor(player.x) - G.cam) * Math.min(1, dt * (G.driving ? 6 : 3.2));

  G.action = locked ? null : findAction();
  if (!locked) {
    if (I.tabTo >= 0 && I.tabTo < 5) useQuick(I.tabTo);
    else if (I.act && G.action) { if (!G.action.ride) G.driving = false; G.action.run(); }
    else if (I.menu) openMenu();
    else if (I.phone) openPhone();
    else if (I.car) toggleCar();
  }
}

// ---- render ----
function drawPlayer(c, x, y, P = null, lights = null, room = null) {
  const cfg = CharRig.configFromGame(G);
  let anim = player.moving ? (player.run ? 'run' : 'walk') : (G.tired ? 'tired' : 'idle');
  const poseState = {};
  if (player.actAnim) {
    anim = player.actAnim;
    if (anim === 'punch') poseState.phase = player.actT / Math.max(0.01, player.actDur);
    if (anim === 'aim') poseState.recoil = Math.max(0, 1 - player.actT * 4.5);
    if (anim === 'pull') poseState.phase = player.actT / Math.max(0.01, player.actDur);
  }
  const t = (anim === 'walk' || anim === 'run') ? player.t : now;
  const targetH = G.inside ? 182 : 154;
  const light = GFX.charLight ? CharRig.sceneLight(P, lights, x, y, !!G.inside, room, G.cam) : {};
  const inv = typeof Combat !== 'undefined' && Combat.isPlayerInvuln();
  if (player.dodgeT > 0) {
    anim = 'roll';
    poseState.phase = clamp(1 - player.dodgeT / Math.max(0.01, player.dodgeDur || 0.34), 0, 1);
  }
  c.save();
  if (!(player.dodgeT > 0) && inv && Math.floor(now * 16) % 2 === 0) c.globalAlpha = 0.58;
  CharRig.drawInScene(c, cfg, anim, t, x, y, targetH, player.face, light, poseState);
  c.restore();
}

const TRANSIT_WHEEL_RADIUS = { taxi: 39, bus: 34, subway: 20 };

// Draw in 40-unit tire coordinates. The caliper stays on the axle as the rim turns.
function drawTransitWheel(c, wx, wy, r, angle) {
  c.save();
  c.translate(wx, wy);
  c.scale(r / 40, r / 40);
  const disc = (radius, fill) => E(c, 0, 0, radius, radius, fill);
  const metal = vg(c, -29, 29, [[0, '#f0f2f3'], [0.32, '#aeb8c6'], [0.62, '#737f90'], [1, '#dce2e5']]);
  disc(40, '#0c1017');
  disc(38.8, vg(c, -39, 39, [[0, '#383f4a'], [0.54, '#1e242d'], [1, '#10141b']]));
  c.save();
  c.rotate(angle);
  c.lineCap = 'butt'; c.setLineDash([3, 1.5]);
  c.lineWidth = 2.2; c.strokeStyle = '#111620';
  c.beginPath(); c.arc(0, 0, 38, 0, Math.PI * 2); c.stroke();
  c.restore();
  disc(34, '#11151d');
  disc(33, '#242a34');
  disc(31, '#090d14');
  disc(29, metal);
  disc(27.6, '#677280');
  disc(26.6, '#191e28');
  disc(21.8, '#080d16');
  disc(20.5, vg(c, -21, 21, [[0, '#9da5ae'], [0.55, '#545e6b'], [1, '#838b93']]));
  disc(18, '#454e5a');
  disc(17.3, '#737d87');
  disc(13, '#363e4b');
  RR(c, -22, -8, 8, 16, 3, '#713528');
  RR(c, -21, -7, 5, 13, 2, '#be6545');

  c.rotate(angle);
  const spoke = lin(c, 7, 0, 28, 0, [[0, '#a2aebb'], [0.4, '#edf0f3'], [1, '#9ba7b5']]);
  for (let i = 0; i < 5; i++) {
    for (const side of [-1, 1]) {
      c.save(); c.scale(1, side);
      PG(c, [5, -1, 27, 3.4, 26, 9, 6, 4], '#4a5565');
      PG(c, [6, 0, 27.3, 3.6, 26.5, 7.3, 7, 3], spoke);
      c.restore();
    }
    c.rotate(Math.PI * 2 / 5);
  }
  disc(9, '#616d7d');
  disc(8, '#bac3ce');
  for (let i = 0; i < 5; i++) {
    E(c, 6, 0, 1.25, 1.25, '#303a47');
    E(c, 6, -0.2, 0.65, 0.65, '#d6dce3');
    c.rotate(Math.PI * 2 / 5);
  }
  disc(4.2, '#303847');
  disc(2.8, '#9da9b8');
  c.restore();
}

const TRANSIT_BASE_CFG = {
  body: 'm', hair: 'short', hairColor: '#22222c', eyeStyle: 'cool', eyeColor: '#4a526e',
  mouth: 'neutral', skinTint: '#ffffff', humanEar: true, kemoEars: 'none', kemoTail: 'none',
  headEquip: 'none', top: 'shirt', topColor: '#ffffff', outer: 'none', outerColor: '#ffffff',
  bottom: 'pants', botColor: '#b8c4d8', socks: true, shoes: true, shoeColor: '#a8b8c8', weapon: 'none',
};
const TAXI_DRIVER_CFG = {
  ...TRANSIT_BASE_CFG, hair: 'part', hairColor: '#363348', mouth: 'smile', skinTint: '#fff2e8',
  outer: 'vest', outerColor: '#74839f',
};
const BUS_DRIVER_CFG = {
  ...TRANSIT_BASE_CFG, headEquip: 'cap', topColor: '#c8dcf0', outer: 'jacket', outerColor: '#7496ca',
};
const TRANSIT_COMMUTERS = [
  { ...TRANSIT_BASE_CFG, body: 'f', hair: 'bob', hairColor: '#6e5046', eyeStyle: 'wide', mouth: 'smile',
    top: 'tshirt', topColor: '#f0d8c8', outer: 'cardigan', outerColor: '#c8a8b0', bottom: 'skirt' },
  { ...TRANSIT_BASE_CFG, hair: 'part', hairColor: '#363348', eyeStyle: 'sharp', eyeColor: '#609278',
    humanEar: false, kemoEars: 'cat', kemoTail: 'cat', top: 'hoodie', topColor: '#c8dcf0' },
  { ...TRANSIT_BASE_CFG, body: 'f', hair: 'pony', hairColor: '#c89b6e', eyeColor: '#b88446', mouth: 'smile',
    humanEar: false, kemoEars: 'fox', kemoTail: 'fox', top: 'sweater', topColor: '#c8e0ce' },
  { ...TRANSIT_BASE_CFG, hairColor: '#bfc6d6', eyeColor: '#547aa8', skinTint: '#fff2e8',
    topColor: '#d2d8e4', outer: 'jacket', outerColor: '#c8b8a4', botColor: '#a8b6c4' },
];

// Taxi coordinates run from the crown of the roof (y = 0) to the road (y = 201).
const TAXI_SHOULDER = new Path2D('M-249 91 C-132 91 60 119 238 109');
const TAXI_GLASS = new Path2D(`
  M-179 79 C-153 57 -120 25 -81 16 C-44 8 11 8 44 15
  C78 23 116 63 149 91 Q151 94 145 94 C37 93 -66 90 -176 83 Q-183 83 -179 79 Z`);
const TAXI_SHELL = new Path2D(`
  M-273 78 Q-277 73 -272 70 L-245 69 C-213 67 -201 62 -181 51
  C-141 29 -118 12 -81 5 C-48 -1 16 -2 47 6 C84 15 119 51 161 82
  C205 88 249 97 267 113 Q279 123 278 139 L281 154 Q282 166 274 171
  Q257 176 218 177 L-216 177 Q-251 174 -274 161 Q-282 156 -281 137
  L-277 116 Q-280 98 -273 78 Z`);
// The even-odd fill leaves the scrolling street visible through the cabin.
TAXI_SHELL.addPath(TAXI_GLASS);

function drawTaxiSeat(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(-0.15);
  const leather = lin(c, -13, 0, 12, 0, [[0, '#141b26'], [0.42, '#414954'], [0.8, '#28303d'], [1, '#141a23']]);
  R(c, -5, 15, 3, 14, '#9da5ad');
  RR(c, -13, -3, 23, 25, 7, leather);
  RR(c, -14, 26, 26, 62, 9, leather);
  RR(c, -9, 29, 19, 54, 8, '#202735');
  RR(c, -8, 30, 8, 51, 4, '#343c49');
  RR(c, -11, 2, 1.3, 15, 0.6, '#69717b');
  c.restore();
}

function drawTaxiCabin(c, cfg, tr, t, night) {
  c.save();
  c.clip(TAXI_GLASS);
  R(c, -184, 7, 340, 90, vg(c, 9, 94, [
    [0, 'rgba(14,23,37,0.62)'], [0.5, rgba('#1c2b40', 0.18 + night * 0.13)], [1, 'rgba(18,28,42,0.40)'],
  ]));
  // Headliner, courtesy light, and rear-view mirror suspended from the windshield.
  c.strokeStyle = '#2d3440'; c.lineWidth = 9; c.stroke(TAXI_GLASS);
  RR(c, -48, 13, 22, 3.5, 1.7, night > 0.25 ? '#ffedc5' : '#949495');
  R(c, 85, 33, 3, 18, '#202631');
  RR(c, 74, 48, 21, 8, 3, '#151c26');
  RR(c, 76, 49, 16, 4, 2, '#687685');

  drawTaxiSeat(c, -106, 46);
  drawTaxiSeat(c, 16, 42);
  const ears = cfg.kemoEars !== 'none';
  CharRig.drawInScene(c, cfg, 'idle', t, -74, ears ? 198 : 202, ears ? 161 : 174, 1, {}, {}, true);
  CharRig.drawInScene(c, TAXI_DRIVER_CFG, 'scooter', t + 0.8, 42, 180, 177, 1, {}, {}, true);

  // Instrument binnacle, navigation display and fare meter.
  c.fillStyle = vg(c, 76, 96, [[0, '#525b67'], [0.36, '#252c38'], [1, '#131923']]);
  c.beginPath(); c.moveTo(91, 99); c.bezierCurveTo(90, 70, 108, 75, 132, 83);
  c.lineTo(156, 87); c.lineTo(156, 99); c.fill();
  RR(c, 91, 57, 17, 12, 2, '#171d26');
  RR(c, 93, 59, 13, 8, 1, '#567383');
  PG(c, [94, 66, 98, 61, 102, 63, 105, 60, 102, 65, 98, 63], '#f5d993');
  RR(c, 94, 69, 26, 10, 2, '#111822');
  R(c, 96, 72, 2, 4, '#f3b355');
  c.save(); c.translate(109, 74); c.scale(tr.dir || 1, 1);
  T(c, String(tr.fare || 0), 0, 0, 6, '#a4e3ae', 700);
  c.restore();

  // Angled steering wheel and column.
  PG(c, [87, 81, 110, 85, 113, 94, 86, 87], '#1a202a');
  E(c, 87, 83, 5.5, 16, '#151a23', -0.49);
  E(c, 87, 83, 2.3, 12.5, '#68727f', -0.49);
  E(c, 87, 84, 4.5, 6.5, '#202632', -0.49);

  if (night > 0) {
    const dome = c.createRadialGradient(-37, 14, 3, -37, 14, 125);
    dome.addColorStop(0, rgba('#ffe1a7', 0.23 * night));
    dome.addColorStop(1, 'rgba(255,225,167,0)');
    R(c, -170, 9, 270, 90, dome);
  }
  for (const x of [-118, -24, 96]) {
    PG(c, [x, 6, x + 21, 6, x - 25, 97, x - 46, 97], 'rgba(224,241,255,0.09)');
    PG(c, [x + 27, 6, x + 32, 6, x - 14, 97, x - 19, 97], 'rgba(238,248,255,0.12)');
  }
  PG(c, [-132, 21, -126, 21, -142, 91, -148, 91], '#212935');
  PG(c, [-24, 8, -11, 8, -6, 93, -24, 93], '#161d27');
  PG(c, [-22, 9, -18, 9, -17, 92, -22, 92], '#303846');
  PG(c, [117, 94, 123, 76, 151, 94], '#181e29');
  c.restore();
  c.strokeStyle = '#242932'; c.lineWidth = 4; c.stroke(TAXI_GLASS);
  c.strokeStyle = vg(c, 10, 93, [[0, '#faf3df'], [0.6, '#aab4c1'], [1, '#dde3e6']]);
  c.lineWidth = 1.7; c.stroke(TAXI_GLASS);
}

function drawTaxiDoors(c) {
  // Two edges of the pressed shoulder, rising toward the rear lamp.
  c.strokeStyle = '#ffc282'; c.lineWidth = 2.2; c.stroke(TAXI_SHOULDER);
  c.save(); c.translate(0, 2);
  c.strokeStyle = 'rgba(92,39,17,0.4)'; c.lineWidth = 1.5; c.stroke(TAXI_SHOULDER);
  c.restore();

  c.save(); c.translate(-133, 112); c.rotate(0.035);
  R(c, 0, 0, 252, 9, '#f2d59e');
  for (let i = 0; i < 56; i++) R(c, i * 4.5, (i % 2) * 4.5, 4.5, 4.5, '#353338');
  c.restore();

  c.beginPath();
  c.moveTo(-149, 85); c.bezierCurveTo(-153, 117, -131, 116, -124, 154); c.quadraticCurveTo(-122, 163, -112, 163);
  c.lineTo(110, 163); c.quadraticCurveTo(122, 163, 123, 152); c.quadraticCurveTo(130, 118, 125, 94);
  c.moveTo(-14, 90); c.quadraticCurveTo(-11, 124, -14, 163);
  c.strokeStyle = 'rgba(73,33,19,0.72)'; c.lineWidth = 1.3; c.stroke();
  for (const [x, y] of [[-115, 99], [9, 105]]) {
    E(c, x, y + 1, 14, 4.5, '#a95320');
    RR(c, x - 13, y - 2.5, 26, 5.5, 2.7, vg(c, y - 2.5, y + 3, [
      [0, '#fffcf1'], [0.44, '#e3e5de'], [0.55, '#747985'], [1, '#aeb7bf'],
    ]));
    R(c, x + 7, y - 2, 1, 4, '#636875');
  }
  // Painted mirror on the A-pillar sail, with an integrated turn repeater.
  c.save(); c.translate(9, 3);
  PG(c, [129, 95, 112, 84, 108, 88, 119, 98], '#282932');
  c.fillStyle = vg(c, 77, 94, [[0, '#ffbc72'], [0.6, '#df782d'], [1, '#84401b']]);
  c.beginPath(); c.moveTo(98, 80); c.bezierCurveTo(106, 74, 126, 78, 126, 88);
  c.quadraticCurveTo(125, 94, 104, 91); c.quadraticCurveTo(97, 90, 98, 80); c.fill();
  PG(c, [99, 86, 126, 87, 123, 91, 105, 92], '#242733');
  RR(c, 108, 86, 16, 1.8, 0.9, '#ffe1b1');
  c.restore();
}

function drawTaxiLights(c, night) {
  // Wraparound tail with two light guides and an amber outboard indicator.
  c.fillStyle = vg(c, 79, 103, [[0, '#672426'], [0.5, '#c83c34'], [1, '#772125']]);
  c.beginPath(); c.moveTo(-275, 80); c.quadraticCurveTo(-241, 80, -207, 89);
  c.quadraticCurveTo(-225, 106, -276, 102); c.closePath(); c.fill();
  c.strokeStyle = '#662924'; c.lineWidth = 1.5; c.stroke();
  for (const y of [84, 89]) {
    c.beginPath(); c.moveTo(-272, y); c.quadraticCurveTo(-243, y + 2, -220, y + 5);
    c.lineWidth = 2.3; c.strokeStyle = night > 0.2 ? '#ff9381' : '#f86754'; c.stroke();
  }
  PG(c, [-272, 94, -247, 96, -252, 100, -273, 99], '#fbb45b');

  // Swept-back projector housing and white running-light brow.
  c.fillStyle = vg(c, 99, 128, [[0, '#435163'], [0.55, '#85909d'], [1, '#252c37']]);
  c.beginPath(); c.moveTo(211, 100); c.quadraticCurveTo(245, 103, 269, 117);
  c.lineTo(274, 128); c.quadraticCurveTo(243, 129, 229, 118); c.closePath(); c.fill();
  c.strokeStyle = '#4a4140'; c.lineWidth = 1.5; c.stroke();
  for (const [x, y, r] of [[239, 114, 6], [256, 119, 7]]) {
    E(c, x, y, r + 1, r + 1, '#222d3b');
    E(c, x, y, r, r, '#bbc9d3');
    E(c, x, y, r - 1.6, r - 1.6, night > 0.2 ? '#fff7da' : '#72869c');
    E(c, x - 1, y - 2, 2.6, 1.7, '#ffffff');
  }
  c.beginPath(); c.moveTo(218, 103); c.quadraticCurveTo(248, 107, 267, 117); c.lineTo(271, 124);
  c.strokeStyle = '#f2f9ff'; c.lineWidth = 2.6; c.stroke();
  if (night > 0) {
    const beam = lin(c, 267, 0, 546, 0, [[0, rgba('#fff2d4', night * 0.23)], [1, 'rgba(255,242,212,0)']]);
    PG(c, [267, 118, 546, 105, 546, 214, 271, 127], beam);
    PG(c, [271, 122, 535, 163, 535, 206, 273, 128], beam);
    E(c, 436, 201, 142, 8, rgba('#fff2d4', night * 0.10));
  }
}

function drawTransitTaxi(c, tr, cfg, t, night) {
  c.save(); c.translate(0, -201);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = vg(c, 0, 177, [
    [0, '#ffbe79'], [0.1, '#df772b'], [0.39, '#e38234'], [0.47, '#ffaf60'],
    [0.62, '#e98a3f'], [0.73, '#dd7b30'], [0.94, '#9a4f1b'], [1, '#733818'],
  ]);
  c.fill(TAXI_SHELL, 'evenodd');
  c.strokeStyle = '#763c23'; c.lineWidth = 1.6; c.stroke(TAXI_SHELL);
  c.save(); c.clip(TAXI_SHELL, 'evenodd');
  // A fine sky reflection along the roof, decklid lip, and hood shut line.
  c.beginPath(); c.moveTo(-206, 67); c.bezierCurveTo(-146, 42, -129, 3, -30, 3);
  c.bezierCurveTo(58, 1, 61, 9, 159, 84);
  c.strokeStyle = '#ffd39b'; c.lineWidth = 2; c.stroke();
  PG(c, [-274, 71, -213, 67, -246, 74, -275, 76], '#ffbd75');
  PG(c, [-274, 76, -222, 71, -275, 79], '#a15024');
  c.beginPath(); c.moveTo(141, 94); c.quadraticCurveTo(202, 91, 256, 108);
  c.strokeStyle = '#a55b2a'; c.lineWidth = 1.2; c.stroke();
  c.beginPath(); c.moveTo(155, 89); c.quadraticCurveTo(206, 89, 259, 107);
  c.strokeStyle = '#ffcb91'; c.lineWidth = 2; c.stroke();

  // Reflected sky breaks at the shoulder, then fades across the door skins.
  c.beginPath(); c.moveTo(-227, 90); c.bezierCurveTo(-104, 92, 52, 115, 225, 108);
  c.quadraticCurveTo(85, 107, -38, 97); c.lineTo(-227, 85);
  c.fillStyle = 'rgba(255,221,163,0.29)'; c.fill();
  c.beginPath(); c.moveTo(-128, 143); c.bezierCurveTo(-43, 155, 70, 157, 131, 134);
  c.lineTo(110, 161); c.lineTo(-116, 161); c.closePath();
  c.fillStyle = vg(c, 135, 159, [[0, 'rgba(255,177,98,0.28)'], [1, 'rgba(255,177,98,0)']]); c.fill();

  // Pressed lower door scallop and rocker skirt.
  PG(c, [-126, 150, 118, 157, 104, 161, -112, 161], 'rgba(93,43,20,0.32)');
  PG(c, [-126, 150, 102, 158, -108, 154], '#dc8949');
  PG(c, [-145, 168, 137, 168, 132, 178, -148, 178], '#24242a');
  R(c, -128, 166, 255, 1.6, '#e29a5b');
  // Rear valance, recessed exhaust, front lower grille and fog light bezel.
  PG(c, [-282, 145, -226, 155, -209, 180, -279, 173], '#242731');
  PG(c, [-282, 141, -235, 149, -234, 151, -282, 146], '#ec9454');
  RR(c, -273, 152, 25, 10, 5, '#bdc5cb');
  RR(c, -271, 154, 21, 6, 3, '#0c111a');
  RR(c, -274, 136, 20, 4, 2, '#be3934');
  PG(c, [268, 130, 282, 127, 282, 164, 256, 166, 265, 153], '#141922');
  for (let i = 0; i < 5; i++) R(c, 268 - i, 136 + i * 5, 14 + i, 1.4, '#48505c');
  PG(c, [229, 140, 260, 143, 252, 161, 236, 159], '#272832');
  PG(c, [230, 142, 256, 145, 252, 148, 232, 144], '#abb5bf');
  E(c, 244, 152, 6, 4, '#768392');
  E(c, 245, 152, 4.5, 3, '#ffeec7');
  PG(c, [218, 172, 283, 165, 283, 178, 217, 178], '#242630');

  for (const x of [-177, 176]) {
    c.beginPath(); c.arc(x, 162, 44, Math.PI, 2 * Math.PI);
    c.lineTo(x + 44, 180); c.lineTo(x - 44, 180); c.closePath();
    c.strokeStyle = '#ed9954'; c.lineWidth = 7; c.stroke();
    c.strokeStyle = '#843f1f'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#0c1018'; c.fill();
  }
  if (night) R(c, -285, 0, 570, 180, rgba('#182034', 0.19 * night));
  c.restore();
  drawTaxiCabin(c, cfg, tr, t, night);
  drawTaxiDoors(c);
  drawTaxiLights(c, night);
  for (const x of [-177, 176]) drawTransitWheel(c, x, 162, TRANSIT_WHEEL_RADIUS.taxi, tr.wheel);

  // Counter the vehicle flip for the door lettering and illuminated roof sign.
  c.save(); c.translate(55, 141); c.scale(tr.dir || 1, 1);
  E(c, -25, 0, 9, 9, '#ffe0af');
  E(c, -25, 0, 7.5, 7.5, '#3b4046');
  PG(c, [-31, 3, -25, -5, -19, 3, -25, -1], '#ffe0af');
  T(c, '초아택시', 9, 0, 10.5, '#442f28', 800);
  c.restore();
  c.scale(tr.dir || 1, 1);
  RR(c, -38, -4, 76, 6, 3, vg(c, -4, 2, [[0, '#363d48'], [0.55, '#d9dedc'], [1, '#373639']]));
  c.beginPath(); c.moveTo(-33, -4); c.lineTo(-28, -19); c.quadraticCurveTo(-27, -24, -18, -24);
  c.lineTo(18, -24); c.quadraticCurveTo(27, -24, 28, -19); c.lineTo(33, -4); c.closePath();
  c.fillStyle = vg(c, -24, -4, [[0, '#fff9e9'], [0.56, night > 0.25 ? '#fff2b6' : '#ffdf85'], [1, '#eab454']]);
  c.fill(); c.strokeStyle = '#68523b'; c.lineWidth = 1.5; c.stroke();
  RR(c, -23, -22, 46, 2, 1, '#ffffef');
  T(c, 'TAXI', 0, -13, 14, '#282631', 900);
  c.restore();
}

// Cutaway horizontal side-scrolling Bus / Subway / Taxi ("인생게임 6" feel!) rendered over live scrolling town/highway/tracks
function drawTransitVehicle(c, tr, P, tNow) {
  const cx = W / 2, roadY = GY + 78;
  const bounce = tr.kind === 'subway' ? Math.sin(tNow * 14) * 0.9 : Math.sin(tNow * 10.5) * 1.6;
  const dir = tr.dir || 1;
  const cfg = CharRig.configFromGame(G);
  const nightK = P.k || 0;

  c.save();
  c.translate(cx, roadY + bounce);

  // Soft ground shadow beneath vehicle
  const shW = tr.kind === 'subway' ? 430 : tr.kind === 'bus' ? 345 : 280;
  E(c, 0, 4 - bounce, shW, 13, 'rgba(4,8,18,0.48)');
  if (tr.kind === 'taxi') E(c, 0, 2 - bounce, 237, 6, 'rgba(2,5,11,0.58)');

  c.save();
  c.scale(dir, 1);

  if (tr.kind === 'bus') {
    const bw = 660, bh = 236, top = -256;
    const bodyCol = tr.intercity ? '#2a6f5e' : '#2c5c96';
    const darkCol = tr.intercity ? '#1c4f42' : '#1d406b';
    const stripeCol = tr.intercity ? '#d8e6dc' : '#e6ecf4';

    // 1. Subtle cutaway interior backdrop (translucent so LIVE scrolling city stays visible through panoramic windows!)
    RR(c, -bw / 2 + 12, top + 20, bw - 24, 142, 10, nightK > 0.35 ? 'rgba(24,34,52,0.34)' : 'rgba(22,30,44,0.20)');
    // Interior warm fluorescent ceiling strip
    R(c, -bw / 2 + 34, top + 22, bw - 82, 7, nightK > 0.25 ? '#fff3d6' : 'rgba(255,248,230,0.75)');
    if (nightK > 0.25) Lights.rect(cx - 280, roadY + top + 20, 560, 120, '#ffe8b8', 0.14 * nightK);

    // Overhead stainless handrail + swaying hanging straps
    R(c, -260, top + 38, 450, 3, '#c8d0dc');
    for (let sx = -235; sx <= 165; sx += 58) {
      const sw = Math.sin(tNow * 4.6 + sx * 0.04) * 0.14;
      c.save(); c.translate(sx, top + 40); c.rotate(sw);
      R(c, -1.2, 0, 2.4, 22, '#4a5260');
      c.strokeStyle = '#d8b44c'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 28, 6.5, 0, Math.PI * 2); c.stroke();
      c.restore();
    }

    // Back-row molded bus seats + stanchion poles
    for (const sx of [-248, -158, -68, 22, 112]) {
      RR(c, sx - 16, top + 98, 12, 54, 4, '#2a4a78'); // backrest
      RR(c, sx - 12, top + 140, 42, 12, 4, '#233d64'); // seat cushion
    }
    for (const px of [-190, -10, 162]) R(c, px, top + 24, 3.5, 138, '#b8c4d2');

    // Keep passengers between the mullions and clip their lower bodies at the sill.
    c.save();
    c.beginPath(); c.rect(-310, top + 24, 618, 128); c.clip();
    RR(c, 231, top + 93, 17, 65, 7, '#252e40');
    CharRig.drawInScene(c, BUS_DRIVER_CFG, 'scooter', tNow, 245, top + 205, 163, 1, {}, {}, true);
    c.strokeStyle = '#202938'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(277, top + 113); c.lineTo(290, top + 141); c.stroke();
    RR(c, 285, top + 134, 26, 22, 5, '#28303e');
    RR(c, 298, top + 121, 13, 17, 3, '#364052');
    if (tr.rush) {
      CharRig.drawInScene(c, TRANSIT_COMMUTERS[0], 'idle', tNow + 0.6, -248, top + 219, 168, 1, {}, {}, true);
      CharRig.drawInScene(c, TRANSIT_COMMUTERS[1], 'idle', tNow + 1.2, -138, top + 224, 178, -1, {}, {}, true);
      CharRig.drawInScene(c, TRANSIT_COMMUTERS[2], 'idle', tNow + 2.4, 68, top + 217, 169, -1, {}, {}, true);
      CharRig.drawInScene(c, TRANSIT_COMMUTERS[3], 'idle', tNow + 3.1, 181, top + 226, 180, 1, {}, {}, true);
    }
    CharRig.drawInScene(c, cfg, 'idle', tNow, tr.rush ? -40 : -140, top + (tr.rush ? 217 : 236), 174, 1, {}, {}, true);
    c.restore();

    // Subtle glass reflection diagonal sheen across windows
    c.save();
    c.beginPath(); c.rect(-bw / 2 + 18, top + 24, bw - 36, 132); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.06)';
    for (let gx = -280; gx < 320; gx += 130) PG(c, [gx, top + 20, gx + 36, top + 20, gx - 14, top + 162, gx - 50, top + 162], 'rgba(255,255,255,0.055)');
    c.restore();

    // Exterior cutaway frame: roof, lower body skirt, front & rear end caps, thin window pillars
    RR(c, -bw / 2, top, bw, 24, 12, bodyCol); // roof
    R(c, -bw / 2 + 40, top - 8, 170, 9, '#a8b2be'); // roof AC pod
    R(c, -bw / 2, top + 152, bw, 84, bodyCol); // lower body skirt
    R(c, -bw / 2, top + 152, bw, 10, stripeCol); // crisp body stripe
    R(c, -bw / 2, top + 222, bw, 14, darkCol); // bottom rocker trim
    R(c, -bw / 2, top + 16, 20, 144, bodyCol); // rear pillar
    R(c, bw / 2 - 22, top + 16, 22, 144, bodyCol); // front windshield frame
    for (const mx of [-200, -90, 20, 130, 225]) R(c, mx, top + 22, 6, 132, '#222a38'); // window mullions
    // Wheel arches + rotating wheels
    for (const wx of [-196, 194]) {
      c.fillStyle = '#12161e'; c.beginPath(); c.arc(wx, top + 234, 41, Math.PI, 0); c.fill();
      drawTransitWheel(c, wx, top + 236, TRANSIT_WHEEL_RADIUS.bus, tr.wheel);
    }
    // Headlight & taillight + headlight beam at dusk/night
    RR(c, bw / 2 - 12, top + 188, 14, 16, 3, '#fff0b8');
    RR(c, -bw / 2 - 2, top + 184, 10, 22, 2, '#e04238');
    if (nightK > 0.2) {
      PG(c, [bw / 2 + 2, top + 190, bw / 2 + 210, top + 156, bw / 2 + 210, top + 242, bw / 2 + 2, top + 204], rgba('#fff2c4', 0.14 * nightK));
    }
    // Bus front destination LED board
    RR(c, bw / 2 - 114, top + 6, 94, 14, 3, '#10141c');
  } else if (tr.kind === 'subway') {
    const sw = 840, sh = 248, top = -266;
    // Translucent interior over live scrolling underground tunnel!
    RR(c, -sw / 2 + 16, top + 22, sw - 32, 152, 8, 'rgba(18,26,38,0.32)');
    // Bright cool fluorescent metro ceiling lights
    for (let lx = -340; lx <= 260; lx += 160) R(c, lx, top + 24, 118, 7, '#eef8ff');
    // Continuous bench seats along interior wall
    R(c, -380, top + 148, 220, 14, '#4e6878'); R(c, -380, top + 114, 220, 34, 'rgba(66,86,102,0.55)');
    R(c, 160, top + 148, 220, 14, '#4e6878'); R(c, 160, top + 114, 220, 34, 'rgba(66,86,102,0.55)');
    // Overhead rail + swaying metro hand straps
    R(c, -370, top + 40, 740, 3.5, '#cbd4df');
    for (let sx = -330; sx <= 330; sx += 66) {
      const ang = Math.sin(tNow * 5.2 + sx * 0.035) * 0.15;
      c.save(); c.translate(sx, top + 42); c.rotate(ang);
      R(c, -1.2, 0, 2.4, 24, '#5a6474');
      c.strokeStyle = '#dde4ec'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 30, 6.5, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    // Central sliding double doors + vertical yellow safety line
    R(c, -74, top + 24, 148, 150, 'rgba(200,220,235,0.12)');
    R(c, -76, top + 22, 5, 152, '#8692a0'); R(c, 71, top + 22, 5, 152, '#8692a0'); R(c, -1.5, top + 22, 3, 152, '#5a6470');
    R(c, -66, top + 168, 132, 4, '#e8c448');
    // Seated passengers on the two benches and a standing rider by the doors.
    c.save();
    c.beginPath(); c.rect(-398, top + 24, 796, 144); c.clip();
    CharRig.drawInScene(c, TRANSIT_COMMUTERS[1], 'idle', tNow + 1.2, -307, top + 247, 176, 1, {}, {}, true);
    CharRig.drawInScene(c, TRANSIT_COMMUTERS[0], 'idle', tNow + 2.3, 303, top + 245, 168, -1, {}, {}, true);
    CharRig.drawInScene(c, TRANSIT_COMMUTERS[2], 'idle', tNow + 0.7, 128, top + 219, 172, -1, {}, {}, true);
    CharRig.drawInScene(c, cfg, 'idle', tNow, -195, top + 240, 178, 1, {}, {}, true);
    c.restore();

    // Brushed stainless steel exterior roof, lower skirt & teal 초아선 stripe
    RR(c, -sw / 2, top, sw, 24, 8, '#9aa4b0');
    R(c, -sw / 2, top + 168, sw, 78, '#8a94a0');
    R(c, -sw / 2, top + 172, sw, 14, '#2e8a8a'); // 초아선 teal band!
    R(c, -sw / 2, top + 232, sw, 14, '#444c58');
    R(c, -sw / 2, top + 18, 22, 156, '#7a8490');
    R(c, sw / 2 - 22, top + 18, 22, 156, '#7a8490');
    for (const mx of [-240, 240]) R(c, mx, top + 22, 7, 148, '#5a6472');
    // Rail bogies & spinning steel wheels
    for (const bx of [-270, 270]) {
      RR(c, bx - 64, top + 238, 128, 22, 4, '#282e38');
      drawTransitWheel(c, bx - 36, top + 256, TRANSIT_WHEEL_RADIUS.subway, tr.wheel);
      drawTransitWheel(c, bx + 36, top + 256, TRANSIT_WHEEL_RADIUS.subway, tr.wheel);
    }
    // Overhead digital route LED box
    RR(c, -110, top + 4, 220, 16, 3, '#101820');
  } else {
    drawTransitTaxi(c, tr, cfg, tNow, nightK);
  }
  c.restore(); // end directional flip

  // Upright readable route sign text (never mirrored!)
  if (tr.kind === 'bus') {
    const sx = dir > 0 ? 263 : -263;
    T(c, tr.toName.slice(0, 7), sx, -243, 9.5, '#ffcf5c', 700);
  } else if (tr.kind === 'subway') {
    T(c, `초아선 ▶ ${tr.toName}`, 0, -254, 10.5, '#68e0d8', 700);
  }

  c.restore();
}
// street: near layer (buildings, props) on its own canvas so it can be tinted for the hour and mirrored on the ground
let _propsRef = null, _propsBehind = [], _propsFront = [];
function getSortedProps() {
  if (_propsRef === PROPS) return;
  _propsRef = PROPS;
  const propZ = k => (k === 'bench' || k === 'sbench' || k === 'mbench' ? 2 : k === 'lamp' || k === 'pole' || k === 'tree' ? 0 : 1);
  _propsBehind = PROPS.filter(p => p.behindBld);
  _propsFront = PROPS.filter(p => !p.behindBld).sort((a, b) => propZ(a.kind) - propZ(b.kind));
}
// World-only camera zoom transform helper (silky 60fps damped, full-bleed cover, zero wobble, NEVER touches HUD or menus!)
let _wz = 1, _wzCur = 1, _wzFx = W / 2, _wzFy = 490, _wSc = 1, _wTx = 0, _wTy = 0, _wzLastT = 0;
function applyWorldXform(c, ratio = 1, ox = 0, oy = 0) {
  c.setTransform(_wSc * ratio, 0, 0, _wSc * ratio, (_wTx + ox * _wSc) * ratio, (_wTy + oy * _wSc) * ratio);
}

function renderStreet(P, st, cam) {
  getSortedProps();
  const fcam = cam + G.wrapOff; // sky/far layers never jump when the loop wraps

  // Fast single-canvas direct render path (skips nearC/propC/lightC/reflC multi-canvas GPU compositing — massive Firefox speedup!)
  if (!GFX.offscreenFx) {
    Lights.list = [];
    if (AREA.under) AREA.backdrop(ctx, cam);
    else { drawSky(ctx, P, fcam, now); drawFar(ctx, fcam, P.k); }
    drawGround(ctx, P, cam);
    drawSegmentBacks(ctx, cam, st, P);
    drawSeam(ctx, P);
    for (const b of BUILDINGS) { const x = scr(b.x, cam); if (!b.flat && x < W && x + b.w > 0) R(ctx, x - 6, GY, b.w + 12, 9, vg(ctx, GY, GY + 9, [[0, 'rgba(0,6,12,0.45)'], [1, 'rgba(0,6,12,0)']])); }
    Lights.list = [];
    for (let i = 0; i < _propsBehind.length; i++) drawProp(ctx, _propsBehind[i], cam, st);
    drawBuildings(ctx, cam, st);
    for (let i = 0; i < _propsFront.length; i++) drawProp(ctx, _propsFront[i], cam, st);
    const directLights = Lights.list; Lights.list = [];
    if (P.lights > 0.01 && directLights.length) {
      const pools = directLights.filter(l => l.k === 'pool');
      if (pools.length) { Lights.list = pools; Lights.draw(ctx, P.lights * 0.75); Lights.list = []; }
    }
    if (P.near[1] > 0.01) R(ctx, 0, 0, W, GY + 8, rgba(P.near[0], P.near[1] * 0.55));
    _streetLights = [];
    AREA.fore?.(ctx, cam, null, 'back', player.y);
    if (typeof Entities !== 'undefined') Entities.drawAreaEntities(ctx, AREA.id, cam, P, now, player.x, player.y, 'back', G.minutes);
    if (typeof drawCitizens === 'function') drawCitizens(ctx, cam, P, 'back', player.y);
    if (typeof drawCompanion === 'function') drawCompanion(ctx, cam);
    if (typeof Combat !== 'undefined') Combat.draw(ctx, cam, P, now, player.y, 'back');
    if (G.transit) drawTransitVehicle(ctx, G.transit, P, now);
    else if (G.driving) drawCar(ctx, G.car, player.x - cam, player.y, player.face, G.wheel * player.face, P.lights);
    else { if (G.site.carrying) drawCarry(ctx, player.x - cam, player.y, player.face); if (G.barn && G.barn.carrying && typeof drawBarnCarry === 'function') drawBarnCarry(ctx, player.x - cam, player.y, player.face); drawPlayer(ctx, player.x - cam, player.y, P, _streetLights, null); }
    if (typeof Entities !== 'undefined') Entities.drawAreaEntities(ctx, AREA.id, cam, P, now, player.x, player.y, 'front', G.minutes);
    if (typeof drawCitizens === 'function') drawCitizens(ctx, cam, P, 'front', player.y);
    if (typeof Combat !== 'undefined') Combat.draw(ctx, cam, P, now, player.y, 'front');
    AREA.fore?.(ctx, cam, null, 'front', player.y);
    return;
  }

  nctx.setTransform(1, 0, 0, 1, 0, 0); nctx.clearRect(0, 0, nearC.width, nearC.height);
  applyWorldXform(nctx, 1);
  const bRec = []; Lights.list = [];
  for (let i = 0; i < _propsBehind.length; i++) drawProp(nctx, _propsBehind[i], cam, st);
  drawBuildings(nctx, cam, st, bRec); const bLights = Lights.list; Lights.list = [];
  const usePropBuf = P.lights > 0.01 && bLights.length > 0;
  if (usePropBuf) {
    pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.clearRect(0, 0, propC.width, propC.height); applyWorldXform(pctx, 1);
    for (let i = 0; i < _propsFront.length; i++) drawProp(pctx, _propsFront[i], cam, st);
  } else {
    for (let i = 0; i < _propsFront.length; i++) drawProp(nctx, _propsFront[i], cam, st);
  }
  const pLights = Lights.list; Lights.list = [];
  if (usePropBuf) { nctx.save(); nctx.setTransform(1, 0, 0, 1, 0, 0); nctx.drawImage(propC, 0, 0); nctx.restore(); }
  if (P.near[1] > 0.005 || P.warm > 0.005) {
    nctx.save(); nctx.globalCompositeOperation = 'source-atop';
    if (P.near[1] > 0.005) R(nctx, 0, 0, W, H, rgba(P.near[0], P.near[1]));
    if (P.warm > 0.005) R(nctx, 0, 0, W, H, lin(nctx, 0, 0, W, 0, [[0, rgba('#ff9a5a', P.warm)], [1, rgba('#ff9a5a', 0)]]));
    nctx.restore();
  }
  rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.clearRect(0, 0, W / 4, H / 4);
  rctx.setTransform(0.25, 0, 0, 0.25, 0, 0); if (AREA.under) AREA.backdrop(rctx, cam); else drawFar(rctx, fcam, P.k);
  rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.drawImage(nearC, 0, 0, W / 4, H / 4);

  if (AREA.under) AREA.backdrop(ctx, cam); // no sky underground
  else { drawSky(ctx, P, fcam, now); drawFar(ctx, fcam, P.k); }
  drawGround(ctx, P, cam);
  drawSegmentBacks(ctx, cam, st, P);
  drawSeam(ctx, P);
  for (const b of BUILDINGS) { const x = scr(b.x, cam); if (!b.flat && x < W && x + b.w > 0) R(ctx, x - 6, GY, b.w + 12, 9, vg(ctx, GY, GY + 9, [[0, 'rgba(0,6,12,0.45)'], [1, 'rgba(0,6,12,0)']])); } // contact shade
  // Ground light pools from streetlamps sit ON the pavement BEFORE buildings/props so they never wash over walls or benches!
  const rest = Lights.list; Lights.list = [];
  const pPools = P.lights > 0.01 ? pLights.filter(l => l.k === 'pool') : [];
  const pHalos = P.lights > 0.01 ? pLights.filter(l => l.k !== 'pool') : [];
  if (pPools.length) { Lights.list = pPools; Lights.draw(ctx, P.lights); Lights.list = []; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(nearC, 0, 0); ctx.restore();
  // Skip all 3 offscreen light compositing passes completely during daytime (P.lights <= 0.01) & run at half-res!
  if (P.lights > 0.01) {
    const lRatio = lightC.width / Math.max(1, cv.width);
    if (bLights.length) {
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, lightC.width, lightC.height); applyWorldXform(lctx, lRatio);
      for (const r of bRec) {
        lctx.save(); lctx.globalCompositeOperation = 'destination-out'; lctx.drawImage(r.s.cv, r.bx, 0, r.s.w, r.s.h); lctx.restore();
        Lights.list = bLights.slice(r.i0, r.i1); Lights.draw(lctx, P.lights);
      }
      lctx.save(); lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'destination-out'; lctx.drawImage(propC, 0, 0, lightC.width, lightC.height); lctx.restore();
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(lightC, 0, 0, cv.width, cv.height); ctx.restore();
    }
    if (rest.length) {
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, lightC.width, lightC.height); applyWorldXform(lctx, lRatio);
      Lights.list = rest; Lights.draw(lctx, P.lights);
      lctx.save(); lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'destination-out'; lctx.drawImage(nearC, 0, 0, lightC.width, lightC.height); lctx.restore();
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(lightC, 0, 0, cv.width, cv.height); ctx.restore();
    }
    if (pHalos.length) {
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, lightC.width, lightC.height); applyWorldXform(lctx, lRatio);
      Lights.list = pHalos; Lights.draw(lctx, P.lights * 0.78);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(lightC, 0, 0, cv.width, cv.height); ctx.restore();
    }
    Lights.list = [];
  }
  _streetLights = bLights.concat(pLights);
  AREA.fore?.(ctx, cam, null, 'back', player.y);
  if (typeof Entities !== 'undefined') Entities.drawAreaEntities(ctx, AREA.id, cam, P, now, player.x, player.y, 'back', G.minutes);
  if (typeof drawCitizens === 'function') drawCitizens(ctx, cam, P, 'back', player.y);
  if (typeof drawCompanion === 'function') drawCompanion(ctx, cam);
  if (typeof Combat !== 'undefined') Combat.draw(ctx, cam, P, now, player.y, 'back');
  if (G.transit) drawTransitVehicle(ctx, G.transit, P, now);
  else if (G.driving) drawCar(ctx, G.car, player.x - cam, player.y, player.face, G.wheel * player.face, P.lights);
  else { if (G.site.carrying) drawCarry(ctx, player.x - cam, player.y, player.face); if (G.barn && G.barn.carrying && typeof drawBarnCarry === 'function') drawBarnCarry(ctx, player.x - cam, player.y, player.face); drawPlayer(ctx, player.x - cam, player.y, P, _streetLights, null); } // the load sits on the shoulder behind the head
  if (typeof Entities !== 'undefined') Entities.drawAreaEntities(ctx, AREA.id, cam, P, now, player.x, player.y, 'front', G.minutes);
  if (typeof drawCitizens === 'function') drawCitizens(ctx, cam, P, 'front', player.y);
  if (typeof Combat !== 'undefined') Combat.draw(ctx, cam, P, now, player.y, 'front');
  AREA.fore?.(ctx, cam, null, 'front', player.y);
}
function render() {
  const hour = G.minutes / 60, P = palAt(hour), cam = G.cam;
  const st = { hour, k: P.k, t: now, tvOn: G.tvOn, bagAngle: G.sbag.a, P, minutes: G.minutes, streetCam: (G.inside ? G.street.cam : cam) + G.wrapOff, playerY: player.y };
  const mob = typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive();
  const isPortMob = mob && TouchUI.isPortrait && TouchUI.isPortrait();

  // 1) World Layer: full-bleed cover + silky 60fps damped World Camera Zoom (ZERO black voids, ZERO wobble!)
  const allowWorldZoom = mob && !G.transit && (!G.ui || G.ui.kind === 'dialog' || G.ui.kind === 'choice');
  const targetWz = (allowWorldZoom && TouchUI.getWorldZoom) ? TouchUI.getWorldZoom() : 1;
  const rdt = _wzLastT ? Math.min(0.05, Math.max(0.001, now - _wzLastT)) : 0.016;
  _wzLastT = now;
  _wzCur += (targetWz - _wzCur) * Math.min(1, rdt * 12);
  if (Math.abs(_wzCur - targetWz) < 0.003) _wzCur = targetWz;
  _wz = _wzCur;

  const baseCover = mob ? Math.max(cv.width / W, cv.height / H) : pxScale;
  _wSc = baseCover * _wz;
  if (mob || _wz > 1.005) {
    const rawFx = clamp(player.x - cam, 80, W - 80);
    const targetFx = Math.abs(rawFx - W / 2) < 90 ? W / 2 : rawFx;
    const targetFy = G.inside ? 445 : 488;
    _wzFx += (targetFx - _wzFx) * Math.min(1, rdt * 5.5);
    _wzFy += (targetFy - _wzFy) * Math.min(1, rdt * 5.5);
    _wTx = clamp(cv.width / 2 - _wzFx * _wSc, cv.width - W * _wSc, 0);
    _wTy = clamp(cv.height * 0.56 - _wzFy * _wSc, cv.height - H * _wSc, 0);
  } else {
    _wTx = 0; _wTy = 0; _wzFx = W / 2; _wzFy = G.inside ? 445 : 488;
  }

  const shk = (!G.inside && typeof Combat !== 'undefined') ? Combat.shakeOffset() : [0, 0];
  applyWorldXform(ctx, 1, shk[0], shk[1]);
  Lights.clear();
  if (G.inside) { const rm = roomOf(G.inside); drawRoom(ctx, rctx, rm, cam, st, () => drawPlayer(ctx, player.x - cam, player.y, P, Lights.list, rm)); }
  else renderStreet(P, st, cam);

  // Full-canvas vignette & combat hit overlay (always covers entire physical canvas!)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const vgR = Math.hypot(cv.width, cv.height) * 0.62;
  const vg2 = ctx.createRadialGradient(cv.width / 2, cv.height * 0.48, vgR * 0.42, cv.width / 2, cv.height * 0.48, vgR);
  vg2.addColorStop(0, 'rgba(2,3,15,0)'); vg2.addColorStop(1, `rgba(2,3,15,${G.inside ? 0.3 : P.vignette})`);
  R(ctx, 0, 0, cv.width, cv.height, vg2);
  if (typeof Combat !== 'undefined') {
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    Combat.drawOverlay(ctx);
  }

  // 2) Crisp Native-Retina UI / Modal Transform (ZERO CSS scaling blur, ZERO black void edges on Phone/Shop/Menu!)
  let uiSc = pxScale, uiTx = 0, uiTy = 0;
  if (mob) {
    const U = G.ui;
    const inIntro = !!(U && (U.kind === 'title' || U.kind === 'prologue' || U.kind === 'cyoa'));
    if (U) {
      // Seamless full-bleed backdrop across entire physical canvas for ALL screens (including title/prologue/cyoa!) so edges never lack filter or show seams!
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (U.kind === 'title') {
        R(ctx, 0, 0, cv.width, cv.height, 'rgba(4,6,20,0.55)');
        const tg = ctx.createLinearGradient(0, 0, cv.width * 0.6, 0);
        tg.addColorStop(0, 'rgba(4,6,20,0.85)'); tg.addColorStop(1, 'rgba(4,6,20,0)');
        R(ctx, 0, 0, cv.width, cv.height, tg);
      } else if (U.kind === 'prologue') {
        R(ctx, 0, 0, cv.width, cv.height, 'rgba(4,6,20,0.88)');
      } else if (U.kind === 'cyoa') {
        R(ctx, 0, 0, cv.width, cv.height, '#12161f');
      } else {
        R(ctx, 0, 0, cv.width, cv.height, U.kind === 'dialog' ? 'rgba(6,10,20,0.22)' : 'rgba(6,10,20,0.44)');
      }
      const fr = TouchUI.getModalFrame ? TouchUI.getModalFrame(U) : { x: 0, y: 0, w: W, h: H };
      const topPadCss = (!isPortMob && !inIntro) ? (U.kind === 'menu' ? 46 : (innerWidth <= 790 ? 114 : 76)) : 0;
      const topPadPx = topPadCss * cvDpr;
      const padPx = 8 * cvDpr;
      const availW = Math.max(120, cv.width - padPx * 2);
      const availH = Math.max(120, cv.height - topPadPx - padPx * 2);
      const fitSc = Math.min(availW / fr.w, availH / fr.h);
      const mv = TouchUI.getModalView ? TouchUI.getModalView(fitSc / cvDpr, availW / cvDpr, availH / cvDpr, fr.w, fr.h) : { z: 1, panX: 0, panY: 0 };
      uiSc = fitSc * mv.z;
      uiTx = cv.width / 2 - (fr.x + fr.w / 2) * uiSc + mv.panX * cvDpr;
      uiTy = topPadPx + padPx + availH / 2 - (fr.y + fr.h / 2) * uiSc + mv.panY * cvDpr;
    } else {
      uiSc = isPortMob ? Math.min(cv.width / 700, cv.height / H) : Math.min(cv.width / W, cv.height / H);
      uiTx = cv.width / 2 - (W / 2) * uiSc;
      uiTy = cv.height / 2 - (H / 2) * uiSc;
    }
  }
  window.UI_XFORM = { sc: uiSc / Math.max(0.1, cvDpr), tx: uiTx / Math.max(0.1, cvDpr), ty: uiTy / Math.max(0.1, cvDpr) };
  ctx.setTransform(uiSc, 0, 0, uiSc, uiTx, uiTy);

  if (G.action && !G.ui) {
    const wx = (player.x - cam) * _wSc + _wTx;
    const wy = (player.y - (G.driving ? 132 : G.inside ? 202 : 176)) * _wSc + _wTy;
    const minUx = (110 * cvDpr - uiTx) / uiSc, maxUx = (cv.width - 110 * cvDpr - uiTx) / uiSc;
    const minUy = (74 * cvDpr - uiTy) / uiSc, maxUy = (cv.height - 90 * cvDpr - uiTy) / uiSc;
    drawPrompt(ctx, clamp((wx - uiTx) / uiSc, minUx, maxUx), clamp((wy - uiTy) / uiSc, minUy, maxUy), G.action.label);
  }
  drawHUD(ctx, G, player, P, now);
  const specialHudOffY = (mob && !isPortMob) ? 54 : 0;
  if (specialHudOffY) { ctx.save(); ctx.translate(0, specialHudOffY); }
  if (typeof drawSparringHUD === 'function') drawSparringHUD(ctx);
  if (typeof drawBarnHUD === 'function') drawBarnHUD(ctx);
  if (typeof drawDeepSeaHUD === 'function') drawDeepSeaHUD(ctx);
  if (typeof drawPrisonHUD === 'function') drawPrisonHUD(ctx);
  if (specialHudOffY) ctx.restore();
  if (G.fade) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const f = G.fade, k = f.t < 0.35 ? f.t / 0.35 : 1 - (f.t - 0.35) / 0.35;
    R(ctx, 0, 0, cv.width, cv.height, `rgba(2,3,12,${clamp(k, 0, 1)})`);
  }
}

// ---- test hooks for screenshots: ?area=town|highway|farm  ?inside=store|gym|home|library|market (with area=sewer)  ?give=all|id,id  ?ui=shop|fridge|menu|menu1|menu2|dialog|train  ?demo=walk|run ----
if (Q.has('give')) for (const id of Q.get('give') === 'all' ? Object.keys(ITEMS).filter(k => k !== 'hoodie') : Q.get('give').split(',')) addItem(id, stacks(id) ? 3 : 1); // test hook
if (Q.has('inside') && ROOMS[Q.get('inside')]) enterRoom(BUILDINGS.find(b => b.inside === Q.get('inside')), Q.has('x') ? +Q.get('x') : undefined);
if (Q.has('ui')) {
  const u = Q.get('ui');
  if (u === 'shop' || u === 'shelf') openShop('shelf');
  if (u === 'fridge') openShop('fridge');
  if (u.startsWith('menu')) openMenu(+(u[4] || 0));
  if (u === 'dialog') ROOM_ACT.coach();
  if (u === 'train') choose('초아역 매표소', [TRAIN_FARM]);
  if (u === 'taxi') cityRide('taxi');
  if (u === 'station') BUILD_ACT.station()[1]();
  if (u === 'rest') openShop('rest');
  if (u === 'guns') openShop('guns');
  if (u === 'dealer') dealerMenu();
  if (u === 'sort') { openMenu(0); sortBag(); }
  if (u === 'cyoa') { const sc = Q.has('cyscroll') ? +Q.get('cyscroll') : 0; openUI('cyoa', { C: cyNew(), pvFace: 1, pvAnim: 'idle', scroll: sc, targetScroll: sc }); }
  if (u === 'slot') openSlot();
  if (u === 'salon') openSalon();
  if (u.startsWith('shop:')) openShop(u.slice(5));
}
if (Q.has('drive')) G.driving = true;
if (Q.has('mouse')) { const [mx, my] = Q.get('mouse').split(',').map(Number); Object.assign(Input.mouse, { x: mx, y: my, on: true }); } // tests: a parked mouse for hover
if (Q.has('phone')) openPhone(Q.get('phone') || 'home');
if (Q.has('stat')) for (const kv of Q.get('stat').split(',')) { const [k, v] = kv.split(':'); G.stats[k] = +v; }
if (Q.has('stress')) G.stress = +Q.get('stress');
if (Q.has('hp')) G.hp = +Q.get('hp');
if (Q.has('cars')) { G.cars = Q.get('cars').split(','); G.car = G.cars[0]; }
if (Q.has('order')) G.orders.push({ from: '한입버거', list: [['bset', 1], ['cola', 2]], eta: 0, arrived: false });
if (Q.has('rider')) { G.cars.push('scooter'); G.car = 'scooter'; G.jobs.rider = { shifts: 0, earned: 0 }; G.rider.on = true; G.rider.next = 0; }
if (Q.has('equip')) for (const kv of Q.get('equip').split(',')) { const [k, v] = kv.split(':'); if (k in G.equip) G.equip[k] = v === 'none' ? null : v; }
if (Q.has('look')) for (const kv of Q.get('look').split(',')) { const [k, v] = kv.split(':'); G.look[k] = v === 'true' ? true : v === 'false' ? false : v; }
if (Q.has('act')) { player.actAnim = Q.get('act'); player.actT = 0.15; player.actDur = 99; }
if (Q.has('transit')) {
  const tk = Q.get('transit');
  const sArea = tk === 'subway' ? 'tracks' : 'town';
  setArea(sArea);
  G.transit = {
    kind: tk, intercity: false, fromName: '초아역', toName: tk === 'subway' ? '달빛 상점가역' : '달빛 상점가',
    destArea: tk === 'subway' ? 'metro' : 'town', destX: tk === 'subway' ? 1580 : 31290, destFace: 1, destMetroIdx: 1,
    sceneryArea: sArea, sceneryX: tk === 'subway' ? 2400 : 19600, dir: 1, speed: 950, dur: 6.0, t: 2.2,
    totalMins: 16, addedMins: 6, rush: Q.has('rush'), fare: tk === 'taxi' ? 5400 : 1500, wheel: 4, evDone: true, arriveMsg: '도착했다.',
  };
  player.x = G.transit.sceneryX; G.cam = AREA.loop ? player.x - W / 2 : clamp(player.x - W / 2, 0, WORLD_W - W);
}
if (Q.has('demo')) Input.setDemo({ x: Q.get('demo') === 'left' ? -1 : 1, run: Q.get('demo') === 'run' });
G.cam = camFor(player.x);
// a plain load (no test query) opens the title (intro.js); ?title and ?cyoa=step for tests
if (!location.search || Q.has('title')) openTitle();
if (Q.has('cyoa')) { const sc = Q.has('cyscroll') ? +Q.get('cyscroll') : 0; openUI('cyoa', { C: cyNew(), pvFace: 1, pvAnim: 'idle', scroll: sc, targetScroll: sc }); }
if (Q.has('steps')) for (let i = 0; i < +Q.get('steps'); i++) update(0.05); // headless tests: simulate N frames up front

let last = performance.now();
function frame(ts) {
  requestAnimationFrame(frame);
  const elapsed = ts - last;
  if (GFX.fpsCap <= 30 && elapsed < 31) return;
  const dt = Math.min(0.05, elapsed / 1000);
  last = ts;
  _fpsAcc += elapsed; _fpsCnt++;
  if (_fpsAcc >= 450) { _fpsVal = Math.round((_fpsCnt * 1000) / _fpsAcc); _fpsAcc = 0; _fpsCnt = 0; }
  update(dt);
  render();
}
requestAnimationFrame(frame);
