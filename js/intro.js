'use strict';
// ================= title, prologue, 10-section scrollable CYOA, save codes =================
// 01 외형·종족(6) · 02 출신(8) · 03 시작 거점(6)+시간대(3) · 04 능력치·운(4) · 05 재능(6)
// 06 장점(10) · 07 약점·맹세(13, LP 상한 +10P) · 08 지인(5) · 09 소지품(8) · 10 시너지·목표(6)
// Save codes: deflate-raw + base64url ('LG1:' prefix) from menu's 저장 tab & localStorage 이어하기.

const SPECIES = [
  { id: 'sp_human',  name: '평범한 인간', lp: 0, bg: '#d8dce2', acc: '#4f6d8c', poolBonus: 2, stats: {},              skill: { serve: 5, cook: 5, carry: 5, drive: 5, sales: 5, coding: 5, finance: 5 }, ear: 'none',   tail: 'none',   fx: ['능력치 P +2 · 전 기술 +5', '도서관 공부 효율 +10%'],              desc: '수인 비율이 높은 초아동에서 오히려 귀한 순수 인간. 탄탄한 기본기와 학습력으로 모든 루트에 적응한다.' },
  { id: 'sp_cat',    name: '고양이 수인', lp: 0, bg: '#d8dce2', acc: '#5b6a88', poolBonus: 0, stats: { dex: 1, cha: 1 }, skill: { serve: 15 },                       ear: 'cat',    tail: 'cat',    fx: ['민첩 +1 · 매력 +1 · 접객 +15', '야간(20~4시) 판정 +10%'],       desc: '밤눈이 밝고 몸놀림이 가볍다. 어두운 골목이나 야간 알바에 강하다.' },
  { id: 'sp_fox',    name: '여우 수인',   lp: 0, bg: '#dfd9d2', acc: '#8c6a52', poolBonus: 0, stats: { cha: 1, int: 1 }, skill: { sales: 15, finance: 15 },          ear: 'fox',    tail: 'fox',    fx: ['매력 +1 · 지능 +1 · 영업·재테크 +15', '장물·약초 매입 +10%'],   desc: '눈치가 빠르고 말솜씨가 좋다. 백화점·투자·흥정에서 손해 보지 않는다.' },
  { id: 'sp_dog',    name: '강아지 수인', lp: 0, bg: '#dfd9d2', acc: '#7e6a54', poolBonus: 0, stats: { con: 1, str: 1 }, skill: { carry: 15 },                       ear: 'dog',    tail: 'dog',    fx: ['체질 +1 · 근력 +1 · 운반 +15', '스태미나 +15 · 회복 1.5배'],    desc: '지치지 않는 지구력과 낙천적인 멘탈. 현장 일과 체력전에서 강하다.' },
  { id: 'sp_rabbit', name: '토끼 수인',   lp: 0, bg: '#d6e0de', acc: '#447670', poolBonus: 0, stats: { dex: 2 },         skill: { drive: 15, cook: 10 },             ear: 'rabbit', tail: 'rabbit', fx: ['민첩 +2 · 운전 +15 · 조리 +10', '회피 쿨타임 -20% · 회피 거리 +20%'], desc: '발이 엄청나게 빠르고 반사 신경이 뛰어나다. 라이더와 회피 전투에서 압도적이다.' },
  { id: 'sp_elf',    name: '엘프',       lp: -1, bg: '#d6dfe4', acc: '#3f6c82', poolBonus: 0, stats: { int: 2, cha: 1 }, skill: { coding: 15, finance: 10 },         ear: 'elf',    tail: 'none',   fx: ['지능 +2 · 매력 +1 · 개발 +15', '재테크 +10 · 공부 효율 +25%'],   desc: '긴 뾰족귀와 명석한 두뇌. IT·자격증·원전 등 지능 루트에 잘 맞는다.' },
];

const ORIGINS = [
  { id: 'student',        name: '상경한 휴학생',    lp: 0,  bg: '#243456', acc: '#7aa8f0', fx: ['지능 +2 · 공부 효율 +10%', '시작 ₩18만'],          stats: { int: 2 },                  money: 180000, skill: {},                     desc: '휴학계 내고 무작정 올라왔다. 책상 앞은 익숙한데 체력은 좀 글쎄.' },
  { id: 'factory',        name: '공장 기숙사 출신',  lp: 0,  bg: '#3a2c28', acc: '#e09658', fx: ['근력 +1 · 체질 +1', '운반 15 · 시작 ₩12만'],        stats: { str: 1, con: 1 },          money: 120000, skill: { carry: 15 },          desc: '야간 교대 뛰다 뛰쳐나왔다. 웬만한 현장 일은 껌이지.' },
  { id: 'parttimer',      name: '알바 경력직',      lp: 0,  bg: '#382a3e', acc: '#e8a878', fx: ['민첩 +1 · 매력 +1', '접객·조리 12 · ₩12만'],       stats: { dex: 1, cha: 1 },          money: 120000, skill: { serve: 12, cook: 12 }, desc: '카페·버거·편의점 안 해 본 게 없다. 진상만 안 걸리면 눈 감고도 해.' },
  { id: 'fallen',         name: '기운 집안 막내',    lp: -2, bg: '#342642', acc: '#d4a8e8', fx: ['매력 +1 · 지능 +1 · 체질 -2', '시작 ₩38만 · -2P'], stats: { cha: 1, int: 1, con: -2 }, money: 380000, skill: {},                     desc: '집이 기울어 독립했다. 약간의 여유 자금은 챙겼지만 온실 속 화초라 체력이 약하다.' },
  { id: 'coast',          name: '바닷가 출신',      lp: 0,  bg: '#1c3844', acc: '#6cc8c4', fx: ['체질 +1 · 근력 +1', '낚시 15 · 시작 ₩14만'],        stats: { con: 1, str: 1 },          money: 140000, skill: { fish: 15 },           desc: '어릴 때부터 부두에서 살았다. 파도랑 비린내는 익숙한데 도시는 처음이네.' },
  { id: 'orig_vet',       name: '전역한 특수부사관',  lp: -2, bg: '#263228', acc: '#98c488', fx: ['근력 +2 · 민첩 +1 · 공격 +4', '운반 10 · -2P'],    stats: { str: 2, dex: 1 },          money: 140000, skill: { carry: 10 },          desc: '복무를 마치고 초아동으로 내려왔다. 몸이 기억하는 전투 감각이 남다르다.' },
  { id: 'orig_streamer',  name: '은퇴한 인방인',     lp: -1, bg: '#3a223c', acc: '#f08cc8', fx: ['매력 +2 · 체질 -1 · 접객 10', '시작 ₩26만 · -1P'], stats: { cha: 2, con: -1 },         money: 260000, skill: { serve: 10 },          desc: '한때 꽤 잘나갔지만 번아웃으로 방송을 접었다. 사람 다루는 감은 남아 있다.' },
  { id: 'orig_herbalist', name: '심마니 집안 손주',  lp: -1, bg: '#22362a', acc: '#78d49c', fx: ['체질 +1 · 지능 +1', '약초+30% · 사냥+12% · -1P'],  stats: { con: 1, int: 1 },          money: 120000, skill: {},                     desc: '할아버지 따라 산을 타며 자랐다. 약초와 산짐승 흔적은 눈 감고도 찾는다.' },
];

const LUCKS = [
  { id: 'bad',   luk: 2,  name: '불운',         lp: 2,  bg: '#38222c', acc: '#e87878', fx: ['행운 2', '인생 P +2'],  desc: '우산 안 챙긴 날만 귀신같이 비가 온다.' },
  { id: 'norm',  luk: 5,  name: '보통',         lp: 0,  bg: '#242c44', acc: '#a8b8d8', fx: ['행운 5', '비용 없음'],  desc: '딱 남들 사는 만큼만 운이 따라준다.' },
  { id: 'good',  luk: 8,  name: '운이 좋은 편', lp: -2, bg: '#1e3832', acc: '#72d09c', fx: ['행운 8', '인생 P -2'],  desc: '자판기 두드리면 가끔 하나 더 떨어진다.' },
  { id: 'great', luk: 11, name: '억세게 운 좋은', lp: -4, bg: '#3e321a', acc: '#f0cc68', fx: ['행운 11', '인생 P -4'], desc: '길에서 만 원짜리 줍는 게 딱히 안 신기하다.' },
];

// Section 04: 특별한 재능 (Grounded Modern Urban Talents)
const POWERS = [
  { id: 'pw_goldeye',   name: '시세 감각',     lp: -5, bg: '#dfd9cc', acc: '#826b42', fx: ['약초·어획·사냥감 매입가 +25%', '주식 흐름 시그널 표시'],           desc: '돈 되는 물건이랑 시세 흐름을 기가 막히게 읽는다. 장사든 주식 투자든 남보다 반 박자 빠르다.' },
  { id: 'pw_ironbody',  name: '타고난 강골',   lp: -5, bg: '#ddd6d6', acc: '#7a4d50', fx: ['최대 체력 +40 · 방어력 +6', '달리기 체질 단련 속도 2배'],       desc: '어지간히 굴러도 끄떡없는 튼튼한 몸뚱이. 험한 현장이든 밤길이든 잘 버틴다.' },
  { id: 'pw_timeslip',  name: '초집중',        lp: -4, bg: '#d4dee4', acc: '#3c6782', fx: ['모든 미니게임 판정 폭 +22%', '카페·버거·낚시·공부 전방위 적용'], desc: '한 번 몰입하면 주변 소음이 싹 사라진다. 바쁜 피크타임에도 손이 꼬이지 않는다.' },
  { id: 'pw_aura',      name: '타고난 호감형', lp: -4, bg: '#ded6df', acc: '#74567c', fx: ['매력 +3 · 모든 알바 시급 +18%', '모든 알바 매력 면접 조건 면제'], desc: '별말 안 해도 첫인상이 워낙 좋다. 면접이든 손님 응대든 알아서 잘 풀린다.' },
  { id: 'pw_wildsense', name: '현장 직감',     lp: -4, bg: '#d4dfd8', acc: '#3c6f55', fx: ['공격력 +10 · 희귀 약초·대어 +40%', '회피 쿨타임 -20% · 단속 도주 +20%'], desc: '산길 흔적이든 낚시 포인트든 감으로 찾아낸다. 야외 활동과 회피 기동에서 탁월하다.' },
  { id: 'pw_zen',       name: '강철 멘탈',     lp: -4, bg: '#d6dce6', acc: '#445c82', fx: ['스트레스 누적 -45% · 스태미나 +30', '휴식·수영 해소 효율 1.5배'], desc: '진상을 만나도 떡락을 맞아도 금방 털고 넘긴다. 멘탈이 쉽게 흔들리지 않는다.' },
];

// Section 05 (Perks, 10) & Section 06 (Drawbacks, 8)
const PERKS = [
  { id: 'morning',  cat: 'perk', name: '아침형 인간', lp: -1, bg: '#3a3220', acc: '#f0c468', fx: ['6~12시 판정 +14%', '22~4시 판정 -8%'], no: 'owl',       desc: '해 뜨면 자동으로 눈이 떠진다.' },
  { id: 'owl',      cat: 'perk', name: '올빼미',      lp: -1, bg: '#1e2444', acc: '#94a8f0', fx: ['20~4시 판정 +14%', '6~10시 판정 -8%'], no: 'morning',   desc: '밤 10시 넘어야 비로소 머리가 돈다.' },
  { id: 'quick',    cat: 'perk', name: '손이 빠름',   lp: -3, bg: '#1e3638', acc: '#68d4c4', fx: ['버거·카페·낚시 +15%', '공부 판정 -15%'],               desc: '몸으로 하는 건 남들보다 반 박자 빠르다.' },
  { id: 'bookworm', cat: 'perk', name: '책벌레',      lp: -2, bg: '#262e48', acc: '#8cb4f0', fx: ['공부 지능 연습 +30%'],                                 desc: '책상 앞에 앉으면 시간 가는 줄 모른다.' },
  { id: 'back',     cat: 'perk', name: '튼튼한 허리', lp: -1, bg: '#3a2c22', acc: '#e0a068', fx: ['자재 운반 +10%', '운반 스태미나 -1'],                  desc: '무거운 포대도 한 번에 휙 둘러멘다.' },
  { id: 'steady',   cat: 'perk', name: '강심장',      lp: -3, bg: '#1e342a', acc: '#72d498', fx: ['쌓이는 스트레스 -25%'],                 no: 'sensitive', desc: '웬만한 일엔 눈썹 하나 까딱 안 한다.' },
  { id: 'gut',      cat: 'perk', name: '강철 위장',   lp: -1, bg: '#362e24', acc: '#d8b478', fx: ['음식 체력·스태미나 회복 +35%', '일반 식사 시 스태미나 +8 추가'], desc: '무엇을 먹어도 쏙쏙 흡수해서 기운이 금방 솟는다.' },
  { id: 'brawler',  cat: 'perk', name: '싸움꾼',      lp: -2, bg: '#422228', acc: '#f07870', fx: ['전투 공격력 +6'],                                      desc: '하수구든 산이든 덤비면 맞서 싸울 배짱.' },
  { id: 'frugal',   cat: 'perk', name: '자린고비',    lp: -1, bg: '#32301e', acc: '#e4c874', fx: ['주간 방세 20% 절감 (₩16만)'],            no: 'lavish',    desc: '알뜰살뜰 흥정해서 월세를 확 깎아 냈다.' },
  { id: 'regular',  cat: 'perk', name: '단골의 미학', lp: -1, bg: '#382a24', acc: '#ebb07c', fx: ['식사·휴식 스트레스 해소 +40%'],                        desc: '작은 한 끼와 휴식에서도 넉넉히 위안을 얻는다.' },
  // 4 Specialized Perks
  { id: 'pk_diver',   cat: 'perk', spec: true, name: '해녀의 폐활량', lp: -2, bg: '#1a323c', acc: '#62d4dc', fx: ['심해 산소(O₂) 소모 -30%', '수중 이동속도 +12%'],             desc: '어릴 적부터 물질로 단련된 깊은 폐활량. 심해 탐사에서 압도적인 지구력을 발휘한다.' },
  { id: 'pk_fighter', cat: 'perk', spec: true, name: '타고난 파이터', lp: -3, bg: '#3c2228', acc: '#f08278', fx: ['맨손·스파링 공격력 +6', '전투 회피 무적 +0.08초'],           desc: '격투 센스가 몸에 배어 있다. 체육관 스파링과 맨손 싸움에서 한 수 위다.' },
  { id: 'pk_tol',     cat: 'perk', spec: true, name: '약물 내성',     lp: -2, bg: '#223438', acc: '#7cd4b0', fx: ['스팀팩 중독 누적 -40%', '스팀팩 버프 지속 +20%'],            desc: '강한 약물에도 부작용이 적다. 병원 해독 부담을 크게 줄이며 스팀팩을 활용한다.' },
  { id: 'pk_farmer',  cat: 'perk', spec: true, name: '청빈한 농부',   lp: -2, bg: '#243422', acc: '#94d478', fx: ['축사 배급·밭 수확 수입 +20%', '농사 작물 성장 보너스'],      desc: '흙 냄새와 가축 돌보기가 체질에 맞는다. 들녘마을 농사·축사 수입이 쏠쏠하다.' },
];

