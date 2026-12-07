import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 판매자 상품 관리 & 등록 (오너·직원 공통)
 * product-service 저장소가 비어 있어 API 명세가 없다 → 아래 경로는 (임시)로 정했다. 명세가 나오면 productManageApi.ts 만 고친다.
 * - GET  /api/v1/seller/shops/{shopUuid}/products?category=&saleStatus=&keyword=&page=&size=
 * - GET  /api/v1/seller/shops/{shopUuid}/products/summary
 * - POST /api/v1/seller/shops/{shopUuid}/products
 * - POST /api/v1/seller/shops/{shopUuid}/products/{productId}/restock-requests
 * 썸네일은 공통 미디어 업로드(service/product/media)로 올리고 thumbnailMediaId(UUID) 만 보낸다.
 */

export type ProductCategory = "OUTER" | "TOP" | "BOTTOM" | "ACC";

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "OUTER", label: "아우터" },
  { value: "TOP", label: "상의" },
  { value: "BOTTOM", label: "하의" },
  { value: "ACC", label: "잡화/액세서리" },
];

export function productCategoryLabel(category: ProductCategory) {
  return PRODUCT_CATEGORIES.find((item) => item.value === category)?.label ?? category;
}

export type ProductSaleStatus = "ON_SALE" | "SOLD_OUT" | "HIDDEN";

export const PRODUCT_SALE_STATUS_LABEL: Record<ProductSaleStatus, string> = {
  ON_SALE: "판매중",
  SOLD_OUT: "품절",
  HIDDEN: "숨김",
};

/** 안전재고 기준 (이 개수 미만이면 품절 임박) */
export const SAFETY_STOCK = 5;

export type SellerProduct = {
  productId: string;
  productName: string;
  sku: string;
  category: ProductCategory;
  thumbnailMediaId: string | null;
  thumbnailUrl: string | null;
  /** 정상 판매가 */
  price: number;
  /** 할인가. 없으면 null (정상가 판매) */
  salePrice: number | null;
  totalStock: number;
  saleStatus: ProductSaleStatus;
  createdAt: string;
};

export type ProductOption = {
  color: string;
  size: string;
  stock: number;
};

export type ProductListQuery = {
  category: ProductCategory | "ALL";
  saleStatus: ProductSaleStatus | "ALL";
  keyword: string;
  /** 0 부터 */
  page: number;
  size: number;
};

export type ProductCategoryCounts = Record<ProductCategory | "ALL", number>;

export type ProductList = PageResult<SellerProduct> & { categoryCounts: ProductCategoryCounts };

export type LowStockProduct = {
  productId: string;
  productName: string;
  totalStock: number;
  /** 추천 발주 수량 */
  suggestedQuantity: number;
};

export type ProductSummary = {
  activeCount: number;
  /** 전월 대비 늘어난 상품 수 */
  activeDiff: number;
  lowStock: LowStockProduct[];
  /** order-service 에서 오는 값 (지금은 가짜) */
  todayNewOrders: number;
  latestOrderMinutesAgo: number;
  /** live-service 에서 오는 값 (지금은 가짜). 상품 중 라이브·숏폼에 연결된 비율(%) */
  liveLinkRate: number;
  /** 새 상품 자체 관리코드 추천값 */
  nextSku: string;
};

export type ProductCreateBody = {
  productName: string;
  category: ProductCategory;
  sku: string;
  price: number;
  salePrice: number | null;
  /** 공통 미디어 업로드로 받은 UUID */
  thumbnailMediaId: string;
  options: ProductOption[];
};

export type ProductRequest = {
  shopUuid: string;
  accessToken: string | null;
};

export interface ProductManagePort {
  getProducts(request: ProductRequest, query: ProductListQuery): Promise<ApiResponse<ProductList>>;
  getSummary(request: ProductRequest): Promise<ApiResponse<ProductSummary>>;
  createProduct(
    request: ProductRequest,
    body: ProductCreateBody
  ): Promise<ApiResponse<SellerProduct>>;
  requestRestock(
    request: ProductRequest,
    productId: string,
    quantity: number
  ): Promise<ApiResponse<ProductSummary>>;
}
