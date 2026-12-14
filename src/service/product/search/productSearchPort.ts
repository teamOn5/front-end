import type { SearchPage, SearchRequest } from "@/service/search/searchTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 상품 검색 결과 한 개. (임시) product-service API 가 나오면 필드 이름을 맞춘다. */
export type ProductSearchItem = {
  productId: string;
  brandName: string;
  name: string;
  imageUrl: string | null;
  originalPrice: number;
  discountRate: number;
  salePrice: number;
};

export interface ProductSearchPort {
  search(request: SearchRequest): Promise<ApiResponse<SearchPage<ProductSearchItem>>>;
}
