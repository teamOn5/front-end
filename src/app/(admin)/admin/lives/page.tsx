import { connection } from "next/server";
import { Suspense } from "react";

import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import { AdminPage, AdminPageTitle, AdminSkeleton } from "@/components/admin/common/adminUi";
import { LiveMonitoring } from "@/components/admin/lives/LiveMonitoring";
import { currentTime } from "@/lib/admin/adminFormat";
import { adminLiveService } from "@/service/admin/live";

export const metadata = { title: "라이브 방송 모니터링 | LIVE PICK ADMIN" };

/** 라이브 방송 모니터링 (디자인 없음: 팀 화면 톤) */
export default function Page({ searchParams }: PageProps<"/admin/lives">) {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="라이브 방송 모니터링"
          description="송출 중인 라이브와 신고를 확인하고, 운영정책 위반 방송을 경고하거나 강제 종료합니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <LivesContent searchParams={searchParams} />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function LivesContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/lives">["searchParams"];
}) {
  const { page } = await searchParams;
  await connection();
  const index = Math.max(0, (Number(page) || 1) - 1);
  const response = await adminLiveService().getMonitor(index);
  const monitor = response.data ?? {
    streams: [],
    reports: [],
    bandwidthGbps: null,
    serverAvailability: null,
    moderation: false,
  };
  // 쪽이 바뀌면 목록 상태를 새로 시작한다
  return (
    <div className="flex flex-col gap-5">
      {!response.data && (
        <AdminApiNotice>라이브 서버가 응답하지 않아 0 건으로 보여요.</AdminApiNotice>
      )}
      <LiveMonitoring key={index} monitor={monitor} now={currentTime()} />
    </div>
  );
}
