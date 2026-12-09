"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { sellerShortformService } from "@/service/shortform/seller";
import type { UpdateShortformBody } from "@/service/shortform/seller/sellerShortformPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 판매자 숏폼 서버 액션 (실제 API 가 있는 것만: 공개 · 숨김 · 정보 수정).
 * 등록(직접 업로드·라이브 추출)·삭제는 API 가 없어 액션이 없다 → 화면에서 안내만 한다.
 */

function result(response: ApiResponse<null>, fallback: string): ActionResult<null> {
  if (response.status >= 200 && response.status < 300) return { ok: true, data: null };
  return { ok: false, message: response.message || fallback };
}

async function member(shopUuid: string) {
  const access = await requireShopMember(shopUuid);
  if (!access.ok) return access;
  return { ok: true as const, request: { shopUuid, accessToken: access.accessToken } };
}

export async function publishShortformAction(
  shopUuid: string,
  shortformId: string
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const response = await sellerShortformService().publish(access.request, shortformId);
  return result(response, "숏폼을 공개하지 못했어요.");
}

export async function hideShortformAction(
  shopUuid: string,
  shortformId: string
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const response = await sellerShortformService().hide(access.request, shortformId);
  return result(response, "숏폼을 숨기지 못했어요.");
}

export async function updateShortformAction(
  shopUuid: string,
  shortformId: string,
  body: UpdateShortformBody
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const title = body.title.trim();
  if (!title) return { ok: false, message: "제목을 입력해 주세요." };
  const response = await sellerShortformService().update(access.request, shortformId, {
    title,
    description: body.description.trim(),
  });
  return result(response, "숏폼을 수정하지 못했어요.");
}
