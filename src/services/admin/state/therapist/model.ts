import { model, query } from '@comwit/state'
import { adminTherapist, type AdminTherapist } from '@/services/admin/api/therapist'
import type { AdminTherapistState } from './types'

export const therapist = model<AdminTherapistState>({
  therapists: query<AdminTherapist[]>({ initialData: [], queryFn: () => adminTherapist.findAll() }),
  busy: false,
})
