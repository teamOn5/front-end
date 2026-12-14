"use client";

import { useEffect, useRef, useState } from "react";

import { formatPrice } from "@/lib/money";

/** 토스페이먼츠 결제위젯 v2 SDK 에서 쓰는 부분만 */
type TossWidgets = {
  setAmount(amount: { currency: "KRW"; value: number }): Promise<void>;
  renderPaymentMethods(options: { selector: string }): Promise<{ destroy?: () => unknown }>;
  renderAgreement(options: { selector: string }): Promise<{ destroy?: () => unknown }>;
  requestPayment(options: {
    orderId: string;
    orderName: string;
    successUrl: string;
    failUrl: string;
  }): Promise<void>;
};

declare global {
  interface Window {
    TossPayments?: (clientKey: string) => {
      widgets(options: { customerKey: string }): TossWidgets;
    };
  }
}

const SDK_URL = "https://js.tosspayments.com/v2/standard";
const METHODS_ID = "toss-payment-methods";
const AGREEMENT_ID = "toss-payment-agreement";

function loadSdk() {
  if (window.TossPayments) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SDK_URL;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("결제 모듈을 불러오지 못했어요. 네트워크를 확인해 주세요."));
    };
    document.head.appendChild(script);
  });
}

export type TossPayment = {
  paymentId: string;
  amount: number;
  orderName: string;
  customerKey: string;
};

/** 주문이 만들어진 뒤 결제 수단을 고르고 결제창을 여는 영역 */
export function TossPaymentPanel({
  clientKey,
  payment,
}: {
  clientKey: string;
  payment: TossPayment;
}) {
  const widgetsRef = useRef<TossWidgets | null>(null);
  const [ready, setReady] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { paymentId, amount, orderName, customerKey } = payment;

  useEffect(() => {
    let canceled = false;
    const rendered: { destroy?: () => unknown }[] = [];
    // 개발 모드의 두 번 실행에서 위젯이 겹쳐 그려지지 않게 한 박자 늦게 시작한다
    const timer = window.setTimeout(async () => {
      try {
        await loadSdk();
        if (canceled || !window.TossPayments) return;
        const widgets = window.TossPayments(clientKey).widgets({ customerKey });
        await widgets.setAmount({ currency: "KRW", value: amount });
        if (canceled) return;
        rendered.push(
          ...(await Promise.all([
            widgets.renderPaymentMethods({ selector: `#${METHODS_ID}` }),
            widgets.renderAgreement({ selector: `#${AGREEMENT_ID}` }),
          ]))
        );
        if (canceled) return;
        widgetsRef.current = widgets;
        setReady(true);
      } catch (cause) {
        if (!canceled) {
          setError(cause instanceof Error ? cause.message : "결제창을 열지 못했어요.");
        }
      }
    }, 0);
    return () => {
      canceled = true;
      window.clearTimeout(timer);
      widgetsRef.current = null;
      rendered.forEach((widget) => widget.destroy?.());
    };
  }, [clientKey, customerKey, amount]);

  const request = async () => {
    const widgets = widgetsRef.current;
    if (!widgets || requesting) return;
    setRequesting(true);
    setError(null);
    try {
      // 결제위젯의 orderId 는 우리 paymentId 다 (백엔드 결제 API 명세)
      await widgets.requestPayment({
        orderId: paymentId,
        orderName,
        successUrl: `${window.location.origin}/checkout/success`,
        failUrl: `${window.location.origin}/checkout/payment-fail`,
      });
    } catch (cause) {
      // 결제창을 그냥 닫은 경우도 여기로 온다
      setError(cause instanceof Error ? cause.message : "결제를 진행하지 못했어요.");
      setRequesting(false);
    }
  };

  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-line-soft bg-white">
      <div id={METHODS_ID} />
      <div id={AGREEMENT_ID} />
      {error && (
        <p
          role="alert"
          className="mx-4 my-3 rounded-lg bg-[#fde8e8] px-3 py-2.5 text-xs text-danger"
        >
          {error}
        </p>
      )}
      <div className="p-4">
        <button
          type="button"
          onClick={request}
          disabled={!ready || requesting}
          className="w-full rounded-xl bg-primary py-4 text-base font-semibold text-white hover:bg-primary-800 disabled:opacity-60"
        >
          {ready ? `${formatPrice(amount)} 결제하기` : "결제창 준비 중…"}
        </button>
      </div>
    </div>
  );
}
