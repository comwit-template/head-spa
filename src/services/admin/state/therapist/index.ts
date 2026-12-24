'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { therapist } from './model'
import type { AdminTherapistActions, AdminTherapistState } from './types'

export const useAdminTherapist = create<AdminTherapistState, AdminTherapistActions>(therapist, { actions: [manageActions] })
