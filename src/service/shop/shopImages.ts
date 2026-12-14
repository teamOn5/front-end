import { gatewayClient } from "@/service/gatewayClient";

/**
 * 라이브 목록 등에 실린 로고 주소는 서명이 없어 S3 가 403 을 준다.
 * shop-service 상세(GET /api/v1/shop/{uuid}, 로그인 필요)가 주는 임시 주소로 바꿔 준다.
 */
type ShopImage = { logoUrl: string | null; description: string | null };

/** 임시 주소는 10분짜리라 그보다 짧게 기억한다 */
const KEEP_MS = 8 * 60 * 1000;
const shared = globalThis as typeof globalThis & {
  __livepickShopImagesV1?: Map<string, ShopImage & { until: number }>;
};
const cache = (shared.__livepickShopImagesV1 ??= new Map());

const unsigned = (url: string | null) =>
  !!url && url.includes(".amazonaws.com/") && !url.includes("X-Amz-Signature");

export async function shopImage(shopUuid: string, accessToken: string | null | undefined) {
  const hit = cache.get(shopUuid);
  if (hit && hit.until > Date.now()) return hit;
  if (!accessToken) return null;
  const { data } = await gatewayClient.get<{
    logoUrl: string | null;
    shopDescription: string | null;
  }>(`/api/v1/shop/${encodeURIComponent(shopUuid)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    timeout: 5000,
  });
  if (!data) return null;
  const image = {
    logoUrl: data.logoUrl,
    description: data.shopDescription,
    until: Date.now() + KEEP_MS,
  };
  cache.set(shopUuid, image);
  return image;
}

/** 쇼핑몰별 로고 주소를 고친다. 열리는 주소를 못 구하면 null → 화면은 머리글자를 그린다 */
export async function signedLogos(
  shops: { shopUuid: string; logoUrl: string | null }[],
  accessToken: string | null | undefined
) {
  const ids = [...new Set(shops.filter((shop) => unsigned(shop.logoUrl)).map((s) => s.shopUuid))];
  const images = new Map(
    await Promise.all(ids.map(async (id) => [id, await shopImage(id, accessToken)] as const))
  );
  return (shopUuid: string, logoUrl: string | null) =>
    unsigned(logoUrl) ? (images.get(shopUuid)?.logoUrl ?? null) : logoUrl;
}
