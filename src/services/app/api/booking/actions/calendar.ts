'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, spaAction, publicSheets, readSpa, readSheets } from '@/server/spa'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  spaAction(async () => {
    const [spa, therapists] = await Promise.all([readSpa(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(spa)
    const sheets = await readSheets(spa, therapists.map(({ id }) => id), now.day, until)
    return { now, therapists: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
