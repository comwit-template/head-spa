import type { Query } from '@comwit/state'
import type { SpaView } from '@/lib/spa'

export type SpaState = { view: Query<SpaView | null> }
export type SpaActions = { refresh(): Promise<void> }
