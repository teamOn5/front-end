import { connection } from "next/server";
import { Suspense } from "react";

import { ActiveShops } from "@/components/admin/shops/ActiveShops";
import {
  AdminLoadError,
  AdminPage,
  AdminPageTitle,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { AdminHelpButtons } from "@/components/admin/shops/AdminHelpButtons";
import { AdminKpiCards } from "@/components/admin/shops/AdminKpiCards";
import { ApiShopReviewList } from "@/components/admin/shops/ApiShopReviewList";
import { ShopReviewQueue } from "@/components/admin/shops/ShopReviewQueue";
import { apiMode } from "@/lib/apiMode";
import { adminConsoleService } from "@/service/admin/console";
import { shopReviewService } from "@/service/admin/review";
import { shopApprovalApi } from "@/service/admin/shopApproval/shopApprovalApi";

export const metadata = { title: "입점 심사 관리 | LIVE PICK ADMIN" };

/** 입점 심사 관리 목록 (디자인: 관리자 페이지 — 쇼핑몰 입점 관리) */
export default function Page({ searchParams }: PageProps<"/admin/shops">) {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="입점 심사 관리"
          description="쇼핑몰의 입점을 관리합니다."
          actions={<AdminHelpButtons />}
        />
        <Suspense fallback={<AdminSkeleton />}>
          <ShopsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function ShopsContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/shops">["searchParams"];
}) {
  await connection();
  if (apiMode() === "api") return <ApiShopsContent searchParams={searchParams} />;
  const [kpi, queue] = await Promise.all([
    adminConsoleService().getPlatformKpi(),
    shopReviewService().getQueue(),
  ]);

  if (!queue.data) {
    return (
      <AdminLoadError
        title="입점 심사 목록을 불러오지 못했어요"
        message={queue.message}
        status={queue.status}
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {kpi.data && <AdminKpiCards kpi={kpi.data} />}
      <ShopReviewQueue
        applications={queue.data.applications}
        processedToday={queue.data.processedToday}
      />
    </div>
  );
}

const FILTERS = ["PENDING", "ACTIVE", "SUSPENDED", "ALL"] as const;

/** 서버 데이터 화면: shop-service 관리자 심사 목록 */
async function ApiShopsContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/shops">["searchParams"];
}) {
  const query = await searchParams;
  const filter = FILTERS.find((item) => item === query.status) ?? "PENDING";
  const page = Math.max(0, Math.trunc(Number(query.page)) || 0);
  const [kpi, shops] = await Promise.all([
    adminConsoleService().getPlatformKpi(),
    shopApprovalApi.getShops({
      shopStatus: filter === "ALL" ? undefined : filter,
      page,
      size: 20,
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      {kpi.data && <AdminKpiCards kpi={kpi.data} />}
      {shops.data ? (
        <ApiShopReviewList shops={shops.data} filter={filter} />
      ) : (
        <AdminLoadError
          title="입점 심사 목록을 불러오지 못했어요"
          message={shops.message}
          status={shops.status}
        />
      )}
      <ActiveShops />
    </div>
  );
}
