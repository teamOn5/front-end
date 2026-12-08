import type { MypageIconName } from "@/components/user/mypage/common/MypageIcon";

/** 마이페이지 사이드바 한 줄 */
export type MypageMenuItem = {
  label: string;
  href: string;
  icon: MypageIconName;
  /** 주소가 정확히 같을 때만 선택 (마이페이지 홈) */
  exact?: boolean;
};

/** 마이페이지 주소 */
export const mypageRoutes = {
  home: "/mypage",
  profile: "/mypage/profile",
  notifications: "/mypage/notifications",
  notificationSettings: "/mypage/notifications/settings",
  coupons: "/mypage/coupons",
  addresses: "/mypage/addresses",
  orders: "/mypage/orders",
  inquiries: "/mypage/inquiries",
  inquiryNew: "/mypage/inquiries/new",
  subscriptions: "/mypage/subscriptions",
  liveReservations: "/mypage/subscriptions/lives",
} as const;

/** MY WORKSPACE (디자인 순서 그대로) */
export const mypageWorkspaceMenu: MypageMenuItem[] = [
  { label: "홈", href: mypageRoutes.home, icon: "home", exact: true },
  { label: "라이브", href: "/lives", icon: "liveTv" },
  { label: "숏폼", href: "/shorts", icon: "playCircle" },
  { label: "상품", href: "/products", icon: "box" },
];

/** 마이페이지 묶음 */
export const mypageMenu: MypageMenuItem[] = [
  { label: "개인정보 수정", href: mypageRoutes.profile, icon: "userCog" },
  { label: "알림 내역", href: mypageRoutes.notifications, icon: "bell" },
  { label: "쿠폰 관리", href: mypageRoutes.coupons, icon: "ticket" },
  { label: "배송지 관리", href: mypageRoutes.addresses, icon: "truck" },
  { label: "주문 내역", href: mypageRoutes.orders, icon: "receipt" },
  { label: "문의 내역", href: mypageRoutes.inquiries, icon: "message" },
  { label: "구독 관리", href: mypageRoutes.subscriptions, icon: "subscription" },
];
