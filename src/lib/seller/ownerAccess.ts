import { shopApiMode } from "@/lib/apiMode";
import { getStudioContext } from "@/lib/seller/studioContext";

export type OwnerAccess =
  { ok: true; shopUuid: string; accessToken: string | null } | { ok: false; message: string };

/**
 * 오너 전용 서버 액션의 첫 줄에서 부른다.
 * shop-service 는 지금 역할(sellerRole)만 알려 주고 직원의 오너 전용 API 호출을 막지 않는다.
 * 그래서 프론트 서버에서 한 번 더 막는다. (내 쇼핑몰이 아니면 getStudioContext 가 404)
 */
export async function requireOwner(shopUuid: string): Promise<OwnerAccess> {
  const context = await getStudioContext(shopUuid);
  if (context.shop.role !== "OWNER") {
    return { ok: false, message: "오너만 할 수 있는 작업이에요." };
  }
  if (shopApiMode() === "api" && !context.accessToken) {
    return { ok: false, message: "로그인이 필요해요." };
  }
  return { ok: true, shopUuid, accessToken: context.accessToken };
}

export type ShopMemberAccess =
  | { ok: true; shopUuid: string; accessToken: string | null; role: "OWNER" | "STAFF" }
  | { ok: false; message: string };

/**
 * 오너·직원 공통 서버 액션의 첫 줄에서 부른다 (상품, 쿠폰, 공지, 문의).
 * 내 쇼핑몰이 아니면 getStudioContext 가 404 로 막는다. 진짜 모드에서는 로그인 토큰이 있어야 한다.
 */
export async function requireShopMember(shopUuid: string): Promise<ShopMemberAccess> {
  const context = await getStudioContext(shopUuid);
  if (shopApiMode() === "api" && !context.accessToken) {
    return { ok: false, message: "로그인이 필요해요." };
  }
  return { ok: true, shopUuid, accessToken: context.accessToken, role: context.shop.role };
}
