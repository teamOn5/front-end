import { rememberShops } from "@/service/shop/seenShops";
import { readSession } from "@/lib/session";
import { mockOk } from "@/service/mockOk";
import { livesByShopName } from "@/service/live/search/liveShopName";
import { shopImage } from "@/service/shop/shopImages";
import { searchShops } from "@/service/search/searchServiceApi";
import { shopListApi } from "@/service/shop/list/shopListApi";

import type { ShopSearchItem, ShopSearchPort } from "./shopSearchPort";

/** 라이브를 연 적이 있는 쇼핑몰만 찾을 수 있다. 로고 · 소개는 로그인했을 때 shop-service 상세에서 채운다 */
async function searchLiveShops(
  keyword: string,
  page: number,
  size: number,
  accessToken: string | null
) {
  const lives = await livesByShopName(keyword);
  const shops = [...new Map(lives.map(({ shop }) => [shop!.shopId, shop!])).values()];
  const shown = shops.slice(page * size, (page + 1) * size);
  const images = await Promise.all(shown.map((shop) => shopImage(shop!.shopId, accessToken)));
  return mockOk({
    items: shown.map((shop, index): ShopSearchItem => ({
      shopUuid: shop.shopId,
      name: shop.name ?? "",
      englishName: null,
      logoUrl: images[index]?.logoUrl ?? null,
      initials: (shop.name ?? "").slice(0, 2),
      categories: "",
      description: images[index]?.description ?? "",
      productCount: null,
      liveCount: null,
      subscribed: false,
    })),
    totalCount: shops.length,
    hasNext: shops.length > (page + 1) * size,
  });
}

/** shop-service GET /api/v1/shop/list?keyword= (이름·설명 검색). 로그인해야 읽힌다 */
async function searchShopService(
  keyword: string,
  page: number,
  size: number,
  accessToken: string | null
) {
  // 비회원은 shop-service 를 못 읽고, 읽기에 실패할 수도 있다 → 공개 라이브의 쇼핑몰에서 찾는다
  if (!accessToken) return searchLiveShops(keyword, page, size, null);

  const response = await shopListApi.getShops({ keyword, page, size, accessToken });
  if (!response.data) return searchLiveShops(keyword, page, size, accessToken);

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
