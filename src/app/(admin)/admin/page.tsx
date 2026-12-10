import { connection } from "next/server";
import { Suspense } from "react";

import {
  AdminLoadError,
  AdminPage,
  AdminPageTitle,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { AdminDashboardHome } from "@/components/admin/dashboard/AdminDashboardHome";
import { currentTime } from "@/lib/admin/adminFormat";
import { adminConsoleService } from "@/service/admin/console";
import { shopReviewService } from "@/service/admin/review";
import { isWaitingReview } from "@/service/admin/review/shopReviewPort";

export const metadata = { title: "대시보드 홈 | LIVE PICK ADMIN" };

/** 관리자 대시보드 홈 (디자인 없음: 팀 화면 톤으로 구성) */
export default function Page() {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="대시보드 홈"
          description="플랫폼 전체 현황과 처리할 일을 한눈에 확인합니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <DashboardContent />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function DashboardContent() {
  await connection();
  const [dashboard, queue] = await Promise.all([
    adminConsoleService().getDashboardHome(),
    shopReviewService().getQueue(),
  ]);

  if (!dashboard.data) {
    return (
      <AdminLoadError
        title="대시보드를 불러오지 못했어요"
        message={dashboard.message}
        status={dashboard.status}
      />
    );
  }
  const waiting = (queue.data?.applications ?? []).filter((row) => isWaitingReview(row.status));
  return <AdminDashboardHome dashboard={dashboard.data} waiting={waiting} now={currentTime()} />;
}
