import type { ApiResponse } from "@/types/response/apiResponse";

/** 쇼핑몰 안에서의 내 역할 (shop-service sellerRole) */
export type ShopRole = "OWNER" | "STAFF";

export type MyShop = {
  shopUuid: string;
  name: string;
  role: ShopRole;
  /** 직원일 때 직원 번호 (헤더 "Staff ID #2048") */
  staffNo: number | null;
  /** 지금 방송 중인 라이브가 있는지 (사이드바 LIVE 배지). 진짜는 LIVE-33 상태별 개수로 판단 */
  onAir: boolean;
};

/** shop-service. 판매자가 속한 쇼핑몰 목록 (오너 최대 3 + 직원 최대 3) */
export interface ShopPort {
  getMyShops(accountUuid: string): Promise<ApiResponse<MyShop[]>>;
}
