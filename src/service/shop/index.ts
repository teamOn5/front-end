import { withApplications } from "@/service/admin/review/applicationStore";
import { API_FALLBACK, canFallBack, readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopApi } from "./shopApi";
import { shopMock } from "./shopMock";
import type { MyShop, ShopPort } from "./shopPort";

/** 마지막으로 받은 실제 내 쇼핑몰 목록 (개발 서버가 켜져 있는 동안) */
const kept = globalThis as typeof globalThis & { __livepickMyShopsV1?: Map<string, MyShop[]> };
const lastShops = (kept.__livepickMyShopsV1 ??= new Map<string, MyShop[]>());

/**
 * shop-service 가 실패하면 마지막으로 받은 실제 목록을 쓴다. 한 번도 못 받았을 때만 예시 목록.
 * (실제 계정의 쇼핑몰이 예시 쇼핑몰로 바뀌어 보이지 않게)
 */
function keepLastShops(api: ShopPort): ShopPort {
  const fallback = readsFallback(api, shopMock);
  return {
    async getMyShops(accountUuid, accessToken) {
      const real = await api.getMyShops(accountUuid, accessToken);
      if (real.data) {
        lastShops.set(accountUuid, real.data);
        return real;
      }
      const last = lastShops.get(accountUuid);
      if (API_FALLBACK && last && canFallBack(real)) {
        return { ...real, status: 200, data: last };
      }
      return fallback.getMyShops(accountUuid, accessToken);
    },
  };
}

/** 신청한 쇼핑몰과 관리자 심사 결과를 내 목록에 반영한다 (백엔드에 심사 API 가 없다) */
function shop(port: ShopPort): ShopPort {
  if (!API_FALLBACK) return port;
  return {
    ...port,
    async getMyShops(accountUuid, accessToken) {
      const response = await port.getMyShops(accountUuid, accessToken);
      return response.data
        ? { ...response, data: withApplications(accountUuid, response.data) }
        : response;
    },
  };
}

/** SHOP_API_MODE(없으면 API_MODE)=api 면 진짜 shop-service, 아니면 가짜 데이터 */
export function shopService(): ShopPort {
  return shopApiMode() === "api" ? shop(keepLastShops(shopApi)) : shop(shopMock);
}
