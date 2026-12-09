import type { ApiResponse } from "@/types/response/apiResponse";

// ───────── shortform-service 실제 응답 (feat/#2-shortform-3~5, develop 미병합) ─────────

/**
 * GET /api/shortforms/{shortformId} 응답 (백엔드 ShortformResponse 그대로).
 * ApiResponse 로 감싸지 않은 레코드라서 fetchClients 가 data 에 그대로 넣어 준다.
 */
export type ShortformResponse = {
  id: number;
  publicId: string;
  sellerId: number;
  title: string;
  description: string | null;
  durationSeconds: number;
  status: "uploaded" | "published" | "hidden";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

// ───────── 화면 타입 ─────────

/** 카테고리 (대분류 → 중분류 → 소분류) */
export type ShortformCategory = {
  code: string;
  label: string;
  children?: ShortformCategory[];
};

export type ShortformSort = "LATEST" | "VIEWS";

/** 목록 카드 한 장 */
export type ShortformSummary = {
  shortformId: string;
  title: string;
  shopName: string;
  /** 백엔드 응답의 썸네일 URL. 없으면 자리표시자 */
  thumbnailUrl: string | null;
  durationSeconds: number;
  viewCount: number;
};

/** 뷰어 한 장 (상세) */
export type ShortformDetail = ShortformSummary & {
  description: string;
  hashtags: string[];
  shop: { shopUuid: string | null; name: string };
  /** 백엔드 응답의 영상 URL. 없으면 자리표시자 (임의 URL 을 만들지 않는다) */
  videoUrl: string | null;
  likeCount: number;
  commentCount: number;
  productCount: number;
  /** 내가 좋아요 했는지 (1인 1개: shortform_likes PK = shortform_id + user_id) */
  liked: boolean;
};

/**
 * 연관 상품 한 줄 (옵션 단위). 라이브 상세의 상품(LiveProduct)과 같은 모양이라
 * 상품 탭도 라이브와 같은 방식(옵션 [+] 담기 → 선택 옵션 · 수량 → 장바구니 / 바로 구매하기)으로 쓴다.
 */
export type ShortformProduct = {
  productId: string;
  productOptionId: string;
  productName: string;
  optionName: string | null;
  imageUrl: string | null;
  price: number;
  discountRate: number;
  salePrice: number;
  stockStatus: "IN_STOCK" | "SOLD_OUT";
  displayOrder: number;
};

export type ShortformComment = {
  commentId: string;
  nickname: string;
  body: string;
  createdAt: string;
  /** 내가 쓴 댓글 (삭제 버튼) */
  mine: boolean;
};

/** 커서 방식 목록 (무한 스크롤) */
export type ShortformSlice<T> = { items: T[]; nextCursor: string | null };

export type ShortformListQuery = {
  /** 고른 카테고리 중 가장 아래 단계 코드. null 이면 전체 */
  category: string | null;
  sort: ShortformSort;
  cursor: string | null;
  size: number;
};

/** 숏폼 뷰어 요청에 쓰는 토큰. 로그인 전·가짜 로그인이면 null */
export type ShortformViewer = { accessToken: string | null };

/**
 * 숏폼 화면용 포트.
 * - 실제 API: getDetail (GET /api/shortforms/{id}, 게이트웨이 경유, 토큰 필요)
 * - (임시) 백엔드 API 없음: getCategories, getList, getFeed, getProducts, getComments
 * 좋아요·댓글 작성/삭제·장바구니·구매는 API 가 없어 포트에 두지 않고 화면 상태로만 보여 준다.
 */
export interface ShortformViewerPort {
  getCategories(): Promise<ApiResponse<ShortformCategory[]>>;
  getList(query: ShortformListQuery): Promise<ApiResponse<ShortformSlice<ShortformSummary>>>;
  getDetail(
    viewer: ShortformViewer | null,
    shortformId: string
  ): Promise<ApiResponse<ShortformDetail>>;
  getFeed(
    viewer: ShortformViewer | null,
    query: ShortformListQuery
  ): Promise<ApiResponse<ShortformSlice<ShortformDetail>>>;
  getProducts(shortformId: string): Promise<ApiResponse<ShortformProduct[]>>;
  getComments(
    viewer: ShortformViewer | null,
    shortformId: string,
    cursor: string | null
  ): Promise<ApiResponse<ShortformSlice<ShortformComment>>>;
}

export const SHORTFORM_LIST_SIZE = 20;
export const SHORTFORM_FEED_SIZE = 5;
export const SHORTFORM_COMMENT_MAX_LENGTH = 200;
