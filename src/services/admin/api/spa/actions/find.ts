'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readSpa, spaAction } from '@/server/spa'
import type { AdminSpaAPI } from '../types'

const _find: AdminSpaAPI['find'] = () =>
  spaAction(async () => {
    await requireAdmin()
    const [spa, questions] = await Promise.all([readSpa(), questionRepository.findAll()])
    return { spa, questions }
  })

export const find = createAction(_find)
