'use strict';
// ================= NPC 호감도 & 2단계 심화 연계 퀘스트 (affinity.js) =================
// Loaded after main.js: adds Affinity (0..100, daily chat +5, daily gift +12~20),
// Tier-1 Passives (Aff >= 40), and Tier-2 Cross-Map Quests (Aff >= 60) for 4 key NPCs!

ITEMS.vip_parcel = { cat: 'misc', icon: 'pack', name: 'VIP 한정판 시계 상자', price: 0, color: '#e2be58', desc: '초아 백화점 오너가 맡긴 VIP 배달품. 매봉산 산채식당에 전달하자.' };
ITEMS.luck_charm = { cat: 'gear', slot: 'acc', icon: 'watch', name: '바니걸의 행운 부적', price: 0, def: 1, bonus: { luk: 1, cha: 1 }, color: '#f0cc68', desc: '골든 라운지 바니걸이 선물한 행운 부적. 행운 +1 · 매력 +1.' };

const AFF_NPCS = {
  white:     { name: '백화점 오너',       fav: ['perfume', 'cake', 'latte', 'americano'],    passive: '백화점 의류·화장품 15% 할인 (호감 40+)' },
  bunny:     { name: '바니걸 딜러',       fav: ['perfume', 'cake', 'icecream', 'drink'],     passive: '골든 라운지 칵테일 무료 (호감 40+)' },
  nurse:     { name: '연합병원 간호사',   fav: ['latte', 'americano', 'cake', 'drink'],      passive: '원내 약국 15% 할인 (호감 40+)' },
  rat:       { name: '하수구 쥐 수인',    fav: ['ramen', 'gimbap', 'drink', 'skewer'],       passive: '장물·사냥감 매입 +10% (호감 40+)' },
  clerk:     { name: '편의점 고양이 직원', fav: ['ramen', 'gimbap', 'icecream', 'drink'],    passive: '편의점 전 품목 15% 할인 (호감 40+)' },
  cafe:      { name: '별무리 카페 토끼',  fav: ['cake', 'latte', 'americano', 'cotton'],     passive: '카페·양식당 20% 할인 · 카페 시급 +10% (호감 40+)' },
  diner:     { name: '식당 강아지 직원',  fav: ['skewer', 'takoyaki', 'ramen', 'drink'],     passive: '버거·분식·한식당 15% 할인 (호감 40+)' },
  librarian: { name: '도서관 여우 사서',  fav: ['americano', 'latte', 'cake', 'perfume'],    passive: '도서관 공부 지능 효율 +15% (호감 40+)' },
  broker:    { name: '암시장 은여우',     fav: ['perfume', 'americano', 'skewer', 'drink'],  passive: '장물·사냥감 매입 +10% 추가 (호감 40+)' },
};

function affOf(id) {
  G.aff ||= {};
  return G.aff[id] || 0;
}
function hasAffPassive(id) { return affOf(id) >= 40; }

function gainAff(id, amt, kind) {
  G.aff ||= {};
  G.affDay ||= {};
  const k = `${id}:${kind}`;
  if (G.affDay[k] === G.day) return false;
  G.affDay[k] = G.day;
  const prev = G.aff[id] || 0;
  G.aff[id] = clamp(prev + amt, 0, 100);
  if (prev < 40 && G.aff[id] >= 40) {
    say(`💖 [${AFF_NPCS[id].name}] 호감도 40 달성! 패시브 해금: ${AFF_NPCS[id].passive}`, 4.5);
  } else if (prev < 60 && G.aff[id] >= 60) {
    const hasT2 = ['white', 'bunny', 'nurse', 'rat'].includes(id);
    say(hasT2 ? `✨ [${AFF_NPCS[id].name}] 호감도 60 달성! 특별 2차 심화 의뢰가 해금됐습니다!` : `✨ [${AFF_NPCS[id].name}] 호감도 60 달성! 최고의 단골 사이가 되었습니다!`, 4.5);
  }
  return true;
}

