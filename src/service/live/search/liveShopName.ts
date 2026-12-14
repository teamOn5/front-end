import { gatewayClient } from "@/service/gatewayClient";

export type PublicShop = { shopId: string; name: string | null; logoUrl: string | null };
export type PublicLive<T> = T & { shop: PublicShop | null };

const PAGE_SIZE = 50;
const MAX_PAGES = 6;

/**
 * 누구나 볼 수 있는 라이브 목록에서 조건에 맞는 쇼핑몰의 라이브만 고른다 (최대 300개).
 * 비회원은 shop-service 를 못 읽어서, 쇼핑몰 정보는 여기 실린 이름 · 로고를 쓴다.
 */
export async function publicShopLives<T>(
  matches: (shop: PublicShop) => boolean
): Promise<PublicLive<T>[]> {
  const found: PublicLive<T>[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const response = await gatewayClient.get<{
      page: { content: PublicLive<T>[]; hasNext: boolean };
    }>("/api/v1/lives", { params: { sort: "LATEST", page, size: PAGE_SIZE }, timeout: 8000 });
    if (!response.data) break;
    found.push(...response.data.page.content.filter((live) => live.shop && matches(live.shop)));
    if (!response.data.page.hasNext) break;
  }
  return found;
}

/** search-service 가 게이트웨이에 없고 live-service 는 제목만 찾아서, 쇼핑몰 이름은 프론트에서 거른다 */
export async function livesByShopName<T>(keyword: string): Promise<PublicLive<T>[]> {
  const word = keyword.trim().toLowerCase();
  if (!word) return [];
  return publicShopLives<T>((shop) => shop.name?.toLowerCase().includes(word) ?? false);
}
