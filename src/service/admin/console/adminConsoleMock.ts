import { minutesAgo } from "@/service/admin/mockTime";
import { shopApplicationRows } from "@/service/admin/review/shopReviewData";
import { isWaitingReview } from "@/service/admin/review/shopReviewPort";
import { mockOk } from "@/service/mockOk";

import type { AdminConsolePort, AdminPlatformKpi } from "./adminConsolePort";

/** 입점 대기 수는 입점 심사 가짜 데이터에서 센다 (사이드바·KPI·표가 같은 숫자를 보이게) */
function pendingCount() {
  return shopApplicationRows().filter((row) => isWaitingReview(row.status)).length;
}

function kpi(): AdminPlatformKpi {
  return {
    totalShops: 1428,
    activeShops: 1392,
    pendingShops: pendingCount(),
    shopGrowthRate: 14.2,
    dailyGmv: 284_500_000,
    liveContributionRate: 68.4,
    settlementHoldCount: 0,
    liveStreams: 38,
    serverAvailability: 99.98,
    bandwidthGbps: 184.2,
    egressNormal: true,
    reports: 5,
    avgResolveMinutes: 14,
    blockedStreams: 0,
  };
}

/** (임시) 관리자 API 가 없어 디자인 값으로 채운 가짜 데이터 */
export const adminConsoleMock: AdminConsolePort = {
  async getConsole() {
    return mockOk({
      status: "NORMAL" as const,
      cpuPercent: 18,
      memPercent: 32,
      nodeLabel: "CLOUD ACTIVE NODE #04",
      unreadAlerts: 3,
      operator: {
        department: "총괄운영본부",
        loginId: "super_root",
        displayName: "Master Admin",
        roleLabel: "Super Root Role",
      },
      pendingReviewCount: pendingCount(),
    });
  },

  async getPlatformKpi() {
    return mockOk(kpi());
  },

  async getDashboardHome() {
    const pending = pendingCount();
    return mockOk({
      kpi: kpi(),
      gmvTrend: [
        { label: "월", amount: 231_000_000 },
        { label: "화", amount: 248_400_000 },
        { label: "수", amount: 219_800_000 },
        { label: "목", amount: 262_300_000 },
        { label: "금", amount: 301_700_000 },
        { label: "토", amount: 276_900_000 },
        { label: "일", amount: 284_500_000 },
      ],
      todos: [
        {
          key: "review",
          label: "입점 심사 대기",
          count: pending,
          href: "/admin/shops",
          tone: "danger" as const,
        },
        {
          key: "report",
          label: "라이브 신고 접수",
          count: 5,
          href: "/admin/lives",
          tone: "warning" as const,
        },
        {
          key: "member",
          label: "정지 해제 요청",
          count: 2,
          href: "/admin/members",
          tone: "info" as const,
        },
        {
          key: "settlement",
          label: "정산 이상 거래",
          count: 3,
          href: "/admin/settlements",
          tone: "warning" as const,
        },
      ],
      services: [
        { name: "API Gateway", status: "UP" as const, latencyMs: 24 },
        { name: "Live Streaming (RTMP/HLS)", status: "UP" as const, latencyMs: 41 },
        { name: "Order / Payment", status: "UP" as const, latencyMs: 33 },
        { name: "Notification", status: "WARN" as const, latencyMs: 182 },
      ],
      activities: [
        {
          id: "a1",
          at: minutesAgo(6),
          actor: "super_root",
          text: "(주)모던어패럴코리아 입점 신청서 열람",
        },
        {
          id: "a2",
          at: minutesAgo(18),
          actor: "ops_kim",
          text: "라이브 #L-20931 신고 3건 검토 후 경고 조치",
        },
        {
          id: "a3",
          at: minutesAgo(42),
          actor: "super_root",
          text: "판매자 '젠틀맨 테일러' 정지 해제 요청 보류",
        },
        {
          id: "a4",
          at: minutesAgo(95),
          actor: "finance_lee",
          text: "11월 2주차 정산 지급 예정 목록 확정",
        },
        {
          id: "a5",
          at: minutesAgo(160),
          actor: "ops_kim",
          text: "회원 'user_8812' 7일 이용 정지 (반복 허위 신고)",
        },
      ],
    });
  },
};
