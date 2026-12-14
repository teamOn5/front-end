"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useMemberOnly } from "@/components/shared/feedback/useMemberOnly";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import type { BestsellerProduct } from "@/service/product/productPort";

/** 다음 상품이 자동으로 펼쳐지는 간격 */
const ROTATE_MS = 4000;

/**
 * 인기 상품 아코디언
 * - 한 번에 한 상품만 크게 펼쳐진다 (처음엔 1위).
 * - 4초마다 다음 순위 상품이 자동으로 펼쳐진다 (4위 다음은 1위).
 * - 접힌 카드를 누르면 바로 그 상품이 펼쳐지고, 거기서부터 다시 4초를 센다.
 * - 마우스를 올리거나 키보드로 안에 들어오면 멈춘다 (찜·자세히 보기를 누르는 중에 바뀌지 않게).
 *   "동작 줄이기" 설정이면 자동으로 넘기지 않는다.
 * - 폭이 커졌다 작아지는 움직임은 없다. 펼친 카드 내용만 살짝 나타난다.
 *
 * 반응형
 * - lg 이상: 가로로 나란히. 펼친 카드가 넓다.
 * - lg 미만: 세로로 쌓인다. 접힌 카드는 [사진 | 정보] 한 줄.
 */
export function BestsellerAccordion({ products }: { products: BestsellerProduct[] }) {
  const [openId, setOpenId] = useState(products[0]?.productId);
  const [paused, setPaused] = useState(false);
  const [likedIds, setLikedIds] = useState<ReadonlySet<string>>(() => new Set());

  const { guard, dialog: loginDialog } = useMemberOnly("상품 찜");

  // openId 가 바뀔 때마다 (자동이든 클릭이든) 4초를 새로 센다
  useEffect(() => {
    if (paused || products.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      const index = products.findIndex((product) => product.productId === openId);
      setOpenId(products[(index + 1) % products.length]?.productId);
    }, ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [openId, paused, products]);

  if (products.length === 0) {
    return (
      <p className="rounded-2xl border border-line-soft bg-white px-5 py-10 text-center text-sm text-neutral-500">
        아직 인기 상품이 없어요.
      </p>
    );
  }

  const toggleLike = (productId: string) => {
    void guard(() =>
      setLikedIds((previous) => {
        const next = new Set(previous);
        if (next.has(productId)) next.delete(productId);
        else next.add(productId);
        return next;
      })
    );
  };

  return (
    <>
      <ul
        className="flex flex-col gap-3 lg:h-[600px] lg:flex-row lg:gap-4"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        }}
      >
        {products.map((product) => {
          const open = product.productId === openId;
          return (
            <li
              key={product.productId}
              className={cn("min-w-0", open ? "lg:flex-[2.3_1_0%]" : "lg:flex-[1_1_0%]")}
            >
              {open ? (
                <OpenCard
                  product={product}
                  liked={likedIds.has(product.productId)}
                  onToggleLike={() => toggleLike(product.productId)}
                />
              ) : (
                <ClosedCard
                  product={product}
                  liked={likedIds.has(product.productId)}
                  onToggleLike={() => toggleLike(product.productId)}
                  onOpen={() => setOpenId(product.productId)}
                />
              )}
            </li>
          );
        })}
      </ul>
      {loginDialog}
    </>
  );
}

type CardProps = {
  product: BestsellerProduct;
  liked: boolean;
  onToggleLike: () => void;
};

