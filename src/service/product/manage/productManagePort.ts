import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 판매자 상품 관리 (오너·직원 공통)
 * product-service 명세가 없어 아래 경로는 (임시)로 정했다. 명세가 나오면 productManageApi.ts 만 고친다.
 * - GET    /api/v1/seller/shops/{shopUuid}/products?category=&keyword=&page=&size=   목록
 * - GET    /api/v1/seller/shops/{shopUuid}/products/summary                           KPI
 * - POST   /api/v1/seller/shops/{shopUuid}/products                                   등록
 * - GET    /api/v1/seller/shops/{shopUuid}/products/{productId}                       상세 (수정 화면)
 * - PATCH  /api/v1/seller/shops/{shopUuid}/products/{productId}                       수정
 * - DELETE /api/v1/seller/shops/{shopUuid}/products/{productId}                       영구 삭제
 * - PATCH  /api/v1/seller/shops/{shopUuid}/products/{productId}/options/{optionId}/stock  옵션 재고 수정
 * - POST   /api/v1/seller/shops/{shopUuid}/products/{productId}/stock-ins             입고 (+N개)
 * - PATCH  /api/v1/seller/shops/{shopUuid}/products/sale-status                       선택 일괄 판매중지
 * - PATCH  /api/v1/seller/shops/{shopUuid}/products/safety-stock                      안전재고 일괄 설정
 *
 * 이미지는 공통 미디어 업로드(service/product/media)로 올리고 mediaId(UUID) 만 보낸다.
 * 상세 설명은 HTML(detailHtml)로 보낸다. 본문 이미지는 <img data-media-id="UUID"> 로 넣고
 * 그 mediaId 목록(contentMediaIds)도 같이 보낸다 (백엔드가 Media 테이블과 연결).
 */

export type ProductCategory = "OUTER" | "TOP" | "BOTTOM" | "ACC";

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string; short: string }[] = [
  { value: "OUTER", label: "아우터", short: "아우터" },
  { value: "TOP", label: "상의", short: "상의" },
  { value: "BOTTOM", label: "하의", short: "하의" },
  { value: "ACC", label: "잡화 & 악세서리", short: "잡화" },
];

export function productCategoryLabel(category: ProductCategory) {
  return PRODUCT_CATEGORIES.find((item) => item.value === category)?.label ?? category;
}

export function productCategoryShort(category: ProductCategory) {
  return PRODUCT_CATEGORIES.find((item) => item.value === category)?.short ?? category;
}

/** 세부 분류 (등록·수정 화면의 카테고리 선택) */
export const PRODUCT_SUB_CATEGORIES: Record<ProductCategory, string[]> = {
  OUTER: ["재킷/블레이저", "코트", "패딩/점퍼", "베스트"],
  TOP: ["니트", "셔츠", "티셔츠", "스웨트셔츠"],
  BOTTOM: ["슬랙스", "데님", "스커트", "팬츠"],
  ACC: ["주얼리", "가방", "모자", "스카프/머플러"],
};

export type ProductSaleStatus = "ON_SALE" | "SOLD_OUT" | "HIDDEN" | "PRE_ORDER";

export const PRODUCT_SALE_STATUS_LABEL: Record<ProductSaleStatus, string> = {
  ON_SALE: "판매중",
  SOLD_OUT: "일시품절",
  HIDDEN: "비노출",
  PRE_ORDER: "예약판매",
};

/** 상품 목록 이름 옆 작은 표시 */
export type ProductBadge = "BARCODE_LINKED" | "HOT_ORDER" | "LIMITED" | "RESTOCK_WAITING";

export const PRODUCT_BADGE_LABEL: Record<ProductBadge, string> = {
  BARCODE_LINKED: "바코드 연동됨",
  HOT_ORDER: "실시간 주문 집중",
  LIMITED: "단독 기획 상품",
  RESTOCK_WAITING: "입고 대기 중",
};

/** 안전재고 기본값 (옵션마다 따로 정할 수 있다) */
export const DEFAULT_SAFETY_STOCK = 10;

export type ProductOption = {
  optionId: string;
  /** 1차 옵션 (색상) */
  color: string;
  /** 2차 옵션 (사이즈) */
  size: string;
  /** 옵션 추가금액 (원) */
  extraPrice: number;
  stock: number;
  safetyStock: number;
  /** false = 판매 안 함 (전량 품절·비활성) */
  enabled: boolean;
  /** 옵션별 관리코드 */
  sku: string;
};

export type ProductImage = {
  /** product-service Media 테이블 UUID */
  mediaId: string;
  url: string | null;
  /** 이미지 아래 작은 글씨 (예: 100% VIRGIN WOOL) */
  caption: string;
};

