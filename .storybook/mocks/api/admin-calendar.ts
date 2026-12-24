import { fn } from 'storybook/test'
import { daysFrom } from '../../../src/lib/booking'
import { openRange } from '../../../src/lib/spa'
import type { AdminCalendarAPI } from '../../../src/services/admin/api/calendar'
import { data, sheetOf } from './admin-data'

export const adminCalendar = {
  find: fn<AdminCalendarAPI['find']>(async (from, to) => ({
    now: data.now,
    ...openRange(data.spa.spa),
    therapists: data.therapists.map((therapist) => ({ id: therapist.id, name: therapist.name, active: therapist.active, days: daysFrom(from, to).map((day) => sheetOf(therapist, day)) })),
  })),
  block: fn<AdminCalendarAPI['block']>(async ({ days, ...block }) => {
    data.blocks.push(...days.map((day) => ({ ...block, day, id: `${block.therapistId}${day}${block.from}` })))
  }),
  unblock: fn<AdminCalendarAPI['unblock']>(async (ids) => {
    data.blocks = data.blocks.filter(({ id }) => !ids.includes(id))
  }),
} satisfies AdminCalendarAPI
