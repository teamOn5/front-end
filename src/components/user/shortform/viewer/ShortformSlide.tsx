"use client";

import Link from "next/link";
import { useState } from "react";

import { formatManCount } from "@/lib/count";
import { cn } from "@/lib/cn";
import { shopHref } from "@/lib/shop/shopRoutes";
import type { ShortformDetail } from "@/service/shortform/viewer/shortformViewerPort";

import { ShortformIcon, type ShortformIconName } from "../ShortformIcon";
import { ShortformVideo } from "./ShortformVideo";

export type SlideHandlers = {
  onLike: () => void;
  onOpenComments: () => void;
  onOpenProducts: () => void;
  onShare: () => void;
  onSubscribe: () => void;
};

/**
 * 피드 한 장: 9:16 영상 + 아래 정보(쇼핑몰·구독·제목·설명·해시태그)
 * + 오른쪽 버튼(좋아요·댓글·상품·공유). 작은 화면에서는 버튼이 영상 안 오른쪽에 붙는다.
 */
export function ShortformSlide({
  short,
  active,
  startAt,
  onActiveVideo,
  handlers,
}: {
  short: ShortformDetail;
  active: boolean;
  /** 처음 재생 위치(초). PIP 에서 돌아올 때 이어 본다 */
  startAt?: number;
  onActiveVideo?: (video: HTMLVideoElement | null) => void;
  handlers: SlideHandlers;
}) {
  const [expanded, setExpanded] = useState(false);
  const shopName = short.shop.name || "쇼핑몰 정보 연동 전";

  return (
    <div className="relative flex h-full max-h-[820px] max-w-full items-end">
      <article
        aria-label={short.title}
        className="relative aspect-[9/16] h-full max-w-full overflow-hidden rounded-3xl bg-[#121417] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)]"
      >
        <ShortformVideo
          src={short.videoUrl}
          poster={short.thumbnailUrl}
          active={active}
          title={short.title}
          startAt={startAt}
          onActiveVideo={onActiveVideo}
        />
        <span className="absolute top-4 left-4 z-10 grid size-9 place-items-center rounded-full bg-black/60 text-white">
          <ShortformIcon name="music" size={17} />
        </span>

        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/75 to-transparent px-4 pt-20 pb-4 text-white sm:px-5 sm:pb-5">
          <div className="flex items-center gap-2.5 pr-14 sm:pr-0">
            {short.shop.shopUuid ? (
              // 쇼핑몰 아바타·이름 → 그 쇼핑몰 스토어 (숏폼은 PIP 로 이어진다)
              <Link
                href={shopHref(short.shop.shopUuid)}
                aria-label={`${shopName} 스토어로 가기`}
                className="flex min-w-0 items-center gap-2.5 hover:underline"
              >
                <ShopAvatar name={shopName} />
                <span className="min-w-0 truncate text-sm font-medium">{shopName}</span>
              </Link>
            ) : (
              <>
                <ShopAvatar name={shopName} />
                <span className="min-w-0 truncate text-sm font-medium">{shopName}</span>
              </>
            )}
            <button
              type="button"
              onClick={handlers.onSubscribe}
              className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral hover:bg-accent-soft"
            >
              구독
            </button>
          </div>
          <h2 className="mt-3 pr-14 text-base leading-snug font-semibold sm:pr-0 sm:text-lg">
            {short.title}
          </h2>
          {short.description ? (
            <p
              className={cn(
                "mt-1 pr-14 text-xs leading-5 text-white/85 sm:pr-0",
                !expanded && "line-clamp-1"
              )}
            >
              {short.description}
            </p>
          ) : null}
          {short.description ? (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="text-xs font-semibold text-white hover:underline"
            >
              {expanded ? "접기" : "더보기"}
            </button>
          ) : null}
          {short.hashtags.length > 0 ? (
            <p className="mt-2 flex flex-wrap gap-x-2 text-xs text-accent">
              {short.hashtags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </p>
          ) : null}
        </div>
      </article>

      {/* 오른쪽 버튼: 작은 화면은 영상 안, 큰 화면은 영상 바깥 */}
      <div className="absolute right-3 bottom-48 z-20 flex flex-col items-center gap-4 sm:static sm:mb-24 sm:ml-4">
        <ActionButton
          icon="heart"
          label={formatManCount(short.likeCount)}
          ariaLabel={short.liked ? "좋아요 취소" : "좋아요"}
          pressed={short.liked}
          onClick={handlers.onLike}
        />
        <ActionButton
          icon="comment"
          label={formatManCount(short.commentCount)}
          ariaLabel="댓글 보기"
          onClick={handlers.onOpenComments}
        />
        <ActionButton
          icon="bag"
          label="상품"
          ariaLabel="연관 상품 보기"
          onClick={handlers.onOpenProducts}
        />
        <ActionButton icon="share" label="공유" ariaLabel="공유하기" onClick={handlers.onShare} />
      </div>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  ariaLabel,
  pressed,
  onClick,
}: {
  icon: ShortformIconName;
  label: string;
  ariaLabel: string;
  pressed?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={pressed}
      className="group flex flex-col items-center gap-1"
    >
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full border shadow-sm transition-colors",
          pressed
            ? "border-rose-200 bg-rose-50 text-rose-500"
            : "border-line-soft bg-white text-neutral-700 group-hover:bg-page"
        )}
      >
        <ShortformIcon name={icon} size={20} filled={pressed} />
      </span>
      <span className="text-[11px] font-semibold text-white sm:text-neutral-700">{label}</span>
    </button>
  );
}

function ShopAvatar({ name }: { name: string }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/30 bg-white/15 text-xs font-semibold">
      {name.slice(0, 1)}
    </span>
  );
}
