import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/** payment-service PaymentStatus */
export type PaymentStatus =
  "READY" | "PROCESSING" | "APPROVED" | "FAILED" | "EXPIRED" | "PARTIALLY_CANCELED" | "CANCELED";

/** PaymentPrepareResponse — 결제위젯에 넘길 값 */
export type PaymentPrepare = {
  paymentId: string;
  orderId: string;
  orderName: string;
  amount: number;
  customerKey: string;
  status: PaymentStatus;
  expiresAt: string | null;
};

/** PaymentConfirmResponse */
export type PaymentConfirm = {
  paymentId: string;
  orderId: string;
  status: PaymentStatus;
  amount: number;
  method: string | null;
  approvedAt: string | null;
  receiptUrl: string | null;
};

/** PaymentDetailResponse */
export type PaymentDetail = {
  paymentId: string;
  orderId: string;
  status: PaymentStatus;
  amount: number;
  canceledAmount: number;
  method: string | null;
  approvedAt: string | null;
  receiptUrl: string | null;
  failCode: string | null;
  failMessage: string | null;
};

/** payment-service (모두 완료). 토스페이먼츠 결제위젯 v2 */
export interface PaymentPort {
  /** GET /api/v1/payments/orders/{orderId} — 주문 직후엔 아직 없을 수 있다(409) */
  prepare(viewer: UserViewer, orderId: string): Promise<ApiResponse<PaymentPrepare>>;
  /** POST /api/v1/payments/{paymentId}/confirm { paymentKey, amount } */
  confirm(
    viewer: UserViewer,
    paymentId: string,
    paymentKey: string,
    amount: number
  ): Promise<ApiResponse<PaymentConfirm>>;
  /** POST /api/v1/payments/{paymentId}/fail { code, message } */
  fail(
    viewer: UserViewer,
    paymentId: string,
    code: string,
    message: string
  ): Promise<ApiResponse<null>>;
  /** GET /api/v1/payments/{paymentId} */
  getPayment(viewer: UserViewer, paymentId: string): Promise<ApiResponse<PaymentDetail>>;
}
