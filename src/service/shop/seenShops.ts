/** 검색에서 본 실제 쇼핑몰 (shop-service 가 안 될 때 이름·소개만이라도 진짜를 보여 주려고) */
export type SeenShop = { shopUuid: string; shopName: string; shopDescription: string | null };

const shared = globalThis as typeof globalThis & { __livepickSeenShopsV1?: Map<string, SeenShop> };
const seen = (shared.__livepickSeenShopsV1 ??= new Map<string, SeenShop>());

export function rememberShops(shops: SeenShop[]) {
  for (const { shopUuid, shopName, shopDescription } of shops) {
    seen.set(shopUuid, { shopUuid, shopName, shopDescription });
  }
}

export function seenShop(shopUuid: string) {
  return seen.get(shopUuid) ?? null;
}
