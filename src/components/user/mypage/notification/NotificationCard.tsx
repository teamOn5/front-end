"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import {
  deleteNotificationAction,
  markNotificationReadAction,
} from "@/actions/user/notificationActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { cn } from "@/lib/cn";
import {
  internalLink,
  NOTIFICATION_TONE,
  notificationLook,
  payloadText,
} from "@/lib/user/notificationDisplay";
import type { MyNotification } from "@/service/notification/my/myNotificationPort";

/** 알림 관리 화면의 알림 한 장. 누르면 읽음 처리 후 연결된 화면으로 간다 */
export function NotificationCard({
  notification,
  timeLabel,
}: {
  notification: MyNotification;
  timeLabel: string;
}) {
  const router = useRouter();
  const [readHere, setRead] = useState(false);
  // "모두 읽음" 뒤 새로 받은 값도 바로 반영한다
  const read = notification.isRead || readHere;
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const busy = useRef(false);
  const look = notificationLook(notification);
  const tone = NOTIFICATION_TONE[look.tone];
  const quote = payloadText(notification, "quote");
  const link = internalLink(notification);

  const run = (task: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    startTransition(async () => {
      await task();
      busy.current = false;
    });
  };

  const open = () =>
    run(async () => {
      if (!read) {
        const done = await markNotificationReadAction(notification.notificationId);
        if (done.ok) setRead(true);
        else setError(done.message);
      }
      if (link) router.push(link);
    });

  const remove = () =>
    run(async () => {
      const done = await deleteNotificationAction(notification.notificationId);
      if (!done.ok) setError(done.message);
    });

  return (
    <article
      className={cn(
        "relative rounded-2xl bg-white shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)] transition-colors",
        !read && "ring-1 ring-secondary-200",
        pending && "opacity-70"
      )}
    >
      <button
        type="button"
        onClick={open}
        disabled={pending}
        aria-label={`${read ? "" : "안 읽음, "}${notification.title}`}
        className="flex w-full items-start gap-4 px-5 pt-5 pb-9 text-left sm:px-6"
      >
        <span className="flex w-2 shrink-0 justify-center pt-4">
          {!read && <span className="size-2 rounded-full bg-secondary" aria-hidden="true" />}
        </span>
        <span
          className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tone.box)}
        >
          <MypageIcon name={look.icon} size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold",
                tone.tag
              )}
            >
              {look.onAir && <span className="size-1.5 animate-pulse rounded-full bg-danger" />}
              {look.label}
            </span>
            <span className="font-mono text-xs text-neutral-500">{timeLabel}</span>
          </span>
          <span
            className={cn(
              "mt-2 block text-[15px] leading-6 break-keep",
              read ? "text-neutral-700" : "font-semibold text-neutral"
            )}
          >
            {notification.title}
          </span>
          {notification.content && (
            <span className="mt-1 block text-xs leading-5 break-keep text-neutral-500">
              {notification.content}
            </span>
          )}
          {quote && (
            <span className="mt-3 block rounded-lg border-l-2 border-line bg-surface px-4 py-3 text-xs leading-5 break-keep text-neutral-700">
              “{quote}”
            </span>
          )}
        </span>
      </button>
      <div className="absolute right-5 bottom-3 flex items-center gap-3 sm:right-6">
        {error && (
          <span role="alert" className="text-xs text-danger">
            {error}
          </span>
        )}
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          aria-label={`${notification.title} 삭제`}
          className="text-xs text-neutral-500 hover:text-danger disabled:opacity-50"
        >
          삭제
        </button>
      </div>
    </article>
  );
}
