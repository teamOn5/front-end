import type { ApiResponse } from "@/types/response/apiResponse";

/** 쇼핑몰 안에서의 내 역할 (shop-service sellerRole) */
export type ShopRole = "OWNER" | "STAFF";

/** 쇼핑몰 상태 (shop-service ShopStatus) */
export type ShopStatus = "PENDING" | "ACTIVE" | "INACTIVE" | "SUSPENDED";

/** 쇼핑몰 정책 (한 사람 기준 / 한 쇼핑몰 기준) */
export const SHOP_LIMITS = {
  /** 오너로 운영할 수 있는 쇼핑몰 */
  maxOwnedShops: 3,
  /** 직원으로 참여할 수 있는 쇼핑몰 */
  maxStaffShops: 3,
  /** 쇼핑몰 한 곳의 구성원 (오너 1 + 직원 4) */
  maxMembers: 5,
} as const;

export type MyShop = {
  shopUuid: string;
  name: string;
  role: ShopRole;
  /** 직원일 때 직원 번호 (헤더 "Staff ID #2048") */
  staffNo: number | null;
  /** 지금 방송 중인 라이브가 있는지 (사이드바 LIVE 배지). 진짜는 LIVE-33 상태별 개수로 판단 */
  onAir: boolean;
  /** 쇼핑몰 주소 뒷부분 (livepick.kr/shop/{shopUrl}) */
  shopUrl: string;
  /** 로고 이미지 URL (없으면 null) */
  logoUrl: string | null;
  shopStatus: ShopStatus;
  /** 구성원 수 (오너 포함) */
  memberCount: number;
  /** 직원으로 참여한 날 (오너면 null) */
  joinedAt: string | null;
};

/** shop-service. 판매자가 속한 쇼핑몰 목록 (오너 최대 3 + 직원 최대 3) */
export interface ShopPort {
  /** accessToken: 진짜 API 는 로그인 토큰으로 "나"를 안다 (가짜는 accountUuid) */
  getMyShops(accountUuid: string, accessToken?: string | null): Promise<ApiResponse<MyShop[]>>;
}

/** 사용자 화면에 보이는 쇼핑몰인지 (shop-service ShopStatus.VISIBLE_TO_USER: 영업·휴업) */
export function isVisibleToUser(shopStatus: ShopStatus) {
  return shopStatus === "ACTIVE" || shopStatus === "INACTIVE";
}

/** 스튜디오(관리 화면)에 들어갈 수 있는 쇼핑몰인지. 운영 정지면 목록에만 보이고 이동은 막는다 */
export function canEnterStudio(shop: Pick<MyShop, "shopStatus">) {
  return shop.shopStatus !== "SUSPENDED";
}