function openGiftMenu(npcId) {
  const N = AFF_NPCS[npcId];
  G.affDay ||= {};
  if (G.affDay[`${npcId}:gift`] === G.day) return say(`${N.name}에게는 오늘 이미 선물을 건넸다. 내일 다시 오자.`, 2.5);
  const giftable = ['perfume', 'cake', 'latte', 'americano', 'ramen', 'gimbap', 'drink', 'icecream', 'takoyaki', 'skewer', 'cotton'].filter(id => countItem(id) > 0);
  if (!giftable.length) return say('선물할 만한 음식·음료·향수가 가방에 없다.', 2.5);
  choose(`${N.name}에게 선물 건네기 (현재 호감도 ${affOf(npcId)}/100)`, giftable.map(id => {
    const liked = N.fav.includes(id);
    const val = id === 'perfume' ? 22 : liked ? 16 : 10;
    return {
      label: `${ITEMS[id].name} 건네기 (보유 ${countItem(id)})`,
      sub: liked ? `취향 저격 선물! 호감도 +${val}` : `무난한 선물 · 호감도 +${val}`,
      price: 0,
      run: () => {
        takeItem(id, 1);
        gainAff(npcId, val, 'gift');
        dialog(N.name, [liked ? `어머, ${ITEMS[id].name}?! 내가 제일 좋아하는 건데 어떻게 알았어? 고마워!` : `고마워, 잘 먹을게~ 신경 써 줘서 기분 좋네!`, `(호감도 +${val} → 현재 ${affOf(npcId)}/100)`]);
      },
    };
  }));
}

// ---- 1. 백화점 오너 (npc_white): Affinity + Tier-2 VIP Delivery Quest ----
{
  const origWhite = PROP_ACT.npc_white;
  PROP_ACT.npc_white = () => {
    const deptBld = AREAS.town?.buildings?.find(b => b.id === 'dept');
    if (deptBld && !isOpen(deptBld, G.minutes / 60)) return null;
    return ['백화점 오너에게 말 걸기', () => {
    G.quests ||= {};
    const af = affOf('white'), q = G.quests.q_vip_watch;
    const opts = [
      { label: `💖 선물 건네기 · 친해지기 (호감도 ${af}/100)`, sub: af >= 40 ? '패시브 활성: 백화점 15% 할인!' : '호감도 40: 백화점 할인 / 60: VIP 2차 의뢰', price: 0, run: () => openGiftMenu('white') },
    ];
    if (af >= 60 && q !== 'done') {
      if (q === 'delivered') {
        opts.unshift({ label: '✨ VIP 시계 배달 완료 보고!', sub: '보수 ₩2,800,000 + 매력 +1', price: 0, run: () => {
          G.quests.q_vip_watch = 'done'; G.money += 2800000; G.stats.cha++; addStress(-10);
          dialog('백화점 오너', ['와~ 매봉산 산채식당 VIP 고객님께서 방금 감사 전화 주셨어! 완벽해!', '약속한 보수 ₩2,800,000 바로 입금했고, 우리 백화점 VVIP 대우까지 챙겨 줄게! (매력 +1)']);
        } });
      } else if (!q) {
        opts.unshift({ label: '✨ [호감도 60] VIP 한정판 시계 특급 배달 의뢰', sub: '이야기 듣기 · 보수 ₩2,800,000 + 매력 +1', price: 0, run: () => dialog('백화점 오너', [
          '있잖아, 너라면 믿고 맡길 수 있을 것 같아서 특별히 부탁 하나만 할게.',
          '우리 백화점 VVIP 단골분이 지금 매봉산 등산로 입구 "매봉 산채식당"에 계시는데, 주문하신 한정판 명품 시계를 꼭 오늘 직접 전달해 드려야 하거든.',
          '고가품이라 일반 택배는 불안해서 말이야. 직접 매봉 산채식당에 전해 주고 오면 ₩2,800,000 바로 챙겨 줄게. 맡아 줄래?',
        ], () => choose('VIP 시계 배달 의뢰를 수락할까?', [
          { label: '수락한다 (VIP 시계 상자 수령)', sub: '매봉산 산채식당에 전달 후 복귀', price: 0, run: () => {
            if (!bagRoom('vip_parcel')) return say('가방에 한 칸 비우고 다시 말을 걸자.', 2.5);
            addItem('vip_parcel'); G.quests.q_vip_watch = 'active';
            say('VIP 한정판 시계 상자를 받았다! 매봉산 입구 산채식당에 전달하자.', 4);
          } },
          { label: '나중에 할게', sub: '보류', price: 0, run: () => {} },
        ])) });
      }
    }
    opts.push({ label: '일상 대화 나누기 (1일 1회 호감 +5)', sub: '백화점 오너와 인사', price: 0, run: () => {
      const ok = gainAff('white', 5, 'chat');
      dialog('백화점 오너', [G.jobs.dept ? '우리 명품관 에이스 왔네! 오늘도 파이팅이야~' : '초아 백화점에 자주 놀러 와 줘서 고마워~', ok ? `(대화 완료 · 호감도 +5 → ${affOf('white')}/100)` : '오늘도 좋은 하루 보내!']);
    } });
    choose(`백화점 오너 · 호감도 ${af}/100`, opts);
  }];
  };
}

