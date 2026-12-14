import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";

import type { PaymentConfirm, PaymentDetail, PaymentPort, PaymentPrepare } from "./paymentPort";

const PATH = "/api/v1/payments";

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

const id = (value: string) => encodeURIComponent(value);

export const paymentApi: PaymentPort = {
  async prepare(viewer, orderId) {
    const response = await gatewayClient.get<PaymentPrepare>(`${PATH}/orders/${id(orderId)}`, {
      headers: auth(viewer),
    });
    const expiresAt = response.data?.expiresAt;
    // LocalDateTime(오프셋 없음)은 한국 시간
    if (!response.data || !expiresAt || /([zZ]|[+-]\d{2}:?\d{2})$/.test(expiresAt)) return response;
    return { ...response, data: { ...response.data, expiresAt: `${expiresAt}+09:00` } };
  },
  confirm(viewer, paymentId, paymentKey, amount) {
    return gatewayClient.post<PaymentConfirm>(
      `${PATH}/${id(paymentId)}/confirm`,
      { paymentKey, amount },
      {
        headers: auth(viewer),
      }
    );
  },
  async fail(viewer, paymentId, code, message) {
    const response = await gatewayClient.post(
      `${PATH}/${id(paymentId)}/fail`,
      { code, message },
      {
        headers: auth(viewer),
      }
    );
    return { ...response, data: null };
  },
  getPayment(viewer, paymentId) {
    return gatewayClient.get<PaymentDetail>(`${PATH}/${id(paymentId)}`, { headers: auth(viewer) });
  },
};
