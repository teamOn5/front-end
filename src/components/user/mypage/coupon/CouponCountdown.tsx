"use client";

import { useEffect, useState } from "react";

import { remainingParts } from "@/lib/user/mypageFormat";

/** 남은시간: 14시간 22분 15초 (1초마다 줄어든다) */
export function CouponCountdown({
  expiresAt,
  initialNow,
}: {
  expiresAt: string;
  initialNow: number;
}) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = remainingParts(expiresAt, now);
  if (!left) return <span>만료됨</span>;
  return (
    <span className="font-mono">
      {left.days > 0 && `${left.days}일 `}
      {left.hours}시간 {left.minutes}분 {left.seconds}초
    </span>
  );
}
