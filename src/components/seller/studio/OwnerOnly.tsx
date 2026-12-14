import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { studioHref } from "@/config/seller/navigation";
import { getStudioContext } from "@/lib/seller/studioContext";

type OwnerOnlyProps = {
  params: Promise<{ shopUuid: string }>;
  children: ReactNode;
};

/** 오너 전용 화면 막기. 직원이 주소로 직접 들어오면 대시보드로 보낸다. (<Suspense> 안에서만 쓴다) */
export async function OwnerOnly({ params, children }: OwnerOnlyProps) {
  const { shopUuid } = await params;
  const { shop } = await getStudioContext(shopUuid);
  if (shop.role !== "OWNER") redirect(studioHref(shopUuid));
  return children;
}