// Hook VIP delivery hand-in at 매봉 산채식당!
{
  const origSanchae = BUILD_ACT.sanchae;
  BUILD_ACT.sanchae = () => ['식당에 들어가기', () => {
    if (G.quests && G.quests.q_vip_watch === 'active' && countItem('vip_parcel')) {
      takeItem('vip_parcel', 1); G.quests.q_vip_watch = 'delivered';
      return dialog('매봉 산채식당 VIP 손님', ['아! 초아 백화점에서 오셨군요! 한정판 시계 잘 받았습니다.', '오너분께는 제가 감사 전화 넣어 둘 테니 돌아가서 보수 받으세요!']);
    }
    return origSanchae()[1]();
  }];
}

// ---- 2. 연합병원 고양이 간호사 (접수대 ROOM_ACT.treat — npc_nurse_cat 스프라이트 바로 앞!) ----
{
  const origTreat = ROOM_ACT.treat;
  function openNurseAffinityMenu() {
    G.quests ||= {};
    const af = affOf('nurse'), q = G.quests.q_herb_med;
    const opts = [
      { label: `💖 선물 건네기 · 친해지기 (호감도 ${af}/100)`, sub: af >= 40 ? '패시브 활성: 원내 약국 15% 할인!' : '호감도 40: 약국 15% 할인 / 60: 영지버섯 2차 의뢰', price: 0, run: () => openGiftMenu('nurse') },
    ];
    if (af >= 60 && q !== 'done') {
      if (q === 'active' && countItem('reishi') >= 2) {
        opts.unshift({ label: '✨ 영지버섯 2개 전달하기 (의뢰 완료!)', sub: '보수 ₩1,600,000 + 의학 숙련 +12', price: 0, run: () => {
          takeItem('reishi', 2); G.quests.q_herb_med = 'done'; G.money += 1600000; gainSkill('medical', 12); addStress(-8);
          dialog('병원 고양이 간호사', ['와, 정말 싱싱한 매봉산 자연산 영지버섯이네요!! 연구팀에서 엄청 기뻐할 거예요!', '사례금 ₩1,600,000 챙겨 드렸고, 약재 배합 노하우도 공유해 드릴게요! (의학 +12)']);
        } });
      } else if (!q) {
        opts.unshift({ label: '✨ [호감도 60] 천연 해독제 영지버섯 채취 의뢰', sub: '이야기 듣기 · 보수 ₩1,600,000 + 의학 +12', price: 0, run: () => dialog('병원 고양이 간호사', [
          '저기… 스팀팩 중독 환자들이 늘어나서 병원 연구팀이 천연 해독제를 만들고 있거든요.',
          '매봉산 계곡 안쪽 "약초 골짜기"에서 나는 자연산 영지버섯 2개만 구해다 주실 수 있을까요?',
          '구해다 주시면 연구 사례금 ₩1,600,000과 의학 실무 팁(+12)까지 아낌없이 챙겨 드릴게요!',
        ], () => choose('영지버섯 채취 의뢰를 수락할까?', [
          { label: '수락한다 ("영지버섯 2개 캐 올게요")', sub: '매봉 약초 골짜기에서 영지버섯 ×2 채취', price: 0, run: () => { G.quests.q_herb_med = 'active'; say('의뢰 수락! 매봉 약초 골짜기에서 영지버섯 2개를 채취해 오자.', 4); } },
          { label: '조금 이따가', sub: '보류', price: 0, run: () => {} },
        ])) });
      }
    }
    opts.push({ label: '간호사와 대화 나누기 (1일 1회 호감 +5)', sub: '접수대 잡담', price: 0, run: () => {
      const ok = gainAff('nurse', 5, 'chat');
      dialog('병원 고양이 간호사', ['요즘 밤늦게까지 무리하시는 분들이 많아요. 약국 스팀팩도 너무 자주 쓰시면 중독되니 조심하세요!', ok ? `자주 들러 주셔서 반가워요! (호감도 +5 → ${affOf('nurse')}/100)` : '오늘도 건강 챙기세요!']);
    } });
    choose(`병원 고양이 간호사 · 호감도 ${af}/100`, opts);
  }
  ROOM_ACT.treat = () => {
    const af = affOf('nurse');
    choose(`초아 연합병원 · 접수대 (간호사 호감도 ${af}/100)`, [
      { label: '🏥 진료 · 해독 · 간호사/전문의 근무', sub: '기존 병원 접수 및 취업/근무 메뉴', price: 0, run: origTreat },
      { label: `💖 고양이 간호사와 대화 · 선물 (호감도 ${af}/100)`, sub: af >= 40 ? '패시브 활성: 원내 약국 15% 할인!' : '호감도 40: 약국 할인 / 60: 천연 신약 의뢰', price: 0, run: openNurseAffinityMenu },
    ]);
  };
}

