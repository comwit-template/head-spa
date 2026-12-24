import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Courses from "@/services/app/page/courses";

export const metadata = buildMetadata({ title: "코스", description: "30분부터 120분까지, 시간마다 하는 일을 분 단위로 견주어 보고 고르세요.", path: "/courses" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Courses />
    </Suspense>
  );
}
