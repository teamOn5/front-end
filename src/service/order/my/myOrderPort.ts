import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 마이페이지 대시보드 "진행중 주문" 카드 */
export type MyOrderSummary = {
  /** 결제 완료(PAID) 후 아직 끝나지 않은 주문 수 */
  inProgressCount: number;
  /** 배송 준비 중(READY_FOR_SHIPPING) */
  preparingCount: number;
  /** 배송 중(IN_DELIVERY) */
  inDeliveryCount: number;
  /** 배송 완료(DELIVERED) — 구매 확정 전 */
  deliveredCount: number;
};

export interface MyOrderPort {
  /** order-service GET /api/v1/orders?status=PAID 로 센다 (완료) */
  getSummary(viewer: UserViewer): Promise<ApiResponse<MyOrderSummary>>;
}
