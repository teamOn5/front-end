import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어 상품 목록 (사용자 화면)
 * (임시) product-service 에 "쇼핑몰별 공개 상품 목록" API 가 아직 없다 → 가짜 데이터만.
 * 예정 경로 (임시): GET /api/v1/products?shopUuid={shopUuid}
 */
export type ShopProductGroup = "OUTER" | "TOP" | "BOTTOM" | "ACC";

export const SHOP_PRODUCT_GROUPS: { value: ShopProductGroup | "ALL"; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "OUTER", label: "아우터" },
  { value: "TOP", label: "상의" },
  { value: "BOTTOM", label: "하의" },
  { value: "ACC", label: "잡화 & 가방" },
];

export type ShopProduct = {
  productId: string;
  productName: string;
  summary: string;
  group: ShopProductGroup;
  /** 카드 위 작은 영문 분류 (TAILORED OUTER) */
  categoryLabel: string;
  price: number;
  /** 할인 전 가격 (할인 없으면 null) */
  originalPrice: number | null;
  rating: number;
  reviewCount: number;
  imageUrl: string | null;
  freeShipping: boolean;
  /** 베스트 순위 (1부터, 베스트가 아니면 null) */
  bestRank: number | null;
  /** 정렬용 등록일 */
  createdAt: string;
};

export interface ShopProductPort {
  getProducts(shopUuid: string): Promise<ApiResponse<ShopProduct[]>>;
}