// 3 Complications / Rivals & 3 Live Companions (Pet max 1!)
const COMPLICATIONS = [
  { id: 'comp_collector', cat: 'draw', comp: true, name: '쫓기는 채무 추심원', lp: 3, bg: '#3a2026', acc: '#f07278', fx: ['5일마다 초아동에서 추심원 습격', '₩12만 합의 or 실시간 격퇴 (LP 상한 포함)'], desc: '과거 연대보증 문제로 5일마다 추심원이 찾아온다. 갚거나 주먹으로 쫓아내야 한다.' },
  { id: 'comp_childhood', cat: 'perk', comp: true, name: '동네 소꿉친구',     lp: -2, bg: '#2a2e42', acc: '#9ec4f0', fx: ['매주 1회 응원 도시락·₩5만 지원', '주간 스트레스 -6 완화'],                  desc: '근처에 사는 소꿉친구가 매주 한 번씩 반찬과 소소한 용돈을 챙겨 준다.' },
  { id: 'comp_cellmate',  cat: 'perk', comp: true, name: '감옥 동기 연줄',     lp: -1, bg: '#242c38', acc: '#a0b8d8', fx: ['교도소 수감 형기 -35% 단축', '보석금 -40% 할인'],                          desc: '예전 사고로 알게 된 교도소 인맥. 혹시 수감되더라도 훨씬 빨리 풀려난다.' },
];
const COMPANIONS = [
  { id: 'pet_cat',   cat: 'pet', name: '동반자 · 길고양이', lp: -2, bg: '#342c24', acc: '#f0be78', fx: ['야외 동행 (고양이 팔로우)', '산책·휴식 스트레스 해소 +25%'],          desc: '초아동 골목에서 정든 치즈 태비 고양이. 뒤를 쫄쫄 따라다니며 마음을 녹여 준다.' },
  { id: 'pet_hound', cat: 'pet', name: '동반자 · 사냥개',   lp: -2, bg: '#2c3024', acc: '#98cc84', fx: ['야외 동행 (사냥개 팔로우)', '매봉산 약초·사냥 +15% · 단속 -1'],       desc: '후각이 예민한 영리한 사냥개. 매봉산 산행과 사냥에서 든든한 파트너가 된다.' },
  { id: 'pet_pigeon', cat: 'pet', name: '동반자 · 길들인 비둘기', lp: -2, bg: '#222b36', acc: '#9ac0d8', fx: ['야외 동행 (비둘기 팔로우) · 행운 +1', '배달 팁 +15% · 산책 중 잔돈 줍기'], desc: '초아동 광장에서 정든 통통한 도심 비둘기. 쫑알쫑알 따라다니며 반짝이는 동전과 행운을 물어다 준다.' },
];

const DRAWBACKS = [
  { id: 'sensitive', cat: 'draw', name: '예민함',      lp: 2, bg: '#3a2438', acc: '#e08cc8', fx: ['쌓이는 스트레스 +25%'],                     no: 'steady', desc: '신경 쓰이는 일이 생기면 하루 종일 맴돈다.' },
  { id: 'weak',      cat: 'draw', name: '저질 체력',   lp: 2, bg: '#382824', acc: '#d89070', fx: ['최대 스태미나 -20'],                                     desc: '조금만 뛰어도 숨이 턱 끝까지 찬다.' },
  { id: 'fragile',   cat: 'draw', name: '유리몸',      lp: 3, bg: '#3c2028', acc: '#f07080', fx: ['최대 체력 -20'],                                         desc: '어디 부딪히기만 해도 멍이 크게 든다.' },
  { id: 'debtor',    cat: 'draw', name: '빚쟁이',      lp: 2, bg: '#3e2c18', acc: '#f0b858', fx: ['시작 +₩70만', '매주 이자 ₩22만'],                       desc: '급전은 쥐었지만 매주 방세 날 돌아오는 무거운 이자가 만만치 않다.' },
  { id: 'insomnia',  cat: 'draw', name: '만성 불면증', lp: 2, bg: '#1e243a', acc: '#8aa4e8', fx: ['야외 스트레스 자연 해소 중단', '심야(22~5시) 스트레스 상승'], desc: '새벽 세 시가 넘도록 천장만 바라보며 뒤척인다.' },
  { id: 'lavish',    cat: 'draw', name: '사치벽',      lp: 3, bg: '#3c2434', acc: '#eb8cb8', fx: ['매주 품위유지비 +₩10만 추가 지출'],         no: 'frugal', desc: '예쁜 걸 보면 지갑이 먼저 열린다. 생활비가 줄줄 샌다.' },
  { id: 'penniless', cat: 'draw', name: '무일푼 상경', lp: 2, bg: '#2c303a', acc: '#98a6c0', fx: ['출신 기본 자금 포기', '기본 자금 ₩10,000으로 시작'],      desc: '지갑에 남은 만 원짜리 한 장이 전부다. 첫날부터 빡세게 뛰어야 한다.' },
  { id: 'wanted',    cat: 'draw', name: '수배 전과',   lp: 4, bg: '#3e1e26', acc: '#f06870', fx: ['산 단속 경계도 기본 +3', '단속 적발 벌금 1.5배'],         desc: '과거 사고 친 전력 때문에 순찰대 리스트에 이름이 올라가 있다.' },
  // 5 build-defining Vows (classic CYOA rule-changers with balanced roleplay trade-offs)
  { id: 'vow_pacifist',  cat: 'draw', vow: true, name: '비살상 맹세',   lp: 2, bg: '#22323a', acc: '#7ac8d0', fx: ['총기류 장착 불가 (맨손·근접만)', '모든 알바 시급 +8%'],              desc: '화기에는 손대지 않기로 다짐했다. 대신 성실한 태도로 일터에서 신임을 얻는다.' },
  { id: 'vow_analog',    cat: 'draw', vow: true, name: '아날로그 인생', lp: 2, bg: '#322b20', acc: '#d4b072', fx: ['주식 매매·IT·원전 취업 불가', '현장·배달·낚시·약초 수입 +10%'],       desc: '복잡한 차트와 모니터 대신 땀 흘려 손으로 버는 삶만 고집한다.' },
  { id: 'vow_walker',    cat: 'draw', vow: true, name: '뚜벅이 맹세',   lp: 2, bg: '#20322a', acc: '#78cc9a', fx: ['자가 차량·스쿠터 운전 불가', '도보 속도 +12% · 달리기 소모 -20%'],    desc: '두 발과 대중교통만 믿는다. 오래 걸을수록 다리에 탄력이 붙는다.' },
  { id: 'vow_nocturnal', cat: 'draw', vow: true, name: '밤의 생활자',   lp: 2, bg: '#1c2036', acc: '#94a6e8', fx: ['주간(05~20시) 스태미나 소모 +35%', '야간(20~05시) 전투 공격력 +12%'], desc: '햇빛 아래선 금세 지치지만 밤이 되면 감각이 날카롭게 깨어난다.' },
  { id: 'vow_gambler',   cat: 'draw', vow: true, name: '도박사의 피',   lp: 1, bg: '#38222a', acc: '#e88894', fx: ['3일간 도박 미이용 시 스트레스 +6/일', '도박 스트레스 해소 1.6배'], desc: '가끔이라도 판돈을 걸어야 직성이 풀린다. 며칠씩 못 놀면 초조해진다.' },
];

const TRAITS = [...PERKS, ...DRAWBACKS, ...COMPLICATIONS, ...COMPANIONS];

// Section 04: 자기 개변 · 일상 감각 · 식성 · 복장 취향 (Be the Girl 스타일 일상 개변 CYOA)
const SELF_ORIGINS = [
  { id: 'alt_wake',    name: '어느 날 눈을 뜨니',    lp: 0, bg: '#222b3d', acc: '#94c2ee', fx: ['갑작스러운 전이 · 0P', '낯선 몸의 도입 스토리 분기'],          desc: '영문도 모른 채 새로운 몸으로 초아동에서 눈을 떴다. 거울 속 얼굴이 아직은 생경하다.' },
  { id: 'alt_retro',   name: '원래부터 이랬던 것처럼', lp: 0, bg: '#2c2638', acc: '#c8a8e8', fx: ['역사·서류 자연 개변 · 0P', '초아동 기록이 새 몸 기준'],        desc: '신분증도 과거 기억도 마치 처음부터 이 모습이었던 것처럼 세상이 자연스럽게 맞춰졌다.' },
  { id: 'alt_choice',  name: '스스로 고른 새 삶',     lp: 0, bg: '#322922', acc: '#ebbc78', fx: ['능동적 자기 개변 · 0P', '새 인생을 택한 오프닝 서사'],        desc: '주어진 선택지를 직접 골라 이 몸과 초아동의 새 일상을 스스로 받아들였다.' },
  { id: 'alt_gradual', name: '서서히 스며든 변화',    lp: 0, bg: '#1e3034', acc: '#78ccc4', fx: ['점진적 동화 · 0P', '차분히 익숙해지는 적응 독백'],             desc: '며칠에 걸쳐 천천히 목소리와 감각이 바뀌며 자연스럽게 지금의 내가 되었다.' },
];
const SELF_QUIRKS = [
  { id: 'q_flutter',   name: '새 몸의 낯선 설렘',   lp: 0, bg: '#342432', acc: '#ee9cb8', fx: ['거울·옷·헤어 변경 시 전용 독백', '0P · 롤플레이'],           desc: '거울 속 모습이나 새 옷차림을 마주할 때마다 아직 살짝 어색하면서도 두근거린다.' },
  { id: 'q_blend',     name: '자연스러운 동화',     lp: 0, bg: '#22302a', acc: '#84cfa4', fx: ['편안한 일상 적응 스토리', '0P · 롤플레이'],                  desc: '목소리도 걸음걸이도 마치 오래전부터 내 것이었던 것처럼 위화감 없이 스며든다.' },
  { id: 'q_sensitive', name: '섬세해진 감성',       lp: 0, bg: '#362826', acc: '#f0ac88', fx: ['풍경·노을·일상 감성 독백 강화', '0P · 롤플레이'],            desc: '노을빛 강변이나 사소한 친절에도 이전보다 마음이 쉽게 일렁인다.' },
  { id: 'q_echo',      name: '이전 삶의 잔향',      lp: 0, bg: '#22283a', acc: '#8ea8de', fx: ['두 세계를 오가는 성찰 스토리', '0P · 롤플레이'],             desc: '평범한 일상을 살다가도 문득 이전 세상의 습관이나 말투가 불쑥 튀어나온다.' },
];
const PERCEPTIONS = [
  { id: 'per_normal',   name: '평범한 새 주민',     lp: 0, bg: '#232b38', acc: '#98b4d4', fx: ['초아동의 자연스러운 새 이웃', '3일차 일상 이벤트 분기'],      desc: '동네 사람들은 나를 특별히 의심하지 않고 그저 평범한 새 주민으로 대한다.' },
  { id: 'per_charm',    name: '눈길이 가는 신입',   lp: 0, bg: '#362634', acc: '#eaa0c4', fx: ['거리·가게의 호의적인 반응', '3일차 일상 이벤트 분기'],        desc: '카페나 상점가에 들를 때마다 사람들이 먼저 웃으며 말을 걸어 온다.' },
  { id: 'per_familiar', name: '오래전부터 알던 단골', lp: 0, bg: '#2a2b22', acc: '#d4be78', fx: ['동네 단골 같은 친근한 공기', '3일차 일상 이벤트 분기'],      desc: '처음 온 동네인데도 식당과 가게 사람들이 마치 오래 본 단골처럼 편하게 반긴다.' },
];
const FOOD_QUIRKS = [
  { id: 'food_sweet', name: '디저트·카페 마니아', lp: 0, bg: '#382632', acc: '#f0a4bc', fx: ['카페·디저트·음료 회복/안정 +45%', '든든한 한식·고기 회복 -25%'], desc: '달콤한 케이크와 라떼 한 잔이면 피로가 싹 풀리지만, 무거운 고기 요리는 조금 버겁다.' },
  { id: 'food_spicy', name: '매콤·분식파',        lp: 0, bg: '#3c2420', acc: '#f0886c', fx: ['분식·라면·김치·제육 회복/안정 +40%', '양식·카페 디저트 회복 -25%'], desc: '떡볶이와 얼큰한 국물 앞에서는 사족을 못 쓰지만, 느끼한 양식이나 달달한 건 금방 물린다.' },
  { id: 'food_picky', name: '까다로운 소식가',    lp: 2, bg: '#2c2638', acc: '#b6a4e8', fx: ['인생 P +2 · 편의점·패스트푸드 기피', '즉석식 섭취 시 스트레스+4·회복 반감'], desc: '삼각김밥·컵라면·버거 같은 즉석식은 입에 대기도 싫다. 제대로 차려진 식당만 편하다.' },
  { id: 'food_veg',   name: '채식·담백 지향',     lp: 2, bg: '#1f3428', acc: '#78d49c', fx: ['인생 P +2 · 고기류 메뉴 섭취 불가', '채식·국물·카페 회복 +20%·안정 +25%'], desc: '제육·스테이크·순대·버거 같은 고기 요리는 거부한다. 대신 담백한 식사와 차가 잘 맞는다.' },
];
const STYLE_QUIRKS = [
  { id: 'style_fem',    name: '산뜻한 페미닌 취향', lp: 0, bg: '#362634', acc: '#f0a8c8', fx: ['원피스·치마·가디건: 매력+2 · 스트레스 -12%', '방탄조끼·전투화: 스트레스 +15%'], desc: '하늘거리는 치마와 가디건을 입으면 기분이 확 살아나지만, 투박한 장비는 갑갑하다.' },
  { id: 'style_neat',   name: '단정한 오피스·포멀', lp: 0, bg: '#222b3c', acc: '#8eb8e8', fx: ['셔츠·슬랙스·재킷·로퍼: 지능+1·매력+1·공부+10%', '후드·반바지·수영복: 매력 -1'], desc: '칼주름 잡힌 셔츠와 재킷을 갖춰 입으면 집중력과 자신감이 또렷하게 올라간다.' },
  { id: 'style_casual', name: '편안한 스트리트·캐주얼', lp: 0, bg: '#22322e', acc: '#78cfb0', fx: ['후드·티·청바지·운동화: 이속+6%·달리기 -15%', '재킷·원피스: 달리기 소모 +10%'], desc: '활동적인 후드와 운동화가 제일 편하다. 격식 차린 옷은 발걸음이 무거워진다.' },
];

// Section 03: 시작 거점 (6 Locations) & 시작 시간대 (3 Time Slots)
const START_LOCS = [
  { id: 'st_apt',    name: '도심 원룸 (햇살맨션 101호)', lp: 0,  rent: 200000, area: 'town',  x: 49100, bg: '#232d40', acc: '#86b8e8', fx: ['주간 방세 ₩20만 (기본)', '햇살맨션 101호 앞 시작 · 지하철·버스 인접'], desc: '햇살 주택가 햇살맨션 101호 원룸 바로 앞. 내 방 침대·책상과 지하철·버스가 가까워 무난하게 시작하기 좋다.' },
  { id: 'st_shop',   name: '상점가 옥탑방',         lp: 0,  rent: 240000, area: 'town',  x: 33250, bg: '#342922', acc: '#e0b06a', fx: ['주간 방세 ₩24만 · 옥탑방 무료 취침', '상점가 알바·백화점·야시장 수익 +15%'], desc: '달빛 상점가 한복판 옥탑방. 월세는 조금 비싸지만 상권 보너스로 카페·버거·백화점·야시장 수익이 오른다.' },
  { id: 'st_beach',  name: '바람곶 바닷가 민박',     lp: 0,  rent: 150000, area: 'beach', x: 1210,  bg: '#1c323e', acc: '#6ac4cc', fx: ['주간 방세 ₩15만 · 민박 무료 숙박', '원양어선 승선료 50% 할인'], desc: '파도 소리가 들리는 바닷가 민박. 도심은 멀지만 낚시와 휴식에 최적화된 출발지.' },
  { id: 'st_farm',   name: '들녘 시골 빈집',         lp: 0,  rent: 0,      area: 'farm',  x: 18190, bg: '#283624', acc: '#8cc472', fx: ['방세 ₩0 무료 · 빈 농가 무료 숙박', '도심 원거리 · 농사·축사 직결'], desc: '들녘마을 끝자락 빈 농가를 빌려 쓴다. 월세 부담은 없지만 출퇴근이 제법 멀다.' },
  { id: 'st_forest', name: '매봉산 숲속 움막',       lp: 0,  rent: 0,      area: 'mount', x: 7720,  bg: '#1f3226', acc: '#68b882', fx: ['방세 ₩0 무료 · 움막 무료 숙박', '약초·사냥터 인접 · 도심 원거리'], desc: '매봉산 깊은 숲 김 영감 움막에 얹혀산다. 약초 골짜기와 사냥터가 코앞인 야생 시작.' },
  { id: 'st_sewer',  name: '하수구 지하 아지트',     lp: 0,  rent: 0,      area: 'sewer', x: 3060,  bg: '#24222c', acc: '#b08ec8', fx: ['방세 ₩0 · 간이침대 숙박 · 쥐 중립', '암시장 직결 · 뒷골목 특화'], desc: '하수구 쥐 수인 옆 간이 침대에서 시작. 암시장 코앞이며 일반 하수구 쥐가 선공하지 않는다.' },
];
const START_TIMES = [
  { id: 'tm_dawn',  label: '새벽 05:00', mins: 5 * 60,  sub: '현장 일용직·첫차 바로 투입' },
  { id: 'tm_dusk',  label: '오후 17:00', mins: 17 * 60, sub: '기본 · 노을 지는 초아동 도착' },
  { id: 'tm_night', label: '심야 23:00', mins: 23 * 60, sub: '야간 낚시·올빼미·7사단 잠입' },
];

