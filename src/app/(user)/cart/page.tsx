import type { Metadata } from "next";
import { Suspense } from "react";

import { MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CartView } from "@/components/user/order/CartView";
import { CheckoutStepsPill } from "@/components/user/order/orderUi";
import { orderRoutes } from "@/config/user/orderNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";

export const metadata: Metadata = {
  title: "장바구니 | LIVE PICK",
};

/** 장바구니 (/cart). 장바구니 백엔드가 없어 가짜 데이터 (service/cart) */
export default function CartPage() {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <CartContent />
    </Suspense>
  );
}

async function CartContent() {
  const viewer = await requireUserViewer(orderRoutes.cart);
  const cart = await cartService().getCart(viewer);

  return (
    <MypageMain>
      <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded bg-surface px-2 py-1 font-mono text-neutral-700">
              cart_shop_id: {cart.data?.cartId ?? "-"}
            </span>
            <span className="font-semibold tracking-[0.12em] text-secondary">
              CURATED SELECTION
            </span>
          </p>
          <h1 className="mt-3 text-[40px] leading-tight font-light text-neutral">장바구니</h1>
        </div>
        <CheckoutStepsPill current="cart" />
      </header>
      {cart.data ? (
        <CartView cart={cart.data} />
      ) : (
        <p className="text-sm text-danger">{cart.message || "장바구니를 불러오지 못했어요."}</p>
      )}
    </MypageMain>
  );
}
