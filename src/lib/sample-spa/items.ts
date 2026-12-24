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
const tea = step('차 한 잔', 5, null, '겉옷과 귀걸이를 맡기고 잠깐 앉아 계세요.')
const press = '손가락 끝으로 이마 선부터 뒤통수까지 천천히 눌러요.'
const pour = '미지근한 물을 이마 선에서 뒤로 흘려요.'
const foam = '거품을 내고 부드러운 솔로 둥글게 쓸어요.'
const oil = '향이 없는 기름을 손에 덜어 두피에 펴 발라요.'
const course = (id: string, price: number, line: string, steps: Step[]): Course => ({ id, price, line, image: wide(`c${id}`), steps })

export const spa: Spa = {
  name: 'Still Stone',
  koreanName: '스틸스톤',
  hero: { text: '', image: screen('hero'), mobileImage: phone('hero-m') },
  courses: [
    course('30', 45_000, '점심시간에 다녀가기 좋은 길이예요.', [
      step('빗질', 5, 'comb', '엉킨 곳을 풀고 마른 머리를 빗어요.'),
      step('물 붓기', 10, 'ladle', pour),
      step('두피 누르기', 10, null, press),
      step('물기 닦기', 5, 'towel', '수건으로 감싸 물기를 덜어 내요.'),
    ]),
    course('60', 80_000, '처음 오시면 이 길이가 편해요.', [
      tea,
      step('빗질', 5, 'comb', '엉킨 곳을 풀고 마른 머리를 빗어요.'),
      step('물 붓기', 10, 'ladle', pour),
      step('거품과 솔', 10, 'brush', foam),
      step('두피 누르기', 15, null, press),
      step('따뜻한 수건', 5, 'towel', '목 뒤에 받치고 가만히 둬요.'),
      step('말리기', 10, null, '바람을 약하게 해서 뿌리부터 말려요.'),
    ]),
    course('90', 120_000, '목과 어깨까지 돌로 눌러요.', [
      tea,
      step('빗질', 10, 'comb', '뒤에서 앞으로, 다시 앞에서 뒤로 빗어요.'),
      step('기름 바르기', 10, 'oil', oil),
      step('물 붓기', 15, 'ladle', pour),
      step('거품과 솔', 10, 'brush', foam),
      step('목과 어깨', 15, 'stone', '데운 돌을 목 옆과 어깨에 대고 눌러요.'),
      step('두피 누르기', 10, null, press),
      step('따뜻한 수건', 5, 'towel', '목 뒤에 받치고 가만히 둬요.'),
      step('말리기', 10, null, '바람을 약하게 해서 뿌리부터 말려요.'),
    ]),
    course('120', 160_000, '끝나고 20분은 그대로 누워 계세요.', [
      tea,
      step('빗질', 10, 'comb', '뒤에서 앞으로, 다시 앞에서 뒤로 빗어요.'),
      step('기름 바르기', 10, 'oil', oil),
      step('물 붓기', 15, 'ladle', pour),
      step('거품과 솔', 10, 'brush', foam),
      step('목과 어깨', 20, 'stone', '데운 돌을 목 옆과 어깨에 대고 눌러요.'),
      step('두피 누르기', 15, null, press),
      step('따뜻한 수건', 5, 'towel', '목 뒤에 받치고 가만히 둬요.'),
      step('그대로 쉬기', 20, null, '불을 낮추고 물소리만 남겨 둬요.'),
      step('말리기', 10, null, '바람을 약하게 해서 뿌리부터 말려요.'),
    ]),
  ],
  tools: [
    { id: 'comb', name: '뿔빗', text: '살이 넓어 엉킨 머리도 당기지 않아요.', image: square('comb') },
    { id: 'stone', name: '검은 돌', text: '더운물에 데워 목과 어깨에 대요.', image: square('stone') },
    { id: 'oil', name: '기름', text: '향이 없는 것 한 가지만 써요.', image: square('oil') },
    { id: 'brush', name: '둥근 솔', text: '손님마다 씻어 말린 것으로 바꿔요.', image: square('brush') },
    { id: 'ladle', name: '물국자', text: '물을 조금씩 얇게 흘려요.', image: square('ladle') },
    { id: 'towel', name: '리넨 수건', text: '어깨까지 덮고 시작해요.', image: square('towel') },
  ],
  priceNote: '모두 견본 가격이에요. 머리 길이가 달라도 시간과 가격은 같아요.',
  note: {
    title: '말은 처음에\n한 번만 여쭤봐요',
    text: '얼마나 세게 누를지, 물이 뜨겁지 않은지. 그다음은 끝날 때까지 조용히 해요. 필요하시면 손만 들어 주세요.',
    image: wide('cup'),
    mobileImage: card('cup-m'),
  },
  space: [
    { id: 'water', name: '물의 방', text: '천장에서 물이 한 줄기 떨어져요. 한 번에 한 분만 계세요.', room: true, image: wide('water') },
    { id: 'dry', name: '마른 방', text: '물소리가 낮고 창으로 빛이 조금 들어요. 한 번에 한 분만 계세요.', room: true, image: wide('dry') },
    { id: 'tea', name: '기다리는 자리', text: '앞뒤로 조금 앉았다 가셔도 돼요.', room: false, image: wide('tea') },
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
  booking: { step: 30, buffer: 10, lead: 60, months: 2, cancel: '취소는 전날 저녁 7시까지 알려 주세요. 확정하기 전에는 예약 확인에서 바로 취소하실 수 있어요.' },
  guides: [
    { title: '상처가 있거나 수술한 뒤라면', text: '두피나 목에 상처가 있거나 수술, 시술을 받은 지 얼마 안 되셨으면 예약하기 전에 전화로 먼저 물어봐 주세요. 받지 못하는 날도 있어요.' },
    { title: '머리는 그대로 오세요', text: '감고 오지 않으셔도 돼요. 렌즈와 귀걸이는 빼고 시작해요.' },
    { title: '늦으면 전화 주세요', text: '다음 분이 계셔서 늦은 만큼 시간이 줄어요. 전화를 주시면 비는 시각으로 옮겨 드려요.' },
  ],
  location: {
    address: '○○시 ○○구 물돌길 9, 지하 1층 (견본 주소)',
    map: wide('map'),
    mapUrl: '',
    x: 67,
    y: 70,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 4번 출구로 나와 물길을 따라 걸어오세요. 7분쯤 걸려요.' },
      { title: '차', text: '건물 뒤에 한 대를 세울 수 있어요. 예약할 때 하고 싶은 말에 적어 주세요.' },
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
    line: '물을 오래, 얇게 흘려요.',
    intro: '처음 오신 분은 물 온도부터 맞춰요. 손이 느린 편이라 조용히 주무시고 싶은 분께 맞아요.',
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
    line: '목과 어깨를 돌로 눌러요.',
    intro: '세게 받고 싶은 분께 맞아요. 누르기 전에 세기를 세 번 바꿔 보여 드리고 고르시게 해요.',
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
    line: '가볍게 쓸고 천천히 말려요.',
    intro: '약하게 받고 싶은 분께 맞아요. 빗질을 넉넉히 하고 머리가 다 마를 때까지 곁에 있어요.',
    photo: card('yu'),
    courseIds: ['30', '60', '90'],
    roomId: 'water',
    week: week({ 2: [at(16), at(21)], 4: late, 0: weekend }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '저희 스파는 처음이세요?', kind: 'choice', options: ['처음이에요', '다녀간 적 있어요'], required: true },
  { id: 'press', label: '누르는 세기', kind: 'choice', options: ['약하게', '보통으로', '세게', '그날 정할게요'], required: false },
]
