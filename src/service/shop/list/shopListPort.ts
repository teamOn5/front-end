import type { ShopStatus } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 쇼핑몰 목록 · 상세 (Read DB) — shop-service ShopListReadController
 * - GET /api/v1/shop/list?shopStatus=&keyword=&page=&size=   최근 갱신순, page 는 0부터, 기본 20개
 * - GET /api/v1/shop/list/{shopUuid}
 * 게이트웨이 정책상 로그인 토큰이 필요하다.
 */

/** shop-service ShopListReadResponse */
export type ShopListItem = {
  shopId: number;
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  shopStatus: ShopStatus;
  logoUrl: string | null;
  bannerUrl: string | null;
  categoryList: string[];
  productCount: number;
  subscriberCount: number;
  updatedAt: string;
};

export type ShopListRequest = {
  shopStatus?: ShopStatus;
  /** 이름·설명 검색어 (최대 100자) */
  keyword?: string;
  page: number;
  size: number;
  accessToken: string | null;
};

export interface ShopListPort {
  getShops(request: ShopListRequest): Promise<ApiResponse<PageResult<ShopListItem>>>;
  getShop(shopUuid: string, accessToken: string | null): Promise<ApiResponse<ShopListItem>>;
}
