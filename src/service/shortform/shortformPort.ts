import type { ApiResponse } from "@/types/response/apiResponse";

/** 홈 "실시간 인기 숏폼" 카드 한 장. (임시) 숏폼 API 가 나오면 필드 이름을 맞춘다. */
export type PopularShort = {
  shortformId: string;
  rank: number;
  title: string;
  creatorHandle: string;
  hashtag: string;
  thumbnailUrl: string | null;
  viewCount: number;
  productCount: number;
};

/** shortform-service. 게이트웨이 공개 경로 GET /api/v1/shortforms (아직 API 없음) */
export interface ShortformPort {
  getPopularShorts(): Promise<ApiResponse<PopularShort[]>>;
}
