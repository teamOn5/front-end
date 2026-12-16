import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  ProductCategory,
  ProductSaleStatus,
} from "@/service/product/manage/productManagePort";

/**
 * 사용자 상품 상세 (/products/{productId})
 * product-service GET /api/v1/products/{productUuid} (공개 상품 상세, 게이트웨이 경유)
 * - 대표 이미지 1장(representativeImage) → 왼쪽 큰 사진
 * - 상세 이미지 최대 10장(detailImages) → 아래 PRODUCT DETAIL (문구 없이 이미지만)
 * - 판매자가 HTML 로 꾸민 상세(detailContent)가 있으면 상세 이미지 대신 그 HTML 을 보여 준다
 * 비노출 · 삭제 · 초안 상품은 404.
 */

/** 상세 이미지 최대 장수 (product-service detailImages @Size(max = 10)) */
export const PRODUCT_DETAIL_IMAGE_MAX = 10;

/** (임시) 비회원 상세: 공개 목록을 다 읽었는데 없는 상품 (비공개 · 판매 종료 등) */
export const GUEST_PRODUCT_MISSING = "GUEST_PRODUCT_MISSING";
/** (임시) 비회원 상세: 공개 목록을 읽지 못해 찾지 못함 */
export const GUEST_PRODUCT_FAILED = "GUEST_PRODUCT_FAILED";

export type StoreProductOption = {
  /** product-service 옵션 조합 UUID (combinationUuid) — 장바구니 · 주문에 쓴다 */
  optionId: string;
  color: string;
  size: string;
  extraPrice: number;
  stock: number;
  enabled: boolean;
};

export type StoreProductDetail = {
  productId: string;
  productCode: string;
  shopUuid: string;
  shopName: string;
  /** 브랜드 줄 오른쪽 (예: SEASON 2025 HIGH ARCHIVE). 없으면 빈 글자 */
  seasonLabel: string;
  productName: string;
  englishName: string;
  category: ProductCategory | null;
  subCategory: string;
  saleStatus: ProductSaleStatus;
  price: number;
  salePrice: number | null;
  /** 간단 설명 (productDescription) */
  summary: string;
  /** 대표 이미지 (representativeImage) */
  mainImageUrl: string | null;
  /** 상세 이미지 (detailImages, 최대 10장, 순서대로) */
  detailImageUrls: string[];
  /** 판매자가 HTML 로 꾸민 상세 (detailContent). 화면에서 다시 걸러서 보여 준다 */
  detailHtml: string;
  options: StoreProductOption[];
  maxPerOrder: number;
  /** 품절 임박 기준 (이 개수 이하로 남으면 "남은 수량" 경고) */
  lowStockThreshold: number;
  /** (임시) coupon-service 연동 전 가짜 */
  coupon: { couponId: string; title: string; description: string } | null;
  /** (임시) live-service 연동 전 가짜 */
  liveHighlight: { text: string; href: string } | null;
  shippingNote: string;
};

export interface ProductDetailPort {
  getProduct(productId: string): Promise<ApiResponse<StoreProductDetail>>;
}
