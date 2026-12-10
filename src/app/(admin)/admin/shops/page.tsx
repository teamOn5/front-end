import { connection } from "next/server";
import { Suspense } from "react";

import {
  AdminLoadError,
  AdminPage,
  AdminPageTitle,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { AdminHelpButtons } from "@/components/admin/shops/AdminHelpButtons";
import { AdminKpiCards } from "@/components/admin/shops/AdminKpiCards";
import { ShopReviewQueue } from "@/components/admin/shops/ShopReviewQueue";
import { adminConsoleService } from "@/service/admin/console";
import { shopReviewService } from "@/service/admin/review";

export const metadata = { title: "입점 심사 관리 | LIVE PICK ADMIN" };

/** 입점 심사 관리 목록 (디자인: 관리자 페이지 — 쇼핑몰 입점 관리) */
export default function Page() {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="관리자 페이지"
          description="쇼핑몰의 입점을 관리합니다."
          actions={<AdminHelpButtons />}
        />
        <Suspense fallback={<AdminSkeleton />}>
          <ShopsContent />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function ShopsContent() {
  await connection();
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
