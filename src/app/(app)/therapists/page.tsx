import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Therapists from "@/services/app/page/therapists";

export const metadata = buildMetadata({ title: "관리사", description: "관리사마다 맡는 코스와 쓰는 방, 일하는 시간을 보고 예약하세요.", path: "/therapists" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Therapists />
    </Suspense>
  );
}
