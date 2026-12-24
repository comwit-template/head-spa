import type { Course, Spa, Step, Therapist, Tool } from './types'

/** 코스의 길이. 순서의 분을 모두 더한 값이고, 화면, 견본, 서버가 모두 이 함수로 구한다. */
export const courseMinutes = ({ steps }: Pick<Course, 'steps'>): number => steps.reduce((sum, { minutes }) => sum + minutes, 0)

export type TimedStep = Step & { /** 시작하고 몇 분 뒤인지 */ from: number; tool: Tool | null }
/** 순서마다 시작하는 분과 쓰는 도구를 붙인다. */
export function timedSteps({ tools }: Spa, { steps }: Course): TimedStep[] {
  let from = 0
  return steps.map((step) => {
    const timed = { ...step, from, tool: tools.find(({ id }) => id === step.toolId) ?? null }
    from += step.minutes
    return timed
  })
}

/** 짧은 코스부터 */
export const byLength = (courses: Course[]): Course[] => [...courses].sort((a, b) => courseMinutes(a) - courseMinutes(b))
export const findCourse = (spa: Spa, id: string | null): Course | null => spa.courses.find((course) => course.id === id) ?? null
export const canDo = ({ courseIds }: Pick<Therapist, 'courseIds'>, { id }: Pick<Course, 'id'>): boolean => courseIds.includes(id)

export const spanLabel = (minutes: number): string => `${minutes}분`
export const courseName = (course: Course): string => spanLabel(courseMinutes(course))
export const won = (price: number): string => `${price.toLocaleString('ko-KR')}원`
