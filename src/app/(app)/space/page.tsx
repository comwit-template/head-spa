import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Space from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "물이 한 줄기 떨어지는 방과 빛이 조금 드는 방. 한 번에 한 분만 계세요.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Space />
    </Suspense>
  );
}
