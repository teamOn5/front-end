import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";

import type { AddressPort, DeliveryAddress } from "./addressPort";

/** (임시 경로) 백엔드 명세가 나오면 이 경로와 응답 변환만 바꾼다 */
const ADDRESS_PATH = "/api/v1/profiles/me/addresses";

function auth({ accessToken }: UserViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

const id = (value: string) => encodeURIComponent(value);

export const addressApi: AddressPort = {
  getAddresses(viewer) {
    return gatewayClient.get<DeliveryAddress[]>(ADDRESS_PATH, auth(viewer));
  },
  createAddress(viewer, input) {
    return gatewayClient.post<DeliveryAddress>(ADDRESS_PATH, input, auth(viewer));
  },
  updateAddress(viewer, addressId, input) {
    return gatewayClient.patch<DeliveryAddress>(
      `${ADDRESS_PATH}/${id(addressId)}`,
      input,
      auth(viewer)
    );
  },
  deleteAddress(viewer, addressId) {
    return gatewayClient.delete<null>(`${ADDRESS_PATH}/${id(addressId)}`, auth(viewer));
  },
  setDefault(viewer, addressId) {
    return gatewayClient.put<DeliveryAddress>(
      `${ADDRESS_PATH}/${id(addressId)}/default`,
      {},
      auth(viewer)
    );
  },
};
