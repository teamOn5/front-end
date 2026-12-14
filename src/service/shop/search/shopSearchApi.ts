import { rememberShops } from "@/service/shop/seenShops";
import { API_FALLBACK } from "@/lib/apiFallback";
import { readSession } from "@/lib/session";
import { mockOk } from "@/service/mockOk";
import { searchShops } from "@/service/search/searchServiceApi";
import { shopListApi } from "@/service/shop/list/shopListApi";

import type { ShopSearchItem, ShopSearchPort } from "./shopSearchPort";

/** shop-service GET /api/v1/shop/list?keyword= (이름·설명 검색). 로그인해야 읽힌다 */
async function searchShopService(
  keyword: string,
  page: number,
  size: number,
  accessToken: string | null
) {
  if (!accessToken) {
    if (!API_FALLBACK) return mockOk({ items: [], totalCount: 0, hasNext: false });
    // 검색 서버도 없고 비회원이라 shop-service 를 못 읽는다 → 실패로 알려 예시 쇼핑몰로 대신하게 한다
    return {
      status: 503,
      code: "SEARCH503",
      message: "검색 서버에 연결할 수 없어요.",
      data: null,
      errors: null,
    };
  }

  const response = await shopListApi.getShops({ keyword, page, size, accessToken });
  if (!response.data) return { ...response, data: null };

  return mockOk({
    items: response.data.content.map((shop): ShopSearchItem => ({
      shopUuid: shop.shopUuid,
      name: shop.shopName,
      englishName: null,
      logoUrl: shop.logoUrl,
      initials: shop.shopName.slice(0, 2),
      categories: shop.categoryList.join(" · "),
      description: shop.shopDescription ?? "",
      productCount: shop.productCount,
      liveCount: null,
      subscribed: false,
    })),
    totalCount: response.data.totalElements,
    hasNext: response.data.hasNext,
  });
}

/**
 * 진짜 검색: search-service. 검색 서버가 응답하지 않으면 shop-service 검색으로 대신한다.
 * search-service 결과에는 로고 · 분야 · 상품 수가 없어서, shop-service 목록에서 같은 쇼핑몰을 찾아 채운다.
 */
export const shopSearchApi: ShopSearchPort = {
  async search({ keyword, page, size }) {
    const accessToken = (await readSession())?.accessToken || null;
    const [found, details] = await Promise.all([
      searchShops({ keyword, page, size }, accessToken),
      searchShopService(keyword, page, size, accessToken),
    ]);
    if (!found) return details;
    rememberShops(found.content);

    const byUuid = new Map((details.data?.items ?? []).map((item) => [item.shopUuid, item]));
    return mockOk({
      items: found.content.map(
        (shop): ShopSearchItem =>
          byUuid.get(shop.shopUuid) ?? {
            shopUuid: shop.shopUuid,
            name: shop.shopName,
            englishName: null,
            logoUrl: null,
            initials: shop.shopName.slice(0, 2),
            categories: "",
            description: shop.shopDescription ?? "",
            productCount: null,
            liveCount: null,
            subscribed: false,
          }
      ),
      totalCount: found.totalElements,
      hasNext: found.hasNext,
    });
  },
};
