import type { ShopRole } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 직원 초대코드 & 권한 관리 (오너 전용)
 * API 명세 (아직 shop-service 에 없음 → 가짜 데이터. 생기면 index.ts 의 SHOP_MEMBER_API_READY 만 true 로)
 * - SHOP-22 GET    /api/v1/seller/shop/{shop_uuid}/members
 * - SHOP-23 GET    /api/v1/seller/shop/{shop_uuid}/invitation-code
 * - SHOP-24 POST   /api/v1/seller/shop/{shop_uuid}/invitation-code/reset
 * - SHOP-25 DELETE /api/v1/seller/shop/{shop_uuid}/members/{user_uuid}
 * 응답 필드 이름은 shop-service ShopAdmin 엔티티(admin_name, admin_email, admin_role, admin_status)에 맞춰 두었다.
 */

/** shop_admin.admin_status */
export type ShopAdminStatus = "PENDING" | "ACTIVE" | "REJECTED" | "SUSPENDED";

export type ShopMember = {
  userUuid: string;
  adminName: string;
  adminEmail: string | null;
  adminRole: ShopRole;
  adminStatus: ShopAdminStatus;
  /** 참여(승인)일 */
  approvedAt: string | null;
};

export type ShopInvitationCode = {
  invitationCode: string;
  /** 코드로 들어온 사람이 받는 역할 (항상 STAFF) */
  defaultRole: "STAFF";
  updatedAt: string;
};

export type ShopMemberRequest = {
  shopUuid: string;
  accessToken: string | null;
};

export interface ShopMemberPort {
  getMembers(request: ShopMemberRequest): Promise<ApiResponse<ShopMember[]>>;
  getInvitationCode(request: ShopMemberRequest): Promise<ApiResponse<ShopInvitationCode>>;
  resetInvitationCode(request: ShopMemberRequest): Promise<ApiResponse<ShopInvitationCode>>;
  removeMember(request: ShopMemberRequest, userUuid: string): Promise<ApiResponse<null>>;
}
