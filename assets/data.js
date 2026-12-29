/* 센니 노트 — 기본 내장 노트 & 카테고리
 * 여기(notes/data.js)만 고치면 사이트에 바로 반영됩니다.
 * cat: cooking | beauty | living | memo   /   sub: 아래 subs 의 id
 */

window.SENNI_CATEGORIES = [
  {
    id: 'cooking', name: '요리·레시피', emoji: '🍳',
    color: '#6E8F6B', soft: '#E8F0E6', ink: '#41633F',
    subs: [
      { id: 'main',    name: '집밥·메인' },
      { id: 'snack',   name: '집밥·간식' },
      { id: 'ramen',   name: '라면·분식' },
      { id: 'noodle',  name: '국수·면요리' },
      { id: 'sauce',   name: '소스·시즈닝' },
      { id: 'dessert', name: '디저트' },
      { id: 'storage', name: '보관법' },
      { id: 'basics',  name: '기본기·손질' }
    ]
  },
  {
    id: 'beauty', name: '미용·건강', emoji: '🧂',
    color: '#C0738C', soft: '#F7E6EC', ink: '#9C4E68',
    subs: [
      { id: 'body',       name: '바디·사우나' },
      { id: 'hair',       name: '헤어' },
      { id: 'supplement', name: '영양제' },
      { id: 'daisocosmetic', name: '다이소·코덕' }
    ]
  },
  {
    id: 'living', name: '살림·쇼핑', emoji: '🏠',
    color: '#B4883C', soft: '#F6EEDC', ink: '#8A6526',
    subs: [
      { id: 'compare', name: '쇼핑·비교' },
      { id: 'daiso',   name: '다이소·수납' },
      { id: 'daisolife', name: '다이소·생활' },
      { id: 'travel',  name: '여행·쇼핑' },
      { id: 'food',    name: '여행·맛집' },
      { id: 'tips',    name: '생활·꿀팁' },
      { id: 'claim',   name: '병원·보험' }
    ]
  },
  {
    id: 'insta', name: '인스타·부업', emoji: '📱',
    color: '#8A6FB0', soft: '#EFE8F6', ink: '#664A8A',
    subs: [
      { id: 'aivideo',  name: 'AI 영상 제작' },
      { id: 'script',   name: '대본·프롬프트' },
      { id: 'shorts',   name: '숏폼 제작' },
      { id: 'money',    name: '인스타 수익화' },
      { id: 'thread',   name: '스레드·제휴' },
      { id: 'automate', name: '편집 자동화' },
      { id: 'blog',     name: '블로그' }
    ]
  },
  {
    id: 'memo', name: '내 메모', emoji: '📝',
    color: '#6E7C9B', soft: '#E8ECF5', ink: '#4C5A7A',
    subs: []
  }
];

