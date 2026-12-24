import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { courseName } from '../../../src/lib/spa'
import { sampleData } from '../../../src/lib/sample-spa'
import Reserve from '../../../src/services/app/page/reserve'

const [first, second = first] = sampleData.spa.courses
const meta = {
  id: 'app-reserve',
  title: '사용자/예약',
  component: Reserve,
  parameters: { nextjs: { navigation: { pathname: '/reserve' } } },
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '쉴 시간 고르기' }
export const Time: Story = {
  name: '관리사와 시각 고르기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { course: first.id } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [day] = await canvas.findAllByRole('button', { name: /월 .*일.*가능/ })
    await expect(day).toBeEnabled()
  },
}
export const Picking: Story = {
  name: '시간 누르기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: new RegExp(`^${courseName(second)},`) }))
  },
}
