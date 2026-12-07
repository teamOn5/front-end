"use client";

import { useState } from "react";

import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * 방송 예정 라이브의 [🔔 라이브 예약하기] / [✓ 라이브 예약 중]
 * (임시) 지금은 화면에서만 바뀐다. 나중에 POST /api/v1/lives/{liveId}/reservations 를 부른다.
 */
export function LiveReserveButton({
  liveId,
  title,
  initialReserved,
}: {
  /** 나중에 예약 API 를 부를 때 쓴다 */
  liveId: string;
  title: string;
  initialReserved: boolean;
}) {
  const [reserved, setReserved] = useState(initialReserved);

  return (
    <button
      type="button"
      data-live-id={liveId}
      onClick={() => setReserved((value) => !value)}
      aria-pressed={reserved}
      className={cn(
        "relative z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm transition-colors",
        reserved
          ? "bg-secondary text-white hover:bg-secondary-700"
          : "bg-white/90 text-neutral hover:bg-white"
      )}
    >
      <Icon name={reserved ? "check" : "bell"} size={13} />
      {reserved ? "라이브 예약 중" : "라이브 예약하기"}
      <span className="sr-only">: {title}</span>
    </button>
  );
}
