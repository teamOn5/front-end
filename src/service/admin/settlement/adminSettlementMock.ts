import { mockOk } from "@/service/mockOk";

import type { AdminSettlement, AdminSettlementPort } from "./adminSettlementPort";

type Row = [
  shopName: string,
  orderCount: number,
  gross: number,
  refund: number,
  status: AdminSettlement["status"],
  flag: string | null,
];

/** (임시) 정산 가짜 데이터. 수수료는 판매액의 8% */
const ROWS: Row[] = [
  ["스튜디오 플로우", 1284, 48_210_000, 1_230_000, "SCHEDULED", null],
  ["온더테이블", 2210, 61_880_000, 890_000, "SCHEDULED", null],
  ["아웃도어 베이스캠프", 312, 18_430_000, 6_120_000, "FLAGGED", "환불 비율 33% (평균 4%)"],
  ["루미에르 뷰티랩", 902, 27_640_000, 410_000, "SCHEDULED", null],
  ["더 블루 오디오", 455, 39_120_000, 0, "PAID", null],
  ["젠틀맨 테일러", 318, 22_870_000, 3_440_000, "HELD", "판매자 이용 정지 중"],
  ["하루견과", 1870, 15_520_000, 120_000, "PAID", null],
  ["펫앤조이", 77, 9_840_000, 0, "FLAGGED", "동일 카드 반복 결제 14건"],
  ["클린하우스 생활", 640, 11_260_000, 210_000, "SCHEDULED", null],
  ["프레시 주스바", 1420, 8_930_000, 60_000, "PAID", null],
  ["브릭앤우드 가구", 96, 31_400_000, 1_900_000, "FLAGGED", "고액 주문 직후 취소 반복"],
  ["에코 플랜테리어", 388, 6_710_000, 95_000, "SCHEDULED", null],
];

export const adminSettlementMock: AdminSettlementPort = {
  async getSettlements() {
    const rows: AdminSettlement[] = ROWS.map(
      ([shopName, orderCount, gross, refund, status, flag], index) => {
        const fee = Math.round((gross - refund) * 0.08);
        return {
          settlementId: `STL-W2-${String(3012 + index * 7)}`,
          shopName,
          period: "11월 2주차",
          orderCount,
          grossAmount: gross,
          feeAmount: fee,
          refundAmount: refund,
          netAmount: gross - refund - fee,
          status,
          flag,
          payoutDate: status === "PAID" ? "지급일 11.20" : "지급 예정 11.27",
        };
      }
    );
    return mockOk(rows);
  },
};
