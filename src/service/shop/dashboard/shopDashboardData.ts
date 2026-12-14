import type { StaffAccess } from "./shopDashboardPort";

/** 대시보드 가짜 쇼핑몰 정보 (역할은 service/shop 의 mockMyShops 에서 가져온다) */
export const mockShopDashboardDetail = {
  representativeName: "김민서",
  businessNumber: "214-88-02491",
  subscriberCount: 14820,
  subscriberTodayDelta: 68,
  alertOptInRate: 89.2,
  alertOptInCount: 13219,
};

export const mockStaffAccess: StaffAccess = {
  inviteCode: "LIVE-MONO-8829",
  maxStaff: 5,
  staffCount: 3,
  members: [
    { staffNo: 2048, name: "이민지", permission: "상품 및 배송 관리 권한", status: "WORKING" },
    { staffNo: 2051, name: "박진우", permission: "라이브 방송 콘솔 제어 권한", status: "ACTIVE" },
  ],
};
