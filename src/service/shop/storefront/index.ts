import { API_FALLBACK, canFallBack } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";
import { seenShop } from "@/service/shop/seenShops";

import { storefrontApi } from "./storefrontApi";
import { storefrontMock } from "./storefrontMock";
import type { StorefrontPort } from "./storefrontPort";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * shop-service 가 안 될 때.
 * 실제 쇼핑몰(UUID)에 예시 쇼핑몰의 내용을 씌우지 않는다: 검색에서 본 이름·소개만 보여 주고,
 * 그것도 없으면 서버 오류를 그대로 보여 준다.
 */
const withStandIn: StorefrontPort = {
  async getShop(shopUuid) {
    const real = await storefrontApi.getShop(shopUuid);
    if (!canFallBack(real)) return real;
    if (!UUID.test(shopUuid)) return storefrontMock.getShop(shopUuid);
    const known = seenShop(shopUuid);
    if (!known) return real;
    return mockOk({
      ...known,
      shopUrl: null,
      shopStatus: "ACTIVE",
      customerServicePhone: null,
      customerServiceEmail: null,
      shopAddress: null,
      logoUrl: null,
      bannerUrl: null,
      createdAt: null,
      subscriberCount: 0,
      productCount: 0,
      rating: null,
    });
  },
  async getInfo(shopUuid) {
    const real = await storefrontApi.getInfo(shopUuid);
    if (!canFallBack(real) || UUID.test(shopUuid)) return real;
    return storefrontMock.getInfo(shopUuid);
  },
  async getNotices(shopUuid, page, size) {
    const real = await storefrontApi.getNotices(shopUuid, page, size);
    if (!canFallBack(real)) return real;
    if (!UUID.test(shopUuid)) return storefrontMock.getNotices(shopUuid, page, size);
    return mockOk({ content: [], page, size, totalElements: 0, totalPages: 0, hasNext: false });
  },
  async getNotice(shopUuid, noticeUuid) {
    const real = await storefrontApi.getNotice(shopUuid, noticeUuid);
    if (!canFallBack(real) || UUID.test(shopUuid)) return real;
    return storefrontMock.getNotice(shopUuid, noticeUuid);
  },
};

/** API_MODE=api 면 진짜 shop-service(SHOP-02·12), 아니면 가짜 데이터 */
export function storefrontService(): StorefrontPort {
  if (shopApiMode() !== "api") return storefrontMock;
  return API_FALLBACK ? withStandIn : storefrontApi;
}
