"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { loadShortformProductsAction } from "@/actions/shortform/shortformActions";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { LiveIcon } from "@/components/user/live/LiveIcon";
import { cn } from "@/lib/cn";
import { won } from "@/lib/live/liveRules";
import type { ShortformProduct } from "@/service/shortform/viewer/shortformViewerPort";

type Picked = { productOptionId: string; quantity: number };

const MAX_QUANTITY = 99;

/**
 * 연관 상품 탭. 라이브 상세의 상품 탭(LiveProductTab)과 같은 구조·디자인이다.
 * 옵션 [+] 로 담기 → 선택 옵션 · 수량 → 장바구니 / 바로 구매하기.
 * 상품을 누르면 상품 상세로 가고, 숏폼은 오른쪽 아래(PIP)에서 계속된다.
 * 비회원이 장바구니·구매를 누르면 로그인 안내.
 * (임시) 장바구니·주문 API 가 없어 안내 문구만 보여 준다 (담기·주문이 된 것처럼 보이지 않는다).
 */
export function ShortformProductTab({
  shortformId,
  isMember,
  onRequireLogin,
}: {
  shortformId: string;
  isMember: boolean;
  onRequireLogin: () => void;
}) {
  const [products, setProducts] = useState<ShortformProduct[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadShortformProductsAction(shortformId).then((result) => {
      if (cancelled) return;
      if (result.ok) setProducts(result.data);
      else setError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [shortformId]);

  const sorted = [...(products ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
  const byOption = new Map(sorted.map((product) => [product.productOptionId, product]));
  const lines = picked
    .map((item) => ({ ...item, product: byOption.get(item.productOptionId) }))
    .filter((item): item is Picked & { product: ShortformProduct } => Boolean(item.product));
  const totalCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const totalPrice = lines.reduce((sum, line) => sum + line.product.salePrice * line.quantity, 0);

  const add = (product: ShortformProduct) => {
    setStatus(null);
    setPicked((list) => {
      const found = list.find((item) => item.productOptionId === product.productOptionId);
      if (found) {
        return list.map((item) =>
          item === found ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) } : item
        );
      }
      return [...list, { productOptionId: product.productOptionId, quantity: 1 }];
    });
  };
  const change = (productOptionId: string, delta: number) =>
    setPicked((list) =>
      list.map((item) =>
        item.productOptionId === productOptionId
          ? { ...item, quantity: Math.min(MAX_QUANTITY, Math.max(1, item.quantity + delta)) }
          : item
      )
    );
  const remove = (productOptionId: string) =>
    setPicked((list) => list.filter((item) => item.productOptionId !== productOptionId));

  const memberOnly = (message: string) => {
    if (!isMember) {
      onRequireLogin();
      return;
    }
    setStatus(message);
  };

  if (error) return <p className="p-6 text-center text-sm text-neutral-500">{error}</p>;
  if (!products) {
    return (
      <div className="flex flex-col gap-3 p-4" aria-busy="true">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-20 animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-4 pb-3 sm:px-5">
        <h3 className="flex items-center gap-2 text-base font-semibold text-neutral">
          연관 상품
          <span className="grid size-6 place-items-center rounded-full bg-accent-soft font-mono text-xs text-secondary">
            {new Set(sorted.map((product) => product.productId)).size}
          </span>
        </h3>
      </div>

      <ul className="min-h-24 flex-1 divide-y divide-line-soft overflow-y-auto px-4 sm:px-5">
        {sorted.length === 0 ? (
          <li className="py-10 text-center text-sm text-neutral-500">연결된 상품이 없어요.</li>
        ) : null}
        {sorted.map((product, index) => {
          const soldOut = product.stockStatus === "SOLD_OUT";
          const href = `/products/${encodeURIComponent(product.productId)}`;
          return (
            <li key={product.productOptionId} className="flex shrink-0 items-center gap-3 py-3">
              <Link
                href={href}
                className="relative size-[72px] shrink-0 overflow-hidden rounded-lg bg-surface"
              >
                <MediaImage src={product.imageUrl} alt={product.productName} sizes="72px" />
                <span className="absolute top-1 left-1 rounded bg-primary/90 px-1 font-mono text-[10px] font-bold text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {soldOut ? (
                  <span className="absolute inset-0 grid place-items-center bg-black/45 text-[11px] font-bold text-white">
                    품절
                  </span>
                ) : null}
              </Link>
              <Link href={href} className="min-w-0 flex-1 hover:text-secondary">
                {product.optionName ? (
                  <span className="block truncate text-[11px] text-neutral-500">
                    {product.optionName}
                  </span>
                ) : null}
                <span className="block truncate text-sm font-medium text-neutral">
                  {product.productName}
                </span>
                <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
                  <strong className="font-mono text-base font-bold text-neutral">
                    {won(product.salePrice)}원
                  </strong>
                  {product.discountRate > 0 ? (
                    <span className="font-mono text-[11px] text-neutral-400 line-through">
                      {won(product.price)}
                    </span>
                  ) : null}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => add(product)}
                disabled={soldOut}
                aria-label={`${product.productName} 담기`}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-neutral transition-colors hover:bg-tertiary disabled:cursor-not-allowed disabled:text-neutral-300"
              >
                <LiveIcon name="plus" size={18} />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="shrink-0 border-t border-line-soft bg-page/60 px-4 pt-3 pb-4 sm:px-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-secondary">
            SELECTED OPTIONS
          </p>
          <button
            type="button"
            onClick={() => setPicked([])}
            disabled={lines.length === 0}
            className="text-xs text-neutral-500 hover:text-neutral disabled:opacity-40"
          >
            전체 삭제
          </button>
        </div>

        {lines.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-line bg-white/70 px-3 py-5 text-center text-xs text-neutral-500">
            [+] 를 눌러 숏폼 속 상품을 담아 보세요.
          </p>
        ) : (
          <ul className="mt-2 flex max-h-[min(220px,20dvh)] flex-col gap-2 overflow-y-auto">
            {lines.map(({ product, quantity, productOptionId }) => (
              <li
                key={productOptionId}
                className="shrink-0 rounded-xl bg-white px-3 py-2.5 shadow-sm"
              >
                <div className="flex items-start gap-2">
                  <p className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-neutral">
                      {product.productName}
                    </span>
                    {product.optionName ? (
                      <span className="block truncate text-[11px] text-neutral-500">
                        {product.optionName}
                      </span>
                    ) : null}
                  </p>
                  <button
                    type="button"
                    onClick={() => remove(productOptionId)}
                    aria-label={`${product.productName} 빼기`}
                    className="grid size-7 place-items-center rounded text-neutral-400 hover:text-neutral"
                  >
                    <LiveIcon name="close" size={14} />
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div
                    className="flex items-center rounded-md bg-surface"
                    role="group"
                    aria-label="수량"
                  >
                    <button
                      type="button"
                      onClick={() => change(productOptionId, -1)}
                      disabled={quantity <= 1}
                      aria-label="수량 줄이기"
                      className="grid size-8 place-items-center disabled:text-neutral-300"
                    >
                      <LiveIcon name="minus" size={13} />
                    </button>
                    <output className="w-6 text-center font-mono text-sm">{quantity}</output>
                    <button
                      type="button"
                      onClick={() => change(productOptionId, 1)}
                      disabled={quantity >= MAX_QUANTITY}
                      aria-label="수량 늘리기"
                      className="grid size-8 place-items-center disabled:text-neutral-300"
                    >
                      <LiveIcon name="plus" size={13} />
                    </button>
                  </div>
                  <p className="flex items-baseline gap-1.5">
                    {product.discountRate > 0 ? (
                      <span className="font-mono text-[11px] text-neutral-400 line-through">
                        {won(product.price * quantity)}원
                      </span>
                    ) : null}
                    <strong className="font-mono text-base font-bold text-neutral">
                      {won(product.salePrice * quantity)}원
                    </strong>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-neutral-700">총 {totalCount}개 상품 선택</span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-xs text-neutral-500">합계</span>
            <strong className="font-mono text-xl font-bold text-neutral sm:text-2xl">
              {won(totalPrice)}원
            </strong>
          </span>
        </div>
        <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
          <button
            type="button"
            disabled={lines.length === 0}
            onClick={() => memberOnly("장바구니 API 연동 전이라 아직 담기지 않았어요.")}
            className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-surface px-4 text-sm font-medium text-neutral hover:bg-tertiary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LiveIcon name="bag" size={16} />
            장바구니
          </button>
          <button
            type="button"
            disabled={lines.length === 0}
            onClick={() => memberOnly("주문서 화면은 주문 서비스가 연결되면 열려요.")}
            className={cn(
              "inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(19,56,38,0.7)] hover:bg-primary-800",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            <LiveIcon name="bolt" size={16} />
            바로 구매하기
          </button>
        </div>
        <p role="status" className="mt-2 min-h-4 text-center text-xs text-secondary">
          {status}
        </p>
      </div>
    </div>
  );
}
