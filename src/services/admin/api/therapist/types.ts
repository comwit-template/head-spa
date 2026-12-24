import type { TherapistInput } from '@/lib/spa'

export type AdminTherapist = TherapistInput & { id: string }

export interface AdminTherapistAPI {
  /** 숨긴 관리사까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminTherapist[]>
  /** id 가 null 이면 새 관리사를 맨 뒤에 만든다. */
  save: (id: string | null, therapist: TherapistInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
