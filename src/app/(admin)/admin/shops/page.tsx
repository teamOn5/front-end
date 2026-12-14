import { connection } from "next/server";
import { Suspense } from "react";

import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import { ActiveShops } from "@/components/admin/shops/ActiveShops";
import {
  AdminLoadError,
  AdminPage,
  AdminPageTitle,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { AdminHelpButtons } from "@/components/admin/shops/AdminHelpButtons";
import { AdminKpiCards } from "@/components/admin/shops/AdminKpiCards";
import { ShopReviewQueue } from "@/components/admin/shops/ShopReviewQueue";
import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { adminConsoleService } from "@/service/admin/console";
import { shopReviewService } from "@/service/admin/review";

/** 입점 심사 관리 목록 (디자인: 관리자 페이지 — 쇼핑몰 입점 관리) */
export default function Page() {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="입점 심사 관리"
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
      {apiMode() === "api" && (
        <AdminApiNotice>
          {API_FALLBACK
            ? "입점 신청 · 승인 API 가 아직 없어 심사 목록은 임시 데이터예요."
            : "입점 신청 · 승인 API 가 아직 게이트웨이에 없어 심사 목록은 0 건이에요."}
        </AdminApiNotice>
      )}
      {kpi.data && <AdminKpiCards kpi={kpi.data} />}
      <ShopReviewQueue
        applications={queue.data.applications}
        processedToday={queue.data.processedToday}
      />
      {apiMode() === "api" && <ActiveShops />}
    </div>
  );
}
