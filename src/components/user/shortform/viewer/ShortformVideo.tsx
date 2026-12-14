"use client";

import { useEffect, useRef, useState } from "react";

import { ShortformIcon } from "../ShortformIcon";

/**
 * 숏폼 영상 (9:16).
 * - src 는 백엔드 응답의 영상 URL 만 쓴다. 없으면 자리표시자 (가짜로 재생되는 척하지 않는다).
 * - 화면에 보이는 숏폼(active)만 재생하고, 벗어나면 멈추고 처음으로 되돌린다.
 * - 자동 재생은 브라우저 정책상 음소거로 시작한다. 소리 버튼으로 켠다.
 * - 재생 중인 <video> 를 onActiveVideo 로 알려 준다 (PIP 로 넘길 때 재생 위치를 읽는다).
 */
export function ShortformVideo({
  src,
  poster,
  active,
  title,
  startAt,
  onActiveVideo,
}: {
  src: string | null;
  poster: string | null;
  active: boolean;
  title: string;
  /** 처음 재생 위치(초) */
  startAt?: number;
  onActiveVideo?: (video: HTMLVideoElement | null) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const started = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active) {
      if (!started.current && startAt) video.currentTime = startAt;
      started.current = true;
      void video.play().catch(() => undefined);
      onActiveVideo?.(video);
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [active, src, startAt, onActiveVideo]);

  if (!src) {
    return (
      <div
        role="img"
        aria-label={`${title} 영상 자리`}
        className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-gradient-to-b from-[#1f2329] via-[#1a1d22] to-[#0f1113] text-sm text-white/55"
      >
        <span>영상 (9:16)</span>
        <span className="text-[11px] text-white/35">영상 URL 연동 전</span>
      </div>
    );
  }

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster ?? undefined}
        muted={muted}
        playsInline
        loop
        preload={active ? "auto" : "metadata"}
        aria-label={title}
        className="absolute inset-0 size-full bg-black object-cover"
      />
      <button
        type="button"
        onClick={() => setMuted((value) => !value)}
        aria-label={muted ? "소리 켜기" : "소리 끄기"}
        className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-full bg-black/50 text-white hover:bg-black/70"
      >
        <ShortformIcon name={muted ? "mute" : "volume"} size={18} />
      </button>
    </>
  );
}