/** 목록 한 줄 */
export type SellerProduct = {
  productId: string;
  productName: string;
  sku: string;
  category: ProductCategory;
  thumbnailUrl: string | null;
  price: number;
  salePrice: number | null;
  saleStatus: ProductSaleStatus;
  options: ProductOption[];
  badge: ProductBadge | null;
  /** 상품 대표 안전재고 */
  safetyStock: number;
  /** 일시품절일 때 재입고 예정일 (yyyy-MM-dd) */
  restockDate: string | null;
  createdAt: string;
};

/** 상세 (수정 화면·사용자 상세 페이지) */
export type ProductDetail = SellerProduct & {
  productCode: string;
  englishName: string;
  subCategory: string;
  summary: string;
  maxPerOrder: number;
  thumbnail: ProductImage;
  /** 상세 컷 (사용자 상세 페이지 썸네일 줄) */
  detailImages: ProductImage[];
  /** 상세 설명 HTML (저장할 때·보여 줄 때 모두 위험한 코드를 걸러낸다) */
  detailHtml: string;
  material: string;
  materialNote: string;
  origin: string;
  originNote: string;
  care: string;
  careNote: string;
  soldCount: number;
  /** 최근 7일 판매 전환율 (%) */
  conversionRate: number;
  updatedAt: string;
  updatedBy: string;
};

export type ProductListQuery = {
  category: ProductCategory | "ALL";
  keyword: string;
  /** 0 부터 */
  page: number;
  size: number;
};

export type ProductCategoryCounts = Record<ProductCategory | "ALL", number>;

export type ProductList = PageResult<SellerProduct> & { categoryCounts: ProductCategoryCounts };

export type ProductSummary = {
  totalCount: number;
  onSaleCount: number;
  soldOutCount: number;
  /** 안전재고 아래로 내려간 SKU(옵션) 수 */
  lowStockSkuCount: number;
  totalStock: number;
  /** 출고 확정 제외 가용 수량 비율 (%) */
  availableRate: number;
  /** 오늘 실시간 출고 (order-service, 지금은 가짜) */
  todayOutbound: number;
  /** 오늘 정기 입고 */
  todayInbound: number;
  /** 오늘 물류 2차 마감 시각 (HH:mm) */
  cutoffTime: string;
};

/** 등록·수정 요청 본문 */
export type ProductOptionBody = {
  /** 수정할 때 기존 옵션이면 그 ID, 새 옵션이면 없음 */
  optionId?: string;
  color: string;
  size: string;
  extraPrice: number;
  stock: number;
  safetyStock: number;
  enabled: boolean;
};

export type ProductSaveBody = {
  productName: string;
  category: ProductCategory;
  subCategory: string;
  summary: string;
  saleStatus: ProductSaleStatus;
  price: number;
  salePrice: number | null;
  maxPerOrder: number;
  safetyStock: number;
  /** 공통 미디어 업로드로 받은 UUID */
  thumbnailMediaId: string;
  detailImageMediaIds: string[];
  detailHtml: string;
  /** detailHtml 안 <img data-media-id> 목록 */
  contentMediaIds: string[];
  options: ProductOptionBody[];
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
    body: ProductSaveBody
  ): Promise<ApiResponse<ProductDetail>>;
  getProduct(request: ProductRequest, productId: string): Promise<ApiResponse<ProductDetail>>;
  updateProduct(
    request: ProductRequest,
    productId: string,
    body: ProductSaveBody
  ): Promise<ApiResponse<ProductDetail>>;
  deleteProduct(request: ProductRequest, productId: string): Promise<ApiResponse<null>>;
  updateOptionStock(
    request: ProductRequest,
    productId: string,
    optionId: string,
    stock: number
  ): Promise<ApiResponse<ProductDetail>>;
  stockIn(
    request: ProductRequest,
    productId: string,
    quantity: number
  ): Promise<ApiResponse<SellerProduct>>;
  updateSaleStatus(
    request: ProductRequest,
    productIds: string[],
    saleStatus: ProductSaleStatus
  ): Promise<ApiResponse<null>>;
  updateSafetyStock(
    request: ProductRequest,
    productIds: string[],
    safetyStock: number
  ): Promise<ApiResponse<null>>;
}

/** 옵션 재고 합계 (판매 안 하는 옵션 제외) */
export function totalStockOf(options: ProductOption[]) {
  return options.reduce((sum, option) => sum + (option.enabled ? option.stock : 0), 0);
}

export type StockState = "NORMAL" | "LOW" | "SOLD_OUT";

/** 상품 재고 상태 (목록의 가용 재고 현황) */
export function stockStateOf(
  product: Pick<SellerProduct, "options" | "saleStatus" | "safetyStock">
) {
  const total = totalStockOf(product.options);
  if (product.saleStatus === "SOLD_OUT" || total === 0) return "SOLD_OUT" satisfies StockState;
  if (total < product.safetyStock) return "LOW" satisfies StockState;
  return "NORMAL" satisfies StockState;
}

/** 할인율 (%) */
export function discountRateOf(price: number, salePrice: number | null) {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}
