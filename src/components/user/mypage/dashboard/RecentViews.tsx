"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { clearRecentViewsAction } from "@/actions/user/mypageActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { MypageCard, MypageEmpty } from "@/components/user/mypage/common/mypageUi";
import { formatManCount } from "@/lib/count";
import { formatPrice } from "@/lib/money";
import { recentDayLabel } from "@/lib/user/mypageFormat";
import type { RecentView } from "@/service/profile/me/meProfilePort";

function duration(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/** 대시보드: 최근 본 콘텐츠 (숏폼 & 상품) */
export function RecentViews({
  items,
  now,
  preparing = false,
}: {
  items: RecentView[];
  now: number;
  /** 시청 기록 API 가 아직 없을 때 */
  preparing?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const clear = () => {
    if (!window.confirm("시청 기록을 모두 삭제할까요?")) return;
    setError(null);
    startTransition(async () => {
      const done = await clearRecentViewsAction();
      if (!done.ok) setError(done.message);
    });
  };

  return (
    <MypageCard className="px-5 py-7 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg text-neutral">최근 본 콘텐츠 (숏폼 &amp; 상품)</h2>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] text-neutral-700">
              기록 {items.length}개 보관중
            </span>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            최근 시청한 숏폼 커머스 클립 및 상세 조회한 아이템 목록입니다.
          </p>
        </div>
        <button
          type="button"
          onClick={clear}
          disabled={pending || items.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-xs text-neutral-700 hover:bg-tertiary disabled:opacity-50"
        >
          <MypageIcon name="trash" size={13} />
          시청 기록 전체 삭제
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <div className="mt-5">
          <MypageEmpty>
            {preparing ? "최근 본 콘텐츠는 준비 중이에요." : "최근 본 콘텐츠가 없어요."}
          </MypageEmpty>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((item) => {
            const short = item.type === "SHORTFORM";
            return (
              <li key={item.id}>
                <Link href={item.href} className="group block">
                  <span className="relative block aspect-[13/23] overflow-hidden rounded-xl bg-surface">
                    {item.thumbnailUrl && (
                      <MypageImage
                        src={item.thumbnailUrl}
                        alt={item.title}
                        fill
                        sizes="(min-width: 1024px) 140px, 45vw"
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    )}
                    <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-primary/85 px-2 py-0.5 text-[10px] text-white">
                      {short && <MypageIcon name="playCircle" size={11} />}
                      {short ? "숏폼" : "상품"}
                    </span>
                    <span className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between font-mono text-xs font-semibold text-white">
                      {short ? (
                        <>
                          <span>{duration(item.durationSec ?? 0)}</span>
                          <span>{formatManCount(item.viewCount ?? 0)} 회</span>
                        </>
                      ) : (
                        <span>{formatPrice(item.price ?? 0)}</span>
                      )}
                    </span>
                  </span>
                  <span className="mt-2 block text-xs text-neutral-700">
                    {recentDayLabel(item.viewedAt, now)} {short ? "시청" : "조회"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </MypageCard>
  );
}
