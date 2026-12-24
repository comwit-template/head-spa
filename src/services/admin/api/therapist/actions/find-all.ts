'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { presentTherapistInput, spaAction } from '@/server/spa'
import type { AdminTherapistAPI } from '../types'

const _findAll: AdminTherapistAPI['findAll'] = () =>
  spaAction(async () => {
    await requireAdmin()
    const rows = await resourceRepository.findAll()
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return rows.map((row) => ({ ...presentTherapistInput(row, rates.get(row.id)!), id: row.id }))
  })

export const findAll = createAction(_findAll)
