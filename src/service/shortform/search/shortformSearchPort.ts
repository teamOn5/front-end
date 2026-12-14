import type { SearchPage, SearchRequest } from "@/service/search/searchTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 숏폼 검색 결과 한 개. (임시) shortform-service API 가 나오면 필드 이름을 맞춘다. */
export type ShortformSearchItem = {
  shortformId: string;
  title: string;
  thumbnailUrl: string | null;
  viewCount: number;
};

export interface ShortformSearchPort {
  search(request: SearchRequest): Promise<ApiResponse<SearchPage<ShortformSearchItem>>>;
}