/** 펼친 카드 */
function OpenCard({ product, liked, onToggleLike }: CardProps) {
  return (
    <article className="flex h-full animate-fade-in flex-col rounded-3xl border border-line-soft bg-white p-4 shadow-[0_10px_34px_-20px_rgba(19,56,38,0.4)] sm:p-5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 font-display text-[10px] font-bold tracking-wide text-white">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          BESTSELLER NO.{product.rank}
        </span>
        <LikeButton liked={liked} onToggle={onToggleLike} productName={product.name} />
      </div>

      <div className="relative mt-3 aspect-[4/3] overflow-hidden rounded-2xl bg-surface sm:aspect-[16/9] lg:aspect-auto lg:min-h-0 lg:flex-1">
        <MediaImage
          src={product.imageUrl}
          alt={product.name}
          sizes="(min-width: 1024px) 40vw, 100vw"
        />
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 shadow-sm">
          {product.highlight}
        </span>
      </div>

      <p className="mt-4 font-display text-[10px] font-semibold tracking-[0.08em] text-neutral-500 uppercase">
        {product.brandName}
      </p>
      <h3 className="mt-1 truncate text-lg font-bold text-neutral sm:text-xl">{product.name}</h3>
      <p className="mt-1 truncate text-[13px] text-neutral-500">{product.summary}</p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-line-soft pt-4">
        <Price product={product} size="lg" />
        <Link
          href={`/products/${product.productId}`}
          className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-primary px-4 text-xs font-bold text-white transition hover:bg-primary-800 sm:text-[13px]"
        >
          자세히 보기
          <Icon name="arrowRight" size={14} />
          <span className="sr-only">: {product.name}</span>
        </Link>
      </div>
    </article>
  );
}

/** 접힌 카드. 카드 아무 곳이나 누르면 펼쳐진다 (찜 버튼 제외). */
function ClosedCard({ product, liked, onToggleLike, onOpen }: CardProps & { onOpen: () => void }) {
  return (
    <article className="relative flex h-full gap-3 rounded-3xl border border-line-soft bg-white p-3 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] transition hover:border-secondary-300 lg:flex-col lg:gap-0">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-surface lg:aspect-square lg:size-auto lg:w-full">
        <MediaImage src={product.imageUrl} alt="" sizes="(min-width: 1024px) 22vw, 200px" />
        <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-md bg-primary font-mono text-[11px] font-bold text-white">
          {product.rank}
        </span>
        <div className="absolute right-2 bottom-2 z-10 hidden lg:block">
          <LikeButton liked={liked} onToggle={onToggleLike} productName={product.name} small />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col lg:mt-4">
        <p className="truncate font-display text-[10px] font-semibold tracking-[0.06em] text-neutral-500 uppercase">
          {product.brandName}
        </p>
        {/* 이 버튼이 카드 전체를 덮어서 어디를 눌러도 펼쳐진다 */}
        <button
          type="button"
          onClick={onOpen}
          aria-expanded={false}
          className="mt-0.5 truncate text-left text-sm font-bold text-neutral before:absolute before:inset-0 before:rounded-3xl before:content-[''] hover:text-primary"
        >
          {product.name}
        </button>
        <p className="mt-0.5 truncate text-[11px] text-neutral-500">{product.summary}</p>
        <div className="mt-auto pt-2 lg:border-t lg:border-line-soft lg:pt-3">
          <Price product={product} size="sm" />
        </div>
      </div>

      <div className="relative z-10 self-start lg:hidden">
        <LikeButton liked={liked} onToggle={onToggleLike} productName={product.name} small />
      </div>
    </article>
  );
}

function Price({ product, size }: { product: BestsellerProduct; size: "sm" | "lg" }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[11px] text-neutral-400 line-through">
        <span className="sr-only">정가</span>
        {formatPrice(product.originalPrice)}
      </p>
      <p
        className={cn(
          "mt-0.5 flex items-baseline gap-1.5 font-mono font-bold whitespace-nowrap",
          size === "lg" ? "text-xl sm:text-[22px]" : "text-[13px]"
        )}
      >
        <span className="text-danger">{product.discountRate}%</span>
        <span className="text-neutral">
          <span className="sr-only">판매가</span>
          {formatPrice(product.salePrice)}
        </span>
      </p>
    </div>
  );
}

function LikeButton({
  liked,
  onToggle,
  productName,
  small = false,
}: {
  liked: boolean;
  onToggle: () => void;
  productName: string;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={liked}
      aria-label={`${productName} 찜하기`}
      className={cn(
        "grid place-items-center rounded-full border border-line-soft bg-white text-neutral-500 shadow-sm transition hover:text-danger",
        liked && "text-danger",
        small ? "size-7" : "size-9"
      )}
    >
      <Icon name="heart" size={small ? 14 : 18} fill={liked ? "currentColor" : "none"} />
    </button>
  );
}
