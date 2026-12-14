import { API_FALLBACK, readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { adminConsoleApi } from "./adminConsoleApi";
import { adminConsoleMock } from "./adminConsoleMock";
import type { AdminConsolePort } from "./adminConsolePort";

/** (임시) 관리자 API 가 없는 값(거래액 · 심사 · 신고 · 운영 기록)만 가짜로 채운다 */
const withStandIn: AdminConsolePort = {
  getConsole: (viewer) => readsFallback(adminConsoleApi, adminConsoleMock).getConsole(viewer),
  async getPlatformKpi() {
    const [real, fake] = await Promise.all([
      adminConsoleApi.getPlatformKpi(),
      adminConsoleMock.getPlatformKpi(),
    ]);
    if (!real.data || !fake.data) return fake;
    const { totalShops, activeShops, liveStreams, serverAvailability } = real.data;
    return {
      ...real,
      data: {
        ...fake.data,
        // 쇼핑몰 목록이 실패하면 0 이 되므로 그때는 가짜 값을 둔다
        ...(totalShops > 0 ? { totalShops, activeShops } : {}),
        liveStreams,
        serverAvailability,
      },
    };
  },
  async getDashboardHome(...args) {
    const [real, fake, kpi] = await Promise.all([
      adminConsoleApi.getDashboardHome(...args),
      adminConsoleMock.getDashboardHome(...args),
      withStandIn.getPlatformKpi(),
    ]);
    if (!real.data || !fake.data || !kpi.data) return fake;
    const realCounts = real.data.todos.filter(({ key }) => key === "live" || key === "coupon");
    return {
      ...real,
      data: {
        ...fake.data,
        kpi: kpi.data,
        services: real.data.services,
        todos: [...fake.data.todos.slice(0, 2), ...realCounts],
      },
    };
  },
};

export function adminConsoleService(): AdminConsolePort {
  if (apiMode() !== "api") return adminConsoleMock;
  return API_FALLBACK ? withStandIn : adminConsoleApi;
}