// 5 Balanced Build Synergies (classic CYOA combo payoffs — visible live on CYOA!)
const CY_SYNERGIES = [
  {
    id: 'syn_mountain', name: '산의 주인', acc: '#72d498',
    reqTxt: '매봉산 움막 + 심마니/직감',
    fxTxt: '약초 재생 2배 · 단속 경계 -2',
    check: (stId, spId, origId, allTraits, starters) => stId === 'st_forest' && (origId === 'orig_herbalist' || allTraits.includes('pw_wildsense')),
  },
  {
    id: 'syn_fisher', name: '바다 사나이', acc: '#6ad0d8',
    reqTxt: '해변/바닷가 + 하얀 치어',
    fxTxt: '어선료 무료 · 다랑어 +20%',
    check: (stId, spId, origId, allTraits, starters) => (stId === 'st_beach' || origId === 'coast') && allTraits.includes('tie_white_alter'),
  },
  {
    id: 'syn_fixer', name: '뒷골목 해결사', acc: '#e88894',
    reqTxt: '하수구/뒷골목 + 부사관/권총',
    fxTxt: '탄약 -20% · 총기 연사 -15%',
    check: (stId, spId, origId, allTraits, starters) => (stId === 'st_sewer' || allTraits.includes('tie_black')) && (origId === 'orig_vet' || starters.includes('st_pistol') || allTraits.includes('brawler')),
  },
  {
    id: 'syn_scholar', name: '천재 수험생', acc: '#8cbce6',
    reqTxt: '엘프/휴학생 + 책벌레/멘토',
    fxTxt: '자격증 -40% · 공부 지능 +20%',
    check: (stId, spId, origId, allTraits, starters) => (spId === 'sp_elf' || origId === 'student') && (allTraits.includes('bookworm') || allTraits.includes('tie_grey_alter')),
  },
  {
    id: 'syn_merchant', name: '상권의 큰손', acc: '#f0cc68',
    reqTxt: '여우/시세감각 + 후원/주식/상가',
    fxTxt: '임대 +10% · 서비스 숙련 1.4배',
    check: (stId, spId, origId, allTraits, starters) => (spId === 'sp_fox' || allTraits.includes('pw_goldeye')) && (allTraits.includes('tie_white') || starters.includes('st_stocks') || stId === 'st_shop'),
  },
];
function activeSynergies(C) {
  const stId = START_LOCS[C.startLoc || 0]?.id || 'st_apt';
  const spId = SPECIES[C.species]?.id || 'sp_human';
  const origId = ORIGINS[C.origin]?.id || 'student';
  const allTraits = [...(C.traits || []), ...(C.powers || []), ...(C.ties || [])];
  const starters = C.starters || [];
  return CY_SYNERGIES.filter(sy => sy.check(stId, spId, origId, allTraits, starters));
}
const hasSynergy = id => !!(typeof G !== 'undefined' && G.synergies && G.synergies.includes(id));

// Section 07: 초아동의 지인들 (5 Local Roles & Friends)
const TIES = [
  { id: 'tie_white',       name: '하얀 정장의 후원',    lp: -4, bg: '#202838', acc: '#86c5ff', fx: ['시작 자금 +₩130만', '매주 방세 ₩5만 지원'],       money: 1300000, stats: {},          skill: {},           items: [],                 desc: '백화점 앞에서 마주치는 수수께끼 후원자. "초아동에서 자리 잡을 때까지 조금 보태 드리죠."' },
  { id: 'tie_grey',        name: '상점가 단골의 소개',  lp: -2, bg: '#222836', acc: '#9eb4cc', fx: ['매력 +1 · 알바 시급 +10%', '음료 ×3 지급'],       money: 0,       stats: { cha: 1 },  skill: {},           items: [['drink', 3]],     desc: '편의점과 상점가를 꿰고 있는 회색 후드 단골. 좋은 자리들을 슬쩍 챙겨 준다.' },
  { id: 'tie_black',       name: '뒷골목 지인의 연줄',  lp: -3, bg: '#24202c', acc: '#c89ab0', fx: ['전투 공격력 +5', '잭나이프 지급'],                money: 0,       stats: {},          skill: {},           items: [['knife', 1]],     desc: '뒷골목 사정에 밝은 쿨한 지인. 험한 곳에 갈 때 쓸 물건 하나를 쥐여 줬다.' },
  { id: 'tie_grey_alter',  name: '도서관 멘토의 과외',  lp: -2, bg: '#202838', acc: '#8eb6e0', fx: ['지능 +2', '도서관 공부 효율 +20%'],               money: 0,       stats: { int: 2 },  skill: {},           items: [],                 desc: '도서관 단골 포니테일 멘토. 틈틈이 핵심 요점만 짚어 줘서 공부가 쑥쑥 는다.' },
  { id: 'tie_white_alter', name: '하얀 치어의 바다 친구', lp: -2, bg: '#1b2d36', acc: '#72d2cc', fx: ['낚시 숙련 +25', '바람곶 해수욕장 휴식 효율 2배'], money: 0,       stats: {},          skill: { fish: 25 }, items: [],                 desc: '바람곶 모래사장에 늘 누워 있는 바다 친구. 어장 포인트 하나는 기가 막히다.' },
];

// Section 08: 초기 자산 & 소지품 (Starter Gear & Assets, 8)
const STARTERS = [
  { id: 'allowance',    name: '비상금 봉투',  lp: -3, bg: '#2d281c', acc: '#e6c884', fx: ['시작 자금 +₩100만'],                    money: 1000000, items: [],                                  desc: '부모님이 몰래 쥐여 주신 두툼한 봉투.' },
  { id: 'pocket_knife', name: '호신용 칼',    lp: -1, bg: '#222832', acc: '#98b4cc', fx: ['잭나이프 (공격 +16 · 민첩 +1) + ₩8만'], money: 80000,   items: [['knife', 1]],                      desc: '밤길이나 하수구에서 든든한 접이식 칼과 소소한 비상금.' },
  { id: 'neat_outfit',  name: '깔끔한 외출복', lp: -1, bg: '#242236', acc: '#b0a6e0', fx: ['옥스퍼드 셔츠 + 슬랙스 + 선글라스'],    money: 0,       items: [['shirt', 1], ['slacks', 1], ['sunglass', 1]], desc: '카페 면접이나 백화점 응대에 어울리는 단정한 풀세트 복장.' },
  { id: 'medkit',       name: '상비약 파우치', lp: -1, bg: '#1e3432', acc: '#76d8b4', fx: ['구급 키트 ×3 · 진통제 ×4 · 스팀팩 ×1'], money: 0,       items: [['bandage', 3], ['painkiller', 4], ['vitamin', 2], ['stim_atk', 1]], desc: '전투 중에도 즉시 쓸 수 있는 넉넉한 비상 구급약·각성제 세트.' },
  { id: 'st_scooter',   name: '중고 스쿠터',  lp: -2, bg: '#1e343c', acc: '#6ad0d8', fx: ['스쿠터 즉시 보유', '배달 라이더 바로 가능'], money: 0,    items: [], car: 'scooter',                  desc: '초아동 골목을 누빌 쌩쌩한 중고 스쿠터. 첫날부터 자가 이동과 배달 콜이 가능하다.' },
  { id: 'st_vest',      name: '방탄 조끼',    lp: -3, bg: '#222a38', acc: '#8aa4c8', fx: ['방탄조끼 즉시 착용 (방어력 대폭 증가)'], money: 0,       items: [], equipBody: 'vest',               desc: '어디서 구했는지 튼튼한 방탄조끼. 부대나 깊은 산에서도 한결 든든하다.' },
  { id: 'st_pistol',    name: '암시장 권총',  lp: -5, bg: '#342028', acc: '#e87878', fx: ['권총 + 9mm 탄약 24발 지급'],            money: 0,       items: [['ammo_pistol', 24]], equipWpn: 'pistol', desc: '어둠의 경로로 손에 넣은 자동권총과 탄약. 사냥터와 하수구의 판도를 바꾼다.' },
  { id: 'st_stocks',    name: '초아전자 구좌', lp: -3, bg: '#20322c', acc: '#7ce098', fx: ['초아전자 주식 12주 보유 시작 (~₩87만)'], money: 0,      items: [], stock: ['cbe', 12],              desc: '예전에 사 두고 잊어버렸던 우량주 계좌. 팔아서 시드로 쓰거나 장투하자.' },
];
const VOW_STARTER_NO = { vow_pacifist: 'st_pistol', vow_analog: 'st_stocks', vow_walker: 'st_scooter' };
const STARTER_VOW_NO = { st_pistol: 'vow_pacifist', st_stocks: 'vow_analog', st_scooter: 'vow_walker' };

// Section 10: 인생 시나리오 · 클리어 목표 (6 Clearable Goals, pick 1)
const SCENARIOS = [
  { id: 'sc_chill',    name: '소소한 초아동 일상', lp: 0, title: '초아동 정착민',   bg: '#243048', acc: '#a8c4f0', fx: ['제약 없음 · 자유 플레이', '목표: 내 집 매입 또는 자금 ₩1,000만'],           desc: '거창한 야망 없이 알바하고, 낚시하고, 산책하며 초아동에 자리 잡는 정석 루트.' },
  { id: 'sc_tycoon',   name: '초아동 건물주 야망', lp: 2, title: '초아동 건물주',   bg: '#3a301e', acc: '#f2ca68', fx: ['포인트 +2 · 매주 투자유지비 +₩5만', '목표: 부동산 매물 6종 모두 매입'],        desc: '초아 부동산의 상가·빌라·대형 빌딩·초아 타워 지분까지 모두 휩쓰는 것이 목표.' },
  { id: 'sc_outlaw',   name: '뒷세계 무법자',     lp: 1, title: '초아동 언더보스', bg: '#38202c', acc: '#f07880', fx: ['포인트 +1 · 공격력 +3 · 단속 경계 +2', '목표: 뒷세계 의뢰 3종 완수'],         desc: '하수구 쥐 수인·하얀 치어·암시장 정보상의 대형 의뢰 3건을 모두 완수하는 뒷세계 루트.' },
  { id: 'sc_elite',    name: '최고 전문직 커리어', lp: 0, title: '초아동 엘리트',   bg: '#1e3044', acc: '#78c4f0', fx: ['공부·자격 커리어 특화 목표', '목표: 전문의 or 원전직 + ₩2,000만'],            desc: '공부와 자격증으로 초아동 최상위 합법 전문직(전문의·원전 운전원)에 올라 자산을 쌓는다.' },
  { id: 'sc_wild',     name: '야생의 전설',       lp: 0, title: '야생의 전설',     bg: '#1f3428', acc: '#74d498', fx: ['채집·낚시·사냥 3대 전설 도전', '목표: 산삼 + 참다랑어 + 반달가슴곰'],         desc: '매봉산 산삼, 먼바다 참다랑어, 깊은 사냥터 반달가슴곰 3대 전설을 모두 제패한다.' },
  { id: 'sc_hardcore', name: '하드코어 생존',     lp: 4, title: '불굴의 생존자',   bg: '#3c1c20', acc: '#f46a6a', fx: ['포인트 +4 · 시작 자금 절반 · 스트레스 +20%', '목표: 30일 생존 + ₩1,500만 + 무체납'], desc: '바닥부터 피 말리게 버티며 성장하는 극한 모드. 대신 초기 빌드 포인트가 넉넉하다.' },
];

function goalStatus() {
  const sc = SCENARIOS.find(s => s.id === G.scenario) || SCENARIOS[0];
  const q = G.quests || {}, log = G.statsLog || {};
  const est = G.estate || [];
  let done = false, prog = '';
  if (sc.id === 'sc_chill') {
    done = est.includes('home') || G.money >= 10000000;
    prog = `내 집 매입 또는 ₩1,000만 (${fmtMoney(G.money)})`;
  } else if (sc.id === 'sc_tycoon') {
    done = est.length >= 6;
    prog = `부동산 매입 ${est.length}/6`;
  } else if (sc.id === 'sc_outlaw') {
    const n = (q.q_rat === 'done' ? 1 : 0) + (q.q_plant === 'done' ? 1 : 0) + (q.q_intel === 'done' ? 1 : 0);
    done = n >= 3;
    prog = `뒷세계 의뢰 ${n}/3`;
  } else if (sc.id === 'sc_elite') {
    const hasTop = !!(G.jobs && (G.jobs.doctor || G.jobs.plant));
    done = hasTop && G.money >= 20000000;
    prog = `${hasTop ? '최고직 완료' : '전문의/원전 미취업'} · ${fmtMoney(G.money)}/₩2,000만`;
  } else if (sc.id === 'sc_wild') {
    const g = (log.ginseng || 0) > 0, f = (log.bluefin || 0) > 0, b = (log.bear || 0) > 0;
    done = g && f && b;
    prog = `산삼${g ? '✓' : '·'} 참다랑어${f ? '✓' : '·'} 곰${b ? '✓' : '·'}`;
  } else if (sc.id === 'sc_hardcore') {
    const owed = (G.week && G.week.owed) || 0;
    done = G.day >= 30 && G.money >= 15000000 && owed <= 0;
    prog = `${G.day}/30일 · ${fmtMoney(G.money)}/₩1,500만`;
  }
  return { sc, done, prog };
}
function goalProgressText() {
  const { sc, prog } = goalStatus();
  if (G.goalsDone && G.goalsDone[sc.id]) return `★ 목표 달성 · [${sc.title}]`;
  return `목표 · ${prog}`;
}
function checkGoals() {
  G.goalsDone = G.goalsDone || {};
  const { sc, done } = goalStatus();
  if (done && !G.goalsDone[sc.id]) {
    G.goalsDone[sc.id] = true;
    addStress(-30);
    say(`🏆 인생 목표 달성!! [${sc.name}] 완료 — 칭호 「${sc.title}」 획득! (스트레스 -30)`, 6);
  }
}

const CY_STATS = [
  ['str', '근력', '전투 공격력, 자재 운반 속도'],
  ['dex', '민첩', '카페·버거·낚시 판정 폭'],
  ['con', '체질', '최대 체력, 현장 운반 지구력'],
  ['int', '지능', '공부 깨달음 판정, 희귀 약초'],
  ['cha', '매력', '카페 채용(8 필요), 서비스 급여 배율'],
];
const CY = { base: 4, pool: 11, cap: 10, lp: 6, maxTraits: 9, maxPowers: 3, maxTies: 3, maxDrawLp: 10 };
const PROLOGUE = [
  '어느 날 정신을 차리고 보니 보이는 것은 끝 모르게 펼쳐진 하늘,',
  '영문도 모른 채 새로운 몸으로 낯선 세상을 맞이하게 되었습니다.',
  '이전 일상과도 닮았으면서도 다른 새로운 삶 속에서',
  '당신은 어떤 이야기를 만들어 나갈까요.',
];

