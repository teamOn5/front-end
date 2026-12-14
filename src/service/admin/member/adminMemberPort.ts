import type { ApiResponse } from "@/types/response/apiResponse";

export type AdminMemberType = "USER" | "SELLER";
export type AdminMemberStatus = "ACTIVE" | "SUSPENDED" | "DORMANT";

export const ADMIN_MEMBER_TYPE_LABEL: Record<AdminMemberType, string> = {
  USER: "구매자",
  SELLER: "판매자",
};

export const ADMIN_MEMBER_STATUS_LABEL: Record<AdminMemberStatus, string> = {
  ACTIVE: "정상",
  SUSPENDED: "이용 정지",
  DORMANT: "휴면",
};

/** 정지 사유 (화면 선택지) */
export const SUSPEND_REASONS = [
  "반복적인 허위 신고",
  "욕설·비방 등 채팅 운영정책 위반",
  "허위·과장 광고 (판매자)",
  "주문 미발송·환불 지연 (판매자)",
  "결제 사기 의심 거래",
  "기타 (메모에 작성)",
] as const;

/** 정지 기간 (일). 0 = 영구 */
export const SUSPEND_PERIODS = [3, 7, 30, 0] as const;

export type AdminMember = {
  memberId: string;
  type: AdminMemberType;
  name: string;
  loginId: string;
  email: string;
  /** 판매자면 운영 중인 쇼핑몰 */
  shopName: string | null;
  joinedAt: string;
  lastLoginAt: string;
  status: AdminMemberStatus;
  /** 받은 신고 수 */
  reportCount: number;
  /** 구매자는 주문 수, 판매자는 판매 주문 수 */
  orderCount: number;
  suspension: { reason: string; until: string | null } | null;
};

/**
 * 관리자 회원 및 권한 관리.
 * 관리자 회원 API 는 아직 없다 (경로 미정) → Mock 만. 정지·해제는 화면 상태만 바꾼다.
 */
export interface AdminMemberPort {
  getMembers(): Promise<ApiResponse<AdminMember[]>>;
}
