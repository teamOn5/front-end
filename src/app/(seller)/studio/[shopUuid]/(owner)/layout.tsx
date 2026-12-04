import { Suspense, type ReactNode } from "react";

import { OwnerOnly } from "@/components/seller/common/templates/OwnerOnly";

type OwnerLayoutProps = {
  children: ReactNode;
  params: Promise<{ shopUuid: string }>;
};

/** 오너 전용 화면 묶음 (주소에는 안 나온다). 직원이 들어오면 대시보드로 보낸다. */
export default function OwnerLayout({ children, params }: OwnerLayoutProps) {
  return (
    <Suspense fallback={null}>
      <OwnerOnly params={params}>{children}</OwnerOnly>
    </Suspense>
  );
}
