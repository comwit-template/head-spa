import { Skeleton } from '@/lib/components/ui/skeleton'
import { container } from './styles'

/** 안쪽 화면을 기다리는 동안의 자리. 제목 아래에 넓은 사진 한 장이 온다. */
export function PageBones() {
  return (
    <div className="pt-8 pb-24 md:pt-16" aria-hidden="true">
      <div className={container}><Skeleton className="h-9 w-40 md:h-14 md:w-64" /></div>
      <Skeleton className="mt-8 aspect-[3/2] w-full rounded-none md:mt-14 md:aspect-[2/1]" />
    </div>
  )
}
