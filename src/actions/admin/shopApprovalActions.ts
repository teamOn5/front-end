"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { shopApprovalApi } from "@/service/admin/shopApproval/shopApprovalApi";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 권한 검사는 게이트웨이·백엔드가 한다 (MANAGER 전용) */
function result(response: ApiResponse<unknown>): ActionResult<null> {
  if (response.status < 200 || response.status >= 300) {
    return { ok: false, message: response.message || "처리하지 못했어요." };
  }
  refresh();
  return { ok: true, data: null };
}

export async function changeShopStatusAction(shopUuid: string, shopStatus: "ACTIVE" | "SUSPENDED") {
  return result(await shopApprovalApi.changeStatus(shopUuid, shopStatus));
}

export async function verifyBusinessAction(
  shopUuid: string,
  verificationStatus: "VERIFIED" | "REJECTED",
  rejectionReason: string | null
) {
  return result(await shopApprovalApi.verify(shopUuid, verificationStatus, rejectionReason));
}
