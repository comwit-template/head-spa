import { action } from '@comwit/state'
import { spa } from '../model'
import type { SpaActions } from '../types'

export const loadActions = action<SpaActions>(({ state }) => {
  class LoadActions {
    private model = state(spa)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
