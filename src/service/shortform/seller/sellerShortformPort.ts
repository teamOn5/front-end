import type { ShortformResponse } from "@/service/shortform/viewer/shortformViewerPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** shortform-service 상태 (백엔드 값 그대로: uploaded → published / hidden) */
export type SellerShortformStatus = ShortformResponse["status"];

export const SELLER_SHORTFORM_STATUS_LABEL: Record<SellerShortformStatus, string> = {
  published: "공개",
  hidden: "숨김",
  uploaded: "업로드됨",
};

/** 숏폼 관리 표 한 줄 */
export type SellerShortform = {
  shortformId: string;
  title: string;
  thumbnailUrl: string | null;
  status: SellerShortformStatus;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  createdAt: string;
};

/** 등록·수정 화면 입력값 */
export type SellerShortformForm = {
  title: string;
  description: string;
  hashtags: string[];
  /** 대 → 중 → 소 카테고리 코드 */
  categoryPath: string[];
  /** 연결 상품 (옵션 지정 안 함이면 productOptionId = null) */
  products: { productId: string; productOptionId: string | null }[];
  /** 표시용 영상·썸네일 주소 (없으면 자리표시자) */
  videoUrl: string | null;
  thumbnailUrl: string | null;
};

export type SellerShortformDetail = SellerShortformForm & {
  shortformId: string;
  status: SellerShortformStatus;
  durationSeconds: number;
};

export type SellerShortformRequest = { shopUuid: string; accessToken: string | null };

/** 숏폼 정보 수정 (백엔드 UpdateShortformRequest 그대로) */
export type UpdateShortformBody = { title: string; description: string };

/**
 * 판매자 숏폼.
 * - 실제 API (숫자 ID 일 때, feat/#2-shortform-3~5 · develop 미병합):
 *   GET /api/shortforms/{id}, PATCH /api/shortforms/{id}, POST /{id}/publish, POST /{id}/hide
 * - (임시) API 없음: 내 숏폼 목록
 * 등록(직접 업로드·라이브 추출)·삭제·영상 업로드는 API 가 없어 포트에 두지 않고 화면 안내만 한다.
 */
export interface SellerShortformPort {
  getShortforms(request: SellerShortformRequest): Promise<ApiResponse<SellerShortform[]>>;
  getShortform(
    request: SellerShortformRequest,
    shortformId: string
  ): Promise<ApiResponse<SellerShortformDetail>>;
  update(
    request: SellerShortformRequest,
    shortformId: string,
    body: UpdateShortformBody
  ): Promise<ApiResponse<null>>;
  publish(request: SellerShortformRequest, shortformId: string): Promise<ApiResponse<null>>;
  hide(request: SellerShortformRequest, shortformId: string): Promise<ApiResponse<null>>;
}

/** 디자인 입력칸 글자 수 (화면 표시용) */
export const SELLER_SHORTFORM_FIELDS = {
  titleMax: 30,
  descriptionMax: 100,
  hashtagMax: 5,
  productMax: 5,
  clipMax: 3,
} as const;
