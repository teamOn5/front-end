import { getStudioContext } from "@/lib/seller/studioContext";

import { SellerHeader } from "./SellerHeader";

/** 주소의 쇼핑몰과 내 역할을 읽어 헤더에 넘긴다. (<Suspense> 안에서만 쓴다) */
export async function SellerHeaderData({ params }: { params: Promise<{ shopUuid: string }> }) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);

  return (
    <SellerHeader
      shopUuid={shopUuid}
      viewer={{
        name: context.sellerName,
        shop: context.shop,
        shops: context.shops,
        unreadCount: context.unreadCount,
      }}
    />
  );
}
