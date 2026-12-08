"use client";

import { useEffect, useState } from "react";

/** 23:59:58 (1초마다 줄어든다, 지나면 00:00:00) */
export function HoldCountdown({ until, initialNow }: { until: number; initialNow: number }) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.floor((until - now) / 1000));
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    <span className="font-mono" aria-live="off">
      {pad(Math.floor(left / 3600))}:{pad(Math.floor((left % 3600) / 60))}:{pad(left % 60)}
    </span>
  );
}