// ---- trait hooks used by the rest of the game ----
const hasTrait = id => !!(G.traits && G.traits.includes(id));
function judgeMul(kind) { // timing windows of the minigames
  const h = G.minutes / 60 % 24; let m = 1;
  if (hasTrait('morning')) m *= h >= 6 && h < 12 ? 1.14 : h >= 22 || h < 4 ? 0.92 : 1;
  if (hasTrait('owl')) m *= h >= 20 || h < 4 ? 1.14 : h >= 6 && h < 10 ? 0.92 : 1;
  if (G.species === 'sp_cat' && (h >= 20 || h < 4)) m *= 1.1;
  if (hasTrait('quick')) m *= kind === 'study' ? 0.85 : 1.15;
  if (hasTrait('pw_timeslip')) m *= 1.22;
  if (typeof hasUp === 'function' && hasUp('reflex')) m *= 1.18;
  if (typeof hasBuff === 'function' && hasBuff('focus')) m *= 1.25;
  return m;
}
const stressMul = () => (hasTrait('steady') ? 0.75 : 1)
  * (hasTrait('pw_zen') ? 0.55 : 1)
  * (typeof hasUp === 'function' && hasUp('calm_clinic') ? 0.80 : 1)
  * (hasTrait('sensitive') ? 1.25 : 1)
  * (G.scenario === 'sc_hardcore' ? 1.20 : 1)
  * (typeof outfitStyleFx === 'function' ? outfitStyleFx().stressMul : 1)
  * (typeof restedInfo === 'function' ? restedInfo().stressMul : 1);
const DEBT_INTEREST = 220000;

// ---- CYOA state & point math ----
function cyNew() {
  const C = {
    species: 0,
    origin: 0,
    startLoc: 0,
    startTime: 1,
    selfOrigin: 0,
    selfQuirks: ['q_flutter'],
    perception: 0,
    foodQuirk: null,
    styleQuirk: null,
    alloc: Object.fromEntries(CY_STATS.map(([k]) => [k, CY.base])),
    luck: 1,
    powers: [],
    traits: [],
    ties: [],
    starters: [],
    pet: null,
    scenario: 0,
    name: '',
  };
  if (typeof G !== 'undefined' && G.look) {
    const sp = SPECIES[C.species];
    G.look.kemoEars = sp.ear; G.look.kemoTail = sp.tail; G.look.humanEar = sp.ear === 'none';
  }
  return C;
}
const cyPoolMax = C => CY.pool + (SPECIES[C.species]?.poolBonus || 0);
const cyPoolLeft = C => cyPoolMax(C) - CY_STATS.reduce((n, [k]) => n + C.alloc[k] - CY.base, 0);
const cyDrawLpRaw = C => C.traits.reduce((n, id) => { const t = TRAITS.find(d => d.id === id && d.lp > 0); return n + (t ? t.lp : 0); }, 0)
  + (C.foodQuirk ? Math.max(0, FOOD_QUIRKS.find(f => f.id === C.foodQuirk)?.lp || 0) : 0);
const cyDrawLpCapped = C => Math.min(CY.maxDrawLp, cyDrawLpRaw(C));
const cyPerkLp = C => C.traits.reduce((n, id) => { const t = TRAITS.find(p => p.id === id && p.lp < 0); return n + (t ? t.lp : 0); }, 0)
  + (C.pet ? (COMPANIONS.find(p => p.id === C.pet)?.lp || 0) : 0)
  + (C.foodQuirk ? Math.min(0, FOOD_QUIRKS.find(f => f.id === C.foodQuirk)?.lp || 0) : 0)
  + (C.styleQuirk ? (STYLE_QUIRKS.find(s => s.id === C.styleQuirk)?.lp || 0) : 0);
const cyLpLeft = C => CY.lp
  + (SPECIES[C.species]?.lp || 0)
  + (ORIGINS[C.origin]?.lp || 0)
  + (START_LOCS[C.startLoc || 0]?.lp || 0)
  + LUCKS[C.luck].lp
  + (C.powers || []).reduce((n, id) => n + (POWERS.find(p => p.id === id)?.lp || 0), 0)
  + cyPerkLp(C)
  + cyDrawLpCapped(C)
  + (C.ties || []).reduce((n, id) => n + (TIES.find(t => t.id === id)?.lp || 0), 0)
  + (C.starters || []).reduce((n, id) => n + (STARTERS.find(s => s.id === id)?.lp || 0), 0)
  + (SCENARIOS[C.scenario]?.lp || 0);

const cyMoney = C => {
  const pen = C.traits.includes('penniless');
  let m = (pen ? 10000 : ORIGINS[C.origin].money)
    + (C.traits.includes('debtor') ? 700000 : 0)
    + (C.ties || []).reduce((n, id) => n + (TIES.find(t => t.id === id)?.money || 0), 0)
    + (C.starters || []).reduce((n, id) => n + (STARTERS.find(s => s.id === id)?.money || 0), 0);
  if (SCENARIOS[C.scenario]?.id === 'sc_hardcore') m = Math.max(10000, Math.round(m * 0.5 / 1000) * 1000);
  return m;
};

const cyFinal = C => {
  const sp = SPECIES[C.species], o = ORIGINS[C.origin], s = {};
  for (const [k] of CY_STATS) {
    let v = C.alloc[k] + (sp.stats[k] || 0) + (o.stats[k] || 0);
    if (k === 'cha' && (C.powers || []).includes('pw_aura')) v += 3;
    for (const tid of (C.ties || [])) { const t = TIES.find(q => q.id === tid); if (t && t.stats[k]) v += t.stats[k]; }
    s[k] = Math.max(1, v);
  }
  s.luk = LUCKS[C.luck].luk + (C.pet === 'pet_pigeon' ? 1 : 0);
  return s;
};
function cyProblem(C) {
  const pl = cyPoolLeft(C);
  if (pl > 0) return `능력치 포인트가 ${pl} 남았어요.`;
  if (pl < 0) return `능력치 포인트가 ${-pl} 초과됐어요.`;
  if (cyLpLeft(C) < 0) return `인생 포인트가 ${-cyLpLeft(C)} 부족해요.`;
  return '';
}
function cyPickSpecies(C, i) {
  C.species = i;
  const sp = SPECIES[i];
  if (sp && G.look) {
    G.look.kemoEars = sp.ear;
    G.look.kemoTail = sp.tail;
    G.look.humanEar = sp.ear === 'none';
    CharRig.saveLook(G.look);
  }
  // If switching away from Human reduced pool bonus, trim highest allocated stats gracefully
  while (cyPoolLeft(C) < 0) {
    const k = CY_STATS.map(([kk]) => kk).sort((a, b) => C.alloc[b] - C.alloc[a])[0];
    if (C.alloc[k] > CY.base) C.alloc[k]--; else break;
  }
}
function cyRandomize(C) {
  cyPickSpecies(C, (Math.random() * SPECIES.length) | 0);
  C.origin = (Math.random() * ORIGINS.length) | 0;
  C.startLoc = (Math.random() * START_LOCS.length) | 0;
  C.startTime = (Math.random() * START_TIMES.length) | 0;
  C.selfOrigin = (Math.random() * SELF_ORIGINS.length) | 0;
  C.selfQuirks = [SELF_QUIRKS[(Math.random() * SELF_QUIRKS.length) | 0].id];
  C.perception = (Math.random() * PERCEPTIONS.length) | 0;
  C.foodQuirk = Math.random() < 0.75 ? FOOD_QUIRKS[(Math.random() * FOOD_QUIRKS.length) | 0].id : null;
  C.styleQuirk = Math.random() < 0.75 ? STYLE_QUIRKS[(Math.random() * STYLE_QUIRKS.length) | 0].id : null;
  C.luck = (Math.random() * LUCKS.length) | 0;
  C.scenario = (Math.random() * SCENARIOS.length) | 0;
  for (const [k] of CY_STATS) C.alloc[k] = CY.base;
  let rem = cyPoolMax(C);
  while (rem > 0) {
    const k = CY_STATS[(Math.random() * CY_STATS.length) | 0][0];
    if (C.alloc[k] < CY.cap) { C.alloc[k]++; rem--; }
  }
  C.powers = []; C.traits = []; C.ties = []; C.starters = [];
  // Pick 1 Awakened Power + 1 Tie + 2-3 Traits + balance LP with Drawbacks!
  C.powers.push(POWERS[(Math.random() * POWERS.length) | 0].id);
  if (Math.random() < 0.7) C.ties.push(TIES[(Math.random() * TIES.length) | 0].id);
  const shufPerks = [...PERKS].sort(() => Math.random() - 0.5);
  for (const t of shufPerks) {
    if (C.traits.length >= 2) break;
    if (t.no && C.traits.includes(t.no)) continue;
    C.traits.push(t.id);
  }
  const shufDraws = [...DRAWBACKS].sort(() => Math.random() - 0.5);
  for (const d of shufDraws) {
    if (cyLpLeft(C) >= 0) break;
    if (d.no && C.traits.includes(d.no)) continue;
    C.traits.push(d.id);
  }
  while (cyLpLeft(C) < 0 && C.powers.length) C.powers.pop();
  while (cyLpLeft(C) < 0 && C.ties.length) C.ties.pop();
  if (cyLpLeft(C) < 0) C.luck = 1;
  if (cyLpLeft(C) >= 2) {
    const pick = STARTERS.filter(s => cyLpLeft(C) + s.lp >= 0 && !(STARTER_VOW_NO[s.id] && C.traits.includes(STARTER_VOW_NO[s.id])));
    if (pick.length) C.starters.push(pick[(Math.random() * pick.length) | 0].id);
  }
}
function cyStart(C) {
  const sp = SPECIES[C.species], o = ORIGINS[C.origin], sc = SCENARIOS[C.scenario];
  const loc = START_LOCS[C.startLoc || 0] || START_LOCS[0];
  const tm = START_TIMES[C.startTime ?? 1] || START_TIMES[1];
  G.species = sp.id;
  G.origin = o.id;
  G.startLoc = loc.id;
  G.scenario = sc.id;
  G.synergies = activeSynergies(C).map(s => s.id);
  G.stats = cyFinal(C);
  G.money = cyMoney(C);
  G.skill = { serve: 0, cook: 0, carry: 0, drive: 0, fish: 0, sales: 0, coding: 0, finance: 0, medical: 0, golf: 0, ...o.skill };
  if (sp.skill) for (const [sk, v] of Object.entries(sp.skill)) G.skill[sk] = (G.skill[sk] || 0) + v;
  G.certs = [];
  G.quests = {};
  G.goalsDone = {};
  G.statsLog = { bear: 0, ginseng: 0, bluefin: 0, gambleDay: 1 };
  G.buffs = { atk: 0, speed: 0, focus: 0 };
  G.addict = 0;
  if (G.look) {
    G.look.kemoEars = sp.ear;
    G.look.kemoTail = sp.tail;
    G.look.humanEar = sp.ear === 'none';
    G.look.topOverride = false;
    CharRig.saveLook(G.look);
  }
  for (const tid of (C.ties || [])) {
    const t = TIES.find(q => q.id === tid);
    if (t && t.skill) for (const [sk, v] of Object.entries(t.skill)) G.skill[sk] = (G.skill[sk] || 0) + v;
  }
  // Combine powers, traits, companion pet, companion ties, and food/style quirks into G.traits so hasTrait() works uniformly across all modules!
  G.selfAlt = {
    origin: SELF_ORIGINS[C.selfOrigin || 0]?.id || 'alt_wake',
    quirks: [...(C.selfQuirks || [])],
    perception: PERCEPTIONS[C.perception || 0]?.id || 'per_normal',
    food: C.foodQuirk || null,
    style: C.styleQuirk || null,
  };
  G.story = { seen: {}, branch: null };
  G.traits = [...C.traits, ...(C.powers || []), ...(C.ties || []), ...(C.pet ? [C.pet] : []), ...(C.foodQuirk ? [C.foodQuirk] : []), ...(C.styleQuirk ? [C.styleQuirk] : [])];
  G.pet = C.pet || null;
  G.name = (C.name || '').trim() || '나';
  G.staMax = 100 + (sp.id === 'sp_dog' ? 15 : 0) + (hasTrait('pw_zen') ? 30 : 0) - (hasTrait('weak') ? 20 : 0);
  G.sta = G.staMax;
  G.hpMax = hpMaxOf(); G.hp = G.hpMax;
  // Reset bag, gear, cars, stock portfolio & grant chosen kit (starter clothes & shoes are real equippable items!)
  G.bag.slots = Array(BAG_SIZE).fill(null);
  G.equip = { weapon: null, head: null, body: 'hoodie', bottom: 'jeans', shoes: 'sneakers', acc: null };
  G.cars = []; G.car = null; G.port = {}; G.lastSleepAt = -9999; G.lottoDay = { day: 1, n: 0 }; G.quick = [null, null, null, null, null];
  addItem('drink');
  for (const tid of (C.ties || [])) {
    const t = TIES.find(q => q.id === tid);
    if (t && t.items) for (const [id, n] of t.items) addItem(id, n);
  }
  for (const sid of (C.starters || [])) {
    const st = STARTERS.find(q => q.id === sid);
    if (!st) continue;
    if (st.items) for (const [id, n] of st.items) addItem(id, n);
    if (st.car && !G.cars.includes(st.car)) { G.cars.push(st.car); if (!G.car) G.car = st.car; }
    if (st.equipBody) G.equip.body = st.equipBody;
    if (st.equipWpn) {
      if (hasTrait('vow_pacifist') && ['pistol', 'shotgun', 'rifle', 'mg', 'sniper', 'flamethrower'].includes(st.equipWpn)) addItem(st.equipWpn);
      else G.equip.weapon = st.equipWpn;
    }
    if (st.stock && typeof STOCKS !== 'undefined') {
      const [sk, rawQty] = st.stock;
      const qty = sc.id === 'sc_hardcore' ? Math.max(1, Math.ceil(rawQty * 0.5)) : rawQty;
      const sObj = STOCKS.find(q => q.id === sk);
      G.port[sk] = { n: qty, cost: sObj ? sObj.p0 : 72400 };
    }
  }
  // Auto-bind starter weapon / meds / drink into quickslots 1..5 for instant combat readiness!
  if (typeof autoFillQuick === 'function') autoFillQuick();
  G.driving = false; G.day = 1; G.minutes = tm.mins;
  delete G.poach; delete G.herbs; delete G.relax;
  goArea(loc.area, loc.x); player.y = 612; player.face = 1;
  if (typeof Combat !== 'undefined') Combat.resetArea(loc.area, G.minutes, true);
  G.ui = null;
  const synNames = activeSynergies(C).map(s => s.name);
  say(`${G.name === '나' ? '' : G.name + ', '}${loc.name} 도착! [${sc.name}]${synNames.length ? ` · 시너지: ${synNames.join(', ')}` : ''}`, 5.5);
  triggerArrivalStory();
}

// ---- Slice-of-life CYOA Self-Alteration Story Engine ----
const STORY_BRANCH_TITLES = {
  past: '두 세계의 경계인',
  new:  '초아동에 스며든 삶',
  both: '새로운 나를 받아들인 자',
};

