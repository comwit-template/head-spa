import { sampleData } from '@/lib/sample-spa'
import type { Course } from '@/lib/spa'

/** 예약 규칙 테스트가 쓰는 스파. 견본을 우리 스파로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const course = (id: string, price: number, ...minutes: number[]): Course => ({
  ...sampleData.spa.courses[0], id, price, steps: minutes.map((length, index) => ({ name: `${id} ${index + 1}`, text: '', minutes: length, toolId: null })),
})
const therapist = (slug: string, name: string, roomId: string, from: number, to: number, courseIds: string[]): (typeof sampleData.therapists)[number] => ({
  ...sampleData.therapists[0],
  slug,
  name,
  courseIds,
  roomId,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
const place = (id: string, room: boolean) => ({ ...sampleData.spa.space[0], id, name: `${id} 방`, room })
/**
 * 날마다 9시부터 18시까지, 점심 13–14시. 가는 종일 동쪽 방, 나는 오후만 서쪽 방에서 일한다.
 * quick 20분은 둘 다, long 60분과 ripple 100분은 가만 맡는다.
 */
export const spaFixture: typeof sampleData = {
  spa: {
    ...sampleData.spa,
    courses: [course('quick', 10_000, 10, 10), course('long', 50_000, 10, 45, 5), course('ripple', 120_000, 20, 60, 20)],
    tools: [],
    space: [place('east', true), place('west', true), place('hall', false)],
    hours: {
      week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18), lunch: true })),
      lunch: { from: at(13), to: at(14) },
      closures: [],
    },
    booking: { step: 30, buffer: 10, lead: 60, months: 2, cancel: '' },
  },
  therapists: [therapist('ga', '가선생', 'east', 9, 18, ['quick', 'long', 'ripple']), therapist('na', '나선생', 'west', 14, 18, ['quick'])],
  questions: [
    { id: 'first', label: '처음이세요?', kind: 'choice', options: ['네', '아니요'], required: true },
    { id: 'press', label: '누르는 세기', kind: 'text', options: [], required: false },
  ],
}
