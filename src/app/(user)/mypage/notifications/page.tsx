import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  buttonClass,
  MypageEmpty,
  MypageMain,
  MypagePageHeader,
  MypagePagination,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { NotificationBulkActions } from "@/components/user/mypage/notification/NotificationBulkActions";
import { NotificationCard } from "@/components/user/mypage/notification/NotificationCard";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import { currentTime } from "@/lib/user/mypageFormat";
import {
  inTab,
  NOTIFICATION_PAGE_TABS,
  notificationTimeLabel,
} from "@/lib/user/notificationDisplay";
import { requireUserViewer, type UserViewer } from "@/lib/user/userViewer";
import { myNotificationService } from "@/service/notification/my";
import type { MyNotification } from "@/service/notification/my/myNotificationPort";

export const metadata: Metadata = {
  title: "알림 관리 | LIVE PICK",
};

const PAGE_SIZE = 5;
/** 백엔드는 커서 방식이라 전체 개수가 없다. 최근 알림을 최대 100건 모아 탭별 개수·페이지를 만든다 */
const FETCH_SIZE = 50;
const FETCH_ROUNDS = 2;

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function hrefOf(tab: string, page: number) {
  const params = new URLSearchParams();
  if (tab !== "all") params.set("tab", tab);
  if (page > 0) params.set("page", String(page + 1));
  const query = params.toString();
  return query ? `${mypageRoutes.notifications}?${query}` : mypageRoutes.notifications;
}

async function loadRecent(viewer: UserViewer) {
  const service = myNotificationService();
  const items: MyNotification[] = [];
  let cursor: string | null = null;
  let unreadCount = 0;
  for (let round = 0; round < FETCH_ROUNDS; round += 1) {
    const response = await service.getNotifications(viewer, { cursor, size: FETCH_SIZE });
    if (!response.data)
      return {
        items,
        unreadCount,
        error: round === 0 ? response.message || "알림을 불러오지 못했어요." : null,
      };
    items.push(...response.data.notifications);
    unreadCount = response.data.unreadCount;
    if (!response.data.hasNext || !response.data.nextCursor) break;
    cursor = response.data.nextCursor;
  }
  return { items, unreadCount, error: null };
}

/**
 * 알림 관리 (/mypage/notifications?tab=&page=)
 * GET /api/v1/notifications (notification-service)
 */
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
  const params = await searchParams;
  const tab =
    NOTIFICATION_PAGE_TABS.find((item) => item.key === one(params.tab)) ??
    NOTIFICATION_PAGE_TABS[0];
  const requested = Number.parseInt(one(params.page) ?? "1", 10);

  const viewer = await requireUserViewer(mypageRoutes.notifications);
  await connection();
  const { items, unreadCount, error } = await loadRecent(viewer);
  const now = currentTime();

  const filtered = items.filter((item) => inTab(tab, item));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(
    Math.max(Number.isFinite(requested) ? requested - 1 : 0, 0),
    totalPages - 1
  );
  const visible = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const from = filtered.length > 0 ? page * PAGE_SIZE + 1 : 0;
  const to = from > 0 ? from + visible.length - 1 : 0;
  const readCount = items.filter((item) => item.isRead).length;

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[{ label: "마이페이지", href: mypageRoutes.home }, { label: "알림 내역" }]}
        title="알림 관리"
        titleBadge={
          unreadCount > 0 ? (
            <span className="rounded-full bg-[#fde8e8] px-2.5 py-1 font-mono text-xs font-semibold text-danger">
              안 읽음 {unreadCount}
            </span>
          ) : null
        }
        description="주문·배송 현황, 구독 쇼핑몰의 라이브 시작, 쿠폰과 혜택 소식을 한곳에서 확인하세요. 알림은 최대 30일간 보관됩니다."
        actions={<NotificationBulkActions unreadCount={unreadCount} readCount={readCount} />}
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav
          aria-label="알림 종류"
          className="flex gap-1 overflow-x-auto rounded-xl bg-white p-1.5 shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)]"
        >
          {NOTIFICATION_PAGE_TABS.map((item) => {
            const active = item.key === tab.key;
            const count = items.filter((notification) => inTab(item, notification)).length;
            return (
              <Link
                key={item.key}
                href={hrefOf(item.key, 0)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] whitespace-nowrap",
                  active
                    ? "bg-primary font-semibold text-white"
                    : "text-neutral-700 hover:bg-surface"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "rounded px-1.5 font-mono text-[11px]",
                    active ? "bg-white/15" : "bg-surface text-neutral-700"
                  )}
                >
                  {count}
                </span>
              </Link>
            );
          })}
        </nav>
        <Link
          href={mypageRoutes.notificationSettings}
          className={cn(buttonClass.primary, "shrink-0 self-start lg:self-auto")}
        >
          <MypageIcon name="settings" size={16} />
          알림 환경설정
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}

      <div className="mt-6 flex flex-col gap-3">
        {!error && visible.length === 0 && <MypageEmpty>새로운 알림이 없어요.</MypageEmpty>}
        {visible.map((notification) => (
          <NotificationCard
            key={notification.notificationId}
            notification={notification}
            timeLabel={notificationTimeLabel(notification.createdAt, now)}
          />
        ))}
      </div>

      {filtered.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] tracking-wide text-neutral-500 uppercase">
            Showing: {from}-{to} of {filtered.length} notifications • Page {page + 1} of{" "}
            {totalPages}
          </p>
          <MypagePagination
            page={page}
            totalPages={totalPages}
            hrefFor={(target) => hrefOf(tab.key, target)}
          />
        </div>
      )}
    </MypageMain>
  );
}
