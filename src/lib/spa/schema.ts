import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-spa`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

const price = z.number().int('값은 원 단위로 적어 주세요.').min(0, '값은 0원부터 적을 수 있어요.').max(10_000_000, '값이 너무 커요.')

/** 도구 하나. 코스의 순서에서 골라 붙인다. 사진은 정사각형 */
export const toolSchema = z.object({ id: itemId, name: text(20, '도구 이름'), text: optional(80), image: imageSchema })

/** 코스 안에서 차례로 하는 일 하나 */
export const stepSchema = z.object({
  name: text(20, '순서 이름'),
  text: optional(80),
  minutes: z.number().int().min(5, '순서마다 5분부터 정할 수 있어요.').max(120, '순서 하나는 120분까지 정할 수 있어요.').multipleOf(5, '순서의 시간은 5분 단위로 정해 주세요.'),
  toolId: itemId.nullable(),
})
/**
 * 코스 하나. 손님은 이름이 아니라 길이로 고른다. 길이는 따로 적지 않고 순서의 분을 모두 더한다(`courseMinutes`).
 */
export const courseSchema = z
  .object({
    id: itemId.regex(/^[a-z0-9-]+$/, '코스 주소는 영어 소문자와 숫자로 적어 주세요.'),
    line: text(60, '한 줄 설명'),
    price,
    /** 가로 3:2 */
    image: imageSchema,
    steps: z.array(stepSchema).min(1, '코스마다 하는 일을 하나 넘게 적어 주세요.').max(15, '한 코스에 열다섯 가지까지 적을 수 있어요.'),
  })
  .superRefine(({ steps }, context) => {
    const minutes = steps.reduce((sum, step) => sum + step.minutes, 0)
    if (minutes % 10 || minutes > 300)
      context.addIssue({ code: 'custom', path: ['steps'], message: `순서의 시간을 더하면 ${minutes}분이에요. 10분 단위로, 300분까지 맞춰 주세요.` })
  })

/** 공간 하나. room 이면 관리사가 맡아 쓰는 방이다. 사진은 가로 3:2 */
export const placeSchema = z.object({ id: itemId, name: text(20, '이름'), text: optional(120), room: z.boolean(), image: imageSchema })

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 스파 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const spaSchema = z
  .object({
    /** 작게 쓰는 영어 이름. 로고 글자다. */
    name: text(20, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 넓은 화면은 가로 16:9, 휴대폰은 세로 9:16. 물줄기가 한가운데 와야 숫자가 그 옆에 선다. */
    hero: z.object({ text: optional(60), image: imageSchema, mobileImage: imageSchema }),
    courses: z.array(courseSchema).min(1, '코스를 하나 넘게 적어 주세요.').max(6, '코스는 여섯 개까지 넣을 수 있어요.'),
    tools: z.array(toolSchema).max(12, '도구는 열두 개까지 넣을 수 있어요.'),
    /** 코스 아래에 적는 말 */
    priceNote: optional(200),
    /** 홈 가운데의 큰 사진과 스파의 말. 가로 3:2 와 세로 4:5 */
    note: z.object({ title: text(60, '큰 글'), text: optional(200), image: imageSchema, mobileImage: imageSchema }),
    space: z.array(placeSchema).min(1, '공간을 하나 넘게 적어 주세요.').max(12, '공간은 열두 곳까지 넣을 수 있어요.'),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심이 끝나는 시각은 시작보다 뒤여야 해요.'),
    booking: z.object({
      step: length(10, 60, '시각 간격'),
      buffer: length(0, 60, '정리 시간'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
      /** 취소 기준. 예약을 확인하는 화면에 적는다. */
      cancel: optional(120),
    }),
    guides: guides(8),
    location: z.object({
      address: text(100, '주소'),
      map: imageSchema,
      mapUrl: link,
      x: percent,
      y: percent,
      image: imageSchema,
      guides: guides(6),
    }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      owner: optional(20),
      businessNumber: optional(20),
      instagram: link,
    }),
  })
  .superRefine(({ courses, tools, space }, context) => {
    const twice = (list: (string | number)[]) => new Set(list).size !== list.length
    const wrong = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    const lengths = courses.map(({ steps }) => steps.reduce((sum, { minutes }) => sum + minutes, 0))
    if (twice(courses.map(({ id }) => id))) wrong('courses', '주소가 같은 코스가 있어요. 하나를 바꿔 주세요.')
    if (twice(lengths)) wrong('courses', '길이가 같은 코스가 있어요. 손님은 길이로 고르니 서로 다르게 정해 주세요.')
    const ids = new Set(tools.map(({ id }) => id))
    if (courses.some(({ steps }) => steps.some(({ toolId }) => toolId && !ids.has(toolId)))) wrong('courses', '지운 도구가 남아 있어요. 다시 골라 주세요.')
    if (twice(space.map(({ id }) => id))) wrong('space', '같은 공간이 두 번 들어 있어요.')
    if (!space.some(({ room }) => room)) wrong('space', '예약을 받을 방을 하나 넘게 정해 주세요.')
  })

/** 관리사 한 명. 일하는 시간은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const therapistSchema = z.object({
  name: text(20, '이름'),
  role: text(20, '직함'),
  line: text(60, '한 줄 소개'),
  intro: text(300, '소개'),
  /** 일하는 손. 세로 4:5 */
  photo: imageSchema,
  /** 맡는 코스 */
  courseIds: z.array(itemId).min(1, '맡는 코스를 하나 넘게 골라 주세요.').max(6),
  /** 쓰는 방. 방 하나를 둘이 쓰면 일하는 시간이 겹치지 않아야 한다(`roomClash`). */
  roomId: itemId,
  /** 일요일부터 토요일까지 일하는 시간. 스파가 쉬는 날은 스파 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '끝나는 시각은 시작보다 뒤여야 해요.'),
    )
    .length(7),
  active: z.boolean(),
})

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '관리 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  therapistId: z.string().min(1).max(60),
  courseId: itemId,
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 고객이 본 시간과 값. 그 사이 바뀌었으면 받지 않고 다시 보여 준다. */
  minutes: z.number().int(),
  price: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
