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
        {/* 내부 ID(cart_shop_id)·영문 장식 문구는 사용자에게 보이지 않게 뺐다 */}
        <h1 className="text-3xl leading-tight font-light text-neutral sm:text-[40px]">장바구니</h1>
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
