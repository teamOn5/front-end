import { gatewayClient } from "@/service/gatewayClient";
import { mockOk } from "@/service/mockOk";
import { shortformMediaUrls } from "@/service/shortform/shortformMedia";
import { unsupported } from "@/service/unsupported";

import { shortformReactionApi } from "./shortformReactionApi";
import type {
  ShortformDetail,
  ShortformResponse,
  ShortformViewer,
  ShortformViewerPort,
} from "./shortformViewerPort";

function auth(viewer: ShortformViewer | null) {
  const token = viewer?.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

/**
 * 백엔드 ShortformResponse → 화면 타입.
 * 응답에 없는 값(쇼핑몰 이름, 영상·썸네일 URL, 좋아요·댓글·조회 수, 해시태그)은 비워 둔다.
 */
function toDetail(response: ShortformResponse): ShortformDetail {
  return {
    shortformId: String(response.id),
    title: response.title,
    description: response.description ?? "",
    durationSeconds: response.durationSeconds,
    shopName: "",
    shop: { shopUuid: null, name: "" },
    thumbnailUrl: null,
    videoUrl: null,
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    productCount: 0,
    hashtags: [],
    liked: false,
  };
}

/** shortform-service 의 Long id 인지 (가짜 데이터 ID "short-2001" 은 백엔드로 보내지 않는다) */
const isBackendId = (shortformId: string) => /^\d+$/.test(shortformId);

/**
 * 진짜 shortform-service (게이트웨이 경유).
 * - 실제 연동(숫자 ID): 상세, 댓글. 좋아요 · 댓글 작성/삭제 · 조회수는 shortformReactionApi
 * - 목록 · 피드 · 연관 상품 · 카테고리는 API 가 없어 빈 값
 */
export const shortformViewerApi: ShortformViewerPort = {
  getCategories: async () => mockOk([]),
  getList: async () => mockOk({ items: [], nextCursor: null }),
  getFeed: async () => mockOk({ items: [], nextCursor: null }),
  getProducts: async () => mockOk([]),
  getComments: (viewer, shortformId, cursor) =>
    shortformReactionApi.getComments(viewer, shortformId, cursor),

  async getDetail(viewer, shortformId) {
    if (!isBackendId(shortformId)) return unsupported("숏폼을 찾을 수 없어요.");

    const response = await gatewayClient.get<ShortformResponse>(
      `/api/shortforms/${encodeURIComponent(shortformId)}`,
      { headers: auth(viewer), timeout: 8000 }
    );
    if (!response.data) return { ...response, data: null };
    // 공개(published) 숏폼만 보여 준다
    if (response.data.status !== "published") {
      return {
        status: 404,
        code: "SHORTFORM4040",
        message: "공개되지 않은 숏폼이에요.",
        data: null,
        errors: null,
      };
    }
    const media = await shortformMediaUrls(shortformId, viewer?.accessToken ?? null);
    return { ...response, data: { ...toDetail(response.data), ...media } };
  },
};
