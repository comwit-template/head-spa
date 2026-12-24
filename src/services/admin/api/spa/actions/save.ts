'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { questionsSchema, roomClash, spaSchema } from '@/lib/spa'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, presentTherapistInput, spaAction, readSpa } from '@/server/spa'
import { bookingRepository, questionRepository, resourceRepository, siteRepository } from '@/server/repository'
import type { AdminSpaAPI } from '../types'

const _save: AdminSpaAPI['save'] = (content) =>
  spaAction(async () => {
    await requireAdmin()
    const [spa, questions] = [spaSchema.parse(content.spa), questionsSchema.parse(content.questions)]
    assertUploaded(spa)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readSpa(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(spa.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    // 방을 지우거나 예약을 받지 않는 공간으로 바꾸면 그 방을 쓰는 관리사가 갈 곳이 없다.
    const rows = await resourceRepository.findAll({ active: true })
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    const clash = roomClash(spa, rows.map((row) => presentTherapistInput(row, rates.get(row.id)!)))
    if (clash) throw new ActionError(clash)
    await siteRepository.save(spa)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
