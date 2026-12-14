import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CheckoutForm } from "@/components/user/order/CheckoutForm";
import { CheckoutStepsPill, LiveReturnCard } from "@/components/user/order/orderUi";
import { orderRoutes } from "@/config/user/orderNavigation";
import { apiMode } from "@/lib/apiMode";
import { requireUserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";
import { addressService } from "@/service/profile/address";

export const metadata: Metadata = {
  title: "주문서 작성 및 결제 | LIVE PICK",
};

/** 결제위젯 클라이언트 키 (공개 키). 두 이름 중 있는 것을 쓴다 */
const tossKey = () =>
  process.env.TOSS_CLIENT_KEY || process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || null;

/**
 * 주문서 작성 및 결제 (/checkout?items=cartItemId,…)
 * 결제하기 → POST /api/v1/orders → GET /api/v1/payments/orders/{orderId} → 토스 결제위젯
 */
export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <CheckoutContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CheckoutContent({ searchParams }: Pick<PageProps<"/checkout">, "searchParams">) {
  const params = await searchParams;
  const raw = typeof params.items === "string" ? params.items : "";
  const ids = raw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 50);
  const viewer = await requireUserViewer(
    raw ? `${orderRoutes.checkout}?items=${raw}` : orderRoutes.checkout
  );

  const [cart, addresses] = await Promise.all([
    cartService().getCart(viewer),
    addressService().getAddresses(viewer),
  ]);
  const picked = new Set(ids);
  const shops = (cart.data?.shops ?? []).filter((shop) =>
    shop.items.some((item) => picked.has(item.cartItemId) && !item.soldOut)
  );
  if (shops.length === 0) redirect(orderRoutes.cart);
  const live = shops
    .flatMap((shop) => shop.items.map((item) => ({ item, shop })))
    .find(
      ({ item }) => picked.has(item.cartItemId) && item.purchaseChannel === "LIVE" && item.contentId
    );

  return (
    <MypageMain>
      <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.1em] text-secondary">
            ORDER SPECIFICATION <span className="text-neutral-300">/</span> TOSS PAYMENTS PG
          </p>
          <h1 className="mt-3 text-[40px] leading-tight font-light text-neutral">
            주문서 작성 및 결제
          </h1>
        </div>
        <CheckoutStepsPill current="checkout" doneLabel="결제완료" separator="slash" />
      </header>
      <CheckoutForm
        shops={shops}
        cartItemIds={ids.filter((id) => picked.has(id))}
        addresses={addresses.data ?? []}
        gatewayPending={apiMode() === "api" && !tossKey()}
        tossClientKey={apiMode() === "api" ? tossKey() : null}
      />
      {live && (
        <LiveReturnCard
          liveId={live.item.contentId!}
          title={live.item.contentTitle ?? live.item.productName}
          sub={live.shop.shopName}
        />
      )}
    </MypageMain>
  );
}
