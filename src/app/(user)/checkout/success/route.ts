import { NextResponse, type NextRequest } from "next/server";

import { loginRequiredHref } from "@/config/auth/loginRequired";
import { readUserViewer } from "@/lib/user/userViewer";
import { paymentService } from "@/service/payment";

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
    return to(`/checkout/complete?orderId=${encodeURIComponent(confirmed.data.orderId)}`);
  }
  if (confirmed.data?.status === "PROCESSING") {
    return to(`/mypage/orders/${encodeURIComponent(confirmed.data.orderId)}`);
  }
  return to(`/checkout/fail?paymentId=${encodeURIComponent(paymentId)}`);
}
