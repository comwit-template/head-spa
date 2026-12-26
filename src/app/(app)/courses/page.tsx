import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Courses from "@/services/app/page/courses";

export const metadata = buildMetadata({ title: "코스", description: "코스별 가격과 관리 순서, 단계별 소요 시간을 비교할 수 있습니다.", path: "/courses" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Courses />
    </Suspense>
  );
}
