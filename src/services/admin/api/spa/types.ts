import type { QuestionInput, Spa } from '@/lib/spa'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type SpaContent = { spa: Spa; questions: EditedQuestion[] }

export interface AdminSpaAPI {
  find: () => Promise<SpaContent>
  save: (content: SpaContent) => Promise<void>
}
