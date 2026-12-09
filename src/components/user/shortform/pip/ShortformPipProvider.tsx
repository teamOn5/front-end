"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { useLivePlayer } from "@/components/user/live/player/LivePlayerProvider";

import { ShortformPipFrame } from "./ShortformPipFrame";

/** PIP 로 이어 볼 숏폼 */
export type ShortformPipItem = {
  shortformId: string;
  title: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  /** 이어 볼 위치(초) */
  time: number;
  /** 돌아갈 뷰어 주소 (카테고리·정렬 포함) */
  href: string;
};

type ShortformPipContextValue = {
  current: ShortformPipItem | null;
  /** 뷰어를 떠날 때 부른다 → 오른쪽 아래에서 이어 재생 */
  minimize: (item: ShortformPipItem) => void;
  /** 뷰어로 돌아오거나 [닫기] */
  close: () => void;
};

const ShortformPipContext = createContext<ShortformPipContextValue | null>(null);

export function useShortformPip() {
  const context = useContext(ShortformPipContext);
  if (!context) throw new Error("ShortformPipProvider 안에서만 쓸 수 있어요.");
  return context;
}

/**
 * 숏폼 미니플레이어 (상품 상세 등 다른 화면으로 가도 오른쪽 아래에서 계속 본다).
 * 라이브 PIP(LivePlayerProvider)처럼 루트 레이아웃에 둔다.
 * 숏폼 PIP 가 뜨면 라이브 PIP 는 닫는다 (같은 자리라서 하나만 보여 준다).
 */
export function ShortformPipProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<ShortformPipItem | null>(null);
  const live = useLivePlayer();
  const closeLive = live.close;
  const hasLive = live.detail !== null;

  const minimize = useCallback(
    (item: ShortformPipItem) => {
      if (hasLive) closeLive();
      setCurrent(item);
    },
    [hasLive, closeLive]
  );
  const close = useCallback(() => setCurrent(null), []);

  const value = useMemo(() => ({ current, minimize, close }), [current, minimize, close]);

  return (
    <ShortformPipContext.Provider value={value}>
      {children}
      {current ? <ShortformPipFrame item={current} onClose={close} /> : null}
    </ShortformPipContext.Provider>
  );
}
