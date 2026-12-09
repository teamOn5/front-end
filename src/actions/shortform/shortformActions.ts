"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { parsePreview, readShortformAudience } from "@/lib/shortform/shortformViewer";
import { shortformViewerService } from "@/service/shortform/viewer";
import {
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
 * 숏폼 화면이 브라우저에서 더 불러올 때 쓰는 서버 액션 (읽기만).
 * 좋아요·댓글 작성/삭제·장바구니·구매는 백엔드 API 가 없어 액션을 두지 않는다 (화면 상태만).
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