function triggerArrivalStory() {
  const sa = G.selfAlt || {};
  const sp = SPECIES.find(s => s.id === G.species) || SPECIES[0];
  const loc = START_LOCS.find(l => l.id === G.startLoc) || START_LOCS[0];
  const isKemo = sp.ear !== 'none';
  const lines = [];
  if (sa.origin === 'alt_retro') {
    lines.push('주머니 속 신분증과 방 안의 물건들까지, 마치 원래부터 내가 이곳에 살았던 것처럼 자연스럽게 놓여 있다.');
  } else if (sa.origin === 'alt_choice') {
    lines.push('스스로 고른 선택지 그대로, 낯선 하늘 아래 새로운 몸으로 초아동에 첫발을 내디뎠다.');
  } else if (sa.origin === 'alt_gradual') {
    lines.push('며칠에 걸쳐 천천히 바뀌어 온 목소리와 감각이 이제는 꽤 선명하다. 어제의 나보다 오늘의 내가 훨씬 자연스럽다.');
  } else {
    lines.push('눈을 떠 보니 끝없는 하늘 아래, 생전 처음 보는 거울 속 얼굴이 나를 마주 보고 있었다.');
  }
  if (isKemo) {
    lines.push(`거울을 슬쩍 확인하자 머리 위의 ${sp.name} 귀가 감정에 맞춰 쫑긋 움직인다. 숨을 고르자 꼬리 끝까지 낯선 감각이 전해진다.`);
  } else if ((sa.quirks || []).includes('q_flutter')) {
    lines.push('옷매무새를 만지며 거울 속 새 모습을 바라보니, 아직은 어색하면서도 묘하게 가슴이 두근거린다.');
  } else if ((sa.quirks || []).includes('q_blend')) {
    lines.push('손끝을 펴고 가볍게 숨을 내쉬어 본다. 놀라울 만큼 위화감 없이 이 몸이 내 것처럼 익숙하게 움직인다.');
  } else {
    lines.push('이전 일상과 닮았으면서도 어딘가 다른 공기. 창밖으로 초아동의 생활 소음이 잔잔하게 들려온다.');
  }
  const styleNote = sa.style === 'style_fem' ? ' 언젠가 백화점에 들러 마음에 드는 치마나 원피스도 한 벌 골라 보고 싶다.'
    : sa.style === 'style_neat' ? ' 먼저 단정한 셔츠부터 챙겨 입고 반듯하게 첫날을 시작해 보자.'
    : sa.style === 'style_casual' ? ' 편한 운동화 끈을 단단히 묶고 가볍게 동네부터 둘러보자.' : '';
  lines.push(`${loc.name}에서 시작하는 두 번째 삶.${styleNote} 오늘 하루는 어떤 이야기가 기다리고 있을까.`);
  G.story = G.story || { seen: {}, branch: null };
  G.story.seen.arrival = true;
  dialog(`${G.name} · 초아동 첫날`, lines);
}

function storyTick() {
  if (typeof G === 'undefined' || !G.selfAlt || G.ui || G.fade || G.driving || G.transit || G.prison) return;
  if (AREA && (AREA.id === 'deepsea' || AREA.id === 'ringarena' || AREA.id === 'prison')) return;
  const st = G.story || (G.story = { seen: {}, branch: null });
  const sa = G.selfAlt;
  const h = (G.minutes / 60) % 24;
  const sp = SPECIES.find(s => s.id === G.species) || SPECIES[0];

  // Episode 1: First evening/night reflection (Day 1 night >= 20:00, or Day 2)
  if (!st.seen.ep1 && ((G.day === 1 && h >= 20) || G.day >= 2)) {
    st.seen.ep1 = true;
    const q = sa.quirks || [];
    const mid = q.includes('q_sensitive')
      ? '가로등 불빛이 하나둘 켜지는 골목을 보고 있자니, 예전에는 그냥 지나쳤을 풍경에도 묘하게 마음이 뭉클해진다.'
      : q.includes('q_echo')
      ? '무심코 예전 버릇대로 움직였다가, 이내 지금의 가벼운 보폭을 깨닫고 피식 웃음이 났다.'
      : q.includes('q_flutter')
      ? '쇼윈도에 비친 내 실루엣을 볼 때마다 아직 살짝 놀라지만, 나쁘지 않은 기분이다.'
      : '하루 종일 걸어 다녔더니 몸이 조금 나른하다. 그래도 이 새로운 일상이 생각보다 금방 손에 익는다.';
    dialog('일상 기록 · 첫날의 밤', [
      '초아동에서 보낸 첫날이 서서히 저물어 간다.',
      mid,
      '내일은 또 어떤 사람을 만나고 어떤 일을 하게 될까. 천천히 나만의 자리를 만들어 가자.',
    ]);
    return;
  }

  // Episode 2: Day 3 neighborhood perception episode (outdoor town/beach/farm)
  if (!st.seen.ep3 && G.day >= 3 && !G.inside && ['town', 'beach', 'farm'].includes(AREA.id)) {
    st.seen.ep3 = true;
    const lines = sa.perception === 'per_charm'
      ? ['길을 걷는데 맞은편 가게 주인이 환하게 웃으며 인사를 건넨다. "어머, 새로 이사 오신 분이죠? 여기 자주 놀러 와요!"', '초아동 사람들은 유독 나에게 호의적이다. 덕분에 낯선 동네에서도 금세 마음이 놓인다.']
      : sa.perception === 'per_familiar'
      ? ['지나가던 동네 주민이 자연스럽게 고개를 끄덕이며 인사한다. 마치 몇 년 전부터 초아동에 살던 단골을 대하듯 편안한 눈빛이다.', '원래 내 자리였던 것처럼 이 동네에 스며들어 있다는 사실이 새삼 신기하다.']
      : ['아침부터 분주하게 오가는 초아동 사람들 사이로 자연스럽게 발걸음을 맞춘다.', '누구도 나를 낯설게 쳐다보지 않는다. 그 평범한 일상감이 오히려 가장 큰 안도감을 준다.'];
    dialog('일상 기록 · 초아동의 시선', lines);
    return;
  }

  // Episode 3: Day 7 one-week mirror self-awareness episode
  if (!st.seen.ep7 && G.day >= 7) {
    st.seen.ep7 = true;
    const kemoLine = sp.ear !== 'none'
      ? `이제는 ${sp.name} 귀가 바람에 흔들리는 감각도, 기분이 좋을 때 꼬리가 살짝 들리는 것도 아주 자연스럽다.`
      : '이제는 아침에 거울을 봐도 깜짝 놀라지 않는다. 표정도, 말투도 어느새 지금의 나답게 자리 잡았다.';
    dialog('일상 기록 · 일주일의 변화', [
      '초아동에 온 지도 벌써 일주일이 지났다.',
      kemoLine,
      '스스로를 조금씩 가꾸고 하루를 채워 나가는 동안, 낯설었던 이 몸과 삶이 점점 내 이야기가 되어 가고 있다.',
    ]);
    return;
  }

  // Episode 4: Day 14 interactive CYOA Identity Branch!
  if (!st.seen.ep14 && G.day >= 14) {
    st.seen.ep14 = true;
    choose('일상 기록 · 14일차, 지금의 나를 마주하며', [
      {
        label: '이전 세상의 나를 잊지 않고 간직한다',
        sub: '칭호 [두 세계의 경계인] · 이전 기억을 나침반 삼아 살아간다 (스트레스 -15)',
        price: 0,
        run: () => {
          st.branch = 'past'; addStress(-15);
          dialog('마음의 다짐', ['비록 몸도 세상도 달라졌지만, 이전의 내가 쌓아 온 기억과 기준은 그대로 남아 있다.', '두 세계를 모두 아는 나만의 시선으로 초아동을 끝까지 살아내 보자. (칭호 「두 세계의 경계인」)']);
        },
      },
      {
        label: '이제는 초아동의 내가 진짜 나다',
        sub: '칭호 [초아동에 스며든 삶] · 새로운 몸과 일상을 온전히 받아들인다 (스트레스 -15)',
        price: 0,
        run: () => {
          st.branch = 'new'; addStress(-15);
          dialog('마음의 다짐', ['예전의 기억은 아득한 꿈처럼 흘려보내도 괜찮을 것 같다.', '지금 거울 앞에 서 있는 이 모습, 초아동에서 숨 쉬는 오늘이 진짜 나의 삶이다. (칭호 「초아동에 스며든 삶」)']);
        },
      },
      {
        label: '예전도 지금도 모두 나의 일부다',
        sub: '칭호 [새로운 나를 받아들인 자] · 과거와 현재를 자연스럽게 이어 간다 (스트레스 -15)',
        price: 0,
        run: () => {
          st.branch = 'both'; addStress(-15);
          dialog('마음의 다짐', ['억지로 잊을 필요도, 예전에만 매달릴 필요도 없다.', '어제의 나와 오늘의 새 몸이 만나 지금의 내가 된 거니까. 한결 가벼운 마음으로 걸음을 옮겼다. (칭호 「새로운 나를 받아들인 자」)']);
        },
      },
    ], { noCancel: true });
  }
}

function selfAltReaction(kind, itemId) {
  if (typeof G === 'undefined' || !G.selfAlt) return '';
  const sa = G.selfAlt;
  const q = sa.quirks || [];
  if (kind === 'salon') {
    if (q.includes('q_flutter')) return ' 거울 속 바뀐 머리가 낯설면서도 묘하게 설렌다.';
    if (q.includes('q_sensitive')) return ' 분위기까지 달라진 것 같아 기분이 산뜻하다.';
    return ' 새 헤어스타일이 이 몸에 꽤 잘 어울린다.';
  }
  if (kind === 'equip') {
    if (sa.style === 'style_fem' && ['dress', 'skirt', 'cardigan'].includes(itemId)) return ' (페미닌 취향 일치! 기분이 화사해진다)';
    if (sa.style === 'style_neat' && ['shirt', 'jacket', 'slacks', 'loafers'].includes(itemId)) return ' (오피스·포멀 취향 일치! 집중력이 또렷해진다)';
    if (sa.style === 'style_casual' && ['hoodie', 'tshirt', 'sweater', 'jeans', 'shorts', 'sneakers', 'runshoes'].includes(itemId)) return ' (캐주얼 취향 일치! 발걸음이 한결 가볍다)';
    if (q.includes('q_flutter') && ['dress', 'skirt', 'cardigan', 'shirt', 'jacket'].includes(itemId)) return ' 거울에 비친 새 옷차림에 살짝 두근거렸다.';
  }
  return '';
}

// ---- save codes ----
const SAVE_KEY = 'lifegame_last_code';
const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
const pipeBytes = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
function snapshot() {
  const skip = new Set(['ui', 'fade', 'action', 'msg', 'seg', 'segT', 'cam']);
  const snapG = {};
  for (const [k, v] of Object.entries(G)) if (!skip.has(k)) snapG[k] = v;
  return { v: 1, area: AREA.id, player: { x: player.x, y: player.y, face: player.face }, G: JSON.parse(JSON.stringify(snapG)) };
}
async function encodeSave() {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot()));
  const code = typeof CompressionStream !== 'undefined' ? 'LG1:' + b64u(await pipeBytes(bytes, new CompressionStream('deflate-raw'))) : 'LG0:' + b64u(bytes);
  try { localStorage.setItem(SAVE_KEY, code); } catch (_) {}
  return code;
}
async function decodeSave(code) {
  const m = /^(LG[01]):([A-Za-z0-9_-]+)$/.exec((code || '').replace(/\s+/g, ''));
  if (!m) throw new Error('저장 코드 형식이 맞지 않습니다');
  let data;
  try { let bytes = unb64u(m[2]); if (m[1] === 'LG1') bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw')); data = JSON.parse(new TextDecoder().decode(bytes)); }
  catch (_) { throw new Error('코드가 깨졌거나 일부 잘렸습니다'); }
  if (!data || data.v !== 1 || !AREAS[data.area]) throw new Error('알 수 없는 저장 버전입니다');
  return data;
}
function applySave(data) {
  setArea(data.area);
  delete G.poach; delete G.herbs; delete G.relax; delete G.lastDmgCause;
  delete G.rested; delete G.mealCalmDay; delete G.studyDay; delete G.gymDay; delete G.restDay;
  delete G.dailyCap; delete G.finXpDay; delete G.bmTrauma; delete G.bmDocDay; delete G.casinoDay;
  delete G.homeDaily; delete G.buffs; delete G.upgrades; delete G.foundMarket;
  Object.assign(G, data.G); Object.assign(player, data.player, { run: false, moving: false, actAnim: null, after: null });
  if (G.street && typeof G.street.cam !== 'number') G.street.cam = camFor(G.street.x || 0);
  G.ui = null; G.fade = null; G.action = null; G.msg = { text: '', until: 0 }; G.seg = null; G.cam = camFor(player.x);
  if (G.look) CharRig.saveLook(G.look);
  if (typeof markOwned === 'function') markOwned();
  if (typeof Combat !== 'undefined') Combat.resetArea(data.area, G.minutes, true);
}
async function loadCode(code, done) {
  try { const d = await decodeSave(code); applySave(d); try { localStorage.setItem(SAVE_KEY, code.replace(/\s+/g, '')); } catch (_) {} say(`불러오기 완료 · ${G.day}일차 ${clockStr(G.minutes)}`, 4); done && done(true); }
  catch (e) { done && done(false, e.message); }
}
const lastCode = () => { try { return localStorage.getItem(SAVE_KEY) || ''; } catch (_) { return ''; } };

// ---- DOM fields over the canvas ----
const DOMF = {};
let domFrame = 0;
function domField(kind, x, y, w, h) {
  let el = DOMF[kind];
  if (!el) {
    el = document.createElement(kind === 'name' ? 'input' : 'textarea'); DOMF[kind] = el;
    Object.assign(el.style, { position: 'absolute', zIndex: 5, background: '#181e2c', color: '#f3f6fc', border: '1px solid rgba(255,255,255,0.22)', borderRadius: '10px', padding: '5px 10px', outline: 'none', resize: 'none', boxSizing: 'border-box', fontWeight: '500', fontFamily: kind === 'name' ? 'inherit' : 'monospace' });
    if (kind === 'name') { el.maxLength = 8; el.placeholder = '이름 (비우면 "나")'; } else el.spellcheck = false;
    (document.getElementById('game-stage') || document.body).appendChild(el);
  }
  const cvEl = document.getElementById('game'), stEl = document.getElementById('game-stage');
  const r = cvEl.getBoundingClientRect(), sr = stEl ? stEl.getBoundingClientRect() : { left: 0, top: 0 };
  const xf = (typeof UI_XFORM !== 'undefined' && UI_XFORM && UI_XFORM.sc > 0) ? UI_XFORM : { sc: r.width / W, tx: 0, ty: 0 };
  const k = xf.sc;
  Object.assign(el.style, { display: 'block', left: (r.left - sr.left) + xf.tx + x * k + 'px', top: (r.top - sr.top) + xf.ty + y * k + 'px', width: w * k + 'px', height: h * k + 'px', fontSize: (kind === 'name' ? 14 : 11) * k + 'px' });
  el._used = domFrame; return el;
}
function domTick() { domFrame++; for (const el of Object.values(DOMF)) if (el._used < domFrame - 1 && el.style.display !== 'none') { el.style.display = 'none'; el.blur(); } }
function copyText(el) { el.select(); try { if (navigator.clipboard) navigator.clipboard.writeText(el.value).catch(() => document.execCommand('copy')); else document.execCommand('copy'); return true; } catch (_) { return false; } }

// ---- shared UI widgets ----
function btn(c, x, y, w, h, label, on, fn, dim) {
  RR(c, x, y, w, h, 12, on ? 'rgba(134,197,255,0.26)' : 'rgba(255,255,255,0.09)');
  c.strokeStyle = on ? 'rgba(165,220,255,0.75)' : 'rgba(255,255,255,0.20)'; c.lineWidth = on ? 1.4 : 1;
  c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 12); c.stroke();
  T(c, label, x + w / 2, y + h / 2 + 0.5, 13.5, dim ? UIC.faint : on ? '#ffffff' : UIC.text, 600);
  if (fn) uiHit(x, y, w, h, fn);
}

