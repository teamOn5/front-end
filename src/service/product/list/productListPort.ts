import type { ProductSearchItem } from "@/service/product/search/productSearchPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 상품 전체 목록 (/products) — product-service PublicProductController
 * GET /api/v1/products?page=&size=&sort=   (게이트웨이 공개 경로. 로그인 없이 볼 수 있다)
 * - sort: NEWEST | PRICE_ASC | PRICE_DESC | NAME_ASC (백엔드에 인기순은 아직 없다)
 */

export type ProductListSort = "LATEST" | "POPULAR";

export type ProductListQuery = {
  sort: ProductListSort;
  page: number;
  size: number;
  categoryUuid?: string | null;
};

/** 카드에 쓰는 모양은 검색 결과 상품과 같다 */
export type ProductListItem = ProductSearchItem;

export interface ProductListPort {
  getProducts(query: ProductListQuery): Promise<ApiResponse<PageResult<ProductListItem>>>;
}
