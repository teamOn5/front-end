"use server";

import { refresh } from "next/cache";

import { apiMode } from "@/lib/apiMode";
import type { ActionResult } from "@/lib/media/mediaTypes";
import { readUserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";
import { myOrderService } from "@/service/order/my";
import {
  RETURN_REASONS,
  type CreateOrderRequest,
  type CreateReturnRequest,
  type MyReturnClaim,
} from "@/service/order/my/myOrderPort";
import { paymentService } from "@/service/payment";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 주문·장바구니 서버 액션. 모든 액션은 첫 줄에서 로그인을 다시 확인한다 */
const LOGIN_REQUIRED = "로그인한 회원만 이용할 수 있어요.";

function result<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300) {
    return { ok: true, data: response.data as T };
  }
  return { ok: false, message: response.message || fallback };
}

// ───────── 장바구니 ─────────

export async function updateCartQuantityAction(
  cartItemId: string,
  quantity: number
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { ok: false, message: "수량은 1개부터 99개까지 고를 수 있어요." };
  }
  const done = result(
    await cartService().updateQuantity(viewer, cartItemId, quantity),
    "수량을 바꾸지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function removeCartItemsAction(cartItemIds: string[]): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (cartItemIds.length === 0) return { ok: false, message: "삭제할 상품을 골라 주세요." };
  const done = result(
    await cartService().removeItems(viewer, cartItemIds),
    "상품을 삭제하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function removeSoldOutAction(): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(await cartService().removeSoldOut(viewer), "품절 상품을 삭제하지 못했어요.");
  if (done.ok) refresh();
  return done;
}

export async function applyCartCouponAction(
  shopId: string,
  userCouponId: string | null
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await cartService().applyCoupon(viewer, shopId, userCouponId),
    "쿠폰을 적용하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

// ───────── 주문 · 결제 ─────────

export type PlaceOrderInput = {
  cartItemIds: string[];
  addressId: string | null;
  deliveryRequest: string;
  idempotencyKey: string;
};

/** 결제위젯에 넘길 값 (api 모드) 또는 바로 갈 주소 (mock 모드) */
export type PlacedOrder = {
  orderId: string;
  paymentId: string;
  amount: number;
  orderName: string;
  customerKey: string;
  /** mock 모드: 결제 승인까지 끝낸 뒤 갈 화면 */
  redirectTo: string | null;
};

/**
 * 주문 생성 (POST /api/v1/orders) → 결제 준비 조회 (GET /api/v1/payments/orders/{orderId})
 * 금액은 서버가 다시 계산하므로 상품·쿠폰 ID 만 보낸다.
 */
export async function placeOrderAction(input: PlaceOrderInput): Promise<ActionResult<PlacedOrder>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (input.cartItemIds.length === 0) return { ok: false, message: "주문할 상품을 골라 주세요." };
  if (!input.idempotencyKey || input.idempotencyKey.length > 100) {
    return { ok: false, message: "주문 요청이 올바르지 않아요. 새로고침 후 다시 시도해 주세요." };
  }

  const cart = await cartService().getCart(viewer);
  if (!cart.data) return { ok: false, message: cart.message || "장바구니를 불러오지 못했어요." };
  const picked = new Set(input.cartItemIds);
  const request: CreateOrderRequest = {
    orderSource: "CART",
    addressId: input.addressId,
    shops: cart.data.shops
      .map((shop) => ({
        shopId: shop.shopId,
        userCouponId: shop.appliedCouponId,
        deliveryRequest: input.deliveryRequest.slice(0, 255) || null,
        items: shop.items
          .filter((item) => picked.has(item.cartItemId) && !item.soldOut)
          .map((item) => ({
            productId: item.productId,
            optionCombinationId: item.optionCombinationId,
            quantity: item.quantity,
            cartItemId: item.cartItemId,
            purchaseChannel: item.purchaseChannel,
            contentId: item.contentId,
            contentTitle: item.contentTitle?.slice(0, 100) ?? null,
          })),
      }))
      .filter((shop) => shop.items.length > 0),
  };
  if (request.shops.length === 0) return { ok: false, message: "주문할 수 있는 상품이 없어요." };

  const created = await myOrderService().createOrder(viewer, request, input.idempotencyKey);
  if (!created.data) return { ok: false, message: created.message || "주문을 만들지 못했어요." };
  const orderId = created.data.orderId;

  const payment = paymentService();
  let prepared = await payment.prepare(viewer, orderId);
  for (let retry = 0; retry < 5 && prepared.code === "PAYMENT4090"; retry += 1) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    prepared = await payment.prepare(viewer, orderId);
  }
  if (!prepared.data) {
    return {
      ok: false,
      message: prepared.message || "결제를 준비하지 못했어요. 잠시 후 다시 시도해 주세요.",
    };
  }

  let redirectTo: string | null = null;
  if (apiMode() === "mock") {
    // 가짜 모드: 결제위젯 대신 바로 승인 처리하고 장바구니에서 뺀다
    await payment.confirm(
      viewer,
      prepared.data.paymentId,
      "mock-payment-key",
      prepared.data.amount
    );
    await cartService().removeItems(viewer, input.cartItemIds);
    redirectTo = `/checkout/complete?orderId=${encodeURIComponent(orderId)}`;
  }

  return {
    ok: true,
    data: {
      orderId,
      paymentId: prepared.data.paymentId,
      amount: prepared.data.amount,
      orderName: prepared.data.orderName,
      customerKey: prepared.data.customerKey,
      redirectTo,
    },
  };
}

