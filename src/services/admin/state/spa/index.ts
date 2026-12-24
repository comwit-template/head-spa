'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { spa } from './model'
import type { AdminSpaActions, AdminSpaState } from './types'

export const useAdminSpa = create<AdminSpaState, AdminSpaActions>(spa, { actions: [saveActions] })
