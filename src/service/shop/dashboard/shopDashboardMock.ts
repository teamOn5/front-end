import { mockOk } from "@/service/mockOk";
import { mockMyShops } from "@/service/shop/shopData";
import type { ApiResponse } from "@/types/response/apiResponse";

import { mockShopDashboardDetail, mockStaffAccess } from "./shopDashboardData";
import type { ShopDashboardPort, ShopDashboardSummary } from "./shopDashboardPort";

function notFound(): ApiResponse<ShopDashboardSummary> {
  return {
    status: 404,
    code: "SHOP404",
    message: "쇼핑몰을 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

/** 가짜 모드: 역할(오너/직원)은 내 쇼핑몰 가짜 목록(mockMyShops)의 role 을 그대로 쓴다 */
export const shopDashboardMock: ShopDashboardPort = {
  async getSummary({ shopUuid }) {
    const shop = mockMyShops.find((item) => item.shopUuid === shopUuid);
    if (!shop) return notFound();
    return mockOk({
      sellerRole: shop.role,
      shopUuid: shop.shopUuid,
      shopName: shop.name,
      shopStatus: shop.shopStatus,
      ...mockShopDashboardDetail,
    });
  },
  async getStaffAccess() {
    return mockOk(mockStaffAccess);
  },
};
