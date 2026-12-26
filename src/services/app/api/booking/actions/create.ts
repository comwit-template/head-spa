'use server'

import { addDays, momentOf, startProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, canDo, courseMinutes, findCourse, readAnswers } from '@/lib/spa'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, spaAction, presentBooking, presentTherapistInput, readSpa, readSheets, visitLines } from '@/server/spa'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  spaAction(async () => {
    const { therapistId, courseId, day, start, minutes, price, agreed: _agreed, answers, ...person } = bookingSchema.parse(request)
    const [spa, resource, questions] = await Promise.all([
      readSpa(),
      resourceRepository.findById(therapistId),
      questionRepository.findAll(),
    ])
    const course = findCourse(spa, courseId)
    const therapist = resource?.active && resource.unit === 'time' ? presentTherapistInput(resource, []) : null
    if (!course || !therapist || !canDo(therapist, course)) throw new ActionError('현재 예약을 받지 않는 코스입니다. 다른 코스를 선택해 주세요.')
    // 시간과 값은 늘 서버에서 다시 더한다. 손님이 본 것과 다르면 받지 않는다.
    if (courseMinutes(course) !== minutes || course.price !== price) throw new ActionError('코스 소요 시간이나 가격이 변경됐습니다. 방문 시간을 다시 선택해 주세요.')

    const { now, until } = bookableRange(spa)
    const sheet = day >= now.day && day < until ? (await readSheets(spa, [therapistId], day, addDays(day, 1))).get(therapistId)![0] : undefined
    const problem = startProblem(sheet, start, minutes, spa.booking, now)
    if (problem) throw new ActionError(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 추가 예약을 받을 수 없습니다. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const id = await bookingRepository.create('time', {
      ...person,
      code: bookingCode(),
      resourceId: therapistId,
      startsAt: momentOf(day, start),
      endsAt: momentOf(day, start + minutes + spa.booking.buffer),
      people: 1,
      answers: JSON.stringify(read.answers),
      lines: visitLines(spa, course, therapist),
      total: course.price,
    })
    if (!id) throw new ActionError('방금 다른 분이 예약했습니다. 다른 방문 시간을 선택해 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
