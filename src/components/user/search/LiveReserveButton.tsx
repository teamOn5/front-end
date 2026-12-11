"use client";

import { useState, useTransition } from "react";

import { toggleLiveReservationAction } from "@/actions/user/mypageActions";
import { LoginRequiredDialog } from "@/components/shared/feedback/LoginRequiredDialog";
import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";
import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * 방송 예정 라이브의 [🔔 라이브 예약하기] / [✓ 라이브 예약 중] (LIVE-27 / LIVE-28)
 * 비회원은 "로그인이 필요합니다" 창, 회원은 예약되면 완료 창 (라이브 목록 카드와 같다)
 */
export function LiveReserveButton({
  liveId,
  title,
  initialReserved,
}: {
  liveId: string;
  title: string;
  initialReserved: boolean;
}) {
  const [reserved, setReserved] = useState(initialReserved);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [loginPath, setLoginPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = () => {
    const reserve = !reserved;
    startTransition(async () => {
      const result = await toggleLiveReservationAction(liveId, reserve);
      if (!result.ok) {
        if (result.message.includes("로그인")) {
          setLoginPath(window.location.pathname + window.location.search);
        } else {
          setError(result.message);
        }
        return;
      }
      setReserved(result.data);
      if (reserve && result.data) setDone(true);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={reserved}
        className={cn(
          "relative z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm transition-colors disabled:opacity-60",
          reserved
            ? "bg-secondary text-white hover:bg-secondary-700"
            : "bg-white/90 text-neutral hover:bg-white"
        )}
      >
        <Icon name={reserved ? "check" : "bell"} size={13} />
        {reserved ? "라이브 예약 중" : "라이브 예약하기"}
        <span className="sr-only">: {title}</span>
      </button>
      <NoticeDialog
        open={done}
        onClose={() => setDone(false)}
        tone="success"
        title="예약이 완료되었습니다"
        message={`'${title}'\n방송이 시작되면 알림으로 알려 드릴게요.`}
      />
      <LoginRequiredDialog
        open={loginPath !== null}
        onClose={() => setLoginPath(null)}
        feature="라이브 예약"
        callbackPath={loginPath ?? "/"}
      />
      <NoticeDialog
        open={error !== null}
        onClose={() => setError(null)}
        tone="error"
        title="예약하지 못했어요"
        message={error ?? ""}
      />
    </>
  );
}