// Preload FGKH CYOA card artwork (gracefully falls back to graphic emblem if a file is missing)
const CY_IMGS = {};
const ALL_CY_CARDS = [...SPECIES, ...ORIGINS, ...START_LOCS, ...SELF_ORIGINS, ...SELF_QUIRKS, ...PERCEPTIONS, ...FOOD_QUIRKS, ...STYLE_QUIRKS, ...LUCKS, ...POWERS, ...TRAITS, ...TIES, ...STARTERS, ...SCENARIOS];
const CY_NO_ART = new Set();
for (const o of ALL_CY_CARDS) {
  if (CY_NO_ART.has(o.id)) continue;
  const img = new Image();
  img.src = `assets/cyoa/${o.id}.jpg`;
  CY_IMGS[o.id] = img;
}
// Optional fallback portraits for the 5 companion ties using our verified entity sprites if dedicated card jpg isn't present yet
const TIE_SPRITE_FALLBACK = {
  tie_white: 'assets/entities/npc_white.svg',
  tie_grey: 'assets/entities/npc_grey.svg',
  tie_black: 'assets/entities/npc_black.svg',
  tie_grey_alter: 'assets/entities/npc_grey_alter.svg',
  tie_white_alter: 'assets/entities/npc_white_alter.svg',
};
const TIE_FB_IMGS = {};
for (const [k, src] of Object.entries(TIE_SPRITE_FALLBACK)) {
  const im = new Image(); im.src = src; TIE_FB_IMGS[k] = im;
}

const CY_CENTER_CROP = new Set(['allowance', 'pocket_knife', 'medkit', 'st_scooter', 'st_vest', 'st_pistol', 'st_stocks', 'sc_chill', 'sc_outlaw', 'sc_hardcore']);
function drawCardArt(c, id, x, y, w, h, bg, acc, on = false) {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, [7, 7, 0, 0]); c.clip();
  const baseCol = on ? '#1a273c' : '#151b28';
  const img = CY_IMGS[id];
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const boxAr = w / h, imgAr = iw / ih;
    let sx = 0, sy = 0, sw = iw, sh = ih;
    if (imgAr > boxAr) { sw = ih * boxAr; sx = (iw - sw) * 0.5; }
    else { sh = iw / boxAr; sy = (ih - sh) * (CY_CENTER_CROP.has(id) ? 0.45 : 0.04); }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    const fadeH = Math.min(28, h * 0.30);
    R(c, x, y + h - fadeH, w, fadeH, vg(c, y + h - fadeH, y + h, [[0, rgba(baseCol, 0)], [1, baseCol]]));
    c.restore();
    return;
  }

  // Stylized FGKH-palette atmospheric fallback backdrop
  R(c, x, y, w, h, vg(c, y, y + h, [[0, bg], [1, '#11172a']]));
  const cx = x + w / 2, cy = y + h / 2;
  const rg = c.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.58);
  rg.addColorStop(0, rgba(acc, 0.28)); rg.addColorStop(1, rgba(acc, 0));
  R(c, x, y, w, h, rg);
  // Subtle diagonal FGKH light slash
  PG(c, [x + w * 0.55, y, x + w, y, x + w * 0.72, y + h, x + w * 0.28, y + h], rgba(acc, 0.09));

  // If companion tie fallback sprite exists, render clean upper-body portrait!
  const fb = TIE_FB_IMGS[id];
  if (fb && fb.complete && fb.naturalWidth > 0) {
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    const isLying = id === 'tie_white_alter';
    if (isLying) {
      const tw = w * 0.88, th = tw * fb.naturalHeight / fb.naturalWidth;
      c.drawImage(fb, x + (w - tw) / 2, y + h - th + 6, tw, th);
    } else {
      const th = h * 1.95, tw = th * fb.naturalWidth / fb.naturalHeight;
      c.drawImage(fb, cx - tw / 2, y + 6, tw, th);
    }
    const fadeH = Math.min(28, h * 0.32);
    R(c, x, y + h - fadeH, w, fadeH, vg(c, y + h - fadeH, y + h, [[0, rgba(baseCol, 0)], [1, baseCol]]));
    c.restore();
    return;
  }

  // Minimal clean graphic emblem fallback
  c.strokeStyle = rgba(acc, 0.45); c.lineWidth = 1.6;
  c.beginPath(); c.arc(cx, cy, 22, 0, Math.PI * 2); c.stroke();
  PG(c, [cx, cy - 16, cx + 10, cy, cx, cy + 16, cx - 10, cy], rgba(acc, 0.85));
  const fadeH = Math.min(26, h * 0.28);
  R(c, x, y + h - fadeH, w, fadeH, vg(c, y + h - fadeH, y + h, [[0, rgba(baseCol, 0)], [1, baseCol]]));
  c.restore();
}

// ---- title ----
function openTitle() { openUI('title', { sel: 0 }); }
function titleOpts() {
  const o = [['새로 시작', () => openUI('prologue', { t0: now })]];
  if (lastCode()) o.push(['이어하기', () => loadCode(lastCode(), ok => { if (!ok) flashUI('저장 코드가 깨져 있습니다.'); })]);
  o.push(['코드로 불러오기', () => { G.ui.load = true; }]);
  o.push(['그래픽 · 성능 설정', () => openUI('menu', { tab: 6, sel: 0, col: 0, row: 0, returnTitle: true })]);
  return o;
}
const flashUI = s => { if (G.ui) { G.ui.flash = s; G.ui.flashT = now; } };
function drawTitle(c, U) {
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) {
    c.fillStyle = 'rgba(4,6,20,0.55)'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, W * 0.6, 0); g.addColorStop(0, 'rgba(4,6,20,0.85)'); g.addColorStop(1, 'rgba(4,6,20,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  T(c, 'LIFEGAME', 96, 220, 58, '#f5f3ed', 900, 'left'); R(c, 98, 252, 260, 3, UIC.accent);
  T(c, '초아동에서 시작하는 인생', 98, 282, 17, '#d4d0c5', 600, 'left');
  if (U.load) {
    T(c, '저장 코드를 붙여 넣어 주세요', 98, 352, 14, '#f5f3ed', 700, 'left');
    const el = domField('code', 98, 368, 460, 120);
    btn(c, 98, 500, 140, 40, '불러오기', true, () => loadCode(el.value, (ok, why) => { if (!ok) flashUI(`불러오기 실패: ${why}`); else el.value = ''; }));
    btn(c, 250, 500, 100, 40, '돌아가기', false, () => { U.load = false; });
  } else titleOpts().forEach(([label], i) => { const y = 352 + i * 52; btn(c, 98, y, 260, 42, label, i === U.sel, () => { U.sel = i; titleOpts()[i][1](); }); });
  if (now - U.flashT < 2.5) T(c, U.flash, 98, 572, 13, UIC.bad, 600, 'left');
  if (!U.load) hintRow(c, W - 40, H - 40, [[key('pick'), '고르기'], [key('act'), '결정']]);
}

// ---- prologue ----
function drawPrologue(c, U) {
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) {
    c.fillStyle = 'rgba(4,6,20,0.88)'; c.fillRect(0, 0, W, H);
  }
  const n = U.all ? PROLOGUE.length : Math.min(PROLOGUE.length, Math.floor((now - U.t0) / 1.35) + 1);
  PROLOGUE.slice(0, n).forEach((s, i) => {
    const a = clamp((now - U.t0 - i * 1.35) / 0.75, 0, 1);
    c.save(); c.globalAlpha = U.all ? 1 : a;
    T(c, s, W / 2, 230 + i * 46, 21, i === PROLOGUE.length - 1 ? UIC.accent : '#e8ecf6', 500);
    c.restore();
  });
  const actLbl = n >= PROLOGUE.length || U.all ? '인생 설계 시작' : '넘기기';
  uiHit(0, 0, W, H, I => { I.act = true; });
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) {
    hintRowHit(c, W - 40, H - 40, [[key('act'), actLbl]], { [actLbl]: I => { I.act = true; } });
  }
}

// ---- ICCPLUS 10-Section Scrollable CYOA ----
const CY_TOP_H = 54, CY_BOT_H = 66, CY_VIEW_H = H - CY_TOP_H - CY_BOT_H;
const CY_SEC_META = [
  { id: 'look',     label: '외형', y: 96   },
  { id: 'origin',   label: '출신', y: 1094 },
  { id: 'start',    label: '시작', y: 1674 },
  { id: 'alter',    label: '개변', y: 2236 },
  { id: 'stats',    label: '능력', y: 3506 },
  { id: 'powers',   label: '재능', y: 3924 },
  { id: 'perks',    label: '장점', y: 4510 },
  { id: 'draws',    label: '약점', y: 5290 },
  { id: 'ties',     label: '지인', y: 6084 },
  { id: 'starters', label: '장비', y: 6866 },
  { id: 'scenario', label: '목표', y: 7406 },
];
const CY_TOTAL_H = 8050;
const CY_MAX_SCROLL = Math.max(0, CY_TOTAL_H - CY_VIEW_H);

function cyHitScrolled(x, y, w, h, fn) {
  const y0 = Math.max(CY_TOP_H, y), y1 = Math.min(H - CY_BOT_H, y + h);
  if (y1 <= y0) return;
  uiHit(x, y0, w, y1 - y0, fn);
}

function drawSectionBanner(c, x, y, w, num, title, sub, acc = '#7ab0e0') {
  RR(c, x, y, w, 42, 8, '#191f2b');
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, 41, 8); c.stroke();
  RR(c, x + 10, y + 10, 3, 22, 1.5, acc);
  T(c, `${num}`, x + 22, y + 21.5, 12.5, acc, 700, 'left');
  T(c, title, x + 50, y + 21.5, 15.5, '#e8edf5', 700, 'left');
  T(c, sub, x + w - 16, y + 21.5, 11.5, '#8e99ac', 500, 'right');
}

function drawIccCard(c, x, y, w, h, o, on, locked, fn, artH = 114) {
  if (y + h < CY_TOP_H - 10 || y > H - CY_BOT_H + 10) return;
  const hov = Input.mouse.on && Input.mouse.x >= x && Input.mouse.x <= x + w && Input.mouse.y >= Math.max(CY_TOP_H, y) && Input.mouse.y <= Math.min(H - CY_BOT_H, y + h);
  // Calm matte dark-slate card (easy on the eyes, zero glaring specular glare)
  RR(c, x, y, w, h, 9, on ? '#202a3b' : hov && !locked ? '#1e2534' : '#191f2c');
  drawCardArt(c, o.id, x + 1, y + 1, w - 2, artH, o.bg || '#1a2030', o.acc || '#7ab0e0', on);
  c.save();
  c.strokeStyle = on ? '#7ab0e0' : hov && !locked ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)';
  c.lineWidth = on ? 1.6 : 1;
  c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 9); c.stroke();
  c.restore();

  if (o.lp) {
    const gain = o.lp > 0;
    const badge = gain ? `+${o.lp} P` : `${o.lp} P`;
    const bw = textW(c, badge, 11, 700) + 14;
    RR(c, x + w - bw - 8, y + 8, bw, 20, 6, gain ? 'rgba(28,88,62,0.92)' : 'rgba(18,22,30,0.86)');
    T(c, badge, x + w - bw / 2 - 8, y + 18.5, 11, gain ? '#9de6c0' : '#d6deea', 700);
  }
  if (on) {
    RR(c, x + 8, y + 8, 22, 20, 6, '#7ab0e0');
    T(c, '✓', x + 19, y + 18.5, 11.5, '#121822', 900);
  }

  const ty = y + artH + 15;
  T(c, o.name, x + 12, ty, 13.5, locked ? '#606a7c' : on ? '#eef5ff' : '#e4e9f2', 700, 'left');
  if (o.fx && o.fx.length) {
    o.fx.forEach((f, i) => {
      T(c, f, x + 12, ty + 18 + i * 14.5, 11, locked ? '#586274' : (o.lp > 0 ? '#7ccca4' : '#8cb8de'), 600, 'left');
    });
  }
  const descY = ty + 18 + (o.fx ? o.fx.length * 14.5 : 0) + 5;
  if (o.desc) wrapText(c, o.desc, x + 12, descY, w - 24, 10.5, 14, locked ? '#566072' : '#9aa5b8');
  if (locked) RR(c, x, y, w, h, 9, 'rgba(14,18,26,0.55)');
  if (fn) cyHitScrolled(x, y, w, h, fn);
}

