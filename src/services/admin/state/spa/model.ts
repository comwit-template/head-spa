import { model, query } from '@comwit/state'
import { adminSpa, type SpaContent } from '@/services/admin/api/spa'
import type { AdminSpaState } from './types'

export const spa = model<AdminSpaState>({
  content: query<SpaContent | null>({ initialData: null, queryFn: () => adminSpa.find() }),
  busy: false,
})
