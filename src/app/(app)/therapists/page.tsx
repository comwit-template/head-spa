import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Therapists from "@/services/app/page/therapists";

export const metadata = buildMetadata({ title: "관리사", description: "관리사별 담당 코스와 관리실, 요일별 근무 시간을 안내합니다.", path: "/therapists" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Therapists />
    </Suspense>
  );
}
