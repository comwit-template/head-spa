'use client'

import { useState } from 'react'
import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { byLength, courseName, therapistSchema, type TherapistInput } from '@/lib/spa'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, TextInput } from '@/services/admin/_components'
import { useAdminSpa } from '@/services/admin/state/spa'
import { useAdminTherapist } from '@/services/admin/state/therapist'

export function TherapistForm({ id, initial, onClose }: { id: string | null; initial: TherapistInput; onClose(): void }) {
  const admin = useAdminTherapist((state) => ({ busy: state.busy, actions: state.actions }))
  const spa = useAdminSpa((state) => ({ content: state.content.load() }))
  const info = spa.content.data?.spa
  const [therapist, setTherapist] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<TherapistInput>) => {
    setErrors({})
    setTherapist((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!therapist.photo.url) return setErrors({ photo: '사진을 골라 주세요.' })
    // 스파 정보에서 지운 코스는 저장할 때 함께 뺀다.
    const value = { ...therapist, courseIds: info ? therapist.courseIds.filter((item) => info.courses.some((course) => course.id === item)) : therapist.courseIds }
    const found = fieldErrors(therapistSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <ImageField label="일하는 손 사진 (세로 4:5)" image={therapist.photo.url ? therapist.photo : null} onChange={(photo) => photo && set({ photo })} error={errors.photo} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={therapist.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="직함" value={therapist.role} onChange={(role) => set({ role })} error={errors.role} />
          <div className="sm:col-span-2"><TextInput label="한 줄 소개" value={therapist.line} onChange={(line) => set({ line })} error={errors.line} /></div>
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={therapist.intro} onChange={(intro) => set({ intro })} error={errors.intro} /></div>
        </div>
        <Picks label="맡는 코스" items={byLength(info?.courses ?? []).map((course) => ({ id: course.id, name: courseName(course) }))} value={therapist.courseIds} error={errors.courseIds} onChange={(courseIds) => set({ courseIds })} />
        <Picks label="쓰는 방" help="방 하나를 둘이 쓰면 일하는 시간이 겹치지 않아야 저장할 수 있어요." items={(info?.space ?? []).filter(({ room }) => room)} value={[therapist.roomId]} error={errors.roomId} onChange={(ids) => set({ roomId: ids.at(-1) ?? therapist.roomId })} />
        <fieldset>
          <legend className="text-label font-semibold">일하는 시간</legend>
          <p className="mt-1 text-body-sm text-muted-foreground">스파가 쉬는 날은 저절로 빠져요. 하루만 쉴 때는 시간 막기에서 정해 주세요.</p>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => {
              const hour = therapist.week[day]
              const change = (next: Partial<typeof hour>) => set({ week: therapist.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
              return (
                <li key={day} className="grid min-h-15 grid-cols-[5.5rem_1fr] items-center gap-3 py-2">
                  <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
                  {hour.open ? (
                    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                      <span aria-hidden="true">–</span>
                      <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                    </span>
                  ) : (
                    <span className="text-label text-muted-foreground">쉬는 날</span>
                  )}
                </li>
              )
            })}
          </ul>
          {errors.week ? <p role="alert" className="mt-2 text-caption text-destructive">{errors.week}</p> : null}
        </fieldset>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={therapist.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}

function Picks({ label, help, items, value, error, onChange }: { label: string; help?: string; items: { id: string; name: string }[]; value: string[]; error?: string; onChange(value: string[]): void }) {
  return (
    <div role="group" aria-label={label} className="space-y-2.5">
      <p className="text-label font-semibold">{label}</p>
      {help ? <p className="text-body-sm text-muted-foreground">{help}</p> : null}
      <div className="flex flex-wrap gap-2">
        {items.map(({ id, name }) => {
          const on = value.includes(id)
          return (
            <Chip key={id} variant="outline" selected={on} aria-pressed={on} onClick={() => onChange(on ? value.filter((item) => item !== id) : [...value, id])} className="h-10 px-4">
              {name}
            </Chip>
          )
        })}
      </div>
      {error ? <p role="alert" className="text-caption text-destructive">{error}</p> : null}
    </div>
  )
}
