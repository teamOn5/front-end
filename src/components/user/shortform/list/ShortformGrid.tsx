"use client";

import { useEffect, useRef, useState } from "react";

import { loadShortformListAction } from "@/actions/shortform/shortformActions";
import type {
  ShortformSlice,
  ShortformSummary,
} from "@/service/shortform/viewer/shortformViewerPort";

import { shortformViewerHref, type ShortformListState } from "../shortformUrl";
import { ShortformCard } from "./ShortformCard";

/**
 * 숏폼 카드 격자. 맨 아래에 닿으면 20개씩 더 불러온다 (무한 스크롤).
 * 카테고리·정렬이 바뀌면 부모가 key 를 바꿔 처음부터 다시 그린다.
 */
export function ShortformGrid({
  state,
  initial,
}: {
  state: ShortformListState;
  initial: ShortformSlice<ShortformSummary>;
}) {
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || !cursor || loading || error) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setLoading(true);
        void loadShortformListAction({ category: state.category, sort: state.sort, cursor }).then(
          (result) => {
            setLoading(false);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            setItems((list) => [...list, ...result.data.items]);
            setCursor(result.data.nextCursor);
          }
        );
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [cursor, loading, error, state.category, state.sort]);

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white/70 px-4 py-16 text-center text-sm text-neutral-500">
        이 카테고리에는 아직 숏폼이 없어요.
      </p>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {items.map((short) => (
          <li key={short.shortformId}>
            <ShortformCard short={short} href={shortformViewerHref(short.shortformId, state)} />
          </li>
        ))}
      </ul>
      <div ref={sentinel} className="mt-10 text-center text-xs text-neutral-400" role="status">
        {error ? (
          <button
            type="button"
            onClick={() => setError(null)}
            className="rounded-full bg-surface px-4 py-2 text-neutral-700 hover:bg-tertiary"
          >
            {error} 다시 시도
          </button>
        ) : loading ? (
          "불러오는 중…"
        ) : cursor ? (
          "· · · 스크롤 시 20개씩 더 불러오기"
        ) : (
          "모든 숏폼을 다 봤어요."
        )}
      </div>
    </>
  );
}
