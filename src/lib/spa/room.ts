import { WEEKDAYS } from '@/lib/booking'
import type { Spa, TherapistInput } from './types'

type RoomUser = Pick<TherapistInput, 'name' | 'roomId' | 'week' | 'active'>

/**
 * 방 하나에서 같은 시간에 두 사람이 일하면 까닭을, 괜찮으면 null 을 준다.
 * 예약은 관리사마다 받으므로, 이 규칙이 방의 수보다 많은 손님을 같은 시각에 받지 않게 한다.
 */
export function roomClash({ space }: Pick<Spa, 'space'>, therapists: RoomUser[]): string | null {
  const active = therapists.filter((item) => item.active)
  for (const [index, one] of active.entries()) {
    const room = space.find(({ id, room }) => id === one.roomId && room)
    if (!room) return `${one.name} 관리사가 쓰는 방이 없어요. 방을 골라 주세요.`
    for (const other of active.slice(index + 1)) {
      if (other.roomId !== one.roomId) continue
      const day = one.week.findIndex((hour, at) => hour.open && other.week[at].open && hour.opensAt < other.week[at].closesAt && other.week[at].opensAt < hour.closesAt)
      if (day >= 0) return `${WEEKDAYS[day]}요일에 ${one.name}, ${other.name} 관리사가 ‘${room.name}’을 같은 시간에 써요. 시간이나 방을 바꿔 주세요.`
    }
  }
  return null
}
