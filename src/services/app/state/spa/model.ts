import { model, query } from '@comwit/state'
import type { SpaView } from '@/lib/spa'
import { spaApi } from '../source'
import type { SpaState } from './types'

export const spa = model<SpaState>({
  view: query<SpaView | null>({ initialData: null, queryFn: () => spaApi.find() }),
})
