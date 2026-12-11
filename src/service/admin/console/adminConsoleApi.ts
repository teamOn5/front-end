import { cache } from "react";

import { readSession } from "@/lib/session";
import { gatewayClient } from "@/service/gatewayClient";
import { mockOk } from "@/service/mockOk";
import { profileService } from "@/service/profile";
import { shopApprovalApi } from "@/service/admin/shopApproval/shopApprovalApi";
import { shopListApi } from "@/service/shop/list/shopListApi";

import type { AdminConsolePort, AdminPlatformKpi } from "./adminConsolePort";

/** 헤더와 사이드바가 같이 부르므로 한 요청에 한 번만 읽는다 */
const readName = cache(async (accountUuid: string, accessToken: string) => {
  const response = await profileService().getMyProfile(accountUuid, accessToken);
  return response.data?.name || "관리자";
});

type Total = { totalElements?: number; page?: { totalElements?: number } };

/** 서비스를 한 번 불러 응답 여부 · 걸린 시간 · 전체 건수를 잰다 */
async function probe(
  name: string,
  call: () => Promise<{ status: number; data: unknown }>,
  count: (data: Total) => number | undefined = (data) => data.totalElements
) {
  const started = Date.now();
  const response = await call();
  const up = response.status >= 200 && response.status < 300;
  return {
    name,
    status: up ? ("UP" as const) : ("WARN" as const),
    latencyMs: Date.now() - started,
    total: (response.data ? count(response.data as Total) : 0) ?? 0,
  };
}

const readMetrics = cache(async () => {
  const accessToken = (await readSession())?.accessToken || null;
  const get = (path: string, params: Record<string, string | number>) => () =>
    gatewayClient.get<unknown>(path, {
      params,
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
      timeout: 5000,
    });
  const [shop, live, coupon, product, category, notification] = await Promise.all([
    probe("쇼핑몰", () => shopListApi.getShops({ page: 0, size: 1, accessToken })),
    probe(
      "라이브",
      get("/api/v1/lives", { status: "LIVE", page: 0, size: 1 }),
      (data) => data.page?.totalElements
    ),
    probe("쿠폰", get("/api/v1/admin/coupons", { status: "ISSUING", page: 0, size: 1 })),
    probe("상품", get("/api/v1/products", { page: 0, size: 1 })),
    probe("카테고리", get("/api/v1/categories", {})),
    probe("알림", get("/api/v1/notifications", { page: 0, size: 1 })),
  ]);
  return { shop, live, coupon, services: [shop, product, live, coupon, category, notification] };
});

/** 심사 · 거래액 · 신고 API 는 없어 0 이다 */
async function readKpi(): Promise<AdminPlatformKpi> {
  const { shop, live, services } = await readMetrics();
  const up = services.filter((service) => service.status === "UP").length;
  return {
    totalShops: shop.total,
    activeShops: shop.total,
    pendingShops: 0,
    shopGrowthRate: 0,
    dailyGmv: 0,
    liveContributionRate: 0,
    settlementHoldCount: 0,
    liveStreams: live.total,
    serverAvailability: Math.round((up / services.length) * 100),
    bandwidthGbps: 0,
    egressNormal: null,
    reports: 0,
    avgResolveMinutes: 0,
    blockedStreams: 0,
  };
}

function lastSevenDays() {
  const format = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
  });
  const now = Date.now();
  return Array.from({ length: 7 }, (_, index) => ({
    label: format.format(now - (6 - index) * 86_400_000),
    amount: 0,
  }));
}

/** 승인 대기 쇼핑몰 수. 못 읽으면 0 */
async function readPendingCount() {
  const response = await shopApprovalApi.getShops({ shopStatus: "PENDING", page: 0, size: 1 });
  return response.data?.page.totalElements ?? 0;
}

/** 콘솔 전용 API 는 없다. 각 서비스의 조회 API 로 알 수 있는 값만 채운다 */
export const adminConsoleApi: AdminConsolePort = {
  async getConsole(viewer) {
    const name = viewer ? await readName(viewer.accountUuid, viewer.accessToken) : "관리자";
    return mockOk({
      status: null,
      cpuPercent: null,
      memPercent: null,
      nodeLabel: null,
      unreadAlerts: null,
      operator: { department: name, loginId: "MANAGER", displayName: name, roleLabel: "MANAGER" },
      pendingReviewCount: await readPendingCount(),
    });
  },
  async getPlatformKpi() {
    return mockOk(await readKpi());
  },
  async getDashboardHome() {
    const kpi = await readKpi();
    const { coupon, services } = await readMetrics();
    return mockOk({
      kpi,
      gmvTrend: lastSevenDays(),
      todos: [
        {
          key: "review",
          label: "입점 심사 대기",
          count: await readPendingCount(),
          href: "/admin/shops",
          tone: "danger",
        },
        { key: "report", label: "처리할 신고", count: 0, href: "/admin/lives", tone: "warning" },
        {
          key: "live",
          label: "송출 중 라이브",
          count: kpi.liveStreams,
          href: "/admin/lives",
          tone: "info",
        },
        {
          key: "coupon",
          label: "진행 중 쿠폰",
          count: coupon.total,
          href: "/admin/coupons",
          tone: "info",
        },
      ],
      services: services.map(({ name, status, latencyMs }) => ({ name, status, latencyMs })),
      activities: [],
    });
  },
};
