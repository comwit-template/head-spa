'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentTherapist, readSpa, spaAction } from '@/server/spa'
import type { SpaAPI } from '../types'

const _find: SpaAPI['find'] = () =>
  spaAction(async () => {
    const [spa, rows, questions] = await Promise.all([
      readSpa(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { spa, therapists: rows.map((row) => presentTherapist(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
