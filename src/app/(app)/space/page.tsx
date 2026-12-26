import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Space from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "1인 관리실과 담당 관리사, 관리 전후에 쉴 수 있는 공간을 소개합니다.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Space />
    </Suspense>
  );
}
