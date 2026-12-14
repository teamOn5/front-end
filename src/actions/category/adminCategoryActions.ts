"use server";

import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { readSession } from "@/lib/session";
import { adminCategoryService } from "@/service/category/admin";
import {
  CATEGORY_NAME_MAX,
  type AdminCategory,
  type AdminCategoryBody,
  type CategoryStatus,
} from "@/service/category/admin/adminCategoryPort";

/** 관리자 토큰 (권한 검사는 게이트웨이·백엔드가 한다. 백엔드 응답이 우선) */
async function token() {
  const session = await readSession();
  return session?.accessToken ?? null;
}

function check(body: AdminCategoryBody): string | null {
  const name = body.categoryName.trim();
  if (!name) return "카테고리 이름을 입력해 주세요.";
  if (name.length > CATEGORY_NAME_MAX)
    return `카테고리 이름은 ${CATEGORY_NAME_MAX}자 이하로 입력해 주세요.`;
  if (!Number.isInteger(body.displayOrder) || body.displayOrder < 0) {
    return "노출 순서는 0 이상의 숫자로 입력해 주세요.";
  }
  return null;
}

/** 사이드바 카테고리 캐시도 새로 받게 한다 */
function refreshSidebar() {
  updateTag("categories");
}

export async function createCategoryAction(
  body: AdminCategoryBody
): Promise<ActionResult<AdminCategory>> {
  const invalid = check(body);
  if (invalid) return { ok: false, message: invalid };
  const response = await adminCategoryService().createCategory(await token(), {
    categoryName: body.categoryName.trim(),
    displayOrder: body.displayOrder,
  });
  if (!response.data) return { ok: false, message: response.message || "등록하지 못했어요." };
  refreshSidebar();
  return { ok: true, data: response.data };
}

export async function updateCategoryAction(
  categoryUuid: string,
  body: AdminCategoryBody
): Promise<ActionResult<AdminCategory>> {
  const invalid = check(body);
  if (invalid) return { ok: false, message: invalid };
  const response = await adminCategoryService().updateCategory(await token(), categoryUuid, {
    categoryName: body.categoryName.trim(),
    displayOrder: body.displayOrder,
  });
  if (!response.data) return { ok: false, message: response.message || "수정하지 못했어요." };
  refreshSidebar();
  return { ok: true, data: response.data };
}

export async function changeCategoryStatusAction(
  categoryUuid: string,
  status: CategoryStatus
): Promise<ActionResult<AdminCategory>> {
  const response = await adminCategoryService().changeStatus(await token(), categoryUuid, status);
  if (!response.data) {
    return { ok: false, message: response.message || "사용 여부를 바꾸지 못했어요." };
  }
  refreshSidebar();
  return { ok: true, data: response.data };
}

export async function deleteCategoryAction(categoryUuid: string): Promise<ActionResult<null>> {
  const response = await adminCategoryService().deleteCategory(await token(), categoryUuid);
  if (response.status < 200 || response.status >= 300) {
    return { ok: false, message: response.message || "삭제하지 못했어요." };
  }
  refreshSidebar();
  return { ok: true, data: null };
}