// ---- 3. 바니걸 딜러 (bunny): Affinity + Free Cocktail + Tier-2 Lucky Charm ----
{
  const origBunny = ROOM_ACT.bunny;
  ROOM_ACT.bunny = () => {
    const af = affOf('bunny');
    const opts = [
      { label: '🎲 카지노 게임 테이블 (주사위 · VIP 룰렛)', sub: '기존 하이롤러 게임 열기', price: 0, run: origBunny },
      { label: `💖 선물 건네기 · 친해지기 (호감도 ${af}/100)`, sub: af >= 40 ? '패시브 활성: 하우스 칵테일 무료!' : '호감도 40: 칵테일 무료 / 60: 행운 부적 획득', price: 0, run: () => openGiftMenu('bunny') },
    ];
    if (af >= 40) {
      opts.push({ label: '🍸 VIP 단골 무료 칵테일 한 잔 (1일 1회)', sub: '호감도 40+ 특전 · 무료 STA +25 + 스트레스 해소', price: 0, run: () => {
        const r = restRecover(25, 7, 'bunny_vip', 1);
        if (!r.ok) return say('바니걸: "오늘 VIP 서비스 칵테일은 이미 드렸어요~ 내일 또 챙겨 드릴게요♪"', 3);
        G.minutes += 10;
        say(`바니걸이 몰래 챙겨 준 VIP 칵테일! 피로와 스트레스가 풀렸다. (스태미나 +${r.sta})` + calmMsg(r.calm), 3);
      } });
    }
    if (af >= 60 && !(G.quests && G.quests.q_lucky_charm === 'done')) {
      opts.unshift({ label: '✨ [호감도 60] 바니걸의 비밀 행운 부적 받기', sub: '소지금 ₩100만 이상 VIP 인증 시 행운 +1 · 매력 +1 액세서리 증정!', price: 0, run: () => {
        if (G.money < 1000000) return dialog('바니걸 딜러', ['VIP 클럽 기념품이라 소지금 ₩1,000,000 이상일 때 증정해 드릴 수 있어요~ 조금만 더 모아 오세요♪']);
        if (!bagRoom('luck_charm')) return say('가방에 한 칸 비우고 다시 말을 걸자!', 2.5);
        G.quests ||= {}; G.quests.q_lucky_charm = 'done';
        addItem('luck_charm');
        dialog('바니걸 딜러', ['짜잔~ 단골 VIP 손님만을 위해 준비한 제 수제 행운 부적이에요♪', '착용하시면 행운 +1, 매력 +1이 올라가요! 가방에서 꼭 착용해 보세요!']);
      } });
    }
    opts.push({ label: '바니걸과 대화 나누기 (1일 1회 호감 +5)', sub: '라운지 잡담', price: 0, run: () => {
      const ok = gainAff('bunny', 5, 'chat');
      dialog('바니걸 딜러', ['오늘 라운지 조명 참 예쁘죠? 무리하지 마시고 재밌게 즐기다 가세요♪', ok ? `(대화 완료 · 호감도 +5 → ${affOf('bunny')}/100)` : '다음에 또 놀러 와요~']);
    } });
    choose(`골든 라운지 바니걸 · 호감도 ${af}/100`, opts);
  };
}

