import type { ApiResponse } from "@/types/response/apiResponse";

/** 홈 "인기 상품" 카드 한 장. (임시) 상품 API 가 나오면 필드 이름을 맞춘다. */
export type BestsellerProduct = {
  productId: string;
  rank: number;
  brandName: string;
  name: string;
  summary: string;
  imageUrl: string | null;
  /** 이미지 위 작은 표시. 예: "누적 주문 1위" */
  highlight: string;
  originalPrice: number;
  discountRate: number;
  salePrice: number;
};

/** product-service. (임시) API 가 아직 없다. */
export interface ProductPort {
  getBestsellers(): Promise<ApiResponse<BestsellerProduct[]>>;
}
