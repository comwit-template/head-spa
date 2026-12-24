import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminSpa, type SpaContent } from '@/services/admin/api/spa'
import { toastError } from '../../reason'
import { spa } from '../model'
import type { AdminSpaActions } from '../types'

export const saveActions = action<AdminSpaActions>(({ state }) => {
  class SaveActions {
    private model = state(spa)

    async save(content: SpaContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminSpa.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
