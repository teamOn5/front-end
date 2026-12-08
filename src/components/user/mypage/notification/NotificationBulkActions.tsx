"use client";

import { useState, useTransition } from "react";

import {
  deleteReadNotificationsAction,
  markAllNotificationsReadAction,
} from "@/actions/user/notificationActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { buttonClass } from "@/components/user/mypage/common/mypageUi";

/** 모두 읽음 처리 / 읽은 알림 전체 삭제 */
export function NotificationBulkActions({
  unreadCount,
  readCount,
}: {
  unreadCount: number;
  readCount: number;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const markAll = () => {
    setError(null);
    startTransition(async () => {
      const done = await markAllNotificationsReadAction();
      if (!done.ok) setError(done.message);
    });
  };

  const removeRead = () => {
    if (!window.confirm(`읽은 알림 ${readCount}건을 모두 삭제할까요?`)) return;
    setError(null);
    startTransition(async () => {
      const done = await deleteReadNotificationsAction();
      if (!done.ok) setError(done.message);
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={markAll}
          disabled={pending || unreadCount === 0}
          className={buttonClass.outline}
        >
          <MypageIcon name="check" size={16} />
          모두 읽음 처리
        </button>
        <button
          type="button"
          onClick={removeRead}
          disabled={pending || readCount === 0}
          className={buttonClass.danger}
        >
          <MypageIcon name="trash" size={16} />
          읽은 알림 전체 삭제
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