function drawCyoa(c, U) {
  const C = U.C;
  if (U.scroll == null) { U.scroll = 0; U.targetScroll = 0; }
  U.targetScroll = clamp(U.targetScroll ?? U.scroll, 0, CY_MAX_SCROLL);
  U.scroll += (U.targetScroll - U.scroll) * 0.30;
  if (Math.abs(U.targetScroll - U.scroll) < 0.5) U.scroll = U.targetScroll;
  const sc = Math.round(U.scroll);

  // Calm solid matte dark-slate backdrop for comfortable long reading (no busy glare)
  if (!(typeof TouchUI !== 'undefined' && TouchUI.isActive && TouchUI.isActive())) R(c, 0, 0, W, H, '#12161f');
  const X = 42, MW = W - 96;

  // ---- SCROLLABLE CONTENT AREA ----
  c.save();
  c.beginPath(); c.rect(0, CY_TOP_H, W, CY_VIEW_H); c.clip();

  // 0. Calm Matte Hero Header
  const hy = CY_TOP_H + 14 - sc;
  if (hy + 76 > CY_TOP_H && hy < H - CY_BOT_H) {
    RR(c, X, hy, MW, 68, 9, '#191f2b');
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1; c.beginPath(); c.roundRect(X + 0.5, hy + 0.5, MW - 1, 67, 9); c.stroke();
    T(c, 'LIFEGAME · 초아동 생활 설정', X + MW / 2, hy + 25, 19, '#edf1f8', 700);
    T(c, '외형과 종족, 출신, 능력치, 재능, 습관, 지인, 소지품까지 조합해 초아동에서의 첫날을 정합니다.', X + MW / 2, hy + 48, 12, '#8e99ac', 500);
  }

  // 1. SECTION 01: 외형 & 종족 (6종 — 3x2 grid)
  const y1 = CY_TOP_H + 96 - sc;
  if (y1 + 980 > CY_TOP_H && y1 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y1, MW, '01', '외형 커스텀 & 종족', '종족을 고르면 귀·꼬리와 기본 능력치·기술 보정이 즉시 반영됩니다 (복장은 게임 내 백화점 구매)');
    RR(c, X, y1 + 52, MW, 384, 9, '#181e2a');
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1; c.beginPath(); c.roundRect(X + 0.5, y1 + 52.5, MW - 1, 383, 9); c.stroke();
    const hitsBefore = typeof HITS !== 'undefined' ? HITS.length : 0;
    drawLookTab(c, G, U, X + 14, y1 + 62, MW - 28, 364, now);
    if (typeof HITS !== 'undefined') {
      for (let i = hitsBefore; i < HITS.length; i++) {
        const h = HITS[i];
        const ny0 = Math.max(CY_TOP_H, h.y), ny1 = Math.min(H - CY_BOT_H, h.y + h.h);
        if (ny1 <= ny0) { h.w = 0; h.h = 0; } else { h.y = ny0; h.h = ny1 - ny0; }
      }
    }
    T(c, '종족 6종 (필수 1택 · 능력치 + 기술 숙련 보정)', X + 6, y1 + 452, 12, UIC.accent, 700, 'left');
    const gap = 14, cw = (MW - gap * 2) / 3, ch = 246;
    SPECIES.forEach((sp, i) => {
      const cx = X + (i % 3) * (cw + gap), cy = y1 + 466 + Math.floor(i / 3) * (ch + gap);
      drawIccCard(c, cx, cy, cw, ch, sp, C.species === i, false, () => cyPickSpecies(C, i), 132);
    });
  }

  // 2. SECTION 02: 출신 배경 (8 cards in 4x2 grid)
  const y2 = CY_TOP_H + 1094 - sc;
  if (y2 + 560 > CY_TOP_H && y2 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y2, MW, '02', '출신 배경', '필수 1개 선택 · 시작 자금, 기초 숙련도, 특수 보너스가 달라집니다');
    const gap = 12, cw = (MW - gap * 3) / 4, ch = 244;
    ORIGINS.forEach((o, i) => {
      const cx = X + (i % 4) * (cw + gap), cy = y2 + 54 + Math.floor(i / 4) * (ch + gap);
      drawIccCard(c, cx, cy, cw, ch, o, C.origin === i, false, () => { C.origin = i; }, 116);
    });
  }

  // 3. SECTION 03: 시작 거점 & 시간대 (6 Locations in 3x2 grid + 3 Time Slots)
  const y3s = CY_TOP_H + 1674 - sc;
  if (y3s + 545 > CY_TOP_H && y3s < H - CY_BOT_H) {
    drawSectionBanner(c, X, y3s, MW, '03', '시작 거점 & 도착 시간대', '도심 원룸부터 시골 빈집·매봉산 움막·하수구 아지트까지 출발지와 방세가 달라집니다', '#78c4d8');
    // Time-of-day selector strip
    const tGap = 12, tw = (MW - tGap * 2) / 3;
    START_TIMES.forEach((tm, i) => {
      const tx0 = X + i * (tw + tGap), ty0 = y3s + 52, on = (C.startTime ?? 1) === i;
      RR(c, tx0, ty0, tw, 38, 8, on ? '#223348' : '#191f2c');
      c.strokeStyle = on ? '#7ab0e0' : 'rgba(255,255,255,0.08)'; c.lineWidth = on ? 1.4 : 1;
      c.beginPath(); c.roundRect(tx0 + 0.5, ty0 + 0.5, tw - 1, 37, 8); c.stroke();
      T(c, `${on ? '✓ ' : ''}${tm.label}`, tx0 + 14, ty0 + 19.5, 13, on ? '#eef5ff' : '#cfd7e4', 700, 'left');
      T(c, tm.sub, tx0 + tw - 14, ty0 + 19.5, 11, on ? '#8cbce6' : '#8e99ac', 500, 'right');
      cyHitScrolled(tx0, ty0, tw, 38, () => { C.startTime = i; });
    });
    const gap = 12, cw = (MW - gap * 2) / 3, ch = 210;
    START_LOCS.forEach((loc, i) => {
      const cx = X + (i % 3) * (cw + gap), cy = y3s + 102 + Math.floor(i / 3) * (ch + gap);
      drawIccCard(c, cx, cy, cw, ch, loc, (C.startLoc || 0) === i, false, () => { C.startLoc = i; }, 94);
    });
  }

  // 4. SECTION 04: 자기 개변 · 감각 · 식성 · 복장 취향 (Be the Girl 스타일 일상 개변!)
  const yAlt = CY_TOP_H + 2236 - sc;
  if (yAlt + 1260 > CY_TOP_H && yAlt < H - CY_BOT_H) {
    drawSectionBanner(c, X, yAlt, MW, '04', '자기 개변 · 일상 감각 · 식성 · 복장', '변화의 계기와 내면 감각(스토리 연동), 식성 제약/보너스, 복장 스타일 취향을 설정합니다', '#e6a4c4');
    const gap = 12;
    // Row A: 변화의 계기 (4x1)
    T(c, '변화의 계기 (필수 1택 · 0P · 오프닝 & 일상 스토리 분기)', X + 6, yAlt + 54, 12, '#94c2ee', 700, 'left');
    const w4 = (MW - gap * 3) / 4;
    SELF_ORIGINS.forEach((o, i) => {
      drawIccCard(c, X + i * (w4 + gap), yAlt + 68, w4, 210, o, (C.selfOrigin || 0) === i, false, () => { C.selfOrigin = i; }, 96);
    });
    // Row B: 내면 · 감각 개변 (4x1, max 2)
    T(c, '내면 · 감각 개변 (자유 선택 최대 2택 · 0P · 거울/일상 독백 연동)', X + 6, yAlt + 294, 12, '#ee9cb8', 700, 'left');
    SELF_QUIRKS.forEach((q, i) => {
      const on = (C.selfQuirks || []).includes(q.id);
      const locked = !on && (C.selfQuirks || []).length >= 2;
      drawIccCard(c, X + i * (w4 + gap), yAlt + 308, w4, 210, q, on, locked, () => cyToggleList(C, 'selfQuirks', q.id, 2, '내면 감각 개변'), 96);
    });
    // Row C: 주변 인식 개변 (3x1)
    T(c, '주변 인식 개변 (필수 1택 · 0P · 초아동 이웃들의 반응 분기)', X + 6, yAlt + 534, 12, '#d4be78', 700, 'left');
    const w3 = (MW - gap * 2) / 3;
    PERCEPTIONS.forEach((p, i) => {
      drawIccCard(c, X + i * (w3 + gap), yAlt + 548, w3, 204, p, (C.perception || 0) === i, false, () => { C.perception = i; }, 94);
    });
    // Row D: 식성 · 음식 개변 (4x1, max 1)
    T(c, '식성 · 음식 개변 (최대 1택 · 음식 계열 보너스 또는 식단 제약 +2P)', X + 6, yAlt + 768, 12, '#f0a4bc', 700, 'left');
    FOOD_QUIRKS.forEach((f, i) => {
      const on = C.foodQuirk === f.id;
      drawIccCard(c, X + i * (w4 + gap), yAlt + 782, w4, 218, f, on, false, () => { C.foodQuirk = on ? null : f.id; }, 98);
    });
    // Row E: 복장 취향 · 스타일 개변 (3x1, max 1)
    T(c, '복장 취향 · 스타일 개변 (최대 1택 · 0P · 어울리는 의상 착용 시 전용 보너스)', X + 6, yAlt + 1016, 12, '#8eb8e8', 700, 'left');
    STYLE_QUIRKS.forEach((s, i) => {
      const on = C.styleQuirk === s.id;
      drawIccCard(c, X + i * (w3 + gap), yAlt + 1030, w3, 214, s, on, false, () => { C.styleQuirk = on ? null : s.id; }, 96);
    });
  }

  // 5. SECTION 05: 능력치 배분 + 타고난 운
  const y3 = CY_TOP_H + 3506 - sc;
  if (y3 + 404 > CY_TOP_H && y3 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y3, MW, '05', '능력치 & 타고난 운', `기본 ${CY.base} + 배분 포인트 ${cyPoolMax(C)} (출신·종족 보너스 전 최대 ${CY.cap}) · 운은 시작 시 고정`);
    const leftW = 664, rightX = X + leftW + 18, rightW = MW - leftW - 18;
    RR(c, X, y3 + 54, leftW, 338, 9, '#191f2c');
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; c.beginPath(); c.roundRect(X + 0.5, y3 + 54.5, leftW - 1, 337, 9); c.stroke();
    const fin = cyFinal(C);
    CY_STATS.forEach(([k, name, use], i) => {
      const ry = y3 + 74 + i * 58, v = C.alloc[k], b = fin[k] - v;
      T(c, name, X + 18, ry + 11, 15, '#ffffff', 700, 'left');
      T(c, use, X + 18, ry + 30, 11, UIC.dim, 500, 'left');
      const bx = X + 216;
      RR(c, bx, ry + 2, 34, 34, 10, v > 1 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)');
      T(c, '−', bx + 17, ry + 19.5, 16, v > 1 ? '#ffffff' : UIC.faint, 700);
      cyHitScrolled(bx, ry + 2, 34, 34, () => cyAdj(C, k, -1));
      T(c, String(fin[k]), bx + 62, ry + 19.5, 19, b > 0 ? UIC.accent : b < 0 ? UIC.bad : '#ffffff', 700);
      const canPlus = v < CY.cap && cyPoolLeft(C) > 0;
      RR(c, bx + 90, ry + 2, 34, 34, 10, canPlus ? 'rgba(134,197,255,0.28)' : 'rgba(255,255,255,0.05)');
      T(c, '+', bx + 107, ry + 19.5, 16, canPlus ? '#ffffff' : UIC.faint, 700);
      cyHitScrolled(bx + 90, ry + 2, 34, 34, () => cyAdj(C, k, 1));
      for (let s = 0; s < 12; s++) {
        const col = s < v ? 'rgba(255,255,255,0.68)' : s < v + Math.max(0, b) ? UIC.accent : 'rgba(255,255,255,0.12)';
        RR(c, bx + 140 + s * 20, ry + 12, 16, 14, 4, col);
      }
      if (b) T(c, `${b > 0 ? '+' : ''}${b}`, bx + 388, ry + 19.5, 12, b > 0 ? UIC.accent : UIC.bad, 700, 'left');
    });
    const pl = cyPoolLeft(C);
    T(c, pl > 0 ? `남은 능력치 포인트: ${pl}` : pl < 0 ? `초과: ${-pl}` : '능력치 배분 완료!', X + leftW - 18, y3 + 374, 12, pl > 0 ? UIC.accent : pl < 0 ? UIC.bad : UIC.good, 700, 'right');

    const lg = 10, lcw = (rightW - lg) / 2, lch = 164;
    LUCKS.forEach((lk, i) => {
      const lx = rightX + (i % 2) * (lcw + lg), ly = y3 + 54 + Math.floor(i / 2) * (lch + lg);
      drawIccCard(c, lx, ly, lcw, lch, lk, C.luck === i, false, () => { C.luck = i; }, 82);
    });
  }

  // 6. SECTION 06: 특별한 재능 (6 cards in 3x2 grid)
  const y4 = CY_TOP_H + 3924 - sc;
  if (y4 + 570 > CY_TOP_H && y4 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y4, MW, '06', '특별한 재능', `최대 ${CY.maxPowers}개 선택 · 포인트를 투자해 두드러진 강점을 챙깁니다`, '#86c5ff');
    const gap = 14, cw = (MW - gap * 2) / 3, ch = 246;
    POWERS.forEach((p, i) => {
      const cx = X + (i % 3) * (cw + gap), cy = y4 + 54 + Math.floor(i / 3) * (ch + gap);
      const on = (C.powers || []).includes(p.id);
      const locked = !on && (C.powers || []).length >= CY.maxPowers;
      drawIccCard(c, cx, cy, cw, ch, p, on, locked, () => cyToggleList(C, 'powers', p.id, CY.maxPowers, '특별한 재능'), 138);
    });
  }

  // 7. SECTION 07: 생활 습관 & 장점 (10 base perks 5x2 + 4 specialized perks 4x1)
  const y5 = CY_TOP_H + 4510 - sc;
  if (y5 + 770 > CY_TOP_H && y5 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y5, MW, '07', '생활 습관 & 특수 체질', `장점·약점 합계 최대 ${CY.maxTraits}개 · 일상 및 전문 분야 효율을 끌어올리는 특성`, '#68d4c8');
    const basePerks = PERKS.filter(p => !p.spec);
    const specPerks = PERKS.filter(p => p.spec);
    const gap = 12, cw = (MW - gap * 4) / 5, ch = 224;
    basePerks.forEach((t, i) => {
      const cx = X + (i % 5) * (cw + gap), cy = y5 + 54 + Math.floor(i / 5) * (ch + gap);
      const on = C.traits.includes(t.id);
      const locked = !on && ((t.no && C.traits.includes(t.no)) || C.traits.length >= CY.maxTraits);
      drawIccCard(c, cx, cy, cw, ch, t, on, locked, () => cyToggleTrait(C, t), 104);
    });
    T(c, '특수 체질 & 전문 특화 4종 · 심해·격투·스팀팩·농사 빌드 전용', X + 6, y5 + 528, 12, '#62d4dc', 700, 'left');
    const scw = (MW - gap * 3) / 4, sch = 212;
    specPerks.forEach((t, i) => {
      const cx = X + i * (scw + gap), cy = y5 + 542;
      const on = C.traits.includes(t.id);
      const locked = !on && C.traits.length >= CY.maxTraits;
      drawIccCard(c, cx, cy, scw, sch, t, on, locked, () => cyToggleTrait(C, t), 92);
    });
  }

  // 8. SECTION 08: 약점 & 생활 맹세 (8 drawbacks 4x2 + 5 rule-changing vows 5x1 · LP cap +10P!)
  const y6 = CY_TOP_H + 5290 - sc;
  if (y6 + 780 > CY_TOP_H && y6 < H - CY_BOT_H) {
    const rawD = cyDrawLpRaw(C), capD = cyDrawLpCapped(C);
    drawSectionBanner(c, X, y6, MW, '08', '약점 & 생활 맹세', `약점·맹세 LP 획득: +${capD} / 최대 +${CY.maxDrawLp} P${rawD > CY.maxDrawLp ? ' (상한 도달 · 추가 제약은 롤플레이 전용)' : ' (밸런스 상한)'}`, '#6ee0a4');
    const baseDraws = DRAWBACKS.filter(d => !d.vow);
    const vows = DRAWBACKS.filter(d => d.vow);
    const gap = 12, cw = (MW - gap * 3) / 4, ch = 220;
    baseDraws.forEach((t, i) => {
      const cx = X + (i % 4) * (cw + gap), cy = y6 + 54 + Math.floor(i / 4) * (ch + gap);
      const on = C.traits.includes(t.id);
      const locked = !on && ((t.no && C.traits.includes(t.no)) || C.traits.length >= CY.maxTraits);
      drawIccCard(c, cx, cy, cw, ch, t, on, locked, () => cyToggleTrait(C, t), 110);
    });
    T(c, '생활 맹세 5종 · 플레이 규칙을 바꾸는 제약 + 전용 특화 보너스', X + 6, y6 + 528, 12, '#78cc9a', 700, 'left');
    const vcw = (MW - gap * 4) / 5, vch = 226;
    vows.forEach((t, i) => {
      const cx = X + i * (vcw + gap), cy = y6 + 542;
      const on = C.traits.includes(t.id);
      const locked = !on && ((t.no && C.traits.includes(t.no)) || C.traits.length >= CY.maxTraits);
      drawIccCard(c, cx, cy, vcw, vch, t, on, locked, () => cyToggleTrait(C, t), 94);
    });
  }

  // 9. SECTION 09: 초아동의 지인들 + 초기 인연/라이벌 + 반려동물/동반자
  const y7 = CY_TOP_H + 6084 - sc;
  if (y7 + 770 > CY_TOP_H && y7 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y7, MW, '09', '지인 · 초기 인연 · 동반자', `지인 최대 ${CY.maxTies}명 · 인연/라이벌 자유 선택 · 반려동물/동반자 최대 1마리 (야외 실물 동행!)`, '#a8b8ff');
    const gap = 12, cw = (MW - gap * 4) / 5, ch = 246;
    TIES.forEach((t, i) => {
      const cx = X + i * (cw + gap), cy = y7 + 54;
      const on = (C.ties || []).includes(t.id);
      const locked = !on && (C.ties || []).length >= CY.maxTies;
      drawIccCard(c, cx, cy, cw, ch, t, on, locked, () => cyToggleList(C, 'ties', t.id, CY.maxTies, '지인'), 114);
    });
    T(c, '초기 인연 & 라이벌 3종 · 이벤트형 관계 선택지', X + 6, y7 + 316, 12, '#d8a8f0', 700, 'left');
    const ccw = (MW - gap * 2) / 3, cch = 206;
    COMPLICATIONS.forEach((t, i) => {
      const cx = X + i * (ccw + gap), cy = y7 + 330;
      const on = C.traits.includes(t.id);
      const locked = !on && C.traits.length >= CY.maxTraits;
      drawIccCard(c, cx, cy, ccw, cch, t, on, locked, () => cyToggleTrait(C, t), 88);
    });
    T(c, '반려동물 & 동반자 3종 (최대 1택 · 초아동 야외에서 주인공 뒤를 직접 따라다닙니다)', X + 6, y7 + 550, 12, '#f0be78', 700, 'left');
    COMPANIONS.forEach((p, i) => {
      const cx = X + i * (ccw + gap), cy = y7 + 564;
      const on = C.pet === p.id;
      drawIccCard(c, cx, cy, ccw, cch, p, on, false, () => { C.pet = on ? null : p.id; }, 88);
    });
  }

  // 10. SECTION 10: 초기 자산 & 소지품 (8 cards in 4x2 grid)
  const y8 = CY_TOP_H + 6866 - sc;
  if (y8 + 520 > CY_TOP_H && y8 < H - CY_BOT_H) {
    drawSectionBanner(c, X, y8, MW, '10', '초기 자산 & 소지품', '남은 포인트로 스쿠터·방탄조끼·권총·주식 계좌 등을 챙겨 시작합니다', '#d6c89e');
    const gap = 12, cw = (MW - gap * 3) / 4, ch = 224;
    STARTERS.forEach((s, i) => {
      const cx = X + (i % 4) * (cw + gap), cy = y8 + 54 + Math.floor(i / 4) * (ch + gap);
      const on = (C.starters || []).includes(s.id);
      const blockVow = STARTER_VOW_NO[s.id];
      const locked = !on && !!(blockVow && C.traits.includes(blockVow));
      drawIccCard(c, cx, cy, cw, ch, s, on, locked, () => {
        if (locked) {
          const vn = TRAITS.find(q => q.id === blockVow)?.name || '맹세';
          flashUI(`[${vn}] 때문에 고를 수 없는 장비예요.`);
          return;
        }
        if (!C.starters) C.starters = [];
        if (on) C.starters = C.starters.filter(q => q !== s.id);
        else C.starters.push(s.id);
      }, 114);
    });
  }

  // 11. SECTION 11: 빌드 시너지 & 클리어 목표 (5 Synergy Preview Cards + 6 Goal Scenarios in 3x2 grid)
  const y9 = CY_TOP_H + 7406 - sc;
  if (y9 + 620 > CY_TOP_H && y9 < H - CY_BOT_H) {
    const actSyns = activeSynergies(C);
    drawSectionBanner(c, X, y9, MW, '11', '빌드 시너지 & 클리어 목표', `활성 시너지 ${actSyns.length}개 · 목표를 달성하면 게임 내 칭호와 보상을 획득합니다`, '#9cc4e8');
    // 5 Build Synergy Preview Strip
    const sg = 10, sw = (MW - sg * 4) / 5;
    CY_SYNERGIES.forEach((sy, i) => {
      const sx = X + i * (sw + sg), syY = y9 + 52, on = actSyns.some(a => a.id === sy.id);
      RR(c, sx, syY, sw, 68, 8, on ? '#1d322c' : '#171d28');
      c.strokeStyle = on ? sy.acc : 'rgba(255,255,255,0.08)'; c.lineWidth = on ? 1.4 : 1;
      c.beginPath(); c.roundRect(sx + 0.5, syY + 0.5, sw - 1, 67, 8); c.stroke();
      T(c, `${on ? '★ ' : ''}${sy.name}`, sx + 10, syY + 16, 12, on ? sy.acc : '#9aa5b8', 700, 'left');
      T(c, sy.reqTxt, sx + 10, syY + 34, 9.5, on ? '#d8ece2' : '#6c778b', 500, 'left');
      T(c, sy.fxTxt, sx + 10, syY + 51, 9.8, on ? '#9de6c0' : '#7e8aa0', 600, 'left');
    });
    const gap = 12, cw = (MW - gap * 2) / 3, ch = 230;
    SCENARIOS.forEach((s, i) => {
      const cx = X + (i % 3) * (cw + gap), cy = y9 + 132 + Math.floor(i / 3) * (ch + gap);
      drawIccCard(c, cx, cy, cw, ch, s, C.scenario === i, false, () => { C.scenario = i; }, 106);
    });
  }

  c.restore(); // end scrollable viewport clip

  // ---- RIGHT SCROLLBAR ----
  {
    const sx = W - 20, sy = CY_TOP_H + 8, sh = CY_VIEW_H - 16;
    RR(c, sx, sy, 7, sh, 3.5, 'rgba(255,255,255,0.12)');
    const thumbH = Math.max(36, sh * (CY_VIEW_H / CY_TOTAL_H));
    const frac = CY_MAX_SCROLL > 0 ? sc / CY_MAX_SCROLL : 0;
    const thumbY = sy + frac * (sh - thumbH);
    RR(c, sx, thumbY, 7, thumbH, 3.5, 'rgba(134,197,255,0.72)');
    if (Input.mouse.down && Input.mouse.x >= sx - 10 && Input.mouse.x <= W && Input.mouse.y >= sy && Input.mouse.y <= sy + sh) {
      const nf = clamp((Input.mouse.y - sy - thumbH / 2) / Math.max(1, sh - thumbH), 0, 1);
      U.targetScroll = nf * CY_MAX_SCROLL;
    }
  }

  // ---- TOP STICKY MATTE BAR ----
  R(c, 0, 0, W, CY_TOP_H, '#151a24');
  R(c, 0, CY_TOP_H - 1, W, 1, 'rgba(255,255,255,0.08)');
  T(c, 'LIFEGAME', 24, 27, 14.5, '#e8edf5', 800, 'left');

  let curSec = 0;
  for (let i = 0; i < CY_SEC_META.length; i++) if (sc + 140 >= CY_SEC_META[i].y) curSec = i;
  if (sc >= CY_MAX_SCROLL - 24) curSec = CY_SEC_META.length - 1;
  let tx = 114;
  CY_SEC_META.forEach((sec, i) => {
    const tw = textW(c, sec.label, 11.5, 600) + 16, on = i === curSec;
    RR(c, tx, 13, tw, 28, 6, on ? '#28394f' : '#1d2330');
    if (on) { c.strokeStyle = '#7ab0e0'; c.lineWidth = 1; c.beginPath(); c.roundRect(tx + 0.5, 13.5, tw - 1, 27, 6); c.stroke(); }
    T(c, sec.label, tx + tw / 2, 27.5, 11.5, on ? '#eef5ff' : '#9aa5b8', 600);
    uiHit(tx, 13, tw, 28, () => { U.targetScroll = clamp(sec.y - 12, 0, CY_MAX_SCROLL); });
    tx += tw + 5;
  });

  // Live Point Pills on the right
  const pl = cyPoolLeft(C), lp = cyLpLeft(C), mon = cyMoney(C);
  const drawPill = (rx, label, val, col, bg) => {
    const t1 = label + ' ', t2 = val;
    const w = textW(c, t1, 11, 500) + textW(c, t2, 12.5, 700) + 20;
    RR(c, rx - w, 12, w, 30, 6, bg);
    T(c, t1, rx - w + 10, 27.5, 11, '#8e99ac', 500, 'left');
    T(c, t2, rx - 10, 27.5, 12.5, col, 700, 'right');
    return rx - w - 6;
  };
  let prx = W - 20;
  prx = drawPill(prx, '자금', fmtMoney(mon), '#e8edf5', '#1d2330');
  prx = drawPill(prx, '포인트', `${lp >= 0 ? '+' : ''}${lp}`, lp < 0 ? '#e88888' : '#7cd4a6', lp < 0 ? '#321e24' : '#1b2f28');
  prx = drawPill(prx, '능력치 P', `${pl}`, pl > 0 ? '#8cbce6' : pl < 0 ? '#e88888' : '#9aa5b8', '#1d2330');

  // ---- BOTTOM STICKY MATTE SUMMARY & LAUNCH BAR ----
  const by0 = H - CY_BOT_H;
  R(c, 0, by0, W, CY_BOT_H, '#151a24');
  R(c, 0, by0, W, 1, 'rgba(255,255,255,0.08)');

  T(c, '이름', 26, by0 + 33, 12.5, '#9aa5b8', 600, 'left');
  const el = domField('name', 58, by0 + 18, 142, 30);
  if (!U._nameInit) { el.value = C.name || ''; U._nameInit = true; }
  C.name = el.value;

  const actSyns = activeSynergies(C);
  const chips = [
    ...actSyns.map(sy => ({ txt: `★ ${sy.name}`, col: sy.acc, bg: '#1d322c' })),
    { txt: SPECIES[C.species].name },
    { txt: START_LOCS[C.startLoc || 0].name.split(' ')[0] },
    { txt: ORIGINS[C.origin].name },
    ...(C.powers || []).map(id => ({ txt: POWERS.find(p => p.id === id)?.name })),
    ...C.traits.map(id => ({ txt: TRAITS.find(t => t.id === id)?.name })),
    { txt: SCENARIOS[C.scenario].name },
  ].filter(q => q && q.txt);
  let cx0 = 212;
  for (const ch of chips.slice(0, 7)) {
    const cw = textW(c, ch.txt, 11, 600) + 16;
    if (cx0 + cw > W - 610) break;
    RR(c, cx0, by0 + 21, cw, 24, 6, ch.bg || '#1f2634');
    T(c, ch.txt, cx0 + cw / 2, by0 + 33.5, 11, ch.col || '#cfd7e4', 600);
    cx0 += cw + 5;
  }

  const why = cyProblem(C);
  if (now - U.flashT < 2.2) T(c, U.flash, W - 446, by0 + 33, 12, '#86e2a8', 600, 'right');
  else if (why) T(c, why, W - 446, by0 + 33, 12, '#e88888', 600, 'right');

  RR(c, W - 434, by0 + 14, 90, 38, 7, '#1d2d3a');
  c.strokeStyle = 'rgba(122,176,224,0.35)'; c.lineWidth = 1; c.beginPath(); c.roundRect(W - 433.5, by0 + 14.5, 89, 37, 7); c.stroke();
  T(c, '카드 저장', W - 389, by0 + 33.5, 12, '#9cc8f0', 700);
  uiHit(W - 434, by0 + 14, 90, 38, () => { if (typeof exportShareCard === 'function') exportShareCard('cyoa', C); });

  RR(c, W - 336, by0 + 14, 106, 38, 7, '#222938');
  c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1; c.beginPath(); c.roundRect(W - 335.5, by0 + 14.5, 105, 37, 7); c.stroke();
  T(c, '랜덤 조합', W - 283, by0 + 33.5, 12.5, '#dfe5f0', 600);
  uiHit(W - 336, by0 + 14, 106, 38, () => { cyRandomize(C); flashUI('랜덤 조합을 뽑았습니다!'); });
  RR(c, W - 218, by0 + 14, 194, 38, 7, why ? '#1e2431' : '#355c82');
  if (!why) { c.strokeStyle = '#7ab0e0'; c.lineWidth = 1; c.beginPath(); c.roundRect(W - 217.5, by0 + 14.5, 193, 37, 7); c.stroke(); }
  T(c, why ? '조건을 맞춰 주세요' : '이 설정으로 시작 →', W - 121, by0 + 33.5, 14, why ? '#697386' : '#eef5ff', 700);
  uiHit(W - 218, by0 + 14, 194, 38, () => (why ? flashUI(why) : cyStart(C)));
}

