import type { ApiResponse } from "@/types/response/apiResponse";

export type AdminSettlementStatus = "SCHEDULED" | "HELD" | "PAID" | "FLAGGED";

export const ADMIN_SETTLEMENT_STATUS_LABEL: Record<AdminSettlementStatus, string> = {
  SCHEDULED: "지급 예정",
  HELD: "지급 보류",
  PAID: "지급 완료",
  FLAGGED: "이상 거래 감지",
};

export type AdminSettlement = {
  settlementId: string;
  shopName: string;
  /** 정산 기간 표시 (예: 11월 2주차) */
  period: string;
  orderCount: number;
  grossAmount: number;
  feeAmount: number;
  refundAmount: number;
  netAmount: number;
  status: AdminSettlementStatus;
  /** 이상 거래 설명 */
  flag: string | null;
  payoutDate: string;
};

/**
 * 관리자 주문 및 정산 감사.
 * 정산 API 는 없다 (docs: 정산은 화면만) → Mock 만. 보류·해제는 화면 상태만 바꾼다.
 */
export interface AdminSettlementPort {
  getSettlements(): Promise<ApiResponse<AdminSettlement[]>>;
}
