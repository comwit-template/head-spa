'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, spaAction } from '@/server/spa'
import type { AdminTherapistAPI } from '../types'

const _reorder: AdminTherapistAPI['reorder'] = (ids) =>
  spaAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
