"use server";

import { isAdminRole } from "@/lib/auth/authRules";
import type { ActionResult } from "@/lib/media/mediaTypes";
import { readSession } from "@/lib/session";
import { decideApplication } from "@/service/admin/review/applicationStore";
import type { ShopReviewStatus } from "@/service/admin/review/shopReviewPort";

/** 입점 심사 결정 저장 (백엔드 API 가 없어 프론트 임시 저장소) */
export async function decideShopApplicationAction(
  applicationId: string,
  status: ShopReviewStatus
): Promise<ActionResult<null>> {
  const session = await readSession();
  if (!isAdminRole(session?.role)) return { ok: false, message: "관리자만 처리할 수 있어요." };
  decideApplication(String(applicationId), status);
  return { ok: true, data: null };
}
