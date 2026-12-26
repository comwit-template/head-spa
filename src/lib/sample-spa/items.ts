import type { ImageAsset } from '@/lib/image'
import type { Course, QuestionInput, Spa, Step, Therapist, TherapistInput } from '@/lib/spa'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. 자리마다 비율이 정해져 있다. */
const photo = (width: number, height: number) => (name: string): ImageAsset => ({ url: `/spa/${name}.webp`, width, height, thumb: `/spa/${name}-s.webp` })
const wide = photo(1536, 1024)
/** 가로 16:9. 넓은 화면의 첫 사진 */
const screen = photo(1672, 941)
/** 세로 9:16. 휴대폰 첫 화면 */
const phone = photo(941, 1672)
/** 세로 4:5. 관리사의 손과 휴대폰의 큰 사진 */
const card = photo(1024, 1280)
/** 정사각형. 도구 */
const square = photo(480, 480)
const at = (hour: number, minute = 0) => hour * 60 + minute

const step = (name: string, minutes: number, toolId: string | null, text = ''): Step => ({ name, minutes, toolId, text })
const tea = step('차 한 잔', 5, null, '겉옷과 귀걸이를 맡기고 차를 마시며 잠시 쉽니다.')
const press = '손끝으로 이마 선부터 뒤통수까지 천천히 누릅니다.'
const pour = '이마 선에서 뒤통수 쪽으로 미지근한 물을 흘립니다.'
const foam = '부드러운 솔로 원을 그리며 두피를 씻습니다.'
const oil = '두피에 무향 오일을 얇게 펴 바릅니다.'
const course = (id: string, price: number, line: string, steps: Step[]): Course => ({ id, price, line, image: wide(`c${id}`), steps })

export const spa: Spa = {
  name: 'Still Stone',
  koreanName: '스틸스톤',
  hero: { text: '', image: screen('hero'), mobileImage: phone('hero-m') },
  courses: [
    course('30', 45_000, '두피를 10분간 누른 뒤 수건으로 물기를 닦습니다.', [
      step('빗질', 5, 'comb', '마른 머리를 빗어 엉킨 부분을 풉니다.'),
      step('두피 적시기', 10, 'ladle', pour),
      step('두피 지압', 10, null, press),
      step('물기 닦기', 5, 'towel', '드라이 없이 수건으로만 물기를 닦습니다.'),
    ]),
    course('60', 80_000, '거품으로 두피를 씻고 뿌리부터 말립니다.', [
      tea,
      step('빗질', 5, 'comb', '마른 머리를 빗어 엉킨 부분을 풉니다.'),
      step('두피 적시기', 10, 'ladle', pour),
      step('거품 세정', 10, 'brush', foam),
      step('두피 지압', 15, null, press),
      step('따뜻한 수건', 5, 'towel', '따뜻한 수건을 목 뒤에 받칩니다.'),
      step('말리기', 10, null, '약한 바람으로 뿌리부터 말립니다.'),
    ]),
    course('90', 120_000, '따뜻한 돌로 목과 어깨를 15분간 누릅니다.', [
      tea,
      step('빗질', 10, 'comb', '뒤에서 앞으로 한 번, 앞에서 뒤로 한 번 빗습니다.'),
      step('오일 바르기', 10, 'oil', oil),
      step('두피 적시기', 15, 'ladle', pour),
      step('거품 세정', 10, 'brush', foam),
      step('목과 어깨', 15, 'stone', '따뜻한 돌로 목 옆과 어깨를 누릅니다.'),
      step('두피 지압', 10, null, press),
      step('따뜻한 수건', 5, 'towel', '따뜻한 수건을 목 뒤에 받칩니다.'),
      step('말리기', 10, null, '약한 바람으로 뿌리부터 말립니다.'),
    ]),
    course('120', 160_000, '머리를 말리기 전 20분 휴식이 코스에 포함됩니다.', [
      tea,
      step('빗질', 10, 'comb', '뒤에서 앞으로 한 번, 앞에서 뒤로 한 번 빗습니다.'),
      step('오일 바르기', 10, 'oil', oil),
      step('두피 적시기', 15, 'ladle', pour),
      step('거품 세정', 10, 'brush', foam),
      step('목과 어깨', 20, 'stone', '따뜻한 돌로 목 옆과 어깨를 누릅니다.'),
      step('두피 지압', 15, null, press),
      step('따뜻한 수건', 5, 'towel', '따뜻한 수건을 목 뒤에 받칩니다.'),
      step('휴식', 20, null, '조명을 낮춘 관리실에서 그대로 누워 쉽니다.'),
      step('말리기', 10, null, '약한 바람으로 뿌리부터 말립니다.'),
    ]),
  ],
  tools: [
    { id: 'comb', name: '뿔빗', text: '빗살 간격이 넓어 엉킨 머리를 풀 때 씁니다.', image: square('comb') },
    { id: 'stone', name: '검은 돌', text: '따뜻한 물에 데워 목과 어깨에 댑니다.', image: square('stone') },
    { id: 'oil', name: '무향 오일', text: '두피를 적시기 전에 바릅니다.', image: square('oil') },
    { id: 'brush', name: '둥근 솔', text: '한 분마다 세척해 말린 솔로 교체합니다.', image: square('brush') },
    { id: 'ladle', name: '물국자', text: '이마 선을 따라 물을 조금씩 흘립니다.', image: square('ladle') },
    { id: 'towel', name: '리넨 수건', text: '관리를 시작할 때 어깨까지 덮습니다.', image: square('towel') },
  ],
  priceNote: '머리 길이와 관계없이 코스별 관리 시간과 가격은 같습니다.',
  note: {
    title: '압과 물 온도를 먼저 맞춥니다',
    text: '처음에 원하는 세기와 물 온도를 여쭙고 조용히 관리합니다. 중간에 조절이 필요하면 손을 들어 주세요.',
    image: wide('cup'),
    mobileImage: card('cup-m'),
  },
  space: [
    { id: 'water', name: '물의 방', text: '물소리를 들으며 혼자 쉬는 1인 관리실입니다.', room: true, image: wide('water') },
    { id: 'dry', name: '마른 방', text: '물소리가 더 작은 1인 관리실입니다.', room: true, image: wide('dry') },
    { id: 'tea', name: '기다리는 자리', text: '관리 전후에 잠시 쉬어 가실 수 있습니다.', room: false, image: wide('tea') },
  ],
  hours: {
    week: [
      { open: true, opensAt: at(10), closesAt: at(20), lunch: false },
      { open: false, opensAt: at(11), closesAt: at(21), lunch: false },
      ...Array.from({ length: 4 }, () => ({ open: true, opensAt: at(11), closesAt: at(21), lunch: false })),
      { open: true, opensAt: at(10), closesAt: at(20), lunch: false },
    ],
    lunch: { from: at(13), to: at(14) },
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, buffer: 10, lead: 60, months: 2, cancel: '취소는 방문 전날 오후 7시까지 알려 주세요. 확정 전에는 예약 확인에서 직접 취소할 수 있습니다.' },
  guides: [
    { title: '예약 전 전화 상담', text: '두피나 목에 상처가 있거나 최근 수술·시술을 받으셨다면 예약 전에 전화로 먼저 문의해 주세요. 상태에 따라 관리가 어려울 수 있습니다.' },
    { title: '방문 준비', text: '미리 머리를 감지 않으셔도 됩니다. 관리 전에는 렌즈와 귀걸이를 빼 주세요.' },
    { title: '늦으면 전화 주세요', text: '다음 예약 때문에 늦은 만큼 관리 시간이 줄어듭니다. 전화 주시면 빈 시간으로 옮겨 드립니다.' },
  ],
  location: {
    address: '○○시 ○○구 물돌길 9, 지하 1층',
    map: wide('map'),
    mapUrl: '',
    x: 67,
    y: 70,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 4번 출구에서 물길을 따라 걸어서 약 7분 거리입니다.' },
      { title: '주차', text: '건물 뒤에 한 대만 주차할 수 있습니다. 차를 가져오시면 예약 시 요청사항에 적어 주세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', instagram: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 스파가 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): TherapistInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(11), closesAt: days[index]?.[1] ?? at(20) }))
