import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 쿠폰 등록 및 관리 (오너·직원 공통). coupon-service shopcoupon
 * - POST /api/v1/seller/coupons/shops/{shopId}                          쿠폰 등록
 * - GET  /api/v1/seller/coupons/shops/{shopId}?status=&page=&size=      목록
 * - GET    /api/v1/seller/coupons/shops/{shopId}/{shopCouponId}          상세
 * - PATCH  /api/v1/seller/coupons/shops/{shopId}/{shopCouponId}          수정 (할인 조건·유형은 못 바꾼다)
 * - DELETE /api/v1/seller/coupons/shops/{shopId}/{shopCouponId}          삭제 (쇼핑몰 오너만)
 * 생성 요청에 활성 여부가 없어서, 비활성 저장은 생성 뒤 수정(active=false)으로 한다.
 * shopId 는 쇼핑몰 UUID 다. 응답은 공통 ApiResponse (SellerResponse 로 감싸지 않음).
 * 시각은 시간대 없는 LocalDateTime(한국 시각) 문자열로 주고받는다.
 *
 * (프론트 먼저) usableUntil: 사용 유효기간 끝. 백엔드에 없으면 endAt 으로 본다.
 * LIVE PICK 정책상 판매자 쿠폰은 정액(FIXED)·수량 무제한만 만든다. 종류는 일반(GENERAL)·라이브(LIVE).
 */

export type CouponType = "GENERAL" | "LIVE";
export type DiscountType = "FIXED" | "PERCENT";
export type ShopCouponStatus = "SCHEDULED" | "ISSUING" | "ENDED" | "INACTIVE";

export const COUPON_STATUS_LABEL: Record<ShopCouponStatus, string> = {
  SCHEDULED: "예정",
  ISSUING: "진행 중",
  ENDED: "종료됨",
  INACTIVE: "비활성",
};

export const COUPON_LIMITS = {
  nameMax: 40,
  descriptionMax: 500,
  amountMin: 100,
  amountMax: 1_000_000,
  minimumOrderMax: 100_000_000,
  /** 라이브 쿠폰 공개 시청자 수 최대 */
  unlockViewerMax: 1_000_000,
} as const;

/** 추천 정액 금액 (할인 금액 · 최소 주문 금액) */
export const RECOMMENDED_COUPONS = [
  { amount: 3000, minimumOrder: 20000, hint: "2만원 이상" },
  { amount: 5000, minimumOrder: 30000, hint: "3만원 이상" },
  { amount: 10000, minimumOrder: 50000, hint: "5만원 이상" },
  { amount: 20000, minimumOrder: 100000, hint: "10만원 이상" },
] as const;

export type ShopCoupon = {
  shopCouponId: string;
  couponId: string;
  couponType: CouponType;
  couponName: string;
  discountType: DiscountType;
  discountAmount: number | null;
  discountRate: number | null;
  maxDiscountAmount: number | null;
  minimumOrderAmount: number | null;
  unlockViewerCount: number | null;
  /** null = 수량 무제한 */
  totalQuantity: number | null;
  issuedQuantity: number;
  /** 다운로드(발급) 시작·끝 */
  startAt: string;
  endAt: string;
  status: ShopCouponStatus;
  /** (프론트 먼저) 사용 유효기간 끝 */
  usableUntil: string | null;
  /** COUPON-03 상세에만 있다. 목록에는 없을 수 있다 */
  createdAt: string | null;
};

export type CouponCreateBody = {
  shopId: string;
  /** 일반 쿠폰 · 라이브 쿠폰 (라이브 쿠폰은 라이브 등록 화면에서도 만들 수 있다) */
  couponType: CouponType;
  couponName: string;
  couponDescription: string | null;
  discountType: "FIXED";
  discountAmount: number;
  minimumOrderAmount: number;
  /** 무제한 */
  totalQuantity: null;
  /** 1인 1회 다운로드 */
  perUserLimit: 1;
  /** LocalDateTime (예: 2026-12-15T00:00:00) */
  startAt: string;
  endAt: string;
  isActive: boolean;
  usableUntil: string;
  /** (라이브 쿠폰) 이 시청자 수를 넘으면 공개. null 이면 방송 시작부터 공개 */
  unlockViewerCount: number | null;
};

/** 상세 (ShopCouponDetailResponse). 목록에 없는 값이 더 있다 */
export type ShopCouponDetail = ShopCoupon & {
  couponDescription: string | null;
  perUserLimit: number;
  isActive: boolean;
};

/** 수정 요청 (ShopCouponUpdateRequest). 보내지 않은 값은 그대로 둔다 */
export type CouponUpdateBody = {
  couponName?: string;
  couponDescription?: string;
  totalQuantity?: number;
  perUserLimit?: number;
  startAt?: string;
  endAt?: string;
  active?: boolean;
};

export type CouponRequest = {
  shopUuid: string;
  accessToken: string | null;
};

export interface CouponManagePort {
  getCoupons(
    request: CouponRequest,
    page: number,
    size: number
  ): Promise<ApiResponse<PageResult<ShopCoupon>>>;
  createCoupon(request: CouponRequest, body: CouponCreateBody): Promise<ApiResponse<ShopCoupon>>;
  getCoupon(request: CouponRequest, shopCouponId: string): Promise<ApiResponse<ShopCouponDetail>>;
  updateCoupon(
    request: CouponRequest,
    shopCouponId: string,
    body: CouponUpdateBody
  ): Promise<ApiResponse<ShopCouponDetail>>;
  /** 성공해도 data 는 없다. status 로 확인한다 */
  deleteCoupon(request: CouponRequest, shopCouponId: string): Promise<ApiResponse<null>>;
}
