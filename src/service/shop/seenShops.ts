/** 검색에서 본 실제 쇼핑몰 (shop-service 가 안 될 때 이름·소개만이라도 진짜를 보여 주려고) */
export type SeenShop = {
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  /** 구독자 수는 비회원이 직접 못 읽어서, 로그인한 조회에서 본 값을 기억해 둔다 */
  subscriberCount?: number | null;
};

const shared = globalThis as typeof globalThis & { __livepickSeenShopsV1?: Map<string, SeenShop> };
const seen = (shared.__livepickSeenShopsV1 ??= new Map<string, SeenShop>());

export function rememberShops(shops: SeenShop[]) {
  for (const { shopUuid, shopName, shopDescription, subscriberCount } of shops) {
    seen.set(shopUuid, {
      shopUuid,
      shopName,
      shopDescription,
      subscriberCount: subscriberCount ?? seen.get(shopUuid)?.subscriberCount ?? null,
    });
  }
}

export function seenShop(shopUuid: string) {
  return seen.get(shopUuid) ?? null;
}
