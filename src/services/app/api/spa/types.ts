import type { SpaView } from '@/lib/spa'

export interface SpaAPI {
  /** 스파 정보, 관리사, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<SpaView>
}
