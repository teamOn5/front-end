import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * live-service 라이브 상세 (LIVE-19 GET /api/v1/lives/{liveId}) 응답 모양 그대로.
 * 백엔드 LiveDetailResponse (sealed: Canceled | Detail) 를 옮겼다. 필드 이름을 바꾸지 않는다.
 * 시간 필드는 ISO 문자열 (Instant → "…Z").
 */
export type LiveStatus = "CREATED" | "READY" | "RUNNING" | "PAUSED" | "TERMINATED" | "CANCELED";

export type LiveCategory =
  "FASHION" | "BEAUTY" | "FOOD" | "LIVING" | "DIGITAL_APPLIANCE" | "KIDS" | "SPORTS";

export type LiveEndReason = "SELLER_ENDED" | "TIME_LIMIT" | "DISCONNECTED" | "ADMIN_FORCED";
export type StockStatus = "IN_STOCK" | "SOLD_OUT";
export type DiscountType = "AMOUNT" | "PERCENT";
export type ReplayStatus = "PROCESSING" | "READY" | "FAILED" | "HIDDEN";

export type LiveShop = { shopId: string; name: string; logoUrl: string | null };
export type LiveHost = { nickname: string; profileImageUrl: string | null };

/** 라이브 상품은 옵션 단위 (상품 하나에 옵션이 여러 줄일 수 있다) */
export type LiveProduct = {
  productId: string;
  productOptionId: string;
  productName: string;
  optionName: string | null;
  imageUrl: string | null;
  price: number;
  discountRate: number;
  salePrice: number;
  stockStatus: StockStatus;
  displayOrder: number;
};

export type LiveCoupon = {
  couponId: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number;
  validUntil: string | null;
  /** 이 시청자 수를 넘으면 공개되는 쿠폰 (0 이면 처음부터 공개) */
  unlockViewerCount: number;
  unlocked: boolean;
  unlockedAt: string | null;
};

export type LiveNotice = { content: string; updatedAt: string | null };
export type LiveReplay = {
  status: ReplayStatus;
  videoUrl: string | null;
  durationSec: number | null;
};

export type LiveDetailBody = {
  liveId: string;
  status: Exclude<LiveStatus, "CANCELED">;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  category: LiveCategory;
  hashtags: string[];
  scheduledStartAt: string;
  scheduledEndAt: string;
  startedAt: string | null;
  endedAt: string | null;
  endReason: LiveEndReason | null;
  /** 방송 중(RUNNING·PAUSED)일 때만 값이 온다 */
  viewerCount: number | null;
  shop: LiveShop | null;
  hosts: LiveHost[];
  products: LiveProduct[];
  coupons: LiveCoupon[];
  notice: LiveNotice | null;
  /** HLS 주소(.m3u8). 방송 중(RUNNING·PAUSED)일 때만 온다 */
  playbackUrl: string | null;
  replay: LiveReplay | null;
  isReserved: boolean;
  /** 라이브 수정(LIVE-02)에 필요한 낙관적 락 값. 백엔드 상세 응답에 아직 없다 */
  version?: number;
};

/** 취소된 라이브는 백엔드가 ID 와 상태만 준다 */
export type LiveCanceledBody = { liveId: string; status: "CANCELED" };

export type LiveDetail = LiveDetailBody | LiveCanceledBody;

export function isCanceled(detail: LiveDetail): detail is LiveCanceledBody {
  return detail.status === "CANCELED";
}

/** "이어서 진행되는 라이브" 카드 (LIVE-18 GET /api/v1/lives 의 LiveItemResponse 중 쓰는 것만) */
export type UpcomingLive = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  scheduledStartAt: string | null;
  shopName: string;
  maxCouponDiscount: number | null;
  isReserved: boolean;
};

/** 로그인 사용자의 토큰 (진짜 모드에서 게이트웨이가 X-User-Id 로 바꿔 준다) */
export type LiveViewer = { accessToken: string | null };

export interface LiveDetailPort {
  /** LIVE-19 라이브 상세 (로그인 필수) */
  getDetail(viewer: LiveViewer, liveId: string): Promise<ApiResponse<LiveDetail>>;
  /** LIVE-18 대기 중 라이브 (시작 임박순) */
  getUpcoming(viewer: LiveViewer, size: number): Promise<ApiResponse<UpcomingLive[]>>;
}
