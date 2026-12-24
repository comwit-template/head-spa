'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { roomClash, therapistSchema } from '@/lib/spa'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, presentTherapistInput, spaAction, readSpa, recordId, toResource } from '@/server/spa'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminTherapistAPI } from '../types'

/** 지금 고치는 사람을 뺀 나머지. 방을 함께 쓰는지 볼 때 필요하다. */
async function otherTherapists(id: string | null) {
  const rows = (await resourceRepository.findAll({ active: true })).filter((row) => row.id !== id)
  const rates = await resourceRepository.findRates(rows.map((row) => row.id))
  return rows.map((row) => presentTherapistInput(row, rates.get(row.id)!))
}

const _save: AdminTherapistAPI['save'] = (id, therapist) =>
  spaAction(async () => {
    await requireAdmin()
    const parsed = therapistSchema.parse(therapist)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    const clash = parsed.active ? roomClash(await readSpa(), [...(await otherTherapists(id)), parsed]) : null
    if (clash) throw new ActionError(clash)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const therapistId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), therapistId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 관리사예요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readSpa()
      const before = (await resourceRepository.findRates([therapistId])).get(therapistId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(therapistId, input, rates))) throw new ActionError('관리사를 찾지 못했어요.')
  })

export const save = createAction(_save)