// ---- 4. 하수구 쥐 수인 (rat_girl): Affinity + Tier-2 Deep-Sea Smuggle Quest ----
{
  const origRat = PROP_ACT.rat_girl;
  PROP_ACT.rat_girl = ['하수구 쥐 수인에게 말 걸기', () => {
    G.quests ||= {};
    const af = affOf('rat'), q2 = G.quests.q_rat2;
    const opts = [
      { label: '📦 1차 하수구 밀수 의뢰 / 지하 얘기', sub: '기존 하수구 쥐 수인 메뉴 열기', price: 0, run: origRat[1] },
      { label: `💖 선물 건네기 · 친해지기 (호감도 ${af}/100)`, sub: af >= 40 ? '패시브 활성: 장물·사냥감 매입 +10%!' : '호감도 40: 장물 매입 +10% / 60: 심해 2차 의뢰', price: 0, run: () => openGiftMenu('rat') },
    ];
    if (af >= 60 && G.quests.q_rat === 'done' && q2 !== 'done') {
      if (q2 === 'active' && countItem('wet_contrab') >= 1) {
        opts.unshift({ label: '✨ 심해 방수 밀수 화물 전달! (2차 의뢰 완료)', sub: '보수 ₩3,800,000 + 전투용 스팀팩 ×3', price: 0, run: () => {
          takeItem('wet_contrab', 1); G.quests.q_rat2 = 'done'; G.money += 3800000; addItem('stim_atk', 3); addStress(-12);
          dialog('하수구 쥐 수인', ['와… 진짜 바람곶 심해 침몰선에서 방수 케이스를 건져 왔네?! 너 괴물이다 진짜!', '약속한 ₩3,800,000에 전투용 스팀팩 3개까지 싹 챙겨 줄게. 넌 이제 내 최고의 파트너야!']);
        } });
      } else if (!q2) {
        opts.unshift({ label: '✨ [호감도 60] 2차 특별 의뢰: 침몰선 방수 화물 인양', sub: '이야기 듣기 · 보수 ₩3,800,000 + 스팀팩 ×3', price: 0, run: () => dialog('하수구 쥐 수인', [
          '헤헤, 너랑 꽤 친해졌으니까 진짜 큰 건 하나 더 열어 줄게.',
          '예전에 바람곶 앞바다에서 가라앉은 화물선 안에 우리 조직 방수 밀수 화물이 하나 남아 있거든.',
          '원양어선 바람곶호에서 낚시 숙련 30 찍고 심해 잠수 들어가서 "방수 밀수 화물" 1개만 건져다 줘. 해 오면 ₩3,800,000 + 전투용 스팀팩 3개 바로 쏠게!',
        ], () => choose('심해 침몰선 화물 인양 의뢰를 수락할까?', [
          { label: '수락한다 ("바닷속에서 건져 올게")', sub: '바람곶 심해 침몰선 구역에서 방수 밀수 화물 ×1 회수', price: 0, run: () => { G.quests.q_rat2 = 'active'; say('2차 의뢰 수락! 바람곶 심해 침몰선에서 방수 밀수 화물을 인양하자.', 4); } },
          { label: '좀 준비해서 올게', sub: '보류', price: 0, run: () => {} },
        ])) });
      }
    }
    opts.push({ label: '쥐 수인과 수다 떨기 (1일 1회 호감 +5)', sub: '지하 생활 이야기', price: 0, run: () => {
      const ok = gainAff('rat', 5, 'chat');
      dialog('하수구 쥐 수인', ['지상보다 여기가 시원하고 조용해서 살 만하다니까? 자주 얼굴 비춰 줘!', ok ? `(대화 완료 · 호감도 +5 → ${affOf('rat')}/100)` : '오늘도 조심해서 다녀!']);
    } });
    choose(`하수구 쥐 수인 · 호감도 ${af}/100`, opts);
  }];
}

// ---- 5~9. 기존 실내 직원 NPC 전원 호감도·대화·선물·단골 혜택 (편의점·카페·식당·도서관·암시장) ----
function openStaffAffMenu(npcId, title, chatLines, extraLabel, extraSub, extraRun) {
  const af = affOf(npcId), N = AFF_NPCS[npcId];
  const opts = [];
  if (extraLabel) opts.push({ label: extraLabel, sub: extraSub, price: 0, run: extraRun });
  opts.push({ label: `💖 선물 건네기 · 친해지기 (호감도 ${af}/100)`, sub: af >= 40 ? `패시브 활성: ${N.passive}` : `호감도 40 달성 시: ${N.passive}`, price: 0, run: () => openGiftMenu(npcId) });
  opts.push({ label: '일상 대화 나누기 (1일 1회 호감 +5)', sub: `${N.name}과(와) 소소한 이야기`, price: 0, run: () => {
    const ok = gainAff(npcId, 5, 'chat');
    const line = chatLines[G.day % chatLines.length];
    dialog(N.name, [line, ok ? `(대화 완료 · 호감도 +5 → ${affOf(npcId)}/100)` : '오늘도 파이팅이에요!']);
  } });
  choose(`${title} · 호감도 ${af}/100`, opts);
}

