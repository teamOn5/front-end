"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import {
  deleteNotificationAction,
  getRecentNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/actions/user/notificationActions";
import { LoginRequiredDialog } from "@/components/shared/feedback/LoginRequiredDialog";
import { Dot } from "@/components/shared/ui/Dot";
import { Icon } from "@/components/shared/ui/Icon";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { userHeaderLinks } from "@/config/user/navigation";
import { cn } from "@/lib/cn";
import {
  internalLink,
  inTab,
  NOTIFICATION_PANEL_TABS,
  NOTIFICATION_TONE,
  notificationLook,
  notificationTimeLabel,
  payloadText,
} from "@/lib/user/notificationDisplay";
import type { MyNotification } from "@/service/notification/my/myNotificationPort";

type Loaded = { items: MyNotification[]; unreadCount: number; now: number };

/** 🔔 누르면 최근 알림 창이 열린다. 안 읽은 알림이 있으면 초록 점 */
export function NotificationButton({ unreadCount }: { unreadCount: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [tabKey, setTabKey] = useState(NOTIFICATION_PANEL_TABS[0].key);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const [pending, startTransition] = useTransition();
  const busy = useRef(false);

  const load = () => {
    setError(null);
    startTransition(async () => {
      const done = await getRecentNotificationsAction();
      if (!done.ok) {
        // 로그인이 풀렸으면(로그아웃 · 토큰 만료) 에러 대신 "로그인이 필요합니다" 창
        if ("loginRequired" in done) {
          setOpen(false);
          setLoginRequired(true);
          router.refresh();
          return;
        }
        setError(done.message);
        return;
      }
      setLoaded({
        items: done.data.notifications,
        unreadCount: done.data.unreadCount,
        now: Date.now(),
      });
      // 새 알림이 왔으면 헤더·화면도 같이 갱신한다
      if (done.data.unreadCount !== unreadCount) router.refresh();
    });
  };

  const toggle = () => {
    if (!open) load();
    setOpen(!open);
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const markAll = () => {
    startTransition(async () => {
      const done = await markAllNotificationsReadAction();
      if (!done.ok) {
        setError(done.message);
        return;
      }
      setLoaded((prev) =>
        prev
          ? {
              ...prev,
              unreadCount: 0,
              items: prev.items.map((item) => ({ ...item, isRead: true })),
            }
          : prev
      );
    });
  };

  const openItem = (item: MyNotification) => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    startTransition(async () => {
      const done = item.isRead ? null : await markNotificationReadAction(item.notificationId);
      busy.current = false;
      if (done && !done.ok) {
        setError(done.message);
        return;
      }
      setOpen(false);
      const link = internalLink(item);
      if (link) router.push(link);
    });
  };

  const removeItem = (item: MyNotification) => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    startTransition(async () => {
      const done = await deleteNotificationAction(item.notificationId);
      busy.current = false;
      if (!done.ok) {
        setError(done.message);
        return;
      }
      // 목록과 안 읽은 수는 서버 값을 다시 받는다
      load();
    });
  };

  const items = loaded?.items ?? [];
  // 닫혀 있을 때는 화면과 함께 새로 받은 값을 쓴다
  const unread = open && loaded ? loaded.unreadCount : unreadCount;
  const tab =
    NOTIFICATION_PANEL_TABS.find((item) => item.key === tabKey) ?? NOTIFICATION_PANEL_TABS[0];
  const visible = items.filter((item) => inTab(tab, item));

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread > 0 ? `알림 ${unread}개 안 읽음` : "알림"}
        className="relative flex size-10 items-center justify-center rounded-full border border-line-soft bg-page text-primary transition-colors hover:bg-tertiary"
      >
        <Icon name="bell" size={19} />
        {unread > 0 && <Dot />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="알림"
          className="fixed inset-x-3 top-[calc(var(--header-h)+8px)] z-50 flex max-h-[min(640px,calc(100dvh-var(--header-h)-24px))] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgba(19,56,38,0.45)] ring-1 ring-line-soft sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-[420px]"
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line-soft px-4 py-4 sm:px-5">
            <p className="flex items-baseline gap-2">
              <span className="text-base font-semibold text-neutral">알림</span>
              <span className="text-xs font-semibold text-danger">안읽음 {unread}건</span>
              <span className="text-xs text-neutral-500">/ 전체 {items.length}건</span>
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={markAll}
                disabled={pending || unread === 0}
                className="rounded-md px-2 py-1 text-xs font-medium text-secondary hover:bg-surface disabled:text-neutral-300"
              >
                모두 읽음
              </button>
              <Link
                href={mypageRoutes.notificationSettings}
                onClick={() => setOpen(false)}
                aria-label="알림 환경설정"
                className="flex size-8 items-center justify-center rounded-md text-neutral-700 hover:bg-surface"
              >
                <MypageIcon name="settings" size={17} />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="알림 창 닫기"
                className="flex size-8 items-center justify-center rounded-md text-neutral-700 hover:bg-surface"
              >
                <MypageIcon name="close" size={17} />
              </button>
            </div>
          </div>

          {/* shrink-0: 창 높이가 모자라도 탭 줄이 눌려 글자가 겹치지 않게 */}
          <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-line-soft px-4 py-2.5 [scrollbar-width:none]">
            {NOTIFICATION_PANEL_TABS.map((item) => {
              const active = item.key === tab.key;
              const count = items.filter((notification) => inTab(item, notification)).length;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTabKey(item.key)}
                  aria-pressed={active}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1.5 text-xs whitespace-nowrap",
                    active
                      ? "bg-primary font-semibold text-white"
                      : "text-neutral-700 hover:bg-surface"
                  )}
                >
                  {item.label} ({count})
                </button>
              );
            })}
          </div>

          <ul className="min-h-40 flex-1 overflow-y-auto">
            {!loaded && !error && (
              <li className="px-5 py-10 text-center text-xs text-neutral-500">
                알림을 불러오는 중…
              </li>
            )}
            {error && <li className="px-5 py-10 text-center text-xs text-danger">{error}</li>}
            {loaded && visible.length === 0 && (
              <li className="px-5 py-10 text-center text-xs text-neutral-500">
                새로운 알림이 없어요.
              </li>
            )}
            {loaded &&
              visible.map((item) => (
                <PanelItem
                  key={item.notificationId}
                  item={item}
                  now={loaded.now}
                  onOpen={openItem}
                  onRemove={removeItem}
                />
              ))}
          </ul>

          <div className="shrink-0 border-t border-line-soft px-4 py-4 sm:px-5">
            <Link
              href={userHeaderLinks.notifications}
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-1 rounded-lg bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-800"
            >
              알림 전체보기 및 상세 내역 관리
              <MypageIcon name="chevronRight" size={15} />
            </Link>
            <p className="mt-2 text-center text-[11px] text-neutral-500">
              알림 내역은 최대 30일간 보관 후 자동 정리됩니다.
            </p>
          </div>
        </div>
      )}

      <LoginRequiredDialog
        open={loginRequired}
        onClose={() => setLoginRequired(false)}
        feature="알림"
        callbackPath={pathname}
      />
    </div>
  );
}

