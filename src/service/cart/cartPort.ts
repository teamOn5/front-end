import type { ApiResponse } from "@/types/response/apiResponse";

export type CartSummary = {
  itemCount: number;
};

/** 장바구니 (담당 서비스 미정, md 9장). 헤더 🛍 숫자에 쓴다. */
export interface CartPort {
  getSummary(accountUuid: string): Promise<ApiResponse<CartSummary>>;
}
