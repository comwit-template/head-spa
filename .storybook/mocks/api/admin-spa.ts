import { fn } from 'storybook/test'
import type { AdminSpaAPI } from '../../../src/services/admin/api/spa'
import { data } from './admin-data'

export const adminSpa = {
  find: fn<AdminSpaAPI['find']>(async () => structuredClone(data.spa)),
  save: fn<AdminSpaAPI['save']>(async (content) => {
    data.spa = structuredClone(content)
  }),
} satisfies AdminSpaAPI
