import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Therapists from '../../../src/services/app/page/therapists'

const meta = {
  id: 'app-therapists',
  title: '사용자/관리사',
  component: Therapists,
  parameters: { nextjs: { navigation: { pathname: '/therapists' } } },
} satisfies Meta<typeof Therapists>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
