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
  /** orderAmount 를 보냈을 때만 오는 예상 할인액 */
  expectedDiscountAmount?: number | null;
};

/** (임시) 쿠폰으로 아낀 금액. 백엔드 API 가 없다 */
export type MyCouponSavings = {
  monthSavedAmount: number;
  previousMonthSavedAmount: number;
  /** 최근 몇 주 절약 금액 (작은 그래프) */
  trend: number[];
};

export type MyCouponQuery = {
  status: MyCouponStatus;
  page: number;
  size: number;
  /** 이 쇼핑몰 쿠폰만 */
  shopId?: string;
  /** 보내면 usable(사용 가능 여부)·예상 할인액이 함께 온다 */
  orderAmount?: number;
};

export interface MyCouponPort {
  /** GET /api/v1/coupons/me?status=&page=&size= (완료) */
  getMyCoupons(
    viewer: UserViewer,
    query: MyCouponQuery
  ): Promise<ApiResponse<PageResult<MyCoupon>>>;
  /** 절약 금액. 백엔드 API 가 없어 진짜 모드에서는 실패를 돌려준다 */
  getSavings(viewer: UserViewer): Promise<ApiResponse<MyCouponSavings>>;
}
