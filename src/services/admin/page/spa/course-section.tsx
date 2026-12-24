'use client'

import { Chip } from '@/lib/components/ui/chip'
import { courseMinutes, spanLabel, type Spa, type Step } from '@/lib/spa'
import { AdminSection, ImageField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const blankStep = (): Step => ({ name: '', text: '', minutes: 10, toolId: null })

/** 코스와 순서, 도구. 첫 화면의 숫자, 코스 화면, 예약이 모두 이 목록을 쓴다. */
export function CourseSection({ spa, onChange }: { spa: Spa; onChange(change: Partial<Spa>): void }) {
  const { courses, tools } = spa
  return (
    <>
      <AdminSection title="코스와 가격" description="코스의 길이는 순서의 시간을 모두 더한 값이에요. 그 길이만큼 예약표를 비워요.">
        <RowsEditor rows={courses} noun="코스" blank={() => ({ id: newId(), line: '', price: 0, image: courses[0]?.image ?? spa.note.image, steps: [blankStep()] })} onChange={(rows) => onChange({ courses: rows })}>
          {(row, change) => (
            <>
              <p className="text-title-lg tabular-nums sm:col-span-2">{spanLabel(courseMinutes(row))}</p>
              <TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} />
              <NumberInput label="가격" unit="원" value={row.price} onChange={(price) => change({ price })} />
              <div className="sm:col-span-2"><ImageField label="사진 (가로 3:2)" image={row.image} onChange={(image) => image && change({ image })} /></div>
              <div className="border-l border-border-strong pl-4 sm:col-span-2">
                <RowsEditor rows={row.steps} noun="순서" blank={blankStep} onChange={(steps) => change({ steps })}>
                  {(step, set) => (
                    <>
                      <TextInput label="하는 일" value={step.name} onChange={(name) => set({ name })} />
                      <NumberInput label="시간" unit="분" value={step.minutes} onChange={(minutes) => set({ minutes })} />
                      <div className="sm:col-span-2"><TextInput label="설명" value={step.text} onChange={(text) => set({ text })} /></div>
                      <div role="group" aria-label="쓰는 도구" className="flex flex-wrap gap-2 sm:col-span-2">
                        {tools.map(({ id, name }) => {
                          const on = step.toolId === id
                          return <Chip key={id} variant="outline" selected={on} aria-pressed={on} onClick={() => set({ toolId: on ? null : id })} className="h-10 px-4">{name || '이름 없음'}</Chip>
                        })}
                      </div>
                    </>
                  )}
                </RowsEditor>
              </div>
            </>
          )}
        </RowsEditor>
        <TextInput label="코스 아래에 적는 말" multiline value={spa.priceNote} onChange={(priceNote) => onChange({ priceNote })} />
      </AdminSection>

      <AdminSection title="도구" description="코스의 순서에서 골라 붙이면 손님 화면에 사진이 함께 보여요.">
        <RowsEditor
          rows={tools}
          noun="도구"
          blank={() => ({ id: newId(), name: '', text: '', image: tools[0]?.image ?? spa.note.image })}
          onChange={(rows) => {
            const ids = new Set(rows.map(({ id }) => id))
            onChange({ tools: rows, courses: courses.map((course) => ({ ...course, steps: course.steps.map((step) => (step.toolId && !ids.has(step.toolId) ? { ...step, toolId: null } : step)) })) })
          }}
        >
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="한 줄 설명" value={row.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (정사각형)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