window.SENNI_NOTES = [

  /* ───────── 요리·레시피 ───────── */
  {
    id: 'n-su-yuk',
    cat: 'cooking', sub: 'main',
    title: '강레오 초간단 찜 수육',
    summary: '찜기 하나로. 중불 30분 → 중약불 45분, 두 단계 불 조절로 쫀득하게.',
    tags: ['수육', '찜기', '돼지고기', '집밥'],
    instaReady: true,
    instaHook: '불 조절 두 번이면 끝 — 찜기 하나로 쫀득 수육',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '키친타월로 핏물을 빼고 찜기에 대파를 깔아 익히는 방식. 불 조절만 지키면 실패가 적어요.' },
      { type: 'h', text: '만드는 순서' },
      { type: 'ol', items: [
        '키친타월로 고기의 핏물을 제거한다.',
        '소금·후추로 밑간한다.',
        '찜기에 대파를 깔고 고기를 올린 뒤 <strong>중불 30분</strong> — 육즙을 가두는 단계.',
        '<strong>중약불 45분</strong> 더 익히기 — 쫀득하게 풀리는 단계.',
        '불을 끄고 5~10분 식힌 뒤 썬다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '중불 30분으로 겉을 잡고, 중약불 45분으로 속까지 풀어 주는 게 핵심이에요.' }
    ],
    links: [
      { label: '레시피 원문 보기', url: 'https://www.recipio.kr/recipes/WwYnD8XB', note: 'recipio.kr' }
    ]
  },
  {
    id: 'n-pho',
    cat: 'cooking', sub: 'main',
    title: '집밥 쌀국수 & 양파초절임',
    summary: '육수 반반 + 찬물 30분 불리기. 양파초절임은 식초·설탕·물 1:1:1.',
    tags: ['쌀국수', '양파초절임', '집밥', '고명'],
    instaReady: true,
    instaHook: '양파초절임 1:1:1만 알면 집에서 쌀국수집',
    date: '2026-11-26',
    blocks: [
      { type: 'h', text: '육수' },
      { type: 'p', text: '사골육수 + 쌀국수 전용육수를 <strong>반반</strong>으로. 전용육수만 단독으로 써도 OK.' },
      { type: 'h', text: '면' },
      { type: 'p', text: '건면은 <strong>찬물에 30분</strong> 불려 두기.' },
      { type: 'h', text: '양파초절임 황금비율' },
      { type: 'table', head: ['식초', '설탕', '물', '추가'], rows: [
        ['1', '1', '1', '소금 한 꼬집']
      ] },
      { type: 'h', text: '필수 고명' },
      { type: 'checklist', items: ['소고기', '숙주', '양파', '청경채', '스리라차 소스'] }
    ],
    links: [
      { label: '레시피 원문 보기', url: 'https://www.10000recipe.com/recipe/7047865', note: '10000recipe.com' }
    ]
  },
  {
    id: 'n-miyeok',
    cat: 'cooking', sub: 'main',
    title: '깔끔 초간단 미역국',
    summary: '미역 볶고 코인육수·어간장. 다진마늘 없이도 깔끔한 맛.',
    tags: ['미역국', '국물', '코인육수', '집밥'],
    instaReady: true,
    instaHook: '다진마늘 없이 15분, 깔끔한 미역국',
    date: '2026-11-26',
    blocks: [
      { type: 'ol', items: [
        '미역을 참기름에 볶는다.',
        '물을 붓고 코인육수 + 어간장을 넣는다.',
        '중약불에서 15~20분 푹 끓인다.',
        '소금 또는 국간장으로 간을 맞춘다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '코인육수와 어간장을 넣으면 다진마늘은 생략해도 됩니다.' }
    ],
    links: []
  },
  {
    id: 'n-mousse',
    cat: 'cooking', sub: 'dessert',
    title: '노오븐 딸기 생초코 무스 케이크',
    summary: '15cm 사각틀·오븐 없이. 오레오 바닥 + 생딸기 + 생초코 가나슈.',
    tags: ['노오븐', '딸기', '무스케이크', '디저트'],
    instaReady: true,
    instaHook: '오븐 없이 15cm 사각틀 하나로, 딸기 생초코 무스',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '15cm 사각틀 기준. 오븐 없이 냉장으로 굳히는 케이크예요.' },
      { type: 'table', head: ['재료', '분량', '쓰임'], rows: [
        ['크림 뺀 오레오', '150g', '바닥'],
        ['무염버터', '50g', '바닥'],
        ['생딸기', '300g', '속재료'],
        ['다크초콜릿', '200g', '가나슈'],
        ['동물성 생크림', '200ml', '가나슈']
      ] },
      { type: 'h', text: '순서' },
      { type: 'ol', items: [
        '크림을 뺀 오레오 150g을 곱게 갈아 무염버터 50g과 섞고, 틀 바닥에 눌러 깐다.',
        '생딸기 300g을 올린다.',
        '다크초콜릿 200g에 동물성 생크림 200ml를 데워 부어 가나슈를 만든다.',
        '가나슈를 부어 굳히면 완성.'
      ] }
    ],
    links: [
      { label: '레시피 원문 보기', url: 'https://www.hemogry.com/recipes/a6060e05-59b9-490f-a155-4ef96797042e', note: 'hemogry.com' }
    ]
  },
  {
    id: 'n-garlic-cube',
    cat: 'cooking', sub: 'storage',
    title: '다진마늘 바둑판 큐브 보관법',
    summary: '지퍼백에 납작하게 펴고 칼등으로 금 긋기. 한 칸씩 톡 떼어 쓰기.',
    tags: ['다진마늘', '냉동', '보관', '꿀팁'],
    instaReady: true,
    instaHook: '다진마늘, 바둑판으로 얼리면 한 칸씩 톡',
    date: '2026-11-26',
    blocks: [
      { type: 'ol', items: [
        '다진 마늘을 지퍼백에 얇고 납작하게 편다.',
        '칼등으로 바둑판 모양으로 금을 긋는다.',
        '냉동 보관한다.',
        '필요할 때마다 한 칸씩 톡 떼어 쓴다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '얇게 펴 둘수록 잘 부서져서 칸마다 깔끔하게 분리돼요.' }
    ],
    links: []
  },
  {
    id: 'n-congnamul',
    cat: 'cooking', sub: 'sauce',
    title: '업소용 콩나물파채 & 마트 고기 시즈닝',
    summary: '맛소금 10g·미원 4g·설탕 5g·고춧가루 30g + 식초 1큰술.',
    tags: ['콩나물', '파채', '시즈닝', '업소용'],
    instaReady: true,
    instaHook: '업소용 콩나물파채 비율, 집에서 그대로',
    date: '2026-11-26',
    blocks: [
      { type: 'h', text: '콩나물파채 업그레이드' },
      { type: 'table', head: ['재료', '분량'], rows: [
        ['맛소금', '10g'],
        ['미원', '4g'],
        ['설탕', '5g'],
        ['고춧가루', '30g'],
        ['식초', '1큰술 (추가)']
      ] },
      { type: 'ul', items: [
        '파채는 찬물에 10분 담갔다가 물기를 완전히 제거한다.',
        '굵은 고춧가루와 고운 고춧가루를 반반 섞고 깨소금을 더한다.',
        '먹기 직전에 무친다.'
      ] },
      { type: 'h', text: '마트 시식코너 고기 시즈닝' },
      { type: 'table', head: ['배합', '비율'], rows: [
        ['A', '맛소금 2 : 양파분말 2 : 후추 1'],
        ['B', '맛소금 1 : 마늘분말 1 : 후추 0.5'],
        ['A+B', '반반 섞어도 좋음']
      ] },
      { type: 'callout', tone: 'info', icon: '🔥', text: '고기 한 면이 익고 기름이 올라온 뒤, 중약불에서 얇게 뿌리기.' }
    ],
    links: []
  },
  {
    id: 'n-bomdong',
    cat: 'cooking', sub: 'sauce',
    title: '임짱 봄동 비빔밥 소스 (3~4인분)',
    summary: '식초 3T·진간장 3.5T·물 5T·고춧가루 5.5T·설탕 2T·다진마늘 3/4T·고추장 1.5T.',
    tags: ['봄동', '비빔밥', '소스', '양념'],
    instaReady: true,
    instaHook: '봄동 비빔밥 소스, 계량만 따라 하면 끝',
    date: '2026-11-26',
    blocks: [
      { type: 'table', head: ['재료', '계량'], rows: [
        ['식초', '3T'],
        ['진간장', '3.5T'],
        ['물', '5T'],
        ['고춧가루', '5.5T'],
        ['설탕', '2T'],
        ['다진마늘', '3/4T'],
        ['고추장', '1.5T']
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '참기름은 소스에 미리 넣지 말고, 먹을 만큼만 마지막에 따로 뿌려 먹기.' }
    ],
    links: []
  },

  /* ───────── 미용·건강 ───────── */
  {
    id: 'n-salt',
    cat: 'beauty', sub: 'body',
    title: '진실이네 빛소금 홈메이드 황금 레시피',
    summary: '마사지 소금 5큰술 + 알로에젤 3~4큰술 + 감자전분. 사우나 5~10분.',
    tags: ['빛소금', '사우나', '각질', '홈케어'],
    instaReady: true,
    instaHook: '사우나 빛소금, 집에서 5분 만에',
    date: '2026-11-26',
    blocks: [
      { type: 'h', text: '1회 전신용 비율' },
      { type: 'table', head: ['재료', '분량'], rows: [
        ['고운 마사지 소금', '5큰술'],
        ['순한 알로에 수딩젤', '3~4큰술'],
        ['감자전분', '1~1.5큰술'],
        ['함초가루 (선택)', '0.5~1작은술']
      ] },
      { type: 'h', text: '만드는 순서' },
      { type: 'ol', items: [
        '알로에 수딩젤 + 감자전분(+함초가루)을 먼저 섞어 크림 상태로 만든다.',
        '마지막에 소금 5큰술을 섞는다 — <strong>요거트 농도</strong>가 기준.',
        '샤워 후 물기가 살짝 있는 몸에 바른다. <strong>얼굴 제외!</strong>',
        '사우나·반신욕에서 5~10분.',
        '미지근한 물로 헹구고 보습제를 바른다.'
      ] },
      { type: 'h', text: '소금 구매처' },
      { type: 'table', head: ['구매처', '가격', '비고'], rows: [
        ['쿠팡 · 바다애 맛사지 미용염 500g', '1개 3,980원<br>2개 5,550원', '무료배송'],
        ['네이버 · 바른들식품 남문소금 500g', '3,500원 + 배송비 3,000원<br>= 6,500원', '']
      ] },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '얼굴·눈가·상처·면도 직후에는 쓰지 않기. 방부제가 없으니 1회분씩만 공병이나 지퍼백에 소분해 두세요.' }
    ],
    links: [
      { label: '쿠팡 · 바다애 마사지 미용염', url: 'https://www.coupang.com/vp/products/5010817484', note: 'coupang.com · 3,980원' }
    ]
  },
  {
    id: 'n-napukia',
    cat: 'beauty', sub: 'hair',
    title: '나푸키아 트리트먼트 150ml 케어 & 시세',
    summary: '노워시 헤어 케어. 정가 20,000원 → 13,000원 + 배송비 3,000원.',
    tags: ['나푸키아', '트리트먼트', '헤어', '가격'],
    instaReady: true,
    instaHook: '노워시 트리트먼트 150ml, 지금 13,000원대',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '씻지 않고 쓰는 노워시 타입 헤어 트리트먼트, 150ml.' },
      { type: 'table', head: ['항목', '내용'], rows: [
        ['판매처', '네이버 브랜드스토어'],
        ['정가', '20,000원'],
        ['할인가', '13,000원 (35% 할인)'],
        ['배송비', '3,000원'],
        ['실결제', '16,000원']
      ] },
      { type: 'callout', tone: 'info', icon: '👀', text: '13,000원 미만 특가나 1+1 행사가 뜨는지 모니터링 중.' }
    ],
    links: []
  },
  {
    id: 'n-supplement',
    cat: 'beauty', sub: 'supplement',
    title: '임신 준비 부부 영양제 플랜',
    summary: '여성 4종 · 남편 3종. 시술 1주 전부터 오메가3·유비퀴놀 중단.',
    tags: ['임신준비', '영양제', '엽산', '오메가3'],
    instaReady: false,
    instaHook: null,
    date: '2026-11-26',
    blocks: [
      { type: 'h', text: '여성' },
      { type: 'checklist', items: [
        '쏜리서치 5-MTHF 1mg',
        '홀섬스토리 이노시톨 40:1',
        '스포츠리서치 rTG 오메가3',
        '비타민D3 2000 IU'
      ] },
      { type: 'h', text: '남편' },
      { type: 'checklist', items: [
        'NOW 아연',
        '유비퀴놀',
        '쏜 엽산'
      ] },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '시술 1주 전(11/30~)부터는 오메가3와 유비퀴놀을 중단하세요.' }
    ],
    links: []
  },

  /* ───────── 살림·쇼핑 ───────── */
  {
    id: 'n-cart-serve',
    cat: 'living', sub: 'compare',
    title: '가정용 블랙 서빙카트 비교 검증',
    summary: '하비티 57,990원 vs Bornoon 44,350원~. 해피홈 뱅크는 하중 10kg·파손 후기.',
    tags: ['서빙카트', '블랙', '가구', '최저가'],
    instaReady: true,
    instaHook: '3만 원대 서빙카트, 무거운 냄비엔 왜 안 될까',
    date: '2026-11-26',
    blocks: [
      { type: 'table', head: ['제품', '가격', '규격', '메모'], rows: [
        ['하비티 3단 블랙', '57,990원', '85×43×96cm', '스토퍼 없음'],
        ['Bornoon 접이식 3단', '44,350원~', '—', '접이식'],
        ['해피홈 뱅크', '29,900원', '—', '최대하중 10kg<br>바퀴·손잡이 파손 후기']
      ] },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '해피홈 뱅크는 무거운 냄비·요리용으로는 비추천. 하중 10kg에 바퀴·손잡이 파손 후기가 있었어요.' }
    ],
    links: [
      { label: '쿠팡 · 하비티 3단 서빙카트', url: 'https://www.coupang.com/vp/products/8631472066', note: 'coupang.com · 57,990원' }
    ]
  },
  {
    id: 'n-laundry',
    cat: 'living', sub: 'compare',
    title: '엠비코 라탄 빨래바구니 (화이트)',
    summary: '40L 슬림 14,900원 / 60L 대용량 16,900원. 둘 다 무료배송.',
    tags: ['빨래바구니', '엠비코', '라탄', '수납'],
    instaReady: true,
    instaHook: '40L 슬림 vs 60L 대용량, 우리 집엔 뭐가 맞을까',
    date: '2026-11-26',
    blocks: [
      { type: 'table', head: ['사이즈', '규격', '가격', '추천'], rows: [
        ['40L 슬림형', '45×27×61cm', '14,900원<br>무료배송', '수건만 따로 모으는 틈새용<br>(약간 좁아 넘어짐 주의)'],
        ['60L 대용량', '45×35×61cm', '16,900원<br>무료배송', '2인 가구·수건+옷 겸용<br>안정감']
      ] }
    ],
    links: [
      { label: '네이버 · 엠비코 공식 스토어', url: 'https://smartstore.naver.com/mbko/products/9604947140', note: 'smartstore.naver.com' }
    ]
  },
  {
    id: 'n-wedding-bag',
    cat: 'living', sub: 'tips',
    title: '결혼식 가방순이 필수템 체크리스트',
    summary: '예식 1시간 10분 전 도착 · 가방 2개 · 지인 식권 20~30장까지.',
    tags: ['결혼식', '가방순이', '체크리스트', '준비물'],
    instaReady: true,
    instaHook: '가방순이 필수템, 이거 없으면 진짜 난감해요',
    date: '2026-11-26',
    blocks: [
      { type: 'callout', tone: 'info', icon: '⏰', text: '예식 <strong>1시간 10분 전</strong> 도착 목표. 가방은 본인용·신부용 <strong>2개</strong> 모두 클로징 되는 걸로 챙기기.' },
      { type: 'checklist', items: [
        '본인용 가방 (클로징 되는 것)',
        '신부용 가방 (클로징 되는 것)',
        '편한 신발',
        '지인용 식권 20~30장 미리 챙기기',
        '마시는 청심환',
        '이클립스',
        '빨대 꽂은 물',
        '초콜릿·사탕',
        '축의금 봉투 (여분)',
        '작은 가위',
        '안전핀 (드레스·옷핀)',
        '보조배터리',
        '물티슈·티슈',
        '네임펜',
        '상비약 (두통약·밴드)',
        '립밤·거울'
      ] }
    ],
    links: []
  },
  {
    id: 'n-polyp-claim',
    cat: 'living', sub: 'claim',
    title: '자궁 폴립 수술 실비 · 낮병동 체크',
    summary: '한화생명 실손의료비Ⅱ: 입원 90% vs 통원 20만 원 한도.',
    tags: ['실비', '실손', '낮병동', '자궁폴립'],
    instaReady: false,
    instaHook: null,
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '한화생명 실손의료비Ⅱ 기준으로 정리.' },
      { type: 'table', head: ['구분', '보장'], rows: [
        ['입원', '90%'],
        ['통원', '20만 원 한도']
      ] },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '입원으로 인정받으려면 입원실(낮병동) 입실 수속부터 퇴실까지 6시간 이상이어야 해요.' }
    ],
    links: []
  },

  /* ───────── 추가: 요리·레시피 ───────── */
  {
    id: 'n-tamago',
    cat: 'cooking', sub: 'snack',
    title: '왕왕 통실한 전자레인지 타마고 산도',
    summary: '2인분 · 전자레인지 4분. 계란 8개로 두툼한 타마고를 통째로.',
    tags: ['타마고산도', '계란샌드위치', '전자레인지', '간식'],
    instaReady: true,
    instaHook: '전자레인지 4분이면 왕통실 타마고 산도',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '<strong>2인분</strong> 기준 (gourmetment).' },
      { type: 'table', head: ['재료', '분량'], rows: [
        ['계란', '8개'],
        ['식빵', '2장'],
        ['설탕', '3큰술'],
        ['쯔유', '2큰술 (간장 대체 가능)'],
        ['미림', '2큰술'],
        ['물', '160ml'],
        ['마요네즈', '2큰술']
      ] },
      { type: 'table', head: ['스프레드', '분량'], rows: [
        ['마요네즈', '1큰술'],
        ['씨겨자', '1큰술 (일반·허니 머스터드 가능)']
      ] },
      { type: 'h', text: '만드는 순서' },
      { type: 'ol', items: [
        '계란 + 설탕 + 쯔유 + 미림 + 물 + 마요네즈를 섮어 체에 거른다.',
        '네모난 내열 용기에 붓고 전자레인지에 약 4분 — <strong>2분 지나면 꺼내 한 번 저어주기!</strong>',
        '포일에 올려 네모 모양을 잡고 10분 식힌다.',
        '식빵에 마요네즈·씨겨자를 바르고 타마고를 올려 자른다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '중간에 한 번 저어야 계란이 고루 익고 윗면이 매끈해져요.' }
    ],
    links: []
  },
  {
    id: 'n-jokbal',
    cat: 'cooking', sub: 'main',
    title: '송훈셰프 족발 레시피',
    summary: '재료 한 번에 넣고 중불 1시간 30분 · 20분 담가두기 · 마지막 참기름. 물엿이 윤기 핵심.',
    tags: ['족발', '송훈셰프', '레시피', '집밥', '참기름'],
    date: '2026-11-27',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '송훈셰프가 스레드에 올린 글 그대로예요.' },
      { type: 'h', text: '재료' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['물', '1500ml'],
        ['간장', '180ml'],
        ['맛술', '300ml'],
        ['맛소금', '1아빠스푼'],
        ['후추', '1아기스푼'],
        ['노추', '9아빠스푼'],
        ['굴소스', '3아빠스푼'],
        ['양파', '1개'],
        ['마늘', '10쪽'],
        ['시나몬 스틱', '2개'],
        ['팔각', '3개'],
        ['흑설탕', '6아빠스푼'],
        ['물엿', '6아빠스푼 (윤기)']
      ] },
      { type: 'h', text: '순서' },
      { type: 'ol', items: [
        '재료를 다 넣고 족발이랑 같이 끓인다.',
        '끓고 나서 <strong>중불로 1시간 30분</strong> — 뚜껑은 닫지 말고 종종 뒤집어 준다.',
        '불을 끄고 <strong>20분 담가 둔다</strong> (양념이 배는 시간).',
        '마지막에 <strong>참기름 2~3바퀴</strong> 두른다 — 장난 아니게 고소해지는 킥.',
        '꺼내서 20분 식힌 뒤 썰어서 새우젓과 먹는다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '가장 중요한 건 물엿 6아빠스푼 — 윤기가 여기서 나와요.' }
    ],
    links: []
  },
  {
    id: 'n-jeyuk',
    cat: 'cooking', sub: 'main',
    title: '김진순 점심시간 제육볶음 (2인분)',
    summary: '앞다리살 500g에 소스 8가지. 볶는 시간은 2분 + 5분이 전부.',
    tags: ['제육볶음', '김진순', '레시피', '2인분', '집밥'],
    date: '2026-11-27',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '유튜버 김진순 「점심시간」 제육볶음 2인분 레시피예요.' },
      { type: 'h', text: '재료' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['앞다리살', '500g'],
        ['양파', '1/2개'],
        ['대파', '1대']
      ] },
      { type: 'h', text: '소스' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['진간장', '6숟갈'],
        ['고춧가루', '3숟갈'],
        ['맛술', '6숟갈'],
        ['물엿', '4숟갈'],
        ['다진마늘', '3숟갈'],
        ['고추장', '1숟갈 (크게)'],
        ['굴소스', '1숟갈'],
        ['설탕', '2/3숟갈']
      ] },
      { type: 'h', text: '순서' },
      { type: 'ol', items: [
        '달궈진 팬에 식용유 10숟갈을 두르고, 앞다리살을 한 장씩 떼서 굽는다.',
        '고기가 어느 정도 익으면 대파·양파를 넣고 2분 더 볶는다.',
        '소스를 모두 넣고 5분 더 볶으면 완성.'
      ] }
    ],
    links: []
  },
  {
    id: 'n-gamjatang',
    cat: 'cooking', sub: 'main',
    title: '역대급 밥통수비드 순살 감자탕 (4인분)',
    summary: '자기 전 밥솥에 넣고 자면 아침에 고기가 완성. 저녁엔 10분 + 10분 + 1분만 끓이면 끝.',
    tags: ['감자탕', '수비드', '밥솥요리', '순살감자탕', '4인분', 'tori_at_home_'],
    instaReady: true,
    instaHook: '밥솥에 넣고 자면 아침에 감자탕 고기가 완성돼 있어요',
    date: '2026-12-03',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '@tori_at_home_ 님이 올린 레시피예요. 쿠쿠·쿠첸처럼 <strong>전기밥솥 보온 기능이 있는 집</strong>에서만 가능해요.' },
      { type: 'h', text: '고기 밑간' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['돼지 앞다리살', '1kg (뭉텅이)'],
        ['소금', '1T'],
        ['된장', '1T'],
        ['다진마늘', '2T'],
        ['미림', '3T'],
        ['후추', '톡톡톡톡']
      ] },
      { type: 'h', text: '양념장' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['고춧가루', '5T'],
        ['된장', '2.5T'],
        ['고추장', '깎아서 1T'],
        ['다진마늘', '3T'],
        ['다진생강', '0.5T'],
        ['간장', '2T'],
        ['멸치액젓', '1.5T'],
        ['다시다', '1T'],
        ['미림', '2T'],
        ['순후추', '0.5t']
      ] },
      { type: 'h', text: '찍먹소스' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['간장', '2T'],
        ['식초', '1.5T'],
        ['설탕', '1T'],
        ['물', '1T'],
        ['연겨자', '0.5T']
      ] },
      { type: 'h', text: '부재료' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['우거지', '한 주먹 (꾹 짜서)'],
        ['대파', '1주먹'],
        ['감자', '3개 (작게)'],
        ['사골육수', '500ml'],
        ['물', '700ml'],
        ['깻잎', '10장'],
        ['들깨가루', '3~5T'],
        ['청양고추', '1~2개 (선택)']
      ] },
      { type: 'h', text: '만드는 법' },
      { type: 'ol', items: [
        '<strong>자기 전</strong>: 돼지 앞다리살 1kg을 뭉텅이로 잘라 밑간한다.',
        '지퍼백 <strong>2중</strong>으로 담아 공기를 최대한 빼고 밀봉한다.',
        '밥솥 맨 밑에 종지 하나를 깔고(열선이 직접 닿는 것 방지) 지퍼백을 넣은 뒤, 따뜻한 물을 잠길 정도만 붓는다.',
        '위에 접시로 눌러 주고 뚜껑을 닫아 <strong>보온 모드로 밤새</strong> 둔다.',
        '<strong>아침</strong>: 찬물에 담가 식힌 뒤 냉장 보관 → <strong>저녁</strong>에 꺼낸다. 결이 보드라워서 안 부서져요.',
        '우거지를 꾹 짜서 양념장에 무쳐 냄비에 깔고, 대파 1주먹과 감자 3개(작게 잘라야 금방 익어요)를 올린다.',
        '고기 액기스(지퍼백에 고인 육즙)와 양념장, 사골육수 500ml, 물 700ml를 넣고 강불로 끓인다.',
        '끓기 시작하면 중강불로 10분 → 고기를 넣고 중불로 10분 더 → 깻잎 10장 북북 찢어 넣고 들깨가루 3~5T 취향껏 뿌려 약불 1분이면 완성.'
      ] },
      { type: 'callout', tone: 'info', icon: '🥣', text: '따뜻한 물은 <strong>끓인 물 : 찬물 = 2 : 1</strong>로 섞으면 온도가 딱 맞아요. 손 넣었을 때 1~2초 있다가 바로 뺄 정도의 따뜻함이면 OK.' },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '지퍼백은 재질이 <strong>PE / LLDPE</strong>이고 내열온도 <strong>80~100℃ 이상</strong>으로 표기된 제품만 쓰세요. 이중 지퍼락을 권해요.' },
      { type: 'callout', tone: 'info', icon: '💡', text: '끓이는 동안 짜지니까 <strong>물을 조금씩 넣으면서 간을 봐 주세요</strong>. 다진생강·멸치액젓은 웬만하면 꼭 써 주세요 — 생략하면 맛 차이가 크고, 다진생강은 고기 요리에 특히 잘 맞아요.' },
      { type: 'p', text: '찍먹소스는 건져낸 고기에 찍어 먹으면 돼요. 얼큰하게 먹고 싶으면 청양고추 1~2개를 마지막에 넣어 주세요.' }
    ],
    links: [
      { label: '@tori_at_home_ 원본 릴스', url: 'https://www.instagram.com/tori_at_home_/', note: 'instagram.com' }
    ]
  },
  {
    id: 'n-jikoba',
    cat: 'cooking', sub: 'main',
    title: '지코바 스타일 숯불 닭구이',
    summary: '닭다리살 껍질부터 굽고 떡사리·대파·청양고추 볶은 뒤 양념장 10가지. 마지막 토치질이 불맛 핵심.',
    tags: ['지코바', '숯불치킨', '닭구이', '닭다리살', '떡사리', '집밥'],
    date: '2026-12-04',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '지코바 숯불치킨 스타일 양념 닭구이예요. 양념장만 미리 섞어 두면 팬 하나로 끝나요.' },
      { type: 'h', text: '재료' },
      { type: 'table', head: ['재료', '준비'], rows: [
        ['닭다리살', '한입 크기로 자를 것'],
        ['떡사리', '물에 담가 불려 두기'],
        ['대파', '송송 썰기'],
        ['청양고추', '어슷 썰기 (매운맛은 취향껏)']
      ] },
      { type: 'h', text: '양념장' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['고춧가루', '3스푼'],
        ['설탕', '2스푼'],
        ['다시다', '1스푼'],
        ['간장', '4스푼'],
        ['맛술', '2스푼'],
        ['올리고당', '2스푼'],
        ['굴소스', '1스푼'],
        ['다진마늘', '1스푼'],
        ['후추', '톡톡톡'],
        ['물', '5스푼']
      ] },
      { type: 'h', text: '만드는 법' },
      { type: 'ol', items: [
        '떡사리는 물에 담가 불려 두고, 대파와 청양고추는 썰어 둔다.',
        '양념장 재료를 모두 섞어 미리 만들어 둔다.',
        '후라이팬에 닭다리살을 <strong>껍질 부분부터</strong> 굽고, 한입 크기로 자른다.',
        '대파·청양고추·떡사리를 넣어 노릇노릇하게 굽는다.',
        '양념장을 부어 골고루 섞어가며 볶으면 완성.',
        '토치로 한 번 그을려 주면 불맛까지 입혀져서 최고!'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '맛술은 일본 <strong>혼미린·미린풍</strong>이든 한국 <strong>미림</strong>이든 2스푼 그대로 넣으면 돼요. 없으면 소주 2스푼, 술이 부담되면 물 2스푼으로 대체해도 괜찮아요.' },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '닭 껍질 기름이 많이 나오면 키친타월로 한 번 쓱 닦아내세요 — 잡내가 싹 사라져요. 너무 달까 봐 걱정되면 설탕만 반 스푼 덜 넣어도 딱 맞아요.' }
    ],
    links: []
  },

  /* ───────── 추가: 살림·쇼핑 ───────── */
  {
    id: 'n-daiso',
    cat: 'living', sub: 'daiso',
    title: '테이블/침대 아래 딱 맞는 다이소 수납 꿀조합 품번',
    summary: '선반 1050811 + 바구니 중형 1028333 · 소형 1028334.',
    tags: ['다이소', '수납', '품번', '정리'],
    instaReady: true,
    instaHook: '다이소 품번 3개로 테이블 밑 수납 끝',
    date: '2026-11-26',
    blocks: [
      { type: 'table', head: ['품목', '품번', '메모'], rows: [
        ['선반', '1050811', '테이블·침대 아래 높이 맞춤'],
        ['바구니 중형', '1028333', ''],
        ['바구니 소형', '1028334', '']
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '품번 그대로 매장 직원에게 말하거나 다이소 앱에 검색하면 바로 찾을 수 있어요.' }
    ],
    links: []
  },
  {
    id: 'n-kup',
    cat: 'living', sub: 'travel',
    title: "도쿄 여행 당일 호텔 배송 앱 'Kup' (Kup Express)",
    summary: '돈키호테·드럭스토어 인기템을 오프라인보다 저렴하게, 당일 호텔로.',
    tags: ['도쿄여행', 'Kup', '호텔배송', '면세'],
    instaReady: true,
    instaHook: '도쿄 여행 필수템, 호텔로 당일 배송되는 쇼핑앱',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '돈키호테·드럭스토어·파미마 파우치 등 일본 인기템을 오프라인보다 저렴하게 주문해서 <strong>당일 호텔로</strong> 받는 쇼핑앱.' },
      { type: 'table', head: ['항목', '내용'], rows: [
        ['결제', '네이버페이 · 카카오페이 · 애플페이 모두 지원'],
        ['배송', '프로모션 기간 무료배송'],
        ['상품', '돈키호테 · 드럭스토어 · 파미마 파우치 등']
      ] },
      { type: 'callout', tone: 'info', icon: '🧳', text: '짐 들고 다니지 않고 호텔에서 받으면 동선이 확 줄어요.' }
    ],
    links: []
  },

  /* ───────── 추가: 인스타·부업 ───────── */
  {
    id: 'n-ai-video',
    cat: 'insta', sub: 'aivideo',
    title: '매일 크레딧 주는 무료 AI 영상 플랫폼 4곳',
    summary: '구글 Flow · Pickshot · Kling · Vidu. 매일 리필되는 무료 한도 비교.',
    tags: ['AI영상', 'Veo', '무료', '릴스'],
    instaReady: true,
    instaHook: '매일 크레딧 리필되는 무료 AI 영상 4곳',
    date: '2026-11-26',
    blocks: [
      { type: 'table', head: ['플랫폼', '무료 혜택', '메모'], rows: [
        ['구글 Flow (Veo 3.1)', '매일 50크레딧 리필', '영상 + 배경 사운드 동시 생성'],
        ['Pickshot', '매일 10편 무료 (5초/720p)', '워터마크 없음 · 개인/기업 구분 없음'],
        ['Kling AI (클링)', '매일 66크레딧 리필', '하루 5초 약 2개 · 고퀄 1티어'],
        ['Vidu (비두)', '새벽·비피크 시간대 무제한', '-']
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '하루에 쓸 양이 정해져 있으니 밤에 하나씩 돌려놓고 아침에 모아 쓰는 식이 편해요.' }
    ],
    links: []
  },
  {
    id: 'n-instagram-money',
    cat: 'insta', sub: 'money',
    title: 'AI 영상·정보성 인스타 수익화 & 광고 단가 공식',
    summary: '조회수 수익은 없음 → 광고 단가 계산법과 CPP 플랫폼까지.',
    tags: ['인스타수익화', '광고단가', 'CPP', '계정관리'],
    instaReady: true,
    instaHook: '팔로워 1만, 광고 단가 계산하는 법',
    date: '2026-11-26',
    blocks: [
      { type: 'h', text: '수익 구조' },
      { type: 'p', text: '인스타는 조회수 자체로 돈이 되지 않아요. ① 광고(DM·메일 — <strong>스팸함도 확인!</strong>)나 ② 조회수 보상 플랫폼(CPP)을 씁니다.' },
      { type: 'p', text: 'CPP: <strong>domo · frameo · pixverse · capcut(크레딧)</strong>' },
      { type: 'h', text: '광고 단가 기준' },
      { type: 'ul', items: [
        '최신 릴스 10~12개의 조회수 <strong>중앙값</strong>을 본다 (5~6번째 영상 평균값).',
        '팔로워 1만 명부터 광고 문의가 시작된다.'
      ] },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '도우인·샤오홍슈 영상을 그대로 퍼오면 원작자 신고로 계정이 막힐 수 있어요. 직접 찍은 영상을 자동화로 편집하는 쪽이 오래 감니다.' }
    ],
    links: []
  },
  {
    id: 'n-claude-gpt',
    cat: 'insta', sub: 'automate',
    title: '클로드 + GPT 영상 편집 시간 단축 루틴',
    summary: '기존 2~3시간 편집 → 20분. GPT로 명령어 만들고 클로드에 넣기.',
    tags: ['클로드', 'GPT', 'CapCut', '자동화'],
    instaReady: true,
    instaHook: '편집 3시간을 20분으로 줄인 GPT×클로드 루틴',
    date: '2026-11-26',
    blocks: [
      { type: 'ol', items: [
        'GPT에게 원하는 기능을 설명한다 (영상 편집, CapCut 빌드, 자동 DM 등).',
        '그 기능을 구현할 <strong>클로드용 명령어</strong>를 만들어 달라고 요청한다.',
        '만든 명령어를 클로드에 붙여넣고 돌린다.',
        '테스트하고, 수정할 부분은 다시 GPT로 보내 명령어를 다듬는다.'
      ] },
      { type: 'callout', tone: 'info', icon: '⏱️', text: '기존 2~3시간 걸리던 편집이 20분으로 줄었어요.' }
    ],
    links: []
  },
  {
    id: 'n-blog-6',
    cat: 'insta', sub: 'blog',
    title: '네이버 블로그 수익화 6단계 순서',
    summary: '애드포스트 → 쇼핑커넥트 → CPA → 원고료 → 숏폼. 순서가 중요.',
    tags: ['블로그', '애드포스트', '쇼핑커넥트', '수익화'],
    instaReady: true,
    instaHook: '블로그 수익화는 순서가 반이에요 — 6단계 로드맵',
    date: '2026-11-26',
    blocks: [
      { type: 'ol', items: [
        '글을 20개쯤 쌓고 <strong>애드포스트</strong>를 신청한다.',
        '본문에 광고를 자연스럽게 배치한다.',
        '일 방문 100명을 넘기면 <strong>쇼핑커넥트(쇼커)</strong>.',
        '여행글에 <strong>CPA</strong>를 붙인다 (숙소·이심 제휴).',
        '원고료 제안을 기다린다.',
        '클립·숏폼 라인으로 확장한다.'
      ] },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '처음부터 광고판처럼 만들면 검색 노출이 떨어질 수 있어요. 순서를 지키는 게 답.' }
    ],
    links: []
  },
  /* ───────── 추가: 라면·분식 ───────── */
  {
    id: 'n-jjaegaechi',
    cat: 'cooking', sub: 'ramen',
    title: "전라도 아재 비법 '짜계치' 황금 레시피",
    summary: '물 300ml만. 액젓 반 숟갈·설탕 반 숟갈을 처음부터 넣고 같이 끓이기.',
    tags: ['짜계치', '라면', '짜장라면', '꿀조합'],
    instaReady: true,
    instaHook: '짜계치 물 300ml, 처음부터 다 넣고 끓이면 끝',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: feed.on.kr' },
      { type: 'table', head: ['재료', '분량'], rows: [
        ['물', '300ml'],
        ['참치액젓 (또는 꽃게·홍게 액젓)', '커피숟갈 1/2'],
        ['설탕', '커피숟갈 1/2'],
        ['들기름', '커피숟갈 1']
      ] },
      { type: 'h', text: '핵심 순서' },
      { type: 'ol', items: [
        '물은 <strong>300ml</strong>만 넣는다.',
        '가루스프 + 건더기스프 + 참치액젓 반 숟갈 + 설탕 반 숟갈을 <strong>처음부터 다</strong> 넣는다.',
        '같이 끓여서 면에 간이 배게 한다.',
        '마지막에 <strong>들기름 커피숟갈 1개</strong>를 뿌려 마무리한다.'
      ] },
      { type: 'callout', tone: 'info', icon: '✨', text: '들기름이 비린내를 잡고 감칠맛을 확 올려줘요.' }
    ],
    links: []
  },

  /* ───────── 추가: 인스타·부업 ───────── */
  {
    id: 'n-shorts-script',
    cat: 'insta', sub: 'script',
    title: '쇼핑 숏폼·릴스 터지는 4단계 대본 공식',
    summary: '경쟁 훅 10개 수집 → 리뷰 30개로 15초 대본 → 생활 장면으로 교체 → 3초 A/B 3세트.',
    tags: ['숏폼', '릴스', '대본', '후킹'],
    instaReady: true,
    instaHook: '쇼핑 숏폼 터지는 대본, 4단계면 됩니다',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: ai.balt' },
      { type: 'ol', items: [
        '웹 검색으로 잘 팔리는 경쟁 숏폼의 <strong>첫 3초 후킹 문장 10개</strong>와 <strong>패턴 5가지</strong>를 모은다.',
        '실제 제품 리뷰 30개를 붙여서 <strong>“지갑 연 이유 3가지”</strong>로 15초 대본을 짠다.',
        '광고 티 나는 지루한 설명은 잘라내고 <strong>“생활 속 장면 묘사 1줄”</strong>로 교체한다.',
        '첫 3초 <strong>A/B 테스트 3세트</strong>(공포형 · 숫자형 · 반전형)를 뽑아 둔다.'
      ] },
      { type: 'callout', tone: 'info', icon: '🎬', text: '첫 3초만 바꿔 3세트를 돌려 보면 어떤 훅이 먹히는지 데이터로 남아요.' }
    ],
    links: []
  },
  {
    id: 'n-ai-shopping-shorts',
    cat: 'insta', sub: 'shorts',
    title: 'AI 쇼핑 숏폼 8단계 프롬프트 & 레퍼런스',
    summary: '상품 사진 3장 → 15초 영상. 자막·하이라이트·색감까지 한 번에.',
    tags: ['숏폼', '프롬프트', '마브로', '쇼츠'],
    instaReady: true,
    instaHook: '상품 사진 3장으로 쇼핑 숏폼 만드는 순서',
    date: '2026-11-26',
    blocks: [
      { type: 'h', text: '프롬프트 흐름' },
      { type: 'ol', items: [
        '상품 사진 3장으로 <strong>15초 영상</strong>을 만든다.',
        '<strong>3초 훅 + 15초 구매 대본</strong>을 붙인다.',
        '음소거로 봐도 읽히게 <strong>큰 가격·할인율 자막</strong>을 넣는다.',
        '긴 리뷰에서 <strong>15초 하이라이트 5개</strong>를 추출한다.',
        '택배상자 배경을 지우고 색감을 보정한다.',
        '시리즈끼리 톤을 통일한다.'
      ] },
      { type: 'h', text: '레퍼런스' },
      { type: 'p', text: '<strong>마브로(mavro)</strong> — 반응 좋았던 브랜드 협찬 릴스·쇼츠를 품목별로 모아 둔 벤치마킹 사이트.' },
      { type: 'callout', tone: 'info', icon: '🔍', text: '유튜브 쇼츠는 크롬 시크릿모드로 “구독자 대비 조회수 높은 영상”을 찾아 그 편집법을 벤치마킹.' }
    ],
    links: []
  },

  /* ───────── 추가: 스레드·숏폼·요리 인스타 ───────── */
  {
    id: 'n-thread-affiliate',
    cat: 'insta', sub: 'thread',
    title: '스레드 제휴 글 터지는 8단계 AI 프롬프트',
    summary: '고민 캐내기 → 25자 오프닝 → 280자 본문 → 링크 유도 → 반박 대응.',
    tags: ['스레드', '제휴', '프롬프트', '280자'],
    instaReady: true,
    instaHook: '스레드 제휴 글, 이 8단계로 씁니다',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: playto876' },
      { type: 'ol', items: [
        '<strong>고민 캐내기</strong> — 타깃의 불평 5개를 뽑고 상품과 연결한다.',
        '<strong>문제제기 오프닝</strong> — 25자 이내로 장면·감정을 묘사하고, 해결책은 늦게 꺼낸다.',
        '<strong>3-1 사용 장면형</strong> — 메모를 기반으로 280자, “그 뒤로 이렇게 됐다”로 잇는다.',
        '<strong>3-2 안 써본 상품형</strong> — 스펙·Q&A를 생활 언어로 번역한다. 체험 표현은 금지.',
        '<strong>링크 유도</strong> — 자기선택형으로: “우리 집 크기에 맞는지 확인해 봐”.',
        '<strong>3단 가격 추천</strong> — 저·중·고로 나눠 제안한다.',
        '<strong>반박 댓글 대응</strong> — 제휴임을 솔직히 인정하고 단점 1개를 같이 쓴다.',
        '<strong>연재형</strong> — 1편에는 링크를 넣지 않는다.',
        '<strong>성과 비교 분석</strong> — 편별 반응을 비교해 다음 글에 반영한다.'
      ] },
      { type: 'callout', tone: 'info', icon: '🧵', text: '3-1(써본 상품)과 3-2(안 써본 상품) 중 뭘 쓸지 먼저 정하면 대본이 훨씬 빨라져요.' }
    ],
    links: []
  },
  {
    id: 'n-claude-capcut',
    cat: 'insta', sub: 'shorts',
    title: '클로드 + 캡컷 30초 여행·일상 쇼츠 루틴',
    summary: '클로드가 컷 설계, 캡컷은 자르기·자막. 영상 목록은 한 줄 메모로.',
    tags: ['클로드', '캡컷', '쇼츠', '여행영상'],
    instaReady: true,
    instaHook: '30초 쇼츠, 클로드+캡컷으로 20분에',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: th.aiinfo' },
      { type: 'table', head: ['도구', '역할'], rows: [
        ['클로드', '컷 설계'],
        ['캡컷', '자르기 · 자막'],
        ['영상 목록', '한 줄 메모']
      ] },
      { type: 'h', text: '클로드에 던지는 프롬프트' },
      { type: 'p', text: '“30초 쇼츠에 쓸 장면 7개 골라서 순서·초수·한 줄 자막 정해줘”' },
      { type: 'callout', tone: 'warn', icon: '💡', text: '영상 보면서 자르다 지치지 말고, 한 줄 메모로 장면을 먼저 고르세요.' }
    ],
    links: []
  },
  {
    id: 'n-cooking-insta-rules',
    cat: 'insta', sub: 'money',
    title: '요리 인스타 하면서 깨달은 10가지 룰',
    summary: '3시간 요리보다 10분 3분컷. 썸네일·계절감·냉털이 답.',
    tags: ['요리인스타', '릴스', '썸네일', '조회수'],
    instaReady: true,
    instaHook: '요리 인스타, 3시간 정성보다 3분컷이 터집니다',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: foodgasm.recipe · 캡처에서 확인된 5가지부터 정리.' },
      { type: 'ul', items: [
        '3시간 정성 요리보다 <strong>10분 자취생 3분컷</strong>이 조회수가 폭발한다.',
        '썸네일은 자극적으로 — “이거 넣었더니 대기업 맛남”.',
        '라면 + 불닭소스는 무적 치트키.',
        '계절감을 탄다 — 여름 열무국수, 겨울 붕어빵·고구마.',
        '냉털 요리가 잘 먹힌다.'
      ] }
    ],
    links: []
  },

  /* ───────── 추가: 미용·건강 ───────── */
  {
    id: 'n-bath-5',
    cat: 'beauty', sub: 'body',
    title: '피로·붓기·생리통 잡는 입욕제 5종 비교',
    summary: '근육 이완부터 쿨링·각질까지. 가격과 스쿱 양까지 정리.',
    tags: ['입욕제', '반신욕', '붓기', '생리통'],
    instaReady: true,
    instaHook: '붓기·생리통엔 이 입욕제, 가격별로 정리했어요',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: primmjena' },
      { type: 'table', head: ['제품', '가격', '사용량', '언제'], rows: [
        ['바스크린 초록이(마그네슘)·파랑이(칼슘)', '19,300원 / 9,900원', '뚜껑 1컵', '근육 이완'],
        ['오리지널 약탕 입욕제 박하뇌', '30,500원', '3스쿱', '시원한 쿨링 (과다 투입 시 추움 주의)'],
        ['딸라스파 발네오 배쓰 솔트', '67,000원', '2스쿱', '다리 부은 날 · 향기 최고'],
        ['딸락스파 엑스폴리에이팅 마린 솔트', '77,000원', '2스쿱', '반신욕 + 묵은 각질 관리'],
        ['휴온재 강화 어린약쑥 입욕제', '23,900원', '—', '몸 찬 날 · 생리 전후 찜질 느낌']
      ] },
      { type: 'callout', tone: 'info', icon: '🛁', text: '붓기엔 발네오, 찬 몸엔 어린약쑥, 각질엔 마린 솔트로 나눠 쓰면 좋아요.' }
    ],
    links: []
  },
  {
    id: 'n-daiso-palette',
    cat: 'beauty', sub: 'daisocosmetic',
    title: '다이소 1,000원 4구 커스텀 팔레트 품번',
    summary: '품번 343002431. 립·치크·크림 섀도우 소분해 들고 다니기.',
    tags: ['다이소', '팔레트', '품번', '소분'],
    instaReady: true,
    instaHook: '다이소 1,000원으로 4구 팔레트 만들기',
    date: '2026-11-26',
    blocks: [
      { type: 'table', head: ['품명', '내용'], rows: [
        ['제품', '커스텀 수납케이스 이너 B (일본제)'],
        ['품번', '343002431'],
        ['가격', '1,000원'],
        ['용도', '립 · 치크 · 크림 섀도우 소분 휴대용']
      ] },
      { type: 'callout', tone: 'info', icon: '💄', text: '품번 그대로 매장에 물어보거나 다이소 앱에 검색하면 바로 나와요.' }
    ],
    links: []
  },
  {
    id: 'n-just-scalp',
    cat: 'beauty', sub: 'hair',
    title: '유스트 풍성한 머리숱 두피·모발 케어',
    summary: '백·노·삼으로 목·두피를 풀고, 유스트 발삼 + 오일 3종 배합 마사지.',
    tags: ['유스트', '두피', '머리숱', '홈케어', '괄사'],
    date: '2026-11-27',
    blocks: [
      { type: 'h', text: '1. 사전 케어' },
      { type: 'p', text: '백·노·삼을 섞어 뒷목과 두피를 손이나 괄사로 천천히 풀어 준다. 얼굴이 확 맑아진다고.' },
      { type: 'h', text: '2. 오일 배합' },
      { type: 'ol', items: [
        '휴대용 용기에 유스트 발삼 제품을 가득 넣는다.',
        '레몬오일 8~10방울, 안티스트레스오일 10방울, 티트리오일 10방울을 섞는다.',
        '가르마 타서 구석구석 도포한 뒤 마사지해 준다.'
      ] },
      { type: 'callout', icon: '⚠️', text: '유스트 제품은 효능이 강한 편이라 소량씩 테스트한 뒤 본인에게 맞게 조절하고, 꾸준히 쓰는 게 중요해요.' }
    ],
    links: []
  },
  {
    id: 'n-supplement-timing',
    cat: 'beauty', sub: 'supplement',
    title: '시간대별 영양제 복용 루틴',
    summary: '아침 공복 · 아침/점심 식후 · 저녁 식후 3구간. 홍삼·철분은 위 약하면 식후로.',
    tags: ['영양제', '복용법', '루틴', '건강'],
    date: '2026-11-27',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '출처: jing_unni 인스타그램. 시간대마다 목적이 달라요.' },
      { type: 'h', text: '1. 아침 공복 — 몸 깨우기' },
      { type: 'ul', items: [
        '유산균',
        '비타민 B',
        '엽산',
        '콜라겐',
        '홍삼 (위가 약하면 식후)',
        '철분 (위가 약하면 식후)'
      ] },
      { type: 'h', text: '2. 아침 or 점심 식후 — 에너지·항산화' },
      { type: 'ul', items: [
        '멀티비타민',
        '지용성 비타민 (A, D, E, K)',
        '코엔자임 Q10',
        '루테인',
        '아연',
        'MSM'
      ] },
      { type: 'h', text: '3. 저녁 식후 — 회복·염증 관리' },
      { type: 'ul', items: [
        '오메가3',
        '비타민C',
        '칼슘',
        '마그네슘',
        '밀크씨슬'
      ] }
    ],
    links: []
  },

  /* ───────── 추가: 살림·쇼핑 ───────── */
  {
    id: 'n-daiso-febreze',
    cat: 'living', sub: 'daisolife',
    title: '다이소 2,000원 향따템 페브리즈 다우니',
    summary: '비싼 니치 향수보다 반응 좋았던 가성비 섬유향수.',
    tags: ['다이소', '페브리즈', '섬유향수', '가성비'],
    instaReady: true,
    instaHook: '2,000원인데 향수보다 반응 좋은 섬유향수',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '다이소 <strong>2,000원</strong> 페브리즈 핑크 다우니향. 비싼 니치 향수보다 반응이 좋았던 가성비 섬유향수.' },
      { type: 'table', head: ['제품', '가격', '구분'], rows: [
        ['페브리즈 핑크 다우니향', '2,000원', '섬유향수']
      ] }
    ],
    links: []
  },
  {
    id: 'n-ulsan-food',
    cat: 'living', sub: 'food',
    title: '울산 로컬 맛집 도장깨기 리스트',
    summary: '1점·2점·3점 단계별 29곳. 부라더고깃집부터 식신통삼겹구이까지.',
    tags: ['울산맛집', '로컬', '도장깨기', '리스트'],
    instaReady: true,
    instaHook: '울산 로컬 맛집, 이 순서로 도장깨기',
    date: '2026-11-26',
    blocks: [
      { type: 'p', text: '출처: hongyami_ · 가 본 곳은 체크해 두기.' },
      { type: 'h', text: '1점 — 먼저 갈 곳' },
      { type: 'checklist', items: [
        '부라더고깃집', '샤랑도', '하동식당', '원조대구막창', '뚱이한우국밥',
        '계원닭집', '조포닭발', '대밭골돼지국밥', '북경손짜장', '아키라'
      ] },
      { type: 'h', text: '2점' },
      { type: 'checklist', items: [
        '진미콩칼국수', '밀양시골밥상', '풍로옥', '산동만두', '연춘참숯석쇠구이',
        '미진돌곱창', '경주손칼국수', '종가돼지국밥', '83왕소금구이', '정자항산오징어'
      ] },
      { type: 'h', text: '3점' },
      { type: 'checklist', items: [
        '변강쇠숯불촌', '산정생불고기', '가무댕댕', '돌집민물장어', '언양기와집불고기',
        '청수골가든', '진하꽃게전문점', '거부돌곱창', '식신통삼겹구이'
      ] }
    ],
    links: []
  },

  /* ───────── 내 메모 ───────── */
  {
    id: 'n-running-gear',
    cat: 'memo',
    title: '🏃‍♀️ 후회없는 러닝템 종결 리스트',
    summary: '끝판왕보다 한 번 사면 종결. 모자부터 양말까지 부위별로 정리한 러닝템.',
    tags: ['러닝', '러닝템', '종결템', '러닝복', '데카트론', '아크테릭스'],
    date: '2026-11-27',
    blocks: [
      { type: 'callout', tone: 'info', icon: '💬', text: '지극히 주관적인 리스트예요. 끝판왕 개념보다 <strong>한 번 사면 종결</strong>로 오래 써도 되는 기준으로 골랐어요.' },
      { type: 'h', text: '모자' },
      { type: 'ul', items: [
        '아크테릭스 노반',
        '아크테릭스 노반 매쉬',
        '데카트론'
      ] },
      { type: 'h', text: '반팔' },
      { type: 'ul', items: [
        '아크테릭스 노반',
        '파타고니아 캐필린',
        '아식스 메타런',
        '나이키 에어로스위프트',
        '데카트론 500, 900'
      ] },
      { type: 'h', text: '싱글렛' },
      { type: 'ul', items: [
        '아식스 메타스피드, 메타런',
        '나이키 에어로스위프트',
        '퓨마 울트라위브, 울트라스펀',
        '데카트론 900'
      ] },
      { type: 'h', text: '쇼츠' },
      { type: 'ul', items: [
        '아식스 메타런 스플릿',
        '아식스 5인치 쇼츠',
        '나이키 에어로스위프트 2인치',
        '나이키 에어로스위프트 4인치',
        '데카트론 5인치'
      ] },
      { type: 'h', text: '타이즈' },
      { type: 'ul', items: [
        '나이키 라바루프'
      ] },
      { type: 'h', text: '양말' },
      { type: 'ul', items: [
        '데카트론 킵런 500 중목',
        '나이키 스파크 라이트 웨이트',
        'cep 코어런',
        'c2 페이서 엘리트'
      ] }
    ],
    links: []
  },

  /* ───────── 추가: 국수·면요리 ───────── */
  {
    id: 'n-bibim-guksu',
    cat: 'cooking', sub: 'noodle',
    title: '킴서울 비빔국수',
    summary: '양념장 8가지 섞고 3분 삶은 소면에 버무리면 끝. 오이·상추·김은 기호대로.',
    tags: ['비빔국수', '소면', '양념장', '킴서울', '면요리', '간단레시피'],
    date: '2026-12-05',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '유튜브 <strong>킴서울 KIM SEOUL</strong>이 고정 댓글에 올린 레시피예요. 양념장만 미리 섞어 두면 소면 삶는 3분이면 완성.' },
      { type: 'h', text: '양념장 재료' },
      { type: 'table', head: ['재료', '양'], rows: [
        ['고추장', '2스푼'],
        ['식초', '2스푼'],
        ['설탕', '1스푼'],
        ['매실액', '1스푼'],
        ['다진마늘', '1스푼'],
        ['간장', '1스푼'],
        ['참기름', '1스푼'],
        ['물', '5스푼'],
        ['통깨', '솔솔']
      ] },
      { type: 'h', text: '만드는 법' },
      { type: 'ol', items: [
        '고추장·식초·설탕·매실액·다진마늘·간장·참기름·물 5스푼에 통깨를 넣고 모두 잘 섞어 양념장을 만든다.',
        '소면을 <strong>3분</strong> 삶아 찬물에 헹구고 물기를 뺀다.',
        '삶은 소면에 양념장을 넣고 골고루 버무리면 끝.',
        '오이·상추·김 등은 기호에 맞춰 올려 먹는다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '물 5스푼이 양념장 농도를 맞춰 줘요. 면은 얼음물에 헹구면 더 쫄깃하고, 버무린 뒤 10분쯤 두면 양념이 면에 배요.' },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '매실액이 없으면 설탕이나 올리고당 1스푼으로 대신해도 돼요. 고추장이 단 제품이면 설탕은 반 스푼만 넣으세요.' }
    ],
    links: [
      { label: '킴서울 KIM SEOUL 유튜브 (@kimseoul638)', url: 'https://www.youtube.com/@kimseoul638', note: 'youtube.com' }
    ]
  },

  /* ───────── 추가: 생활·꿀팁 ───────── */
  {
    id: 'n-philips-2100',
    cat: 'living', sub: 'tips',
    title: '필립스 2100 커피머신 맛·크레마·온도 세팅 꿀팁',
    summary: '전원 끄고 커피잔↕ 버튼 3초 → 물 온도 3칸(최대). 분쇄도·리스트레토·크레마 습관까지.',
    tags: ['필립스2100', '커피머신', '에스프레소', '크레마', '홈카페', '꿀팁'],
    instaReady: true,
    instaHook: '필립스 커피머신 물맛 나는 이유, 전원 끄고 이 버튼 3초만 누르세요',
    date: '2026-12-22',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '필립스 2100은 기본 세팅대로 내리면 <strong>물 온도 보통 1칸</strong>에 굵게 갈려서 맹물처럼 밍밍하기 쉬워요. 온도 3칸(최대)만 올려도 고소함·단맛이 확 살아나요.' },
      { type: 'h', text: '1. 추출 물 온도 최대(3칸) 올리기' },
      { type: 'ol', items: [
        '왼쪽 끝 <strong>⏻ 전원 버튼</strong>을 눌러 머신을 끈다. (전원 코드는 꽂힌 상태여야 해요)',
        '꺼진 상태에서 가운데 <strong>My Coffee Choice 오른쪽 칸</strong> — <strong>커피잔 위에 위아래 화살표(↕)가 그려진 버튼</strong>(Calc/Clean 바로 위)을 <strong>3초 정도 꾹</strong> 누른다 → 불빛이 켜진다.',
        '같은 <strong>커피잔+↕ 버튼</strong>을 톡톡 눌러 <strong>불빛 3칸(최대)</strong>에 맞춘다.',
        '오른쪽 끝 <strong>▶■ 버튼</strong>을 눌러 저장하고 다시 전원을 켠다.'
      ] },
      { type: 'callout', tone: 'info', icon: '💡', text: '전원이 꺼진 상태여도 터치가 먹으니 꾹 한 번 눌러 보세요. 출고 기본값이 보통 1칸이라 모르는 사람이 많아요.' },
      { type: 'h', text: '2. 리스트레토(초진한 샷) 커스텀 물 양 저장' },
      { type: 'ol', items: [
        '머신이 켜진 상태에서 <strong>Espresso x1 버튼</strong>을 <strong>3초 동안 꾹</strong> 누른다.',
        '오른쪽 <strong>▶■ 버튼 불빛이 깜빡이면</strong> 손을 뗀다. (알아서 원두를 갈고 추출을 시작해요)',
        '컵에 원하는 양(<strong>소주잔 반 잔 정도</strong>)만큼 진하게 찼을 때 <strong>▶■ 버튼</strong>을 눌러 멈추면 앞으로 그 양대로 저장된다.'
      ] },
      { type: 'callout', tone: 'info', icon: '☕', text: '매뉴얼상 커스텀 저장은 물 양 <strong>3칸(최대)</strong> 자리에 저장돼요. 저장 뒤엔 물 양 3칸 켜진 상태로 뽑으면 그 양만큼 나와요.' },
      { type: 'h', text: '3. 분쇄도 & 기본 추출 세팅' },
      { type: 'ul', items: [
        '<strong>분쇄도 조절은 반드시 원두 갈리는 소리 날 때(모터 돌아갈 때만!)</strong> 한 칸씩 조이기. 멈췄을 때 돌리면 고장 위험이 있어요.',
        '분쇄도는 <strong>3~4단계</strong> 추천. 변경 후 <strong>2~3잔</strong> 내려야 이전 가루가 빠지고 반영돼요.',
        '<strong>아로마(원두량) 3칸(최대)</strong> + <strong>물 양 1칸</strong> + <strong>Espresso x1</strong>(또는 x2)로 진하게 뽑아서 물·얼음 타기. 아메리카노 버튼으로 길게 뽑지 않기.',
        '카페처럼 진하게 마시려면 <strong>Espresso x2</strong> — 원두를 두 번 갈아 2샷(약 18g)을 뽑아 원두 양이 카페 아메리카노와 비슷해져요.',
        '원두는 로스팅 후 <strong>7일 이상 지난 중강배전 에스프레소 블렌드</strong>가 전자동 머신에서 크레마와 묵직한 맛이 잘 나와요.'
      ] },
      { type: 'callout', tone: 'info', icon: '⚖️', text: '입문용 전자동 머신은 한 번에 원두가 8~9g밖에 안 들어가서(아로마 3칸이 약 9~10g 최대) 카페처럼 묵직한 맛엔 한계가 있어요. 온도 최대 + 분쇄도 3단계 + Espresso x2로 최대한 진하게 뽑아 보세요.' },
      { type: 'h', text: '4. 크레마 & 맛 살리는 실전 습관' },
      { type: 'ul', items: [
        '<strong>노즐 내리기:</strong> 추출구 노즐을 컵 바로 위까지 쭉 내려서 받기. 높은 데서 떨어지면 크레마가 깨져요.',
        '<strong>컵 예열:</strong> 전원 켤 때 나오는 뜨거운 헹굼물을 마실 컵에 받아 데운 뒤 버리고 추출하기. 온도가 안 식어서 향이 훨씬 잘 살아요.',
        '<strong>추출 그룹 세척:</strong> 일주일에 한 번 옆문을 열어 추출 그룹을 빼서 미지근한 물로만 헹구기. 커피 기름때가 빠져 텁텁한 잡맛이 사라져요.',
        '<strong>원두 팁:</strong> 로스팅 후 7일 이상 지난 중강배전 에스프레소 블렌드. 갓 볶은 지 5일 안 된 원두는 가스 때문에 싱거울 수 있어요.'
      ] }
    ],
    links: []
  },

  /* ───────── 추가: 사우나 꿀팁 & 완벽 루틴 ───────── */
  {
    id: 'n-sauna-routine',
    cat: 'beauty', sub: 'body',
    title: '사우나 꿀팁 & 완벽 루틴 (온탕→건식→냉탕 3세트)',
    summary: '샤워 → 온탕 5분 → [건식 10분 → 샤워 → 냉탕 3분]×3 → 마무리 샤워. 아아는 물·이온음료와 함께, 냉탕은 1~2분 + 외기욕 5~10분.',
    tags: ['사우나', '사우나루틴', '냉탕', '외기욕', '토토노우', '아이스아메리카노', '러너회복'],
    instaReady: true,
    instaHook: '사우나에 아이스아메리카노 챙겨가도 되는데, 물을 같이 안 챙기면 어지러워요',
    date: '2026-12-30',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '원본: 스레드 <strong>@t.dolmuk</strong> 님이 공유한 <strong>@million.library</strong> 사우나 루틴. "사우나할 때 아이스 아메리카노 꼭 챙겨 가세요" + 아래 3세트 루틴으로 <strong>"몸이 가벼워집니다"</strong> 후기예요. 여기에 의학·실전 보완점을 얹었어요.' },
      { type: 'h', text: '1. 원본 스레드 루틴 — 3세트' },
      { type: 'table', head: ['단계', '동작', '시간'], rows: [
        ['① 준비', '샤워', '—'],
        ['② 워밍업', '온탕 입욕', '5분'],
        ['③ 반복 ×3세트', '건식 사우나 → 샤워 → 냉탕', '10분 → 짧게 → 3분'],
        ['④ 마무리', '샤워', '—']
      ] },
      { type: 'callout', tone: 'info', icon: '🧺', text: '원본은 <strong>아이스 아메리카노를 바구니에 챙겨</strong> 마시는 루틴이에요. 다만 그대로 따라 하면 카페인·탈수 때문에 어지러울 수 있어서, 아래 2~5번 보완점은 꼭 같이 보세요.' },
      { type: 'h', text: '2. 아아(카페인)는 조금씩 + 생수·이온음료는 필수' },
      { type: 'p', text: '카페인은 <strong>이뇨 작용</strong>과 <strong>심박 상승</strong>을 일으켜요. 사우나에서 땀으로 빠지는 수분에 겹치면 <strong>탈수·어지럼증·두근거림</strong>이 오기 쉬워요.' },
      { type: 'ul', items: [
        '<strong>아아는 기분전환용으로 조금씩</strong> — 세트 사이에 벌컥벌컥 마시지 않기.',
        '<strong>맹물이나 이온음료를 반드시 함께</strong> 챙기기. 사우나 3세트면 땀으로 수분·전해질이 빠지니 <strong>생수 500ml~1L + 이온음료 한 병</strong>이 안전해요.',
        '카페인에 예민하거나 공복이면 아아는 빼고 <strong>물·이온음료만</strong> 마시기.',
        '마지막 세트가 끝난 뒤에도 물 한 잔 더 — 목마름을 느끼기 전에 미리 마시는 게 포인트.'
      ] },
      { type: 'h', text: '3. 냉탕 3분은 1~2분으로 줄이고, 외기욕(휴식) 5~10분 넣기' },
      { type: 'p', text: '핀란드·일본 사우나의 정석은 <strong>사우나 → 냉탕 → 외기욕(휴식)</strong> 3단계예요. 냉탕에서 나와 바로 다음 세트로 들어가지 않고 <strong>벤치에서 쉽는 시간</strong>이 있어야 부교감신경이 올라오며 ‘토토노우(整う)’가 와요.' },
      { type: 'ul', items: [
        '<strong>초보·컨디션 저하:</strong> 냉탕 3분은 길어요. <strong>1~2분(또는 30초~1분)</strong>으로 끊고, 미지근한 샤워로 온도 충격을 줄이세요.',
        '<strong>냉탕 직후:</strong> 벤치로 와서 <strong>물기를 닦고 5~10분 휴식</strong>. 수건·가운으로 보온하고 숨을 고르기.',
        '<strong>세트 구성:</strong> 사우나 5~15분 → 냉탕 1~3분 → 외기욕 5~15분, <strong>2~3세트</strong>. 익숙해지면 외기욕을 10분 이상으로.',
        '휴식 없이 사우나·냉탕만 반복하면 힐링이 아니라 노동이 돼요. 어지럽거나 가슴이 두근거리면 그날은 여기서 끝.'
      ] },
      { type: 'h', text: '4. 모발·피부 보호 & 시간대' },
      { type: 'ul', items: [
        '<strong>젖은 수건 터번이나 사우나 모자</strong> — 두피·머릿결의 열 손상을 막고 얼굴이 먼저 뜨거워지는 것도 줄여요.',
        '<strong>나온 뒤 3분 안에 보습</strong> — 땀이 식으면서 피부가 건조해지기 전에 로션·에센스, 머리는 헤어 오일 한 방울.',
        '사우나 전후 <strong>샤워로 땀·염분 씻기</strong>. 냉탕 들어가기 전 샤워는 매너이기도 해요.',
        '<strong>공복 직후·과음 직후·출혈/염증 급성기</strong>에는 고온 사우나와 입욕을 피하기.'
      ] },
      { type: 'callout', icon: '⚠️', text: '특히 <strong>과음 직후</strong>는 탈수 + 심혈관 부담이 커서 위험해요. 공복 직후엔 저혈당으로 어지러울 수 있으니 뭐라도 조금 먹고 들어가세요.' },
      { type: 'h', text: '5. 러너 리커버리 — 장거리 뛴 날은 사우나를 다음 날로' },
      { type: 'p', text: '10km~하프마라톤 직후 고온 사우나를 하면 체온·탈수 부담이 커져 오히려 회복이 늦어질 수 있어요.' },
      { type: 'ul', items: [
        '<strong>대회·장거리 러닝 당일:</strong> 미지근한 물의 냉온 교대욕(샤워)이나 가벼운 스트레칭, 식사·수분 보충 먼저.',
        '<strong>고온 사우나 3세트는 다음 날:</strong> 늦은 근육통·피로 리셋에 더 유리해요.',
        '러닝 전날 밤 사우나는 짧게 — 잠들기 직전 장시간 온열은 몸을 너무 달궈 오히려 뒤척일 수 있어요.'
      ] },
      { type: 'h', text: '6. 바구니에 챙길 것' },
      { type: 'ul', items: [
        '생수 1병(500ml~1L) 또는 이온음료',
        '아이스 아메리카노 — 기분전환용, 조금씩 (카페인 예민하면 생략)',
        '수건 2장(몸용·머리 터번용) 또는 사우나 모자',
        '보습제(로션·에센스·헤어 오일) — 나온 뒤 3분 안에',
        '여분 속옷·양말, 갈아입을 옷',
        '8~10분 타이머용 스마트워치·모래시계'
      ] }
    ],
    links: [
      { label: '원본 스레드 @t.dolmuk (Threads)', url: 'https://www.threads.com/@t.dolmuk', note: 'threads.com' },
      { label: '루틴 원안 @million.library (Threads)', url: 'https://www.threads.com/@million.library', note: 'threads.com' }
    ]
  },

  /* ───────── 추가: 기본기·손질 (쌀 씻기 5단계) ───────── */
  {
    id: 'n-rice-washing',
    cat: 'cooking', sub: 'basics',
    title: '윤기 좔좔 밥 짓는 쌀 씻기 5단계',
    summary: '첫 물은 정수기/찬물로 받아 바로 버리기 → 대충 헹궈 버리기 → 물 없이 빨래하듯 살살 문대기 → 물 가득 흔들어 버리기 → 헹궈 마지막 물 맞추기. 불리기까지.',
    tags: ['쌀씻기', '쌀씻는법', '밥짓기', '밥맛', '윤기', '전분', '기본기'],
    instaReady: true,
    instaHook: '쌀 3번 씻었다면, 윤기 좔좔 밥은 5번 씻어야 돼요',
    date: '2026-12-30',
    blocks: [
      { type: 'callout', tone: 'info', icon: '📌', text: '원본: 스레드 <strong>@0_1duswjd5</strong> 작성자가 댓글에 알려준 <strong>"쌀은 5번 씻어야 돼!!!"</strong> 루틴이에요. 원래 3번 씻던 습관을 5번으로 바꾼 방법이고, 아래에 실전 보완 팁을 얹었어요.' },
      { type: 'h', text: '1. 쌀 씻기 5단계 한눈에' },
      { type: 'table', head: ['단계', '하는 법', '포인트'], rows: [
        ['1번째', '정수기/찬물 받아서 바로 버리기', '먼지·이물질 제거 — 빛의 속도로'],
        ['2번째', '솨악솨악 물 받고 슥슥 대충 헹궈 버리기', '뜬 쌀겨·불순물 헹구기'],
        ['3번째', '물 없이 빨래하듯 벅벅 문대기', '표면 전분·쌀겨 제거'],
        ['4번째', '물 가득 담아 살살살 흔들어서 물 버리기', '떨어진 전분을 물에 띄워 버리기'],
        ['5번째', '솨악 헹구면서 물 가득 담아 버리기', '남은 전분 한 번 더'],
        ['마지막', '물 맞춰 취사', '불리기 20~30분 뒤에!']
      ] },
      { type: 'h', text: '2. 원본 그대로 — 5단계 자세히' },
      { type: 'ol', items: [
        '<strong>1번째 —</strong> 그냥 물 받아서 바로 버리기. (정수기/찬물로 받기)',
        '<strong>2번째 —</strong> 솨악솨악 물 받고 슥슥 대충 헹궈 버리기.',
        '<strong>3번째 —</strong> 물 없이 빨래하듯 벅벅 문대기. (표면 전분·쌀겨 제거)',
        '<strong>4번째 —</strong> 물 가득 담아 살살살 흔들어서 물 버리기.',
        '<strong>5번째 —</strong> 솨악 헹구면서 물 가득 담아 버리기.',
        '<strong>마지막 —</strong> 물 넣고 밥 짓기. (물은 쌀에 맞춰 취사!)'
      ] },
      { type: 'h', text: '3. 보완 팁 3가지' },
      { type: 'ul', items: [
        '<strong>첫 물은 정수기/찬물로, 받자마자 버리기</strong> — 마른 쌀이 첫 물을 제일 빨리 흡수해요. 그 물을 먹이면 텁텁한 냄새가 그대로 배니까 받자마자 바로 버리는 게 포인트.',
        '<strong>3번째는 손바닥으로 살살 10~15번만</strong> — 너무 세게 비비면 쌀알이 깨져서 전분이 오히려 더 나와요. 빨래 문대듯 벅벅은 리듬으로, 세기는 최대한 가볍게!',
        '<strong>불리기 + 저어 주기</strong> — 취사 전 <strong>20~30분 불리기</strong>(햅쌀은 10~15분). 취사가 끝나면 바로 주걱으로 밥을 뒤집듯 저어 수분(김)을 날려 주면 윤기가 좔좔.'
      ] },
      { type: 'callout', tone: 'info', icon: '🍚', text: '표면 전분을 덜 빼면 밥이 퍼지고 윤기가 죽어요. 다만 3번째 문대기만은 살살 — 세게 밀면 쌀알이 깨져서 전분이 오히려 더 나와요.' },
      { type: 'callout', tone: 'warn', icon: '⚠️', text: '3번째에 힘주어 세게 문지르거나, 더 씻어야 할 것 같아서 계속 헹구면 쌀알이 깨지고 밥이 퍼져요. 5번에서 딱 멈추고 마지막 물만 맞추세요.' }
    ],
    links: [
      { label: '원본 댓글 @0_1duswjd5 (Threads)', url: 'https://www.threads.com/@0_1duswjd5', note: 'threads.com' }
    ]
  }
];

