import { gatewayClient } from "@/service/gatewayClient";
import type { ShopRole } from "@/service/shop/shopPort";

import { shopDashboardMock } from "./shopDashboardMock";
import type { ShopDashboardPort, ShopDashboardSummary, ShopStatus } from "./shopDashboardPort";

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
 * - 직원 초대코드·직원 목록 API 는 아직 없어서 가짜 데이터를 쓴다.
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

  getStaffAccess: (request) => shopDashboardMock.getStaffAccess(request),
};
