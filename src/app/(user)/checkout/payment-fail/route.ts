import { NextResponse, type NextRequest } from "next/server";

import { readUserViewer } from "@/lib/user/userViewer";
import { paymentService } from "@/service/payment";

/** 토스 결제위젯 failUrl (?code=&message=&orderId=) → 실패를 알리고 결제 실패 화면으로 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = (url.searchParams.get("code") ?? "UNKNOWN").slice(0, 100);
  const message = (url.searchParams.get("message") ?? "").slice(0, 500);
  const paymentId = url.searchParams.get("orderId") ?? "";

  const viewer = await readUserViewer();
  if (viewer && paymentId) await paymentService().fail(viewer, paymentId, code, message);
  return NextResponse.redirect(
    new URL(
      `/checkout/fail?paymentId=${encodeURIComponent(paymentId)}&code=${encodeURIComponent(code)}`,
      url.origin
    )
  );
}