// ───────── 주문 관리 ─────────

export async function cancelOrderAction(
  orderId: string,
  reason: string,
  detail: string
): Promise<ActionResult<{ refundAmount: number }>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!reason.trim()) return { ok: false, message: "취소 사유를 골라 주세요." };
  if (detail.length > 200) return { ok: false, message: "상세 사유는 200자까지 쓸 수 있어요." };
  const reasonDetail = [reason.trim(), detail.trim()].filter(Boolean).join(" - ").slice(0, 500);
  const done = await myOrderService().cancelOrder(viewer, orderId, reasonDetail);
  if (!done.data) return { ok: false, message: done.message || "주문을 취소하지 못했어요." };
  refresh();
  return { ok: true, data: { refundAmount: done.data.refundAmount } };
}

export async function confirmPurchaseAction(orderId: string): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await myOrderService().confirmPurchase(viewer, orderId),
    "구매 확정하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function requestReturnAction(
  orderId: string,
  input: CreateReturnRequest
): Promise<ActionResult<MyReturnClaim>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const reason = RETURN_REASONS.find((item) => item.code === input.reasonCode);
  if (!reason) return { ok: false, message: "반품 사유를 골라 주세요." };
  if (input.orderItemIds.length === 0) return { ok: false, message: "반품할 상품을 골라 주세요." };
  if (!input.reasonDetail.trim() || input.reasonDetail.length > 500) {
    return { ok: false, message: "상세 사유를 500자 이내로 입력해 주세요." };
  }
  // 진짜 백엔드는 증빙 첨부를 받지 않아 요구하지 않는다
  if (apiMode() === "mock" && reason.sellerFault && input.attachmentNames.length === 0) {
    return { ok: false, message: "불량·오배송 반품은 증빙 사진을 1장 이상 올려 주세요." };
  }
  if (input.attachmentNames.length > 5)
    return { ok: false, message: "증빙 사진은 5장까지 올릴 수 있어요." };
  return result(
    await myOrderService().requestReturn(viewer, orderId, {
      ...input,
      reasonDetail: input.reasonDetail.trim(),
      driverMessage: input.driverMessage.slice(0, 100),
    }),
    "반품을 신청하지 못했어요."
  );
}
