import { fn } from 'storybook/test'
import type { AdminTherapistAPI } from '../../../src/services/admin/api/therapist'
import { data } from './admin-data'

export const adminTherapist = {
  findAll: fn<AdminTherapistAPI['findAll']>(async () => structuredClone(data.therapists)),
  save: fn<AdminTherapistAPI['save']>(async (id, therapist) => {
    if (id) data.therapists = data.therapists.map((item) => (item.id === id ? { ...therapist, id } : item))
    else data.therapists.push({ ...therapist, id: `therapist-${data.therapists.length}` })
  }),
  reorder: fn<AdminTherapistAPI['reorder']>(async (ids) => {
    data.therapists.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminTherapistAPI
