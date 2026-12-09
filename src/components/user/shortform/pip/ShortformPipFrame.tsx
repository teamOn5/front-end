"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ShortformIcon } from "../ShortformIcon";
import type { ShortformPipItem } from "./ShortformPipProvider";

/**
 * 오른쪽 아래 작은 숏폼 (9:16). [↗] 또는 영상을 누르면 뷰어로 돌아가고, [✕] 로 닫는다.
 * 뷰어에서 보던 위치부터 이어서 재생한다. 영상 URL 이 없으면 자리표시자.
 */
export function ShortformPipFrame({
  item,
  onClose,
}: {
  item: ShortformPipItem;
  onClose: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.currentTime = item.time;
    void video.play().catch(() => undefined);
  }, [item.time, item.videoUrl]);

  return (
    <aside
      aria-label="작은 화면으로 보는 숏폼"
      className="fixed right-3 bottom-3 z-50 aspect-[9/16] w-[min(42vw,208px)] overflow-hidden rounded-2xl bg-[#121417] shadow-[0_24px_48px_-16px_rgba(19,56,38,0.55)] sm:right-5 sm:bottom-5"
    >
      <Link
        href={item.href}
        aria-label={`${item.title} 숏폼으로 돌아가기`}
        className="absolute inset-0"
      >
        {item.videoUrl ? (
          <video
            ref={ref}
            src={item.videoUrl}
            poster={item.thumbnailUrl ?? undefined}
            muted
            playsInline
            loop
            className="size-full object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center text-xs text-white/60">
            숏폼 계속 재생
          </span>
        )}
      </Link>
      <Link
        href={item.href}
        aria-label="숏폼으로 돌아가기"
        className="absolute top-2.5 left-2.5 grid size-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black"
      >
        <ShortformIcon name="expand" size={15} />
      </Link>
      <button
        type="button"
        onClick={onClose}
        aria-label="작은 화면 닫기"
        className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black"
      >
        <ShortformIcon name="close" size={15} />
      </button>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-3 pt-6 pb-2.5 text-xs font-medium text-white">
        {item.title}
      </p>
    </aside>
  );
}