const [day, late, weekend]: [number, number][] = [[at(11), at(20)], [at(12), at(21)], [at(10), at(20)]]

/** 물의 방은 서이안과 유해린이 나누어 쓴다. 두 사람의 시간은 겹치지 않는다. */
export const therapists: (TherapistInput & Pick<Therapist, 'slug'>)[] = [
  {
    slug: 'seo',
    name: '서이안',
    role: '원장',
    line: '가는 물줄기로 두피를 천천히 적십니다.',
    intro: '물 온도를 먼저 맞춘 뒤 조용히 쉬실 수 있도록 천천히 관리합니다.',
    photo: card('seo'),
    courseIds: ['30', '60', '90', '120'],
    roomId: 'water',
    week: week({ 2: [at(11), at(16)], 3: day, 5: late, 6: weekend }),
    active: true,
  },
  {
    slug: 'ma',
    name: '마도현',
    role: '관리사',
    line: '목과 어깨에 따뜻한 돌을 씁니다.',
    intro: '90분과 120분 코스에서 목과 어깨를 관리합니다. 세 가지 강도를 직접 느껴 보고 고르실 수 있습니다.',
    photo: card('ma'),
    courseIds: ['30', '60', '90', '120'],
    roomId: 'dry',
    week: week({ 2: late, 4: day, 5: day, 6: weekend, 0: weekend }),
    active: true,
  },
  {
    slug: 'yu',
    name: '유해린',
    role: '관리사',
    line: '약한 압으로 부드럽게 관리합니다.',
    intro: '빗질에 시간을 들이고 60분과 90분 코스에서는 약한 바람으로 머리를 말립니다.',
    photo: card('yu'),
    courseIds: ['30', '60', '90'],
    roomId: 'water',
    week: week({ 2: [at(16), at(21)], 4: late, 0: weekend }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '방문 경험', kind: 'choice', options: ['첫 방문', '재방문'], required: true },
  { id: 'press', label: '원하는 압', kind: 'choice', options: ['약하게', '보통으로', '세게', '방문 당일 결정'], required: false },
]
