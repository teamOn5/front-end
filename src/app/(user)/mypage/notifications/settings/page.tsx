import type { Metadata } from "next";
import { Suspense } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  Breadcrumbs,
  MypageCard,
  MypageMain,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { NotificationSettingsForm } from "@/components/user/mypage/notification/NotificationSettingsForm";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myNotificationService } from "@/service/notification/my";

export const metadata: Metadata = {
  title: "알림 환경설정 | LIVE PICK",
};

/**
 * 알림 환경설정 (/mypage/notifications/settings)
 * GET·PATCH /api/v1/notification-settings (notification-service)
 */
export default function MypageNotificationSettingsPage() {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const viewer = await requireUserViewer(mypageRoutes.notificationSettings);
  const service = myNotificationService();
  const [setting, channels] = await Promise.all([
    service.getSetting(viewer),
    service.getChannels(viewer),
  ]);

  return (
    <MypageMain>
      <Breadcrumbs
        items={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "알림 내역 관리", href: mypageRoutes.notifications },
          { label: "알림 환경설정" },
        ]}
      />

      <MypageCard className="mt-4 mb-6 flex items-center gap-5 px-6 py-7 sm:px-8">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
          <MypageIcon name="bellRing" size={26} />
        </span>
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight font-light tracking-tight text-neutral sm:text-[32px]">
            알림 환경설정
          </h1>
          <p className="mt-1 text-sm leading-6 break-keep text-neutral-700">
            받고 싶은 알림만 골라 받으세요. 라이브 시작·쿠폰 소식은 앱과 브라우저 푸시로, 주문
            현황은 이메일로도 안내됩니다.
          </p>
        </div>
      </MypageCard>

      {!setting.data && (
        <p className="mb-4 text-sm text-danger">
          {setting.message || "알림 설정을 불러오지 못했어요."}
        </p>
      )}

      <NotificationSettingsForm setting={setting.data} channels={channels.data} />
    </MypageMain>
  );
}
