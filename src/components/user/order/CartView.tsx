"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  applyCartCouponAction,
  removeCartItemsAction,
  removeSoldOutAction,
  updateCartQuantityAction,
} from "@/actions/user/orderActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import type { Cart, CartItem, CartShop } from "@/service/cart/cartPort";
import { cartTotals, type ShopTotals } from "@/service/cart/cartRules";

import { AmountRow, OrderCard, Pill, Price, ProductThumb, signed } from "./orderUi";

function Check({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => onChange(event.target.checked)}
      className="size-5 shrink-0 cursor-pointer rounded accent-primary disabled:cursor-not-allowed"
    />
  );
}

/** 장바구니 (선택·수량·삭제·쿠폰은 바로 반영, 주문은 고른 상품으로 주문서 화면) */
export function CartView({ cart }: { cart: Cart }) {
  const router = useRouter();
  const allIds = cart.shops.flatMap((shop) =>
    shop.items.filter((item) => !item.soldOut).map((item) => item.cartItemId)
  );
  const [selected, setSelected] = useState<Set<string>>(() => new Set(allIds));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // 삭제된 상품은 선택에서도 뺀다
  const live = new Set(allIds);
  const picked = new Set([...selected].filter((id) => live.has(id)));
  const totals = cartTotals(cart, picked);
  const allChecked = allIds.length > 0 && picked.size === allIds.length;

  const toggle = (ids: string[], on: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });
  };

  const run = (task: () => Promise<{ ok: boolean; message?: string }>) => {
    setError(null);
    startTransition(async () => {
      const done = await task();
      if (!done.ok) setError(done.message ?? "처리하지 못했어요.");
    });
  };

  const removeSelected = () => {
    if (picked.size === 0) return setError("삭제할 상품을 골라 주세요.");
    if (!window.confirm(`선택한 상품 ${picked.size}개를 장바구니에서 삭제할까요?`)) return;
    run(() => removeCartItemsAction([...picked]));
  };

  const order = () => {
    if (picked.size === 0) return setError("주문할 상품을 골라 주세요.");
    router.push(`${orderRoutes.checkout}?items=${[...picked].map(encodeURIComponent).join(",")}`);
  };

  const soldOutCount = cart.shops.reduce(
    (sum, shop) => sum + shop.items.filter((item) => item.soldOut).length,
    0
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-6">
        <OrderCard className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <label className="flex items-center gap-3 text-lg text-neutral">
            <Check checked={allChecked} onChange={(on) => toggle(allIds, on)} label="전체 선택" />
            전체 선택
            <span className="font-mono text-sm text-secondary">
              ({picked.size}/{allIds.length})
            </span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={removeSelected}
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3.5 py-2 text-xs text-neutral-700 hover:bg-tertiary disabled:opacity-50"
            >
              <DashboardIcon name="trash" size={14} />
              선택 삭제
            </button>
            <button
              type="button"
              onClick={() => run(() => removeSoldOutAction())}
              disabled={pending || soldOutCount === 0}
              className="rounded-lg bg-surface px-3.5 py-2 text-xs text-neutral-700 hover:bg-tertiary disabled:opacity-50"
            >
              품절 상품 삭제
            </button>
          </div>
        </OrderCard>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-[#fde8e8] px-4 py-3 text-xs font-medium text-danger"
          >
            {error}
          </p>
        )}

        {cart.shops.length === 0 && (
          <OrderCard className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <p className="text-sm text-neutral-500">장바구니에 담긴 상품이 없어요.</p>
            <Link
              href="/products"
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white"
            >
              상품 둘러보기
            </Link>
          </OrderCard>
        )}

        {cart.shops.map((shop) => (
          <CartShopCard
            key={shop.shopId}
            shop={shop}
            totals={totals.shops.find((entry) => entry.shopId === shop.shopId)!}
            selected={picked}
            pending={pending}
            onToggle={toggle}
            onRun={run}
          />
        ))}

        <section className="rounded-2xl bg-surface px-6 py-6">
          <h2 className="flex items-center gap-2 text-lg text-neutral">
            <DashboardIcon name="info" size={18} />
            장바구니 이용 안내
          </h2>
          <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-xs leading-5 text-neutral-700">
            <li>방송 특가 혜택은 라이브 방송 진행 중에만 특별 할인가로 주문이 유효합니다.</li>
            <li>장바구니에 담긴 상품은 결제 완료 시점에 최종 재고가 확정됩니다.</li>
            <li>
              <b className="text-neutral">[스토어별 배송비 정책 안내]</b> 각 입점 스토어별 고유 배송
              조건(무료배송, 조건부 무료, 기본 유료 등)에 따라 배송비가 스토어마다 각각 독립적으로
              책정 및 합산 청구됩니다.
            </li>
          </ul>
        </section>
      </div>

      <OrderCard as="aside" className="px-6 py-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg text-neutral">주문 결제 금액</h2>
          <Pill tone="mint">선택 {totals.selectedCount}건</Pill>
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-surface px-4 py-3 text-xs leading-5 text-neutral-700">
          <DashboardIcon name="info" size={15} className="mt-0.5 shrink-0" />
          체크박스로 선택된 {totals.selectedCount}개 상품 기준 금액 안내
        </p>
        <AmountRow className="mt-5" label="총 상품금액" value={formatPrice(totals.productAmount)} />
        {totals.couponDiscount > 0 && (
          <AmountRow
            className="mt-3"
            label="스토어 쿠폰 할인"
            value={signed(totals.couponDiscount, "-")}
            tone="danger"
          />
        )}
        <div className="mt-4 rounded-xl bg-surface px-4 py-3.5">
          <AmountRow
            label={
              <span className="flex items-center gap-1.5">
                <DashboardIcon name="truck" size={15} />
                배송비 합계
              </span>
            }
            value={signed(totals.deliveryFee, "+")}
          />
          <ul className="mt-2 flex flex-col gap-1 text-xs text-neutral-700">
            {cart.shops.map((shop) => {
              const fee =
                totals.shops.find((entry) => entry.shopId === shop.shopId)?.deliveryFee ?? 0;
              return (
                <li key={shop.shopId} className="flex justify-between gap-2">
                  <span className="truncate">· {shop.shopName}</span>
                  <span className={cn("shrink-0 font-mono", fee === 0 && "text-secondary")}>
                    {fee === 0 ? "0원 (무료)" : `+${formatPrice(fee)} (유료)`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-6 flex items-end justify-between gap-3">
          <span className="text-lg text-neutral">최종 결제예정금액</span>
          <Price
            value={totals.total}
            className="text-[28px] leading-none"
            unitClassName="text-base"
          />
        </div>
        <button
          type="button"
          onClick={order}
          disabled={pending || totals.selectedCount === 0}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-base font-semibold text-white transition-colors hover:bg-primary-800 disabled:opacity-50"
        >
          선택 상품 {totals.selectedCount}건 주문하기
          <DashboardIcon name="arrowRight" size={18} />
        </button>
      </OrderCard>
    </div>
  );
}

function CartShopCard({
  shop,
  totals,
  selected,
  pending,
  onToggle,
  onRun,
}: {
  shop: CartShop;
  totals: ShopTotals;
  selected: Set<string>;
  pending: boolean;
  onToggle: (ids: string[], on: boolean) => void;
  onRun: (task: () => Promise<{ ok: boolean; message?: string }>) => void;
}) {
  const ids = shop.items.filter((item) => !item.soldOut).map((item) => item.cartItemId);
  const allChecked = ids.length > 0 && ids.every((id) => selected.has(id));
  const applied = shop.coupons.find((coupon) => coupon.userCouponId === shop.appliedCouponId);
  const bestId = [...shop.coupons].sort((a, b) => b.discountAmount - a.discountAmount)[0]
    ?.userCouponId;

  return (
    <OrderCard className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-6 py-4">
        <label className="flex items-center gap-3 text-lg text-neutral">
          <Check
            checked={allChecked}
            onChange={(on) => onToggle(ids, on)}
            label={`${shop.shopName} 전체 선택`}
          />
          <DashboardIcon name="store" size={18} />
          {shop.shopName}
        </label>
        {shop.badge ? (
          <Pill tone="mint">{shop.badge}</Pill>
        ) : (
          <Pill tone="white">
            <DashboardIcon name="truck" size={13} />
            배송비 {formatPrice(shop.deliveryFee)}
            {shop.freeDeliveryThreshold !== null &&
              ` (${formatPrice(shop.freeDeliveryThreshold)} 이상 무료배송)`}
          </Pill>
        )}
      </div>

      <div className="px-6 py-6">
        {shop.items.map((item) => (
          <CartItemRow
            key={item.cartItemId}
            item={item}
            checked={selected.has(item.cartItemId)}
            pending={pending}
            onToggle={(on) => onToggle([item.cartItemId], on)}
            onRun={onRun}
          />
        ))}

        <div className="mt-6 rounded-xl bg-surface px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex flex-wrap items-center gap-2 text-sm text-neutral">
              <DashboardIcon name="ticket" size={16} />
              스토어 적용 쿠폰
              {applied ? (
                applied.userCouponId === bestId && (
                  <Pill tone="mint" className="py-0.5">
                    <DashboardIcon name="check" size={11} />
                    최대할인 자동적용됨
                  </Pill>
                )
              ) : (
                <span className="text-xs text-neutral-500">
                  {shop.coupons.length === 0 ? "적용 가능한 쿠폰 없음" : "쿠폰을 골라 주세요"}
                </span>
              )}
            </p>
            <label className="relative">
              <span className="sr-only">{shop.shopName} 쿠폰 선택</span>
              <select
                value={shop.appliedCouponId ?? ""}
                disabled={pending || shop.coupons.length === 0}
                onChange={(event) =>
                  onRun(() => applyCartCouponAction(shop.shopId, event.target.value || null))
                }
                className="h-9 appearance-none rounded-lg bg-white py-1.5 pr-8 pl-3 text-xs text-neutral-700 shadow-sm outline-none disabled:text-neutral-400"
              >
                <option value="">
                  {shop.coupons.length === 0
                    ? "쿠폰 조회 (보유 0장)"
                    : `쿠폰 조회/변경 (보유 ${shop.coupons.length}장)`}
                </option>
                {shop.coupons.map((coupon) => (
                  <option key={coupon.userCouponId} value={coupon.userCouponId}>
                    {coupon.name} (-{formatPrice(coupon.discountAmount)})
                  </option>
                ))}
              </select>
              <DashboardIcon
                name="chevronDown"
                size={14}
                className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-neutral-500"
              />
            </label>
          </div>
          {applied && totals.couponDiscount > 0 && (
            <p className="mt-3 flex justify-between text-xs text-neutral-700">
              [적용] {applied.name}
              <span className="font-mono font-semibold text-secondary">
                {signed(totals.couponDiscount, "-")}
              </span>
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3 text-xs text-neutral-700">
          <span>
            배송비:{" "}
            {totals.deliveryFee === 0 ? (
              <b className="font-normal text-secondary">무료배송</b>
            ) : (
              <b className="font-mono text-neutral">+{formatPrice(totals.deliveryFee)}</b>
            )}
          </span>
          <span className="flex items-baseline gap-2">
            스토어 합계:
            <Price value={totals.total} className="text-[22px]" />
          </span>
        </div>
      </div>
    </OrderCard>
  );
}

function CartItemRow({
  item,
  checked,
  pending,
  onToggle,
  onRun,
}: {
  item: CartItem;
  checked: boolean;
  pending: boolean;
  onToggle: (on: boolean) => void;
  onRun: (task: () => Promise<{ ok: boolean; message?: string }>) => void;
}) {
  const setQuantity = (quantity: number) => {
    if (quantity < 1 || quantity > 99) return;
    onRun(() => updateCartQuantityAction(item.cartItemId, quantity));
  };
  const discounted = item.regularUnitPrice > item.saleUnitPrice;

  return (
    <div
      className={cn(
        "flex gap-4 border-b border-line-soft pb-6 last:border-b-0 sm:gap-5",
        item.soldOut && "opacity-50"
      )}
    >
      <div className="pt-2">
        <Check
          checked={checked && !item.soldOut}
          disabled={item.soldOut}
          onChange={onToggle}
          label={`${item.productName} 선택`}
        />
      </div>
      <span className="hidden sm:block">
        <ProductThumb src={item.imageUrl} alt={item.productName} size={112} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-neutral-700">
            <span className="rounded bg-surface px-1.5 py-0.5 font-semibold">{item.itemCode}</span>
            PID: {item.productCode} OPT: {item.optionCode}
          </p>
          <button
            type="button"
            onClick={() => onRun(() => removeCartItemsAction([item.cartItemId]))}
            disabled={pending}
            aria-label={`${item.productName} 삭제`}
            className="shrink-0 rounded p-1 text-neutral-500 hover:bg-surface hover:text-danger"
          >
            <DashboardIcon name="x" size={16} />
          </button>
        </div>
        <p className="mt-2 text-lg font-semibold break-keep text-neutral">
          {item.exclusive && "[단독] "}
          {item.productName}
          {item.soldOut && <span className="ml-2 text-xs text-danger">품절</span>}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-neutral-700">
          옵션: {item.optionName} / 수량: {item.quantity}개
          <Link
            href={`/products/${encodeURIComponent(item.productId)}`}
            className="rounded bg-accent-soft px-2 py-1 text-[11px] text-secondary hover:bg-tertiary"
          >
            옵션 변경
          </Link>
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-secondary">
          <DashboardIcon name={item.deliveryLabel.includes("무료") ? "truck" : "box"} size={14} />
          배송: {item.deliveryLabel}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-lg bg-surface">
            <button
              type="button"
              aria-label="수량 빼기"
              disabled={pending || item.quantity <= 1 || item.soldOut}
              onClick={() => setQuantity(item.quantity - 1)}
              className="size-9 text-neutral-700 disabled:text-neutral-300"
            >
              -
            </button>
            <span className="w-8 text-center font-mono text-sm" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="수량 더하기"
              disabled={pending || item.quantity >= 99 || item.soldOut}
              onClick={() => setQuantity(item.quantity + 1)}
              className="size-9 text-neutral-700 disabled:text-neutral-300"
            >
              +
            </button>
          </div>
          <p className="flex items-baseline gap-2">
            {discounted && (
              <span className="font-mono text-xs text-neutral-500 line-through">
                {formatPrice(item.regularUnitPrice * item.quantity)}
              </span>
            )}
            <Price value={item.saleUnitPrice * item.quantity} className="text-[22px]" />
          </p>
        </div>
      </div>
    </div>
  );
}
