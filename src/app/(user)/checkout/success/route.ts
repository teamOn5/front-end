import { NextResponse, type NextRequest } from "next/server";

import { loginRequiredHref } from "@/config/auth/loginRequired";
import { readUserViewer, type UserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";
import { myOrderService } from "@/service/order/my";
import { paymentService } from "@/service/payment";

/** 결제한 상품을 장바구니에서 뺀다. 장바구니는 아직 프론트가 갖고 있어서 여기서 지운다 */
async function removeOrdered(viewer: UserViewer, orderId: string) {
  const [order, cart] = await Promise.all([
    myOrderService().getOrder(viewer, orderId),
    cartService().getCart(viewer),
  ]);
  if (!order.data || !cart.data) return;
  const bought = new Set(
    order.data.shops.flatMap((shop) =>
      shop.items.map((item) => `${item.productId}:${item.optionCombinationId ?? ""}`)
    )
  );
  const ids = cart.data.shops
    .flatMap((shop) => shop.items)
    .filter((item) => bought.has(`${item.productId}:${item.optionCombinationId ?? ""}`))
    .map((item) => item.cartItemId);
  if (ids.length > 0) await cartService().removeItems(viewer, ids);
}

/**
 * 토스 결제위젯 successUrl (?paymentKey=&orderId=&amount=)
 * 결제위젯의 orderId 는 우리 paymentId 다. 승인 후 주문 완료 / 실패 화면으로 보낸다.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const paymentKey = url.searchParams.get("paymentKey") ?? "";
  const paymentId = url.searchParams.get("orderId") ?? "";
  const amount = Number(url.searchParams.get("amount"));
  const to = (path: string) => NextResponse.redirect(new URL(path, url.origin));

  const viewer = await readUserViewer();
  if (!viewer) return to(loginRequiredHref("/mypage/orders"));
  if (!paymentKey || !paymentId || !Number.isFinite(amount)) {
    return to(`/checkout/fail?paymentId=${encodeURIComponent(paymentId)}`);
  }

  const confirmed = await paymentService().confirm(viewer, paymentId, paymentKey, amount);
  if (confirmed.data?.status === "APPROVED") {
    await removeOrdered(viewer, confirmed.data.orderId);
    return to(`/checkout/complete?orderId=${encodeURIComponent(confirmed.data.orderId)}`);
  }
  if (confirmed.data?.status === "PROCESSING") {
    return to(`/mypage/orders/${encodeURIComponent(confirmed.data.orderId)}`);
  }
  return to(`/checkout/fail?paymentId=${encodeURIComponent(paymentId)}`);
}