// 5. 편의점 고양이 직원 (store)
{
  const origClerk = ROOM_ACT.clerk;
  ROOM_ACT.clerk = () => openStaffAffMenu('clerk', '편의점 고양이 직원', [
    '어서 오세요~ 야간 타임엔 삼각김밥 폐기 나오기 직전이 제일 한가해요.',
    '단골 손님이 늘어서 요즘 진열 정리하는 재미가 쏠쏠하네요~',
    '주말 저녁엔 달빛 상점가 야시장도 열리니까 시간 되시면 들러 보세요!',
  ], '🏪 매장 안내 듣기', '편의점 상품 위치 안내', origClerk);
}

// 6. 도서관 여우 사서 (library)
{
  const origLib = ROOM_ACT.librarian;
  ROOM_ACT.librarian = () => openStaffAffMenu('librarian', '도서관 여우 사서', [
    '열람실 안쪽 자리가 조용해서 자격증 준비하시기 딱 좋아요.',
    '꾸준히 오시는 분들이 꼭 전문직까지 붙으시더라고요. 응원하고 있어요!',
    '공부하다 머리 아프시면 산책로나 카페에서 잠깐 쉬다 오시는 게 효율이 더 좋아요.',
  ], '📚 열람실 이용 안내', '도서관 기본 안내 듣기', origLib);
}

// 7. 암시장 은여우 정보상 (market)
{
  const origBroker = ROOM_ACT.broker;
  ROOM_ACT.broker = () => {
    const urgent = !!(G.bmTrauma && G.bmTrauma.active && G.bmTrauma.day === G.day);
    return openStaffAffMenu('broker', '암시장 은여우 정보상', [
      '지하 거래는 늘 눈치가 생명이지. 단골이면 좋은 매입선도 슬쩍 챙겨 줄게.',
      '매봉산 깊은 사냥터 밤중에 곰이 내려온다는 소문 들었어? 중무장 없으면 절대 덤비지 마.',
      '바람곶 원양어선 낚시 숙련 올리면 심해 잠수도 열린대. 침몰선 물건이 쏠쏠하다더군.',
    ], urgent ? '🩸 [긴급 돌발 의뢰] 총상 환자 · 정보상 메뉴' : '🦊 뒷세계 정보·의뢰 확인', urgent ? '경찰 총상 환자 비밀 응급 처치 의뢰 도착!' : '기존 정보상 메뉴 열기', origBroker);
  };
}

// 8~9. 카페 토끼 직원 (cafe/western) & 식당 강아지 직원 (burger/snack/korean)
{
  const origOrder = ROOM_ACT.order;
  ROOM_ACT.order = a => {
    const sh = a && a.shop;
    if (sh === 'cafe' || sh === 'western') {
      return openStaffAffMenu('cafe', sh === 'cafe' ? '별무리 카페 토끼 직원' : '양식당 토끼 직원', [
        '어서 오세요♪ 갓 내린 라떼 향이 오늘따라 유난히 좋네요!',
        '단골 손님이 자주 와 주셔서 매장 분위기가 환해졌어요~',
        '케이크랑 아메리카노 조합은 언제 먹어도 스트레스 풀리는 데 최고죠!',
      ], '☕ 메뉴 주문하기', `${SHOPS[sh]?.title || '매장'} 주문 창 열기`, () => origOrder(a));
    }
    if (sh === 'burger' || sh === 'snack' || sh === 'korean') {
      return openStaffAffMenu('diner', '식당 강아지 직원', [
        '어서 오세요! 든든하게 한 끼 채우고 가셔야 힘내서 일하죠!',
        '피크타임 지나면 살짝 한가해서 단골분들이랑 수다 떠는 게 제일 좋아요!',
        '요즘 들녘마을 한우농장이나 매봉산 등산 다녀오시는 손님들이 부쩍 늘었어요!',
      ], '🍽️ 메뉴 주문하기', `${SHOPS[sh]?.title || '식당'} 주문 창 열기`, () => origOrder(a));
    }
    return origOrder(a);
  };
}
