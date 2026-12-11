import { connection } from "next/server";
import { Suspense } from "react";

import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import { AdminPage, AdminPageTitle, AdminSkeleton } from "@/components/admin/common/adminUi";
import { NotificationTemplates } from "@/components/admin/notifications/NotificationTemplates";
import { readSession } from "@/lib/session";
import { adminNotificationApi } from "@/service/notification/admin/adminNotificationApi";

export const metadata = { title: "알림 템플릿 | LIVE PICK ADMIN" };

/** 알림 템플릿 관리. notification-service 관리자 API */
export default function Page({ searchParams }: PageProps<"/admin/notifications">) {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="알림 템플릿"
          description="알림 문구를 등록 · 수정하고 테스트로 보냅니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin/notifications">, "searchParams">) {
  const { page } = await searchParams;
  const session = await readSession();
  await connection();
  const response = await adminNotificationApi.getTemplates(
    session?.accessToken ?? null,
    Math.max(0, (Number(page) || 1) - 1)
  );
  return (
    <div className="flex flex-col gap-5">
      {!response.data && (
        <AdminApiNotice>
          {response.status === 405
            ? "켜져 있는 알림 서버가 이전 버전이라 목록을 0 건으로 보여요."
            : `알림 서버가 응답하지 않아 0 건으로 보여요. (${response.status})`}
        </AdminApiNotice>
      )}
      <NotificationTemplates
        list={
          response.data ?? {
            content: [],
            page: 0,
            size: 20,
            totalElements: 0,
            totalPages: 0,
            hasNext: false,
          }
        }
      />
    </div>
  );
}
