import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { AddressSummary } from "@/components/user/mypage/address/AddressList";
import {
  DashboardProfile,
  DashboardStats,
  type DashboardStat,
} from "@/components/user/mypage/dashboard/DashboardProfile";
import { RecentViews } from "@/components/user/mypage/dashboard/RecentViews";
import { SubscriptionFeed } from "@/components/user/mypage/dashboard/SubscriptionFeed";
import { MypageEmpty, MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { daysUntil, currentTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myCouponService } from "@/service/coupon/my";
import { myNotificationService } from "@/service/notification/my";
import { myOrderService } from "@/service/order/my";
import { addressService } from "@/service/profile/address";
import { meProfileService } from "@/service/profile/me";
import { mySubscriptionService } from "@/service/shop/mySubscription";

export const metadata: Metadata = {
  title: "마이페이지 | LIVE PICK",
};

/**
 * 마이페이지 대시보드 (/mypage)
 * - 프로필(user-service), 쿠폰(coupon-service), 주문(order-service), 알림(notification-service) 은 진짜 API 연결 준비됨
 * - 배송지·구독 목록·최근 본 콘텐츠는 백엔드 API 가 없어서 가짜 데이터
 */
export default function MypageDashboardPage() {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const viewer = await requireUserViewer(mypageRoutes.home);
  await connection();

  const [profile, coupons, orders, notifications, addresses, shops, recentViews] =
    await Promise.all([
      meProfileService().getMe(viewer),
      myCouponService().getMyCoupons(viewer, { status: "ISSUED", page: 0, size: 50 }),
      myOrderService().getSummary(viewer),
      myNotificationService().getSummary(viewer),
      addressService().getAddresses(viewer),
      mySubscriptionService().getMySubscriptions(viewer),
      meProfileService().getRecentViews(viewer),
    ]);
  const now = currentTime();

  const couponList = coupons.data?.content ?? [];
  const couponCount = coupons.data?.totalElements ?? 0;
  const soon = couponList.filter((coupon) => {
    const days = daysUntil(coupon.expiresAt, now);
    return days !== null && days >= 0 && days <= 3;
  });
  const soonestDays = soon.length
    ? Math.min(...soon.map((c) => daysUntil(c.expiresAt, now) ?? 0))
    : null;
  const shopList = shops.data ?? [];
  const onAirCount = shopList.filter((shop) => shop.nextLive?.status === "LIVE").length;
  const order = orders.data;
  const unread = notifications.data?.unreadCount ?? 0;

  const stats: DashboardStat[] = [
    {
      label: "보유 쿠폰팩",
      value: couponCount,
      unit: "장",
      icon: "ticket",
      href: mypageRoutes.coupons,
      note:
        soonestDays !== null ? `D-${soonestDays} 임박 ${soon.length}장` : "임박한 쿠폰이 없어요",
      tone: soonestDays !== null ? "danger" : "muted",
    },
    {
      label: "진행중 주문",
      value: order?.inProgressCount ?? 0,
      unit: "건",
      icon: "truck",
      href: mypageRoutes.orders,
      note: order
        ? `배송준비중 ${order.preparingCount} · 배송 완료 ${order.deliveredCount}`
        : "주문 정보를 불러오지 못했어요",
      tone: "muted",
    },
    {
      label: "구독 쇼핑몰",
      value: shopList.length,
      unit: "개",
      icon: "store",
      href: mypageRoutes.subscriptions,
      note: `LIVE 방송중 ${onAirCount}곳`,
      tone: "accent",
    },
    {
      label: "미확인 알림",
      value: unread,
      unit: "건",
      icon: "bell",
      href: mypageRoutes.notifications,
      note: unread > 0 ? "새로운 소식을 확인하세요" : "모든 알림을 확인했어요",
      tone: "muted",
    },
  ];

  return (
    <MypageMain>
      <h1 className="sr-only">마이페이지</h1>
      <div className="flex flex-col gap-6 sm:gap-8">
        {profile.data ? (
          <DashboardProfile profile={profile.data} now={now} />
        ) : (
          <MypageEmpty>{profile.message || "프로필을 불러오지 못했어요."}</MypageEmpty>
        )}
        <DashboardStats stats={stats} />
        <AddressSummary addresses={addresses.data ?? []} />
        <SubscriptionFeed shops={shopList} />
        <RecentViews items={recentViews.data ?? []} now={now} />
      </div>
    </MypageMain>
  );
}
