import type {
  CouponType,
  ShopCoupon,
  ShopCouponStatus,
} from "@/service/coupon/manage/couponManagePort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/** coupon-service AdminShopCouponSummaryResponse */
export type AdminCoupon = Omit<ShopCoupon, "usableUntil" | "createdAt"> & {
  shopId: string;
  deletedAt: string | null;
};

export type AdminCouponQuery = {
  shopId?: string;
  couponType?: CouponType;
  status?: ShopCouponStatus;
  keyword?: string;
  includeDeleted?: boolean;
  page: number;
  size: number;
};

/** 전체 쇼핑몰 쿠폰 조회 (MANAGER 전용, 조회만 있다) */
export interface AdminCouponPort {
  getCoupons(
    accessToken: string | null,
    query: AdminCouponQuery
  ): Promise<ApiResponse<PageResult<AdminCoupon>>>;
}
