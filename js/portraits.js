'use strict';

// High-resolution local-AI NPC torso portraits rendered cleanly on the right side of dialogue & choice boxes.
// Only NPCs registered in AVAILABLE load PNG assets (zero 404s, graceful text-only fallback for others).
const Portraits = (() => {
  const AVAILABLE = new Set([
    'diner_dog',
    'cafe_rabbit',
    'clerk_cat',
    'librarian_fox',
    'nurse_cat',
    'broker_fox',
    'bunny',
    'rat_girl',
    'white',
    'white_alter',
    'black',
    'grey',
    'grey_alter',
    'coach_m',
    'dealer_m',
  ]);

  const names = {
    clerk_cat: ['편의점 고양이 직원', '점원'],
    cafe_rabbit: ['별무리 카페 토끼', '별무리 카페 토끼 직원', '카페 토끼 직원', '양식당 토끼 직원'],
    diner_dog: ['식당 강아지 직원'],
    librarian_fox: ['도서관 여우 사서', '사서', '여우 사서/안내원'],
    nurse_cat: ['병원 고양이 간호사', '연합병원 간호사', '간호사', '초아 연합병원 · 접수대', '초아 연합병원 · 접수', '영지버섯 채취 의뢰를 수락할까?'],
    broker_fox: ['정보상', '은여우 정보상', '암시장 은여우', '암시장 은여우 정보상', '암시장 정보상', '7사단 기밀 문서 의뢰를 수락할까?', '경찰 총상 환자 비밀 응급 처치를 맡을까?'],
    coach_m: ['체육관 관장', '관장님'],
    dealer_m: ['암시장 상인', '장물아비'],
    bunny: ['카지노 바니걸', '바니걸 딜러', '골든 라운지 바니걸'],
    grey: ['후드 쓴 시민'], grey_alter: ['책 든 독서가'],
    black: ['검은 맨투맨 여인'],
    white: ['백화점 오너', 'VIP 시계 배달 의뢰를 수락할까?'],
    white_alter: ['하얀 치어', '바람곶 원전 사보타주 의뢰를 수락할까?'],
    rat_girl: ['하수구 쥐 수인', '하수구 쥐 수인 · 밀수 화물 회수 의뢰', '심해 침몰선 화물 인양 의뢰를 수락할까?'],
    guard: ['교도관', '초아 교도소 · 교도관'],
    inmate_sailor: ['늙은 밀수 선원'], inmate_thief: ['전직 도둑 쥐발'], brawler: ['교도소 덩치 철수'],
    farmer: ['한우농장 주인', '농장 주인'],
    collector: ['채무 추심원', '⚠ 험악한 채무 추심원이 앞을 가로막았다!'],
    police: ['경찰관'], security: ['경비원'], sentry: ['위병'], mp: ['헌병'],
    ranger: ['밀렵 단속반'], forest: ['관리소 직원'], lookout: ['산불감시원'],
    elder: ['김 영감', '외딴 움막 · 김 영감'], owner: ['식당 주인', '매봉 산채식당'],
    vip: ['매봉 산채식당 VIP 손님'], landlord: ['집주인'],
    chief: ['현장 소장'], foreman: ['반장'], operator: ['운전원'], safety: ['방사선 관리원'],
    doctor: ['공중보건의', '들녘 보건지소 의사'], captain: ['선장', '바람곶호 조타실 · 선장'],
    rescue: ['안전요원', '안전요원 망루'], sales: ['딜러'], desk: ['안내 직원'],
    estate: ['초아 부동산', '초아 부동산 · 매물'], rural_estate: ['들녘 부동산', '들녘 부동산 · 귀농 매물'],
    golf: ['푸른언덕 CC', '푸른언덕 CC 대회본부'],
    developer: ['개발자'], cafe_manager: ['점장'], manager: ['매니저'], hr: ['인사팀장'],
    lead: ['팀장'], director: ['발전소장'], head_nurse: ['수간호사'], hospital_head: ['병원장'],
  };

  const byName = new Map();
  for (const [id, aliases] of Object.entries(names)) for (const label of aliases) byName.set(label, id);

  const images = new Map();
  function load(id) {
    if (!images.has(id)) {
      const img = new Image();
      img.src = 'assets/portraits/' + id + '.png';
      images.set(id, img);
    }
    return images.get(id);
  }
  // Gently warm portrait cache after initial startup so dialogues have zero first-frame pop-in
  setTimeout(() => { for (const id of AVAILABLE) load(id); }, 600);

  let lastId = null, enterAt = 0;

  function resolve(U, room) {
    if (!U) return null;
    let id = U.portrait !== undefined ? U.portrait : null;
    if (id === null) {
      const label = U.name ?? U.title ?? '';
      if (label === '안내 직원' && room === 'dept') id = 'librarian_fox';
      else {
        const base = label.replace(/( · (호감도|행운|내 골프 숙련) |에게 선물 건네기| \(\d+호| \(간호사 호감도| \[중독 ).*$/, '');
        id = byName.get(base) || null;
      }
    }
    return id && AVAILABLE.has(id) ? id : null;
  }

  function get(U, room) {
    const id = resolve(U, room);
    if (!id) return null;
    const img = load(id);
    if (!img.complete || !img.naturalWidth) return null;
    return img;
  }

  function draw(c, img, x, bottom, now, panelRight) {
    if (!img || !img.naturalWidth) return;
    const key = img.src;
    if (key !== lastId) { lastId = key; enterAt = now; }
    const prog = Math.min(1, Math.max(0, (now - enterAt) / 0.22));
    const ease = 1 - Math.pow(1 - prog, 3);
    const slideY = (1 - ease) * 14;

    c.save();
    // Clip cleanly at the bottom edge of the dialogue/choice panel so the torso hem sits flush (zero overhang!)
    c.beginPath();
    c.rect(0, 0, W, bottom);
    c.clip();

    c.globalAlpha = 0.2 + 0.8 * ease;
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';

    // Gentle idle breathing anchored cleanly at the waist hem
    const h = 420 + Math.sin(now * 2.1) * 1.4;
    const w = h * img.naturalWidth / img.naturalHeight;
    c.drawImage(img, x - w / 2, bottom - h + slideY, w, h);
    c.restore();
  }

  return { AVAILABLE, names, resolve, get, draw };
})();
