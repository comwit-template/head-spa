import type { Query } from '@comwit/state'
import type { TherapistInput } from '@/lib/spa'
import type { AdminTherapist } from '@/services/admin/api/therapist'

export type { AdminTherapist } from '@/services/admin/api/therapist'
export type AdminTherapistState = { therapists: Query<AdminTherapist[]>; busy: boolean }
export type AdminTherapistActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, therapist: TherapistInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