/* ───────── 크리에이터 스튜디오 (인스타 소재용) ─────────
 * 키는 위 노트의 id. 여기만 고치면 사이트에 반영됩니다.
 * status: 'idea'(소재 찜) | 'scripted'(대본 완료) | 'posted'(업로드 완료)
 * script: { hook: 0~3초, core: 3~12초, cta: 12~15초 }
 * refUrl: 벤치마킹한 릴스·게시물 링크 (없으면 비워 두고 앱에서 직접 붙여넣기)
 */
window.SENNI_STUDIO = {

  'n-salt': {
    status: 'scripted',
    viralReason: '사우나 3만 원 아꼈다는 가격 대비가 먼저 보이고, 비율만 남긴 구성이라 저장이 붙는 유형',
    script: {
      hook: '사우나 가서 3만 원 주고 각질 밀었는데, 이거 하나로 집에서 됩니다',
      core: '마사지 소금 5큰술, 알로에 수딩젤 3~4큰술, 감자전분 1~1.5큰술. 알로에랑 전분을 먼저 섞어 크림처럼 만들고 소금은 마지막에 넣어요. 요거트 농도가 딱 좋아요. 샤워하고 물기 살짝 남은 몸에 바르고 사우나에서 5~10분 있다가 미지근한 물로 헹구면 끝. 얼굴엔 안 됩니다.',
      cta: '사우나 갈 날 저장해 두고, 한 번 쓸 만큼만 소분해서 챙기세요'
    },
    caption: '사우나 다녀오면 3만 원씩 쓰기 아까워서 집에서 만들어 봤어요.\n마사지 소금 5큰술, 알로에 수딩젤 3~4큰술, 감자전분 1~1.5큰술이면 끝이에요. 알로에랑 전분을 먼저 섞어 크림 상태로 만들고 소금은 마지막에 넣는 게 포인트예요.\n몸에 바르고 사우나에서 5~10분 있다가 미지근한 물로 헹구면 각질이 밀려요. 얼굴이랑 상처엔 쓰지 마세요.',
    hashtags: ['#빛소금', '#사우나각질', '#홈케어', '#바디스크럽', '#진실이네빛소금', '#집에서관리'],
    pinnedComment: '소금은 바다애 마사지 미용염 500g 3,980원짜리 무료배송으로 샀어요. 2개 5,550원이라 다음 사우나 것까지 쟁여뒀습니다. 함초가루 넣으면 색이 더 예뻐요.'
  },

  'n-jjaegaechi': {
    status: 'scripted',
    viralReason: '물 300ml라는 숫자 하나로 지금까지 잘못 끓였다는 걸 깨닫게 해서 댓글이 붙는 유형',
    script: {
      hook: '짜장라면에 물 550 넣으면 밍밍해져요. 300ml만 넣으세요',
      core: '물 300ml에 가루스프, 건더기스프, 참치액젓 반 숟갈, 설탕 반 숟갈을 처음부터 다 넣고 같이 끓여요. 그래야 면에 간이 배요. 마지막에 들기름 한 숟갈 두르면 비린내 잡히고 감칠맛이 확 올라갑니다.',
      cta: '오늘 저녁 라면 끓일 거면 저장해 두세요. 액젓 없으면 꽃게액젓도 됩니다'
    },
    caption: '전라도 아재들이 먹는 짜계치, 집에서 그대로 해봤어요.\n핵심은 물 300ml예요. 봉지에 적힌 550 넣으면 국물만 불어요.\n가루스프, 건더기스프, 참치액젓 반 숟갈, 설탕 반 숟갈을 처음부터 다 넣고 같이 끓입니다. 마지막 들기름 한 숟갈이 진짜 포인트예요.',
    hashtags: ['#짜계치', '#짜장라면', '#라면레시피', '#자취요리', '#간단야식', '#라면꿀조합'],
    pinnedComment: '참치액젓 없으면 꽃게액젓이나 홍게액젓도 괜찮아요. 들기름이 없으면 참기름이라도 마지막에 꼭 두르세요. 이거 빼면 반이 없어져요.'
  },

  'n-congnamul': {
    status: 'scripted',
    viralReason: '마트 시식코너라는 누구나 아는 장면을 3초에 던져 클릭이 붙고, 비율 표가 캡처하기 좋아 저장되는 유형',
    script: {
      hook: '마트 시식코너 고기가 집에서 맛없는 건, 소금만 뿌려서예요',
      core: '맛소금 2 대 양파분말 2 대 후추 1. 이게 그 맛이에요. 마늘 좋아하면 맛소금 1, 마늘분말 1, 후추 0.5로 섞어도 좋고요. 고기 한 면이 익고 기름이 올라올 때 중약불에서 얇게 뿌리는 게 포인트예요. 콩나물파채는 맛소금 10g, 미원 4g, 설탕 5g, 고춧가루 30g에 식초 1큰술이에요.',
      cta: '비율 캡처해 두고 분말 한 통 사 오세요. 저장!'
    },
    caption: '마트 시식코너 고기 맛이랑 똑같이 나는 시즈닝 비율이에요.\n맛소금 2, 양파분말 2, 후추 1. 마늘 좋아하면 맛소금 1, 마늘분말 1, 후추 0.5로.\n콩나물파채는 맛소금 10g, 미원 4g, 설탕 5g, 고춧가루 30g에 식초 1큰술 더하면 업소 맛 나요. 파채는 찬물에 10분 담갔다가 물기를 완전히 빼는 게 중요해요.',
    hashtags: ['#고기시즈닝', '#콩나물파채', '#마트시식', '#집밥꿀팁', '#삼겹살양념', '#소스레시피'],
    pinnedComment: '미원 빼고 싶으면 다시다 조금으로 대체해도 돼요. 대신 맛소금은 줄이지 마세요. 고기 굽기 전에 뿌리면 소금이 먼저 녹아서 짜져요.'
  },

  'n-su-yuk': {
    status: 'scripted',
    refUrl: 'https://www.recipio.kr/recipes/WwYnD8XB',
    viralReason: '물러터진 실패 경험을 3초에 꺼내 공감을 만들고, 30분·45분 두 숫자로 해결책을 주는 구조',
    script: {
      hook: '수육 삶다가 물러터진 적 있죠? 불을 두 번 바꾸면 됩니다',
      core: '핏물 빼고 소금후추 밑간한 고기를 대파 깐 찜기에 올려요. 중불 30분으로 겉을 잡고, 중약불 45분으로 속을 풀어요. 불 끄고 5~10분 식힌 다음 썰면 쫀득해요.',
      cta: '이번 주말 수육 각이면 저장. 찜기 없으면 냄비에 대파 깔고 약불로 같은 시간!'
    },
    caption: '수육이 자꾸 물러지길래 불 조절만 바꿔봤어요.\n중불 30분으로 겉을 잡고 중약불 45분으로 속을 풀면 쫀득해요. 불 끄고 5~10분 두는 것도 꼭 하세요.\n고기는 키친타월로 핏물 빼고 소금후추 밑간, 찜기 바닥엔 대파 깔아 주세요.',
    hashtags: ['#수육', '#찜수육', '#강레오', '#돼지고기요리', '#집밥', '#주말요리'],
    pinnedComment: '찜기 없으면 냄비에 대파 깔고 약불로 같은 시간 익히면 돼요. 대파 없으면 양파 껍질이라도 깔면 잡내가 잡혀요.'
  },

  'n-tamago': {
    status: 'scripted',
    viralReason: '전자레인지 4분이라는 시간 숫자와 두툼한 단면이 같이 가서 따라하기·저장이 붙는 유형',
    script: {
      hook: '전자레인지 4분이면 편의점 타마고 산도보다 두툼해요',
      core: '계란 8개, 설탕 3큰술, 쯔유 2큰술, 미림 2큰술, 물 160ml, 마요네즈 2큰술을 섞어 체에 거르고 네모 용기에 부어요. 전자레인지 4분인데 2분 지나면 꺼내서 한 번 저어야 해요. 포일 위에서 10분 식혀 모양 잡고, 식빵에 마요네즈랑 씨겨자 발라 올리면 끝.',
      cta: '내일 아침 간단하게 먹을 거면 저장. 2분에 한 번 젓는 것만 기억하세요'
    },
    caption: '계란 8개로 전자레인지 4분이면 두툼한 타마고 산도 나와요.\n계란 8개, 설탕 3큰술, 쯔유 2큰술, 미림 2큰술, 물 160ml, 마요네즈 2큰술 섞어서 체에 거르고 네모 용기에 부어 돌리면 돼요.\n2분 지나면 꼭 꺼내서 한 번 저어 주세요. 이거 안 하면 윗면이 울퉁불퉁해져요. 포일 위에서 10분 식히면 모양이 딱 잡혀요.',
    hashtags: ['#타마고산도', '#계란샌드위치', '#전자레인지요리', '#간단아침', '#편의점스타일', '#집카페'],
    pinnedComment: '씨겨자 없으면 허니머스터드로 해도 맛있어요. 식빵은 살짝 구워서 쓰면 타마고 수분에 안 눅눅해져요. 쯔유 없으면 간장 2큰술로 대체!'
  },

  'n-mousse': {
    status: 'scripted',
    refUrl: 'https://www.hemogry.com/recipes/a6060e05-59b9-490f-a155-4ef96797042e',
    viralReason: '오븐 없이라는 진입장벽 제거와 예쁜 단면이 같이 가서 저장이 오래 살아 있는 유형',
    script: {
      hook: '오븐 없어도 케이크 됩니다. 15cm 사각틀 하나로',
      core: '크림 뺀 오레오 150g 갈아서 무염버터 50g이랑 섞어 바닥에 깔고, 생딸기 300g 올려요. 다크초콜릿 200g에 생크림 200ml 데워 부어 가나슈 만들고 부어서 냉장에서 굳히면 끝이에요. 굽는 게 하나도 없어요.',
      cta: '생일 케이크 사기 부담될 때 이거 하세요. 딸기 철에 저장!'
    },
    caption: '오븐 없이 만든 딸기 생초코 무스케이크예요. 15cm 사각틀 기준이에요.\n바닥은 크림 뺀 오레오 150g에 무염버터 50g, 그 위에 생딸기 300g. 다크초콜릿 200g에 생크림 200ml 데워 부어 가나슈 만들고 부어서 굳히면 끝이에요.\n굽는 과정이 하나도 없어서 실패할 일이 없어요.',
    hashtags: ['#노오븐케이크', '#딸기케이크', '#무스케이크', '#생초코', '#홈베이킹', '#생일케이크'],
    pinnedComment: '생크림은 꼭 동물성으로 쓰세요. 식물성은 굳었을 때 텍스처가 달라져요. 딸기는 키친타월로 물기 빼고 올리면 더 깔끔합니다.'
  },

  'n-bomdong': {
    status: 'scripted',
    viralReason: '계량 숫자가 전부 공개돼 있어 장보기 전에 캡처하는 수요로 저장이 붙는 유형',
    script: {
      hook: '봄동 비빔밥이 맛없었던 건 소스 때문이에요',
      core: '식초 3큰술, 진간장 3.5큰술, 물 5큰술, 고춧가루 5.5큰술, 설탕 2큰술, 다진마늘 3/4큰술, 고추장 1.5큰술. 3~4인분이에요. 참기름은 소스에 미리 넣지 말고 먹을 때 따로 두르세요.',
      cta: '겨울에 봄동 싸게 들어오면 이 소스로 바로 비벼 드세요. 저장!'
    },
    caption: '봄동 비빔밥 소스 계량 다 적어뒀어요. 3~4인분이에요.\n식초 3큰술, 진간장 3.5큰술, 물 5큰술, 고춧가루 5.5큰술, 설탕 2큰술, 다진마늘 3/4큰술, 고추장 1.5큰술.\n참기름은 소스에 넣지 말고 먹을 때 그릇에 따로 두르세요. 향이 살아 있어요.',
    hashtags: ['#봄동비빔밥', '#비빔밥소스', '#임짱', '#겨울반찬', '#양념장', '#집밥레시피'],
    pinnedComment: '고춧가루는 굵은 거 반, 고운 거 반 섞으면 색이 더 예뻐요. 매운 게 싫으면 고추장부터 줄이세요. 소스는 하루 묵히면 더 맛있어요.'
  },

  'n-garlic-cube': {
    status: 'scripted',
    viralReason: '통째로 붙어서 못 쓰는 실패를 3초에 짚어서 내 얘기다 댓글이 붙는 유형',
    script: {
      hook: '다진마늘 얼려놨는데 통째로 붙어서 못 쓰신 적 있죠',
      core: '지퍼백에 얇고 납작하게 펴고 칼등으로 바둑판 금을 그어서 냉동해요. 얇게 필수록 잘 부서져서 한 칸씩 톡 떨어져요. 두껍게 펴면 칼이 안 들어가서 못 쪼개요.',
      cta: '오늘 마늘까실 거면 지퍼백 하나 꺼내 두세요. 저장!'
    },
    caption: '다진마늘 냉동 보관, 이렇게 하면 한 칸씩 톡 떨어져요.\n지퍼백에 얇게 펴고 칼등으로 바둑판 금을 그어서 얼리면 끝이에요. 두껍게 펴면 칼이 안 들어가서 못 쪼개요.\n한 번에 까서 이렇게 얼려두면 국 끓일 때 진짜 편해요.',
    hashtags: ['#다진마늘', '#냉동보관', '#주부꿀팁', '#자취꿀팁', '#식재료보관', '#살림팁'],
    pinnedComment: '마늘 갈 때 소금 한 꼬집 넣으면 색이 덜 변해요. 지퍼백은 공기 최대한 빼고 눕혀서 얼리세요.'
  },

  'n-daiso-palette': {
    status: 'scripted',
    viralReason: '1,000원과 품번 두 숫자로 지금 다이소 가면 산다는 즉시 행동 신호를 만드는 유형',
    script: {
      hook: '화장품 파우치가 무거우면 다이소 1,000원으로 끝내세요',
      core: '커스텀 수납케이스 이너 B, 품번 343002431, 1,000원이에요. 립, 치크, 크림 섀도우 소분해서 넣고 다니면 돼요. 매장에서 품번 그대로 말하면 바로 나와요.',
      cta: '다이소 갈 일 있으면 품번 캡처해 가세요. 저장!'
    },
    caption: '다이소 1,000원으로 미니 팔레트 만들었어요.\n커스텀 수납케이스 이너 B, 품번 343002431이에요. 립이랑 치크, 크림 섀도우 소분해서 넣으면 파우치가 확 가벼워져요.\n매장에서 품번 말하면 직원분이 바로 찾아 주세요.',
    hashtags: ['#다이소', '#다이소추천', '#다이소템', '#미니팔레트', '#화장품소분', '#품번공유'],
    pinnedComment: '소분할 때 이쑤시개보다 작은 스패출러가 깔끔해요. 액체 립은 틴트보다 크림 타입이 안 흘러서 좋아요.'
  },

  'n-daiso-febreze': {
    status: 'scripted',
    viralReason: '2,000원인데 향수 뭐 쓰냐는 소리를 들었다는 후기가 가격과 붙어서 공유가 나오는 유형',
    script: {
      hook: '2,000원짜리 뿌렸는데 향수 뭐 쓰냐고 물어봤어요',
      core: '다이소 페브리즈 핑크 다우니향, 2,000원이에요. 섬유향수라 옷에 뿌려도 되고, 소파나 커튼에 뿌리면 방 전체가 은은해져요. 비싼 향수보다 이걸 더 자주 들게 됩니다.',
      cta: '다이소 갈 때 이 코너만 들러 보세요. 저장!'
    },
    caption: '2,000원짜리 섬유향수 뿌렸는데 향수 뭐 쓰냐고 물어봤어요.\n다이소 페브리즈 핑크 다우니향이에요. 옷에도 되고 소파랑 커튼에 뿌려도 돼요.\n비싼 니치 향수보다 이걸 더 자주 들게 되네요.',
    hashtags: ['#다이소', '#섬유향수', '#페브리즈', '#가성비향수', '#다이소추천', '#집냄새'],
    pinnedComment: '뿌리고 바로 코 대지 말고 30초 있다가 맡으면 훨씬 자연스러워요. 흰 옷에는 조금 띄워서 뿌리세요.'
  },

  'n-miyeok': {
    status: 'scripted',
    viralReason: '다진마늘 필수라는 통념을 부정하는 한 줄이 훅이 되어 반응 댓글을 부르는 유형',
    script: {
      hook: '다진마늘 안 넣어도 미역국 맛있어요',
      core: '미역을 참기름에 볶고 물 붓고 코인육수에 어간장 넣어 중약불에서 15~20분이에요. 마지막에 소금이나 국간장으로 간만 맞추면 끝이에요.',
      cta: '생일 미역국 끓일 날 저장해 두세요. 15분이면 됩니다'
    },
    caption: '미역국에 다진마늘 꼭 넣어야 하는 줄 알았는데, 코인육수랑 어간장이 있으면 없어도 깔끔해요.\n미역 볶고 물 붓고 코인육수에 어간장 넣어 중약불 15~20분, 마지막에 간만 맞추면 끝이에요.\n아침에 후딱 끓이기 좋아요.',
    hashtags: ['#미역국', '#초간단레시피', '#코인육수', '#생일미역국', '#자취요리', '#국물요리'],
    pinnedComment: '미역 불리는 시간이 아까우면 자른미역 쓰세요. 참기름에 볶는 냄새까지가 반이에요. 어간장 없으면 국간장으로!'
  },

  'n-daiso': {
    status: 'scripted',
    viralReason: '품번을 그대로 공개해서 검색해서 산다는 후속 행동을 만드는 유형 — 저장률이 조회수보다 중요한 포맷',
    script: {
      hook: '테이블 밑 그 공간, 다이소 품번 3개로 정리 끝납니다',
      core: '선반 1050811에 바구니 중형 1028333, 소형 1028334 조합이에요. 테이블이나 침대 아래 높이에 딱 맞아요.',
      cta: '다이소 가기 전에 품번 세 개 캡처하세요. 저장!'
    },
    caption: '테이블 밑에 딱 맞는 다이소 수납 조합 찾았어요.\n선반 1050811, 바구니 중형 1028333, 소형 1028334예요.\n높이가 애매해서 계속 못 넣고 있던 공간이 정리됐어요.',
    hashtags: ['#다이소수납', '#다이소품번', '#원룸정리', '#수납정리', '#다이소추천', '#살림꿀팁'],
    pinnedComment: '매장에 재고가 없으면 다이소 앱에 품번 그대로 검색해 보세요. 매장별 재고도 앱에서 확인돼요.'
  },

  'n-philips-2100': {
    status: 'idea',
    viralReason: '필립스 2100을 쓰면서 "이걸 몰랐다고?"라는 자책을 3초에 건드리고, 전원 끄고 버튼 3초라는 동작 하나로 해결을 주는 구조',
    script: {
      hook: '필립스 커피머신 물맛 나는 이유, 전원 끄고 이 버튼 3초만 누르세요',
      core: '전원을 끈 상태에서 가운데 커피잔 위에 위아래 화살표가 그려진 버튼, Calc/Clean 바로 위 버튼을 3초 정도 꾹 누르세요. 불이 켜지면 톡톡 눌러서 불빛 3칸 최대로 맞추고, 오른쪽 시작·중지 버튼을 눌러 저장한 뒤 다시 전원을 켜면 돼요. 기본값이 보통 1칸이라 이것만 올려도 고소한 단맛이 살아나요.',
      cta: '필립스 2100 쓰는 사람한테 보내 주세요. 온도 3칸 맞추고 오늘 한 잔 내려 보세요'
    },
    caption: '필립스 2100 커피가 자꾸 밍밍했는데, 추출 물 온도가 기본 보통 1칸이라 그랬어요.\n전원을 끈 상태에서 가운데 커피잔에 위아래 화살표 그려진 버튼(Calc/Clean 바로 위)을 3초 꾹 누르고, 불이 켜지면 톡톡 눌러 불빛 3칸 최대로 맞춘 다음 오른쪽 ▶■ 버튼으로 저장하면 돼요.\n분쇄도는 원두 갈리는 소리 날 때만 3~4단계로 조이고, 아로마 3칸 + 물 1칸 + Espresso로 진하게 뽑아 물·얼음 타면 훨씬 낫습니다.',
    hashtags: ['#필립스2100', '#커피머신', '#홈카페', '#에스프레소', '#크레마', '#커피꿀팁'],
    pinnedComment: '분쇄도는 꼭 모터 돌아갈 때만 한 칸씩 돌리세요. 멈춘 상태에서 돌리면 고장 위험이 있어요. 온도 3칸 맞춘 뒤 2~3잔 내려야 바뀐 맛이 확 반영됩니다.'
  },

  'n-rice-washing': {
    status: 'idea',
    viralReason: '"쌀은 5번 씻어야 돼!!!"라는 반전 숫자와 솨악솨악·벅벅 같은 의성어가 3초에 장면을 그려서, 밥 짓기 직전에 멈추고 저장하는 유형',
    script: {
      hook: '쌀 3번 씻었다면 윤기 좔좔 밥은 못 지어요. 5번 씻어야 돼요',
      core: '첫 물은 정수기나 찬물로 받아서 바로 버려요. 마른 쌀이 첫 물을 제일 빨리 빨아들여서 냄새가 배거든요. 두 번째는 솨악솨악 물 받고 슥슥 대충 헹궈 버리고, 세 번째는 물 없이 빨래하듯 문대는데 손바닥으로 살살 10~15번만! 세게 비비면 쌀알이 깨져요. 네 번째는 물 가득 담아 살살 흔들어 버리고, 다섯 번째는 헹구면서 물 가득 담아 버린 다음 물을 맞춰 취사하면 돼요. 취사 전에 20~30분 불리고, 햅쌀은 10~15분만 불리세요.',
      cta: '오늘 밥 지을 거면 저장해 두고, 3번째는 꼭 살살 문대세요'
    },
    caption: '쌀 씻을 때 3번만 씻었는데, 윤기 좔좔 밥은 5번 씻어야 돼요.\n첫 물은 정수기나 찬물로 받아서 바로 버려요. 마른 쌀이 첫 물을 제일 빨리 흡수해서 텁텁한 냄새가 배거든요.\n두 번째는 솨악솨악 물 받고 슥슥 대충 헹궈 버리고, 세 번째는 물 없이 빨래하듯 문대는데 손바닥으로 살살 10~15번만! 세게 비비면 쌀알이 깨져서 전분만 더 나와요.\n네 번째는 물 가득 담아 살살 흔들어 버리고, 다섯 번째는 헹구면서 물 가득 담아 버린 다음 물을 맞춰 취사하면 끝이에요.\n취사 전 20~30분 불리고, 햅쌀은 10~15분만 불리세요.',
    hashtags: ['#쌀씻기', '#쌀씻는법', '#밥짓기', '#밥맛', '#윤기좔좔', '#주부꿀팁'],
    pinnedComment: '3번째 문대기가 제일 중요해요. 손바닥으로 살살 10~15번만, 쌀알이 깨지지 않게! 햅쌀은 수분이 많아서 불리는 시간 10~15분만 하면 돼요.'
  }

};

