import { API_FALLBACK } from "@/lib/apiFallback";

import { paymentApi } from "./paymentApi";
import { mockPaymentOf, paymentMock } from "./paymentMock";
import type { PaymentPort } from "./paymentPort";

const byPayment = (paymentId: string) => (mockPaymentOf(paymentId) ? paymentMock : paymentApi);

/** 프론트가 대신 만든 주문의 결제는 가짜로 처리한다 (토스 승인도 부르지 않아 청구되지 않는다) */
const withStandIn: PaymentPort = {
  prepare: (viewer, orderId) => byPayment(`pay-${orderId}`).prepare(viewer, orderId),
  confirm: (viewer, paymentId, paymentKey, amount) =>
    byPayment(paymentId).confirm(viewer, paymentId, paymentKey, amount),
  fail: (viewer, paymentId, code, message) =>
    byPayment(paymentId).fail(viewer, paymentId, code, message),
  getPayment: (viewer, paymentId) => byPayment(paymentId).getPayment(viewer, paymentId),
};

export const paymentWithFallback: PaymentPort = API_FALLBACK ? withStandIn : paymentApi;
