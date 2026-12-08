import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 계정당 배송지 최대 개수 */
export const MAX_ADDRESS_COUNT = 3;

/** 배송지 아이콘 (집 / 회사 / 그 밖) */
export type AddressKind = "HOME" | "OFFICE" | "ETC";

/** 배송지 한 개 */
export type DeliveryAddress = {
  addressId: string;
  /** 배송지 이름 (우리집, 회사 …) 10자까지 */
  label: string;
  kind: AddressKind;
  recipientName: string;
  phone: string;
  zipCode: string;
  address1: string;
  address2: string;
  /** 배송 요청사항 */
  deliveryMemo: string;
  isDefault: boolean;
  updatedAt: string;
};

/** 추가·수정 요청 */
export type DeliveryAddressInput = {
  label: string;
  kind: AddressKind;
  recipientName: string;
  phone: string;
  zipCode: string;
  address1: string;
  address2: string;
  deliveryMemo: string;
  isDefault: boolean;
};

/**
 * (임시) 배송지 주소록. 백엔드 API 가 아직 없다 (user-service 소유 예정).
 * 경로: /api/v1/profiles/me/addresses
 */
export interface AddressPort {
  getAddresses(viewer: UserViewer): Promise<ApiResponse<DeliveryAddress[]>>;
  createAddress(
    viewer: UserViewer,
    input: DeliveryAddressInput
  ): Promise<ApiResponse<DeliveryAddress>>;
  updateAddress(
    viewer: UserViewer,
    addressId: string,
    input: DeliveryAddressInput
  ): Promise<ApiResponse<DeliveryAddress>>;
  deleteAddress(viewer: UserViewer, addressId: string): Promise<ApiResponse<null>>;
  setDefault(viewer: UserViewer, addressId: string): Promise<ApiResponse<DeliveryAddress>>;
}
