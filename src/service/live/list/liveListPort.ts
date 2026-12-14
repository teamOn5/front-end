import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/** live-service LiveCategory */
export const LIVE_CATEGORIES = [
  { code: "FASHION", label: "패션" },
  { code: "BEAUTY", label: "뷰티" },
  { code: "FOOD", label: "푸드" },
  { code: "LIVING", label: "리빙" },
  { code: "DIGITAL_APPLIANCE", label: "디지털/가전" },
  { code: "KIDS", label: "키즈" },
  { code: "SPORTS", label: "스포츠" },
] as const;

export type LiveCategoryCode = (typeof LIVE_CATEGORIES)[number]["code"];

/** ALL = 전체, RESERVED = 라이브 예약 중, RECENT = 최근 시청한 채널 (백엔드에 없다) */
export type LiveListScope = "ALL" | "RESERVED" | "RECENT";
/** LIVE = 방송 중, WAITING = 방송 대기, ENDED = 방송 종료 */
export type LiveListStatus = "LIVE" | "WAITING" | "ENDED";
/** LATEST = 최신순, POPULAR = 인기순(시청자 수). live-service 에는 아직 POPULAR 가 없다 → liveListApi 참고 */
export type LiveListSort = "LATEST" | "POPULAR";

export type LiveListQuery = {
  scope: LiveListScope;
  status: LiveListStatus | null;
  category: LiveCategoryCode | null;
  keyword: string;
  sort: LiveListSort;
  page: number;
  size: number;
};

/** live-service LiveItemResponse 를 화면에 맞게 옮긴 모양 */
export type LiveListItem = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  category: string | null;
  status: LiveListStatus;
  scheduledStartAt: string | null;
  startedAt: string | null;
  viewerCount: number | null;
  shopId: string | null;
  shopName: string;
  shopLogoUrl: string | null;
  hashtags: string[];
  productCount: number;
  productThumbnails: string[];
  maxCouponDiscount: number | null;
  reserved: boolean;
};

export type LiveStatusCounts = { all: number; live: number; waiting: number; ended: number };

export type LiveListResult = { page: PageResult<LiveListItem>; statusCounts: LiveStatusCounts };

export interface LiveListPort {
  /** GET /api/v1/lives?scope=&status=&category=&keyword=&sort=&page=&size= (완료) */
  getLives(viewer: LiveViewer | null, query: LiveListQuery): Promise<ApiResponse<LiveListResult>>;
}
