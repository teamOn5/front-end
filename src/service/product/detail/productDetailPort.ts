import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  ProductCategory,
  ProductSaleStatus,
} from "@/service/product/manage/productManagePort";

/**
 * 사용자 상품 상세 (/products/{productId})
 * (임시 경로) GET /api/v1/products/{productId} — product-service 명세가 나오면 productDetailApi.ts 만 고친다.
 * 판매자가 수정 화면에서 저장한 정보(이미지 mediaId → URL, 상세 설명 HTML, 옵션 재고)를 그대로 보여 준다.
 * 비노출(HIDDEN) 상품은 404.
 */

export type StoreProductImage = { url: string | null; caption: string };

export type StoreProductOption = {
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
  /** 브랜드 줄 오른쪽 (예: SEASON 2025 HIGH ARCHIVE) */
  seasonLabel: string;
  productName: string;
  englishName: string;
  category: ProductCategory;
  subCategory: string;
  saleStatus: ProductSaleStatus;
  price: number;
  salePrice: number | null;
  summary: string;
  /** 대표 썸네일 + 상세 컷 */
  images: StoreProductImage[];
  /** 판매자가 쓴 HTML (화면에서 다시 걸러서 보여 준다) */
  detailHtml: string;
  options: StoreProductOption[];
  maxPerOrder: number;
  /** 품절 임박 기준 (이 개수 이하로 남으면 "남은 수량" 경고) */
  lowStockThreshold: number;
  material: string;
  materialNote: string;
  origin: string;
  originNote: string;
  care: string;
  careNote: string;
  /** (임시) coupon-service 연동 전 가짜 */
  coupon: { couponId: string; title: string; description: string } | null;
  /** (임시) live-service 연동 전 가짜 */
  liveHighlight: { text: string; href: string } | null;
  shippingNote: string;
};

export interface ProductDetailPort {
  getProduct(productId: string): Promise<ApiResponse<StoreProductDetail>>;
}
