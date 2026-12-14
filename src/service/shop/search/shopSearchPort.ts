import type { SearchPage, SearchRequest } from "@/service/search/searchTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 쇼핑몰 검색 결과 한 개. (임시) shop-service 검색 API 가 나오면 필드 이름을 맞춘다.
 * 로고 이미지가 없으면 initials(두 글자)를 보여준다.
 */
export type ShopSearchItem = {
  shopUuid: string;
  name: string;
  englishName: string | null;
  logoUrl: string | null;
  initials: string;
  /** 취급 분야. 예: "더마 코스메틱 전문" */
  categories: string;
  description: string;
  /** 검색 서버 결과만 있어서 개수를 모르면 null (화면에서 숨긴다) */
  productCount: number | null;
  liveCount: number | null;
  /** 내가 구독 중인지 */
  subscribed: boolean;
};

export interface ShopSearchPort {
  search(request: SearchRequest): Promise<ApiResponse<SearchPage<ShopSearchItem>>>;
}
