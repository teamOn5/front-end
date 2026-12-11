import type { IconName } from "@/components/shared/ui/Icon";

/** 관리자 사이드바 메뉴 (OPERATIONAL UNITS) */
export type AdminMenuItem = {
  label: string;
  href: string;
  icon: IconName;
  /** 입점 대기 수 빨간 배지 */
  pendingBadge?: boolean;
};

export const adminMenu: AdminMenuItem[] = [
  { label: "대시보드 홈", href: "/admin", icon: "grid" },
  { label: "입점 심사 관리", href: "/admin/shops", icon: "store", pendingBadge: true },
  { label: "회원 및 권한 관리", href: "/admin/members", icon: "user" },
  { label: "라이브 방송 모니터링", href: "/admin/lives", icon: "broadcast" },
  { label: "주문 및 정산 감사", href: "/admin/settlements", icon: "wallet" },
  { label: "카테고리 관리", href: "/admin/categories", icon: "archive" },
  { label: "쿠폰 현황", href: "/admin/coupons", icon: "ticket" },
  { label: "알림 템플릿", href: "/admin/notifications", icon: "bell" },
];

export const adminLinks = {
  home: "/admin",
  shops: "/admin/shops",
  shopDetail: (applicationId: string) => `/admin/shops/${applicationId}`,
  /** 헤더 통합 검색 → 회원 관리 검색 (통합 검색 API 가 생기면 바꾼다) */
  search: "/admin/members",
} as const;
