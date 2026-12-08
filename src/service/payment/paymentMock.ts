import { mockOk } from "@/service/mockOk";

import type { PaymentDetail, PaymentPort } from "./paymentPort";

/** 주문별 가짜 결제 (개발 서버가 켜져 있는 동안 남는다) */
const shared = globalThis as typeof globalThis & {
  __livepickPaymentStoreV1?: Map<string, PaymentDetail>;
};

/** 결제 실패 화면 확인용 예시 (주문 order-fail-984210) */
const FAILED_SAMPLE: PaymentDetail = {
  paymentId: "pay-order-fail-984210",
  orderId: "order-fail-984210",
  status: "FAILED",
  amount: 215_500,
  canceledAmount: 0,
  method: "토스페이먼츠",
  approvedAt: null,
  receiptUrl: null,
  failCode: "LIMIT_EXCEEDED",
  failMessage: "카드 한도 초과",
};

function store() {
  if (!shared.__livepickPaymentStoreV1) {
    shared.__livepickPaymentStoreV1 = new Map([[FAILED_SAMPLE.paymentId, { ...FAILED_SAMPLE }]]);
  }
  return shared.__livepickPaymentStoreV1;
}

/** 가짜 주문을 만들 때 결제도 같이 만든다 (myOrderMock) */
export function mockPaymentFor(orderId: string, amount: number, approved: boolean): PaymentDetail {
  const payment: PaymentDetail = {
    paymentId: `pay-${orderId}`,
    orderId,
    status: approved ? "APPROVED" : "READY",
    amount,
    canceledAmount: 0,
    method: approved ? "토스페이먼츠 (카드 간편결제)" : null,
    approvedAt: approved ? new Date().toISOString() : null,
    receiptUrl: null,
    failCode: null,
    failMessage: null,
  };
  store().set(payment.paymentId, payment);
  return payment;
}

export function mockPaymentOf(paymentId: string) {
  return store().get(paymentId) ?? null;
}

export const paymentMock: PaymentPort = {
  async prepare(_viewer, orderId) {
    const payment = mockPaymentOf(`pay-${orderId}`) ?? mockPaymentFor(orderId, 0, false);
    return mockOk({
      paymentId: payment.paymentId,
      orderId,
      orderName: "LIVE PICK 주문",
      amount: payment.amount,
      customerKey: "mock-customer-key",
      status: payment.status,
      expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
    });
  },
  async confirm(_viewer, paymentId) {
    const payment = mockPaymentOf(paymentId);
    if (payment) {
      payment.status = "APPROVED";
      payment.method = "토스페이먼츠 (카드 간편결제)";
      payment.approvedAt = new Date().toISOString();
    }
    return mockOk({
      paymentId,
      orderId: payment?.orderId ?? "",
      status: "APPROVED" as const,
      amount: payment?.amount ?? 0,
      method: payment?.method ?? null,
      approvedAt: payment?.approvedAt ?? null,
      receiptUrl: null,
    });
  },
  async fail(_viewer, paymentId, code, message) {
    const payment = mockPaymentOf(paymentId);
    if (payment) {
      payment.status = "FAILED";
      payment.failCode = code;
      payment.failMessage = message;
    }
    return mockOk(null);
  },
  async getPayment(_viewer, paymentId) {
    const payment = mockPaymentOf(paymentId);
    return payment
      ? mockOk({ ...payment })
      : {
          status: 404,
          code: "PAYMENT4041",
          message: "결제를 찾을 수 없습니다.",
          data: null,
          errors: null,
        };
  },
};
