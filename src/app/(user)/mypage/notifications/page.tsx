import type { Metadata } from "next";
import { Suspense } from "react";

import { MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { NotificationBoard } from "@/components/user/mypage/notification/NotificationBoard";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";

export const metadata: Metadata = {
  title: "알림 관리 | LIVE PICK",
};

/** 알림 관리 (/mypage/notifications?tab=&page=) */
export default function MypageNotificationsPage({
  searchParams,
}: PageProps<"/mypage/notifications">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <NotificationsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NotificationsContent({
  searchParams,
}: Pick<PageProps<"/mypage/notifications">, "searchParams">) {
  const viewer = await requireUserViewer(mypageRoutes.notifications);
  return (
    <NotificationBoard
      viewer={viewer}
      searchParams={await searchParams}
      basePath={mypageRoutes.notifications}
      crumbs={[{ label: "마이페이지", href: mypageRoutes.home }, { label: "알림 내역" }]}
      description="주문·배송 현황, 구독 쇼핑몰의 라이브 시작, 쿠폰과 혜택 소식을 한곳에서 확인하세요. 알림은 최대 30일간 보관됩니다."
    />
  );
}
