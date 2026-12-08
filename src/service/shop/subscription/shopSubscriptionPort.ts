import type { ShopViewer } from "@/lib/shop/shopViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어 구독 (로그인 회원만. 비회원은 화면·서버 액션 모두에서 막는다)
 * shop-service UserShopSubscriptionController
 * - USER-SHOP-01 GET    /api/v1/shop/{shopUuid}/subscription  내 구독 여부
 * - USER-SHOP-02 PUT    /api/v1/shop/{shopUuid}/subscription  구독 (이미 구독 중이면 그대로)
 * - USER-SHOP-03 DELETE /api/v1/shop/{shopUuid}/subscription  구독 취소 (구독 중이 아니면 그대로)
 * 사용자 키는 헤더 X-User-UUID (백엔드 주석: 헤더 이름 확정 시 변경)
 */
export type ShopSubscription = {
  shopUuid: string;
  isActive: boolean;
  subscribedAt: string | null;
  unsubscribedAt: string | null;
};

export interface ShopSubscriptionPort {
  getMySubscription(viewer: ShopViewer, shopUuid: string): Promise<ApiResponse<ShopSubscription>>;
  subscribe(viewer: ShopViewer, shopUuid: string): Promise<ApiResponse<ShopSubscription>>;
  unsubscribe(viewer: ShopViewer, shopUuid: string): Promise<ApiResponse<ShopSubscription>>;
}