function cyToggleList(C, key, id, maxN, label) {
  if (!C[key]) C[key] = [];
  if (C[key].includes(id)) { C[key] = C[key].filter(q => q !== id); return; }
  if (C[key].length >= maxN) { flashUI(`${label}은(는) 최대 ${maxN}개까지예요.`); return; }
  C[key].push(id);
}
function cyToggleTrait(C, t) {
  if (C.traits.includes(t.id)) { C.traits = C.traits.filter(q => q !== t.id); return; }
  if (t.no && C.traits.includes(t.no)) {
    const other = TRAITS.find(q => q.id === t.no);
    flashUI(`${other.name}${josa(other.name, '과', '와')}는 같이 못 골라요.`);
    return;
  }
  if (C.traits.length >= CY.maxTraits) { flashUI(`특성은 최대 ${CY.maxTraits}개까지예요.`); return; }
  C.traits.push(t.id);
  const badStarter = VOW_STARTER_NO[t.id];
  if (badStarter && C.starters && C.starters.includes(badStarter)) {
    C.starters = C.starters.filter(q => q !== badStarter);
    const sn = STARTERS.find(q => q.id === badStarter)?.name || '충돌 장비';
    flashUI(`[${t.name}]와 충돌하는 [${sn}]을(를) 해제했어요.`);
  }
}
function cyAdj(C, k, d) {
  const v = C.alloc[k] + d;
  if (v < CY.base || v > CY.cap || (d > 0 && cyPoolLeft(C) <= 0)) return;
  C.alloc[k] = v;
}

// ---- save tab in the menu (tab 5) ----
function drawSaveTab(c, G, U, X, Y, MW) {
  T(c, '현재 진행 상황을 텍스트 코드로 저장합니다. 복사해 두면 언제든 이어서 할 수 있어요.', X, Y + 6, 13, UIC.text, 500, 'left');
  T(c, '마지막 저장 코드는 이 브라우저에도 자동 보관되어 타이틀의 "이어하기"로 바로 불러옵니다.', X, Y + 28, 12, UIC.dim, 500, 'left');
  btn(c, X, Y + 50, 180, 38, '저장 코드 만들기', U.saveMode === 'out', () => { U.saveMode = 'out'; U.code = '생성 중…'; encodeSave().then(code => { U.code = code; if (DOMF.code) DOMF.code.value = code; }); });
  btn(c, X + 192, Y + 50, 180, 38, '코드로 불러오기', U.saveMode === 'in', () => { U.saveMode = 'in'; if (DOMF.code) DOMF.code.value = ''; });
  btn(c, X + 384, Y + 50, 210, 38, '📷 진행도 카드 PNG 저장', false, () => { if (typeof exportShareCard === 'function') exportShareCard('progress'); });
  if (!U.saveMode) return;
  const el = domField('code', X, Y + 104, MW, 170);
  if (U.saveMode === 'out') {
    if (el.value !== (U.code || '')) el.value = U.code || '';
    el.readOnly = true;
    T(c, `${(U.code || '').length}자`, X, Y + 292, 12, UIC.dim, 500, 'left');
    btn(c, X + MW - 120, Y + 282, 120, 34, '복사', false, () => flash(copyText(el) ? '클립보드에 복사했어요.' : '직접 선택해서 복사해 주세요.'));
  } else {
    el.readOnly = false;
    btn(c, X + MW - 120, Y + 282, 120, 34, '불러오기', true, () => loadCode(el.value, (ok, why) => { if (!ok) flash(`불러오기 실패: ${why}`); }));
  }
}

// ---- input and draw entry points ----
const INTRO_KINDS = ['title', 'prologue', 'cyoa'];
function drawIntroUI(c, U) { if (U.kind === 'title') drawTitle(c, U); else if (U.kind === 'prologue') drawPrologue(c, U); else drawCyoa(c, U); }
const INTRO_UI = {
  title: (U, I) => { if (U.load) { if (I.cancel) U.load = false; return; } const o = titleOpts(); U.sel = cycle(U.sel, o.length, I); if (I.act) o[U.sel][1](); },
  prologue: (U, I) => { if (!I.act && !I.cancel) return; if (U.all || now - U.t0 > PROLOGUE.length * 1.35) openUI('cyoa', { C: cyNew(), pvFace: 1, pvAnim: 'idle', scroll: 0, targetScroll: 0 }); else U.all = true; },
  cyoa(U, I) {
    if (U.targetScroll == null) U.targetScroll = U.scroll || 0;
    if (I.wheel) U.targetScroll = clamp(U.targetScroll + I.wheel * 0.85, 0, CY_MAX_SCROLL);
    if (I.down) U.targetScroll = clamp(U.targetScroll + 120, 0, CY_MAX_SCROLL);
    if (I.up) U.targetScroll = clamp(U.targetScroll - 120, 0, CY_MAX_SCROLL);
    if (I.tab) U.targetScroll = clamp(U.targetScroll + I.tab * 460, 0, CY_MAX_SCROLL);
    if (I.tabTo >= 0 && I.tabTo < CY_SEC_META.length) U.targetScroll = clamp(CY_SEC_META[I.tabTo].y - 12, 0, CY_MAX_SCROLL);
  },
};
