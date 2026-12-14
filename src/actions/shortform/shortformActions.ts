"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { apiMode } from "@/lib/apiMode";
import { parsePreview, readShortformAudience } from "@/lib/shortform/shortformViewer";
import { shortformReactionApi } from "@/service/shortform/viewer/shortformReactionApi";
import { shortformViewerService } from "@/service/shortform/viewer";
import {
  SHORTFORM_COMMENT_MAX_LENGTH,
  SHORTFORM_FEED_SIZE,
  SHORTFORM_LIST_SIZE,
  type ShortformComment,
  type ShortformDetail,
  type ShortformProduct,
  type ShortformSlice,
  type ShortformSort,
  type ShortformSummary,
} from "@/service/shortform/viewer/shortformViewerPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 숏폼 화면이 브라우저에서 부르는 서버 액션.
 * 장바구니·구매는 백엔드 API 가 없어 액션을 두지 않는다 (화면 상태만).
 */

type ListInput = { category: string | null; sort: ShortformSort; cursor: string | null };

function result<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300 && response.data !== null) {
    return { ok: true, data: response.data };
  }
  return { ok: false, message: response.message || fallback };
}

/** 목록 20개씩 더 */
export async function loadShortformListAction(
  input: ListInput
): Promise<ActionResult<ShortformSlice<ShortformSummary>>> {
  const response = await shortformViewerService().getList({
    ...input,
    size: SHORTFORM_LIST_SIZE,
  });
  return result(response, "숏폼을 더 불러오지 못했어요.");
}

/** 피드 다음 숏폼들 */
export async function loadShortformFeedAction(
  input: ListInput,
  preview: string | null
): Promise<ActionResult<ShortformSlice<ShortformDetail>>> {
  const { viewer } = await readShortformAudience(parsePreview(preview));
  const response = await shortformViewerService().getFeed(viewer, {
    ...input,
    size: SHORTFORM_FEED_SIZE,
  });
  return result(response, "다음 숏폼을 불러오지 못했어요.");
}

/** 연관 상품 */
export async function loadShortformProductsAction(
  shortformId: string
): Promise<ActionResult<ShortformProduct[]>> {
  const response = await shortformViewerService().getProducts(shortformId);
  return result(response, "연관 상품을 불러오지 못했어요.");
}

/** 댓글 10개씩 */
export async function loadShortformCommentsAction(
  shortformId: string,
  cursor: string | null,
  preview: string | null
): Promise<ActionResult<ShortformSlice<ShortformComment>>> {
  const { viewer } = await readShortformAudience(parsePreview(preview));
  const response = await shortformViewerService().getComments(viewer, shortformId, cursor);
  return result(response, "댓글을 불러오지 못했어요.");
}

/** 진짜 모드의 숫자 ID 만 서버에 저장한다. 나머지(가짜 숏폼)는 화면 상태로만 바뀐다 */
const savable = (shortformId: string) => apiMode() === "api" && /^\d+$/.test(shortformId);

async function member() {
  const { isMember, viewer } = await readShortformAudience();
  return isMember ? viewer : null;
}

const LOGIN_REQUIRED = { ok: false as const, message: "로그인이 필요해요." };
const ok = (status: number) => status >= 200 && status < 300;

/** data 가 null 이면 서버에 저장하지 않는 숏폼 */
export async function setShortformLikeAction(
  shortformId: string,
  liked: boolean
): Promise<ActionResult<{ liked: boolean; likeCount: number } | null>> {
  if (!savable(shortformId)) return { ok: true, data: null };
  const viewer = await member();
  if (!viewer) return LOGIN_REQUIRED;
  const response = await shortformReactionApi.setLike(viewer, shortformId, liked);
  return result(response, "좋아요를 저장하지 못했어요.");
}

export async function addShortformCommentAction(
  shortformId: string,
  body: string
): Promise<ActionResult<ShortformComment | null>> {
  if (!savable(shortformId)) return { ok: true, data: null };
  const viewer = await member();
  if (!viewer) return LOGIN_REQUIRED;
  const text = body.trim().slice(0, SHORTFORM_COMMENT_MAX_LENGTH);
  if (!text) return { ok: false, message: "댓글을 입력해 주세요." };
  const response = await shortformReactionApi.addComment(viewer, shortformId, text);
  return result(response, "댓글을 저장하지 못했어요.");
}

export async function removeShortformCommentAction(
  shortformId: string,
  commentId: string
): Promise<ActionResult<null>> {
  if (!savable(shortformId) || !/^\d+$/.test(commentId)) return { ok: true, data: null };
  const viewer = await member();
  if (!viewer) return LOGIN_REQUIRED;
  const response = await shortformReactionApi.removeComment(viewer, shortformId, commentId);
  if (!ok(response.status))
    return { ok: false, message: response.message || "댓글을 삭제하지 못했어요." };
  return { ok: true, data: null };
}

/** 조회수 +1. 실패해도 화면에는 알리지 않는다 */
export async function increaseShortformViewAction(shortformId: string): Promise<void> {
  if (!savable(shortformId)) return;
  const viewer = await member();
  if (viewer) await shortformReactionApi.increaseView(viewer, shortformId);
}
