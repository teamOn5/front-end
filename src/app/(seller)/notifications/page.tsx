import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { StudioHubShell } from "@/components/seller/hub/StudioHubShell";
import { MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { NotificationBoard } from "@/components/user/mypage/notification/NotificationBoard";
import { loginRequiredHref } from "@/config/auth/loginRequired";
import { sellerLinks } from "@/config/seller/navigation";
import { readUserViewer } from "@/lib/user/userViewer";

export const metadata: Metadata = {
  title: "판매자 알림 | LIVE PICK",
};

/** /notifications — 판매자 헤더 🔔. 판매자 전용 API 가 없어 로그인 계정의 알림을 보여 준다 */
export default function SellerNotificationsPage({ searchParams }: PageProps<"/notifications">) {
  return (
    <StudioHubShell>
      <Suspense fallback={<MypageSkeleton />}>
        <NotificationsContent searchParams={searchParams} />
      </Suspense>
    </StudioHubShell>
  );
}

async function NotificationsContent({
  searchParams,
}: Pick<PageProps<"/notifications">, "searchParams">) {
  const viewer = await readUserViewer();
  if (!viewer) redirect(loginRequiredHref(sellerLinks.notifications, { seller: true }));
  return (
    <NotificationBoard
      viewer={viewer}
      searchParams={await searchParams}
      basePath={sellerLinks.notifications}
      crumbs={[{ label: "내 쇼핑몰 관리", href: sellerLinks.studioHome }, { label: "알림" }]}
      description="로그인한 계정으로 받은 주문·라이브·문의 알림을 확인하세요. 알림은 최대 30일간 보관됩니다."
    />
  );
}
