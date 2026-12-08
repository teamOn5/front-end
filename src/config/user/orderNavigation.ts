/** 장바구니 · 주문 · 결제 · 주문 내역 주소 */
export const orderRoutes = {
  cart: "/cart",
  checkout: "/checkout",
  complete: (orderId: string) => `/checkout/complete?orderId=${encodeURIComponent(orderId)}`,
  fail: (paymentId: string) => `/checkout/fail?paymentId=${encodeURIComponent(paymentId)}`,
  orders: "/mypage/orders",
  detail: (orderId: string) => `/mypage/orders/${encodeURIComponent(orderId)}`,
  cancel: (orderId: string) => `/mypage/orders/${encodeURIComponent(orderId)}/cancel`,
  return: (orderId: string) => `/mypage/orders/${encodeURIComponent(orderId)}/return`,
  returnComplete: (orderId: string, claimId: string) =>
    `/mypage/orders/${encodeURIComponent(orderId)}/return/complete?claimId=${encodeURIComponent(claimId)}`,
  delivery: (orderId: string) => `/mypage/orders/${encodeURIComponent(orderId)}/delivery`,
  inquiry: "/mypage/inquiries/new",
} as const;
