import type { ApiResponse } from "@/types/response/apiResponse";

/** 헤더·사이드바 (서버 상태, 알림 수, 로그인한 관리자, 입점 대기 수) */
export type AdminConsole = {
  /** 서버 상태·노드·운영 알림은 API 가 없으면 null (화면에서 숨긴다) */
  status: "NORMAL" | "DEGRADED" | null;
  cpuPercent: number | null;
  memPercent: number | null;
  /** 사이드바 맨 위 "CLOUD ACTIVE NODE #04" */
  nodeLabel: string | null;
  unreadAlerts: number | null;
  operator: {
    /** 헤더 프로필 "총괄운영본부" */
    department: string;
    /** mono 글씨 "super_root" */
    loginId: string;
    /** 사이드바 아래 "Master Admin" / "Super Root Role" */
    displayName: string;
    roleLabel: string;
  };
  /** 사이드바 "입점 심사 관리" 빨간 배지 */
  pendingReviewCount: number;
};

/** 입점 심사 화면 위 KPI 카드 4개 */
export type AdminPlatformKpi = {
  totalShops: number;
  activeShops: number;
  pendingShops: number;
  /** 전월 대비 % */
  shopGrowthRate: number;
  dailyGmv: number;
  liveContributionRate: number;
  settlementHoldCount: number;
  liveStreams: number;
  serverAvailability: number;
  bandwidthGbps: number;
  egressNormal: boolean | null;
  reports: number;
  avgResolveMinutes: number;
  blockedStreams: number;
};

/** 대시보드 홈 */
export type AdminDashboardHome = {
  kpi: AdminPlatformKpi;
  /** 최근 7일 일별 거래액 (만원 단위가 아니라 원) */
  gmvTrend: { label: string; amount: number }[];
  /** 처리해야 할 일 */
  todos: {
    key: string;
    label: string;
    count: number;
    href: string;
    tone: "danger" | "warning" | "info";
  }[];
  /** 서버 상태 */
  services: { name: string; status: "UP" | "WARN"; latencyMs: number }[];
  /** 최근 운영 기록 */
  activities: { id: string; at: string; actor: string; text: string }[];
};

/**
 * 관리자 콘솔 공통 데이터.
 * 콘솔·KPI·대시보드 API 는 백엔드에 없다. api 모드는 로그인한 관리자만 보여 주고 나머지는 미지원.
 */
export interface AdminConsolePort {
  getConsole(viewer?: {
    accountUuid: string;
    accessToken: string;
  }): Promise<ApiResponse<AdminConsole>>;
  getPlatformKpi(): Promise<ApiResponse<AdminPlatformKpi>>;
  getDashboardHome(): Promise<ApiResponse<AdminDashboardHome>>;
}
