import type { Query } from '@comwit/state'
import type { SpaContent } from '@/services/admin/api/spa'

export type { EditedQuestion, SpaContent } from '@/services/admin/api/spa'
export type AdminSpaState = { content: Query<SpaContent | null>; busy: boolean }
export type AdminSpaActions = { save(content: SpaContent): Promise<void> }
