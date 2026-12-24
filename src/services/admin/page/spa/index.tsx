'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminSpa } from '@/services/admin/state/spa'
import { SpaForm } from './spa-form'

export default function AdminSpa() {
  const spa = useAdminSpa((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = spa.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="스파 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <SpaForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={spa.busy} onSave={spa.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
