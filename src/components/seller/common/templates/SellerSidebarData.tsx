import { getStudioContext } from "@/lib/seller/studioContext";

import { SellerSidebar } from "../organisms/SellerSidebar";

/** 내 쇼핑몰 목록·역할·송출 상태를 읽어 사이드바에 넘긴다. (<Suspense> 안에서만 쓴다) */
export async function SellerSidebarData({ params }: { params: Promise<{ shopUuid: string }> }) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);

  return (
    <SellerSidebar shop={context.shop} shops={context.shops} broadcastHub={context.broadcastHub} />
  );
}
