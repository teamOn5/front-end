import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";

import type { ShortformComment, ShortformSlice, ShortformViewer } from "./shortformViewerPort";

const COMMENT_SIZE = 10;

/** shortform-service CommentResponse */
type CommentBody = { id: number; userId: number | string; body: string; createdAt: string };

function options(viewer: ShortformViewer | null) {
  const token = viewer?.accessToken;
  return { headers: token ? { Authorization: `Bearer ${token}` } : undefined, timeout: 8000 };
}

const path = (shortformId: string, suffix: string) =>
  `/api/shortforms/${encodeURIComponent(shortformId)}${suffix}`;

/** 토큰의 sub (내 댓글에만 삭제 버튼) */
function subjectOf(viewer: ShortformViewer | null) {
  try {
    const payload = viewer?.accessToken?.split(".")[1] ?? "";
    return String(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")).sub);
  } catch {
    return null;
  }
}

function toComment(comment: CommentBody, mine: boolean): ShortformComment {
  return {
    commentId: String(comment.id),
    // 응답에 닉네임이 없다
    nickname: mine ? "나" : "회원",
    body: comment.body,
    createdAt: comment.createdAt,
    mine,
  };
}

/** 숫자 ID(진짜 숏폼)에만 쓴다 */
export const shortformReactionApi = {
  async getComments(
    viewer: ShortformViewer | null,
    shortformId: string,
    cursor: string | null
  ): Promise<ApiResponse<ShortformSlice<ShortformComment>>> {
    const page = Number(cursor ?? 0);
    const response = await gatewayClient.get<{ comments: CommentBody[]; hasNext: boolean }>(
      path(shortformId, "/comments"),
      { ...options(viewer), params: { page, size: COMMENT_SIZE } }
    );
    const me = subjectOf(viewer);
    return {
      ...response,
      data: response.data
        ? {
            items: response.data.comments.map((item) =>
              toComment(item, String(item.userId) === me)
            ),
            nextCursor: response.data.hasNext ? String(page + 1) : null,
          }
        : null,
    };
  },

  async addComment(viewer: ShortformViewer | null, shortformId: string, body: string) {
    const response = await gatewayClient.post<CommentBody>(
      path(shortformId, "/comments"),
      { body },
      options(viewer)
    );
    return { ...response, data: response.data ? toComment(response.data, true) : null };
  },

  removeComment(viewer: ShortformViewer | null, shortformId: string, commentId: string) {
    return gatewayClient.delete<null>(
      path(shortformId, `/comments/${encodeURIComponent(commentId)}`),
      options(viewer)
    );
  },

  setLike(viewer: ShortformViewer | null, shortformId: string, liked: boolean) {
    type LikeBody = { liked: boolean; likeCount: number };
    const target = path(shortformId, "/likes");
    return liked
      ? gatewayClient.post<LikeBody>(target, undefined, options(viewer))
      : gatewayClient.delete<LikeBody>(target, options(viewer));
  },

  increaseView(viewer: ShortformViewer | null, shortformId: string) {
    return gatewayClient.post<{ viewCount: number }>(
      path(shortformId, "/views"),
      undefined,
      options(viewer)
    );
  },
};
