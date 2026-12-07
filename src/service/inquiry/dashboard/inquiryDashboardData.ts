import type { PendingInquiries } from "./inquiryDashboardPort";

function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

export function mockPendingInquiries(): PendingInquiries {
  return {
    pendingCount: 3,
    averageResponseMinutes: 18,
    satisfactionRate: 98.4,
    items: [
      {
        inquiryId: "inq-301",
        customerName: "최*윤",
        content: "울 캐시미어 싱글 코트 차콜 L 사이즈 언제 재입고 되나요?",
        createdAt: minutesAgo(14),
      },
      {
        inquiryId: "inq-302",
        customerName: "정*우",
        content: "어제 라이브 방송 중 주문했는데 배송지 변경 요청드립니다",
        createdAt: minutesAgo(32),
      },
      {
        inquiryId: "inq-303",
        customerName: "한*민",
        content: "와이드 테일러드 슬랙스 기장 수선 서비스 문의",
        createdAt: minutesAgo(48),
      },
    ],
  };
}
