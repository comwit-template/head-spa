import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminSpa from '../../../src/services/admin/page/spa'

const meta = {
  id: 'admin-spa',
  title: '어드민/스파 정보',
  component: AdminSpa,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.spa } } },
} satisfies Meta<typeof AdminSpa>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
