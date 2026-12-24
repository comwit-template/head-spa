import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { TherapistInput } from '@/lib/spa'
import { adminTherapist } from '@/services/admin/api/therapist'
import { toastError } from '../../reason'
import { therapist } from '../model'
import type { AdminTherapistActions } from '../types'

export const manageActions = action<AdminTherapistActions>(({ state }) => {
  class ManageActions {
    private model = state(therapist)

    async save(id: string | null, input: TherapistInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminTherapist.save(id, input)
        await this.model.therapists.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminTherapist.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.therapists.refetch()
    }
  }
  return new ManageActions()
})
