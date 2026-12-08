import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

export type MyCouponStatus = "ISSUED" | "USED" | "EXPIRED";

/** 라이브 전용 / 일반. 백엔드 응답에 없어서 진짜 API 면 null */
export type MyCouponType = "LIVE" | "GENERAL";

/** coupon-service UserCouponSummaryResponse 를 화면에 맞게 옮긴 모양 */
export type MyCoupon = {
  userCouponId: string;
  shopId: string | null;
  /** 백엔드 응답에 없다 (진짜 API 면 null) */
  shopName: string | null;
  couponName: string;
  couponType: MyCouponType | null;
  /** 라이브 전용 쿠폰을 받은 라이브 (응답에 없어서 진짜 API 면 null) */
  liveId: string | null;
  discountType: "FIXED" | "PERCENT";
  discountAmount: number | null;
  discountRate: number | null;
  maxDiscountAmount: number | null;
  minimumOrderAmount: number | null;
  status: MyCouponStatus;
  issuedAt: string;
  /** ISO (+09:00 로 맞춘 값) */
  expiresAt: string | null;
  usable: boolean;
};

/** (임시) 쿠폰으로 아낀 금액. 백엔드 API 가 없다 */
export type MyCouponSavings = {
  monthSavedAmount: number;
  previousMonthSavedAmount: number;
  /** 최근 몇 주 절약 금액 (작은 그래프) */
  trend: number[];
};

export type MyCouponQuery = { status: MyCouponStatus; page: number; size: number };

export interface MyCouponPort {
  /** GET /api/v1/coupons/me?status=&page=&size= (완료) */
  getMyCoupons(
    viewer: UserViewer,
    query: MyCouponQuery
  ): Promise<ApiResponse<PageResult<MyCoupon>>>;
  /** (임시) GET /api/v1/coupons/me/savings */
  getSavings(viewer: UserViewer): Promise<ApiResponse<MyCouponSavings>>;
}
