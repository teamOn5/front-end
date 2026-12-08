"use client";

import { useEffect, useState } from "react";

/** 지금 시각(ms). 남은 시간 표시처럼 매초 바뀌어야 하는 곳에서 쓴다 */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
