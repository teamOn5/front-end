"use client";

import { useLayoutEffect, useRef } from "react";

import { useLivePlayer } from "./LivePlayerProvider";

/**
 * 상세 화면의 영상 자리. 여기에 앱 공용 <video> 가 옮겨져 크게 보인다.
 * 화면을 떠나면(자리가 지워지기 전에) 영상을 주차 칸으로 옮겨 재생이 끊기지 않게 한다.
 */
export function LivePlayerSlot({ liveId }: { liveId: string }) {
  const { registerSlot } = useLivePlayer();
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    registerSlot(liveId, ref.current);
    return () => registerSlot(liveId, null);
  }, [liveId, registerSlot]);

  return (
    <div
      ref={ref}
      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-primary-deep shadow-[0_24px_48px_-20px_rgba(19,56,38,0.55)]"
    />
  );
}
