import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import { hasMockSamples } from "@/service/mockSampleAccount";
import type { ApiResponse } from "@/types/response/apiResponse";

import { mockAddresses } from "./addressData";
import {
  MAX_ADDRESS_COUNT,
  type AddressPort,
  type DeliveryAddress,
  type DeliveryAddressInput,
} from "./addressPort";

function mockFail<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null, timestamp: new Date().toISOString() };
}

/** 개발 모드에서 화면끼리 값이 같도록 globalThis 에 하나만 둔다 */
type Store = Map<string, DeliveryAddress[]>;
const globalStore = globalThis as typeof globalThis & { __livepickAddressStoreV2?: Store };

function list(accountUuid: string) {
  globalStore.__livepickAddressStoreV2 ??= new Map();
  const store = globalStore.__livepickAddressStoreV2;
  if (!store.has(accountUuid))
    store.set(accountUuid, hasMockSamples(accountUuid) ? mockAddresses() : []);
  return store.get(accountUuid)!;
}

function save(accountUuid: string, next: DeliveryAddress[]) {
  globalStore.__livepickAddressStoreV2!.set(accountUuid, next);
}

/** 대표는 항상 한 개. 대표가 없어지면 첫 번째가 대표 */
function normalize(items: DeliveryAddress[], defaultId?: string) {
  const target =
    defaultId ?? items.find((item) => item.isDefault)?.addressId ?? items[0]?.addressId;
  return items
    .map((item) => ({ ...item, isDefault: item.addressId === target }))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

function fromInput(input: DeliveryAddressInput, addressId: string): DeliveryAddress {
  return { ...input, addressId, updatedAt: new Date().toISOString() };
}

export const addressMock: AddressPort = {
  async getAddresses(viewer) {
    return mockOk(normalize(list(viewer.accountUuid)));
  },
  async createAddress(viewer, input) {
    const items = list(viewer.accountUuid);
    if (items.length >= MAX_ADDRESS_COUNT) {
      return mockFail(
        409,
        "USER4091",
        `배송지는 최대 ${MAX_ADDRESS_COUNT}개까지 등록할 수 있습니다.`
      );
    }
    const created = fromInput(input, randomUUID());
    const next = normalize([...items, created], input.isDefault ? created.addressId : undefined);
    save(viewer.accountUuid, next);
    return mockOk(next.find((item) => item.addressId === created.addressId)!);
  },
  async updateAddress(viewer, addressId, input) {
    const items = list(viewer.accountUuid);
    const before = items.find((item) => item.addressId === addressId);
    if (!before) return mockFail(404, "USER4041", "배송지를 찾을 수 없습니다.");
    // 대표 배송지는 해제할 수 없다 (다른 배송지를 대표로 바꿔야 한다)
    const isDefault = before.isDefault || input.isDefault;
    const updated = fromInput({ ...input, isDefault }, addressId);
    const next = normalize(
      items.map((item) => (item.addressId === addressId ? updated : item)),
      input.isDefault ? addressId : undefined
    );
    save(viewer.accountUuid, next);
    return mockOk(next.find((item) => item.addressId === addressId)!);
  },
  async deleteAddress(viewer, addressId) {
    const items = list(viewer.accountUuid);
    const target = items.find((item) => item.addressId === addressId);
    if (!target) return mockFail(404, "USER4041", "배송지를 찾을 수 없습니다.");
    if (target.isDefault) {
      return mockFail(
        409,
        "USER4092",
        "기본 배송지는 삭제할 수 없습니다. 다른 배송지를 대표로 바꿔 주세요."
      );
    }
    save(viewer.accountUuid, normalize(items.filter((item) => item.addressId !== addressId)));
    return mockOk(null);
  },
  async setDefault(viewer, addressId) {
    const items = list(viewer.accountUuid);
    if (!items.some((item) => item.addressId === addressId)) {
      return mockFail(404, "USER4041", "배송지를 찾을 수 없습니다.");
    }
    const next = normalize(items, addressId);
    save(viewer.accountUuid, next);
    return mockOk(next.find((item) => item.addressId === addressId)!);
  },
};
