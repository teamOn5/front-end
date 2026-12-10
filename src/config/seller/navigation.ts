import type { IconName } from "@/components/shared/ui/Icon";

/**
 * 판매자(STUDIO) 사이드바 메뉴. 주소는 /studio/[shopUuid] 뒤에 붙는다.
 * 디자인에 있는 메뉴 + 디자인 화면은 있지만 메뉴에 없던 숏폼·정산을 넣었다.
 */
export type SellerMenuItem = {
  label: string;
  /** /studio/[shopUuid] 뒤에 붙는 경로. 대시보드는 "" */
  path: string;
  icon: IconName;
  /** 방송 중이면 빨간 LIVE 배지 */
  liveBadge?: boolean;
};

/** 운영 관리 (오너·직원 모두) */
export const sellerOperatingMenu: SellerMenuItem[] = [
  { label: "대시보드 홈", path: "", icon: "grid" },
  { label: "상품 및 재고 관리", path: "/products", icon: "archive" },
  { label: "주문 및 배송 관리", path: "/orders", icon: "truck" },
  { label: "라이브 방송 스튜디오", path: "/lives", icon: "broadcast", liveBadge: true },
  { label: "숏폼 관리", path: "/shorts", icon: "film" },
  { label: "쿠폰 및 프로모션", path: "/coupons", icon: "ticket" },
  { label: "고객 문의 및 리뷰", path: "/inquiries", icon: "messages" },
  { label: "공지사항 관리", path: "/notices", icon: "megaphone" },
  { label: "구독자 관리", path: "/subscribers", icon: "heart" },
];

/** 오너 전용 메뉴 (직원에게는 안 보이고, 주소로 들어와도 막힌다) */
export const sellerOwnerMenu: SellerMenuItem[] = [
  { label: "정산 관리", path: "/settlement", icon: "wallet" },
  { label: "직원 초대코드 & 권한 관리", path: "/staff", icon: "shieldUser" },
  { label: "스토어 정보 수정 & 환경설정", path: "/settings", icon: "sliders" },
];

export function studioHref(shopUuid: string, path = "") {
  return `/studio/${shopUuid}${path}`;
}

/** 헤더·쇼핑몰 선택 메뉴의 이동 주소 */
export const sellerLinks = {
  /** 내 쇼핑몰 목록 + 직원 코드로 쇼핑몰 추가 (👤 버튼) */
  studioHome: "/studio",
  /** 새 쇼핑몰 입점 신청 */
  apply: "/seller/apply",
  notifications: "/notifications",
  /** 유저 쪽 스토어 홈 (내 쇼핑몰 바로가기) */
  storefront: (shopUuid: string) => `/stores/${shopUuid}`,
  search: (shopUuid: string) => studioHref(shopUuid, "/search"),
} as const;
