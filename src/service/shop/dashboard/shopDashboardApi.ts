import { gatewayClient } from "@/service/gatewayClient";
import type { ShopRole } from "@/service/shop/shopPort";

import { shopMemberApi } from "@/service/shop/member/shopMemberApi";
import { SHOP_LIMITS } from "@/service/shop/shopPort";

import type {
  ShopDashboardPort,
  ShopDashboardSummary,
  ShopStatus,
  StaffAccess,
} from "./shopDashboardPort";

/** shop-service 응답 (SellerShopController GET /dashboard → SellerResponse<ShopDashboardResponse>) */
type SellerResponse<T> = { sellerRole: ShopRole; data: T };
type ShopDashboardResponse = {
  shop: {
    shopUuid: string;
    shopName: string;
    shopStatus: ShopStatus;
  };
  subscriberCount: number;
  noticeCount: number;
};

/**
 * 진짜 shop-service 대시보드: GET /api/v1/seller/shop/{shopUuid}/dashboard
 * - 응답이 공통 ApiResponse 가 아니라 { sellerRole, data } 모양이다 (fetchClients 가 data 로 감싼다).
 * - 대표자·사업자번호·오늘 구독 증가·알림 동의율은 아직 대시보드 API 에 없어서 null.
 * - 직원 현황: 직원 목록(GET /members) + 초대코드(GET /invitation-code). 초대코드는 오너만 볼 수 있다.
 */
export const shopDashboardApi: ShopDashboardPort = {
  async getSummary({ shopUuid, accessToken }) {
    const response = await gatewayClient.get<SellerResponse<ShopDashboardResponse>>(
      `/api/v1/seller/shop/${encodeURIComponent(shopUuid)}/dashboard`,
      { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined }
    );
    if (!response.data) return { ...response, data: null };

    const { sellerRole, data } = response.data;
    const summary: ShopDashboardSummary = {
      sellerRole,
      shopUuid: data.shop.shopUuid,
      shopName: data.shop.shopName,
      shopStatus: data.shop.shopStatus,
      representativeName: null,
      businessNumber: null,
      subscriberCount: data.subscriberCount,
      subscriberTodayDelta: null,
      alertOptInRate: null,
      alertOptInCount: null,
    };
    return { ...response, data: summary };
  },

  async getStaffAccess(request) {
    const [members, invitation] = await Promise.all([
      shopMemberApi.getMembers(request),
      shopMemberApi.getInvitationCode(request),
    ]);
    if (!members.data) return { ...members, data: null };
    const staff = members.data.filter((member) => member.adminRole === "STAFF");
    const data: StaffAccess = {
      // 직원은 초대코드를 볼 수 없다(SHOP4031) → 빈 칸
      inviteCode: invitation.data?.invitationCode ?? "",
      maxStaff: SHOP_LIMITS.maxMembers - 1,
      staffCount: staff.length,
      members: staff.map((member, index) => ({
        staffNo: index + 1,
        name: member.adminName,
        // (임시) 직원별 권한 구분은 shop-service 에 아직 없다
        permission: member.adminEmail ?? "",
        status: member.adminStatus === "ACTIVE" ? "ACTIVE" : "AWAY",
      })),
    };
    return { ...members, data };
  },
};