function PanelItem({
  item,
  now,
  onOpen,
  onRemove,
}: {
  item: MyNotification;
  now: number;
  onOpen: (item: MyNotification) => void;
  onRemove: (item: MyNotification) => void;
}) {
  const look = notificationLook(item);
  const tone = NOTIFICATION_TONE[look.tone];
  const highlight = payloadText(item, "highlight");

  return (
    <li className="relative border-b border-line-soft last:border-b-0">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className={cn(
          "flex w-full items-start gap-3 px-5 pt-4 pb-7 text-left transition-colors hover:bg-surface/60",
          !item.isRead && "bg-accent-soft/30"
        )}
      >
        <span
          className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tone.box)}
        >
          <MypageIcon name={look.icon} size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span
              className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide", tone.tag)}
            >
              {look.shortLabel}
            </span>
            <span
              className={cn(
                "flex shrink-0 items-center gap-1 font-mono text-[11px]",
                look.onAir ? "text-danger" : "text-neutral-500"
              )}
            >
              {look.onAir && <span className="size-1.5 animate-pulse rounded-full bg-danger" />}
              {notificationTimeLabel(item.createdAt, now)}
            </span>
          </span>
          <span
            className={cn(
              "mt-1.5 line-clamp-2 block text-[13px] leading-5 break-keep",
              item.isRead ? "text-neutral-700" : "font-semibold text-neutral"
            )}
          >
            {item.title}
          </span>
          {(item.content || highlight) && (
            <span className="mt-1 line-clamp-1 block text-[11px] text-neutral-500">
              {item.content}
              {look.onAir && highlight && (
                <span className="ml-1 font-semibold text-danger">({highlight})</span>
              )}
            </span>
          )}
        </span>
        {!item.isRead && (
          <span className="mt-1 size-2 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        onClick={() => onRemove(item)}
        aria-label={`${item.title} 삭제`}
        className="absolute right-5 bottom-1.5 text-[11px] text-neutral-500 hover:text-danger"
      >
        삭제
      </button>
    </li>
  );
}
