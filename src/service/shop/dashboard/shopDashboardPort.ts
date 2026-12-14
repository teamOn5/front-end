import type { ShopRole, ShopStatus } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 쇼핑몰 상태는 service/shop/shopPort 에 있다 (대시보드 파일들은 여기서 가져다 쓴다) */
export type { ShopStatus };

/**
 * 판매자 대시보드 맨 위 쇼핑몰 정보 + 구독자 수
 * shop-service GET /api/v1/seller/shop/{shopUuid}/dashboard 응답을 화면에 맞게 옮긴 모양 (shopDashboardApi.ts)
 * - sellerRole: 요청한 사람의 역할. 이 값으로 오너 화면 / 직원 화면을 나눈다.
 * - null 인 값은 아직 대시보드 API 에 없어서 화면에서 숨긴다.
 */
export type ShopDashboardSummary = {
  sellerRole: ShopRole;
  shopUuid: string;
  shopName: string;
  shopStatus: ShopStatus;
  /** 대표자 이름 (사업자 정보 API 에 있다) */
  representativeName: string | null;
  /** 사업자등록번호 (사업자 정보 API 에 있다) */
  businessNumber: string | null;
  subscriberCount: number;
  /** 오늘 새로 구독한 수 */
  subscriberTodayDelta: number | null;
  /** 라이브 알림 받기에 동의한 구독자 비율(%)과 수 */
  alertOptInRate: number | null;
  alertOptInCount: number | null;
};

export type StaffMemberStatus = "WORKING" | "ACTIVE" | "AWAY";

/** 직원 초대코드와 직원 목록. (임시) shop-service 에 아직 API 가 없다 */
export type StaffAccess = {
  inviteCode: string;
  maxStaff: number;
  staffCount: number;
  members: {
    staffNo: number;
    name: string;
    /** 맡은 권한. 예: "상품 및 배송 관리 권한" */
    permission: string;
    status: StaffMemberStatus;
  }[];
};

export type ShopDashboardRequest = {
  shopUuid: string;
  /** 로그인 토큰. 게이트웨이가 이걸로 X-User-UUID 를 붙인다. 가짜 모드에서는 없어도 된다 */
  accessToken: string | null;
};

export interface ShopDashboardPort {
  getSummary(request: ShopDashboardRequest): Promise<ApiResponse<ShopDashboardSummary>>;
  getStaffAccess(request: ShopDashboardRequest): Promise<ApiResponse<StaffAccess>>;
}
