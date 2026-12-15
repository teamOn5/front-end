import { cookies } from "next/headers";

import type { PurchaseChannel } from "@/service/order/my/myOrderPort";

/**
 * 장바구니 백엔드는 담은 경로(상품 · 라이브 · 숏폼)를 저장하지 않는다. 주문 API 에는 필요해서
 * 상품 페이지가 아닌 곳에서 담은 줄만 이 브라우저 쿠키에 적어 둔다. 백엔드가 저장하면 이 파일은 지운다.
 */
export type CartLineMeta = {
  purchaseChannel: PurchaseChannel;
  contentId: string | null;
  contentTitle: string | null;
};

const COOKIE = "livepick-cart-lines";
/** 쿠키 크기(4KB)를 넘지 않게 최근 것만 */
const KEEP = 15;

export async function readLineMeta(): Promise<Record<string, CartLineMeta>> {
  try {
    return JSON.parse((await cookies()).get(COOKIE)?.value ?? "{}");
  } catch {
    return {};
  }
}

/** 서버 액션 · 라우트에서만 부른다. meta 가 null 이면 지운다 */
export async function writeLineMeta(cartItemId: string, meta: CartLineMeta | null) {
  const all = await readLineMeta();
  delete all[cartItemId];
  if (meta) all[cartItemId] = { ...meta, contentTitle: meta.contentTitle?.slice(0, 30) ?? null };
  const kept = Object.fromEntries(Object.entries(all).slice(-KEEP));
  (await cookies()).set(COOKIE, JSON.stringify(kept), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}
