'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { spa } from './model'
import type { SpaActions, SpaState } from './types'

export const useSpa = create<SpaState, SpaActions>(spa, { actions: [loadActions] })
