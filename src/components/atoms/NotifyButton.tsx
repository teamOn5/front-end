"use client";

import { useState } from "react";

export function NotifyButton({ notified = false }: { notified?: boolean }) {
  const [on, setOn] = useState(notified);

  return (
    <button
      type="button"
      onClick={() => setOn((current) => !current)}
      className="flex h-9 w-[100px] items-center justify-center rounded-full bg-surface text-[12px] font-bold leading-[17px] text-ink"
    >
      {on ? "알림 설정됨" : "알림받기"}
    </button>
  );
}
