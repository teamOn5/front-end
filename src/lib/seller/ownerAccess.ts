import { apiMode } from "@/lib/apiMode";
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
  if (apiMode() === "api" && !context.accessToken) {
    return { ok: false, message: "로그인이 필요해요." };
  }
  return { ok: true, shopUuid, accessToken: context.accessToken };
}
