"use client";

import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { featuredProduct, won } from "@/lib/live/liveRules";
import { isCanceled } from "@/service/live/detail/liveDetailPort";

import { LiveIcon } from "../LiveIcon";
import { useLivePlayer } from "./LivePlayerProvider";

/**
 * 오른쪽 아래 작은 라이브 (PIP). 상세 화면을 떠나면 나타나고, 사용자가 [닫기]를 눌러야만 사라진다.
 * 영상 칸(onMount)에 LivePlayerProvider 가 같은 <video> 를 옮겨 붙인다.
 * 영상이나 [라이브 복귀]를 누르면 상세 화면으로 돌아가 다시 커진다.
 */
export function LivePipFrame({ onMount }: { onMount: (element: HTMLElement | null) => void }) {
  const { detail, close } = useLivePlayer();
  if (!detail) return null;
  const body = isCanceled(detail) ? null : detail;
  const product = body ? featuredProduct(body) : null;
  const href = `/lives/${encodeURIComponent(detail.liveId)}`;

  return (
    <aside
      aria-label="작은 화면으로 보는 라이브"
      className="fixed right-3 bottom-3 z-50 w-[calc(100vw-1.5rem)] max-w-[340px] overflow-hidden rounded-2xl border border-line-soft bg-white shadow-[0_24px_48px_-16px_rgba(19,56,38,0.45)] sm:right-5 sm:bottom-5 sm:max-w-[380px]"
    >
      <header className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
        <span className="size-2 shrink-0 rounded-full bg-danger" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-neutral sm:text-base">
          {body?.title ?? "취소된 라이브"}
        </p>
        <Link
          href={href}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 text-xs font-semibold text-white hover:bg-primary-800"
        >
          라이브 복귀
          <LiveIcon name="arrowUpRight" size={13} />
        </Link>
        <button
          type="button"
          onClick={close}
          className="h-8 shrink-0 rounded-lg bg-surface px-2.5 text-xs font-medium text-neutral-700 hover:bg-tertiary"
        >
          닫기
        </button>
      </header>

      <div ref={onMount} className="relative aspect-video w-full bg-primary-deep" />

      {product ? (
        <div className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
          <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-surface">
            <MediaImage src={product.imageUrl} alt={product.productName} sizes="40px" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs text-neutral">{product.productName}</span>
            <span className="font-mono text-xs font-bold text-neutral">
              {product.discountRate > 0 ? (
                <span className="mr-1 text-danger">{product.discountRate}%</span>
              ) : null}
              {won(product.salePrice)}원
            </span>
          </span>
          <Link
            href={`/products/${encodeURIComponent(product.productId)}`}
            className="inline-flex h-8 shrink-0 items-center rounded-lg bg-secondary px-3 text-xs font-semibold text-white hover:bg-secondary-700"
          >
            구매하기
          </Link>
        </div>
      ) : null}
    </aside>
  );
}
