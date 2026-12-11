"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { addToCartAction } from "@/actions/user/cartActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { LoginRequiredDialog } from "@/components/shared/feedback/LoginRequiredDialog";
import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";
import { useMemberOnly } from "@/components/shared/feedback/useMemberOnly";
import { orderRoutes } from "@/config/user/orderNavigation";
import { userHeaderLinks } from "@/config/user/navigation";
import { cn } from "@/lib/cn";
import type { StoreProductDetail } from "@/service/product/detail/productDetailPort";

type ProductPurchasePanelProps = {
  product: StoreProductDetail;
};

const won = (value: number) => `₩${value.toLocaleString("ko-KR")}`;

function unique(values: string[]) {
  return [...new Set(values)].filter(Boolean);
}

/** 오른쪽 구매 영역: 가격 · 품절 임박 · 쿠폰 · 옵션 선택 · 수량 · 담기/구매 */
export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
  const options = product.options;
  const colors = unique(options.map((option) => option.color));
  // 판매 안 하는 옵션(비활성)의 사이즈는 버튼으로 만들지 않는다 (색상은 품절로 보여 준다)
  const enabledSizes = unique(
    options.filter((option) => option.enabled).map((option) => option.size)
  );
  const sizes =
    enabledSizes.length > 0 ? enabledSizes : unique(options.map((option) => option.size));
  const available = (option: (typeof options)[number]) => option.enabled && option.stock > 0;

  const firstAvailable = options.find(available);
  const [color, setColor] = useState(firstAvailable?.color ?? colors[0] ?? "");
  const [size, setSize] = useState(firstAvailable?.size ?? sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [couponTaken, setCouponTaken] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);
  /** 담기 완료 창에 보여 줄 내용 (null 이면 닫힘) */
  const [added, setAdded] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const [pending, startTransition] = useTransition();
  const couponGate = useMemberOnly("쿠폰 받기");
  const router = useRouter();
  const pathname = usePathname();

  const find = (c: string, s: string) =>
    options.find((option) => option.color === c && option.size === s);
  const selected = find(color, size);
  const basePrice = product.salePrice ?? product.price;
  const unitPrice = basePrice + (selected?.extraPrice ?? 0);
  const maxQuantity = Math.max(1, Math.min(product.maxPerOrder, selected?.stock ?? 1));
  const discount = product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  const canBuy = Boolean(selected && available(selected)) && product.saleStatus !== "SOLD_OUT";

  const lowOptions = options.filter(
    (option) => available(option) && option.stock <= product.lowStockThreshold
  );
  const lowLeft = lowOptions.length > 0 ? Math.min(...lowOptions.map((option) => option.stock)) : 0;
  const soldOutColors = colors.filter(
    (c) => !options.some((option) => option.color === c && available(option))
  );
  const soldOutSizes = sizes.filter(
    (s) => !options.some((option) => option.size === s && available(option))
  );
  const soldOutNotice = [
    soldOutSizes.length > 0 ? `${soldOutSizes.join(", ")} 사이즈` : "",
    soldOutColors.length > 0 ? `${soldOutColors.join(", ")} 컬러` : "",
  ]
    .filter(Boolean)
    .join(" 및 ");

  const pickColor = (next: string) => {
    setColor(next);
    const sameSize = find(next, size);
    if (!sameSize || !available(sameSize)) {
      const other = options.find((option) => option.color === next && available(option));
      if (other) setSize(other.size);
    }
    setQuantity(1);
  };

  /** 장바구니 담기 · 바로 구매하기 (바로 구매는 담은 줄 하나로 주문서를 연다) */
  const addToCart = (next: "cart" | "buy") => {
    if (!selected) return;
    startTransition(async () => {
      const done = await addToCartAction({
        productId: product.productId,
        optionId: selected.optionId,
        quantity,
        buyNow: next === "buy",
      });
      if (!done.ok) {
        if (done.loginRequired) {
          setLoginRequired(true);
          return;
        }
        setStatusError(true);
        setStatus(done.message);
        return;
      }
      if (next === "buy") {
        router.push(`${orderRoutes.checkout}?items=${encodeURIComponent(done.data.cartItemId)}`);
        return;
      }
      setStatusError(false);
      setStatus(null);
      const optionName = [selected.color, selected.size].filter(Boolean).join(" / ");
      setAdded(
        `${product.productName}${optionName ? `\n${optionName}` : ""} · ${quantity}개를 장바구니에 담았어요.`
      );
    });
  };

  return (
    <div className="flex flex-col">
      <p className="text-sm font-bold tracking-[0.12em] text-secondary sm:text-base">
        {product.shopUuid ? (
          <Link
            href={`/shops/${encodeURIComponent(product.shopUuid)}`}
            className="inline-flex items-center gap-1 hover:underline"
          >
            {product.shopName.toUpperCase()}
            <span aria-hidden="true">›</span>
          </Link>
        ) : (
          product.shopName.toUpperCase()
        )}
        {product.seasonLabel ? (
          <>
            {" "}
            <span className="mx-1 text-neutral-300">·</span>
            <span className="font-mono font-medium text-neutral-500">{product.seasonLabel}</span>
          </>
        ) : null}
      </p>
      <h1 className="mt-2 text-[28px] leading-tight font-bold text-neutral sm:text-4xl">
        {product.productName}
      </h1>
      {product.englishName ? (
        <p className="mt-1.5 text-sm text-neutral-500">{product.englishName}</p>
      ) : null}

      <p className="mt-5 flex flex-wrap items-center gap-3">
        <strong className="font-mono text-3xl font-bold text-neutral sm:text-[34px]">
          {won(unitPrice)}
        </strong>
        {product.salePrice ? (
          <>
            <span className="font-mono text-sm text-neutral-400 line-through">
              {won(product.price)}
            </span>
            <span className="rounded-md bg-tertiary px-2 py-1 text-[11px] font-bold text-secondary">
              {discount}% OFF
            </span>
          </>
        ) : null}
      </p>

      {lowOptions.length > 0 ? (
        <p className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-xs text-danger">
          <span className="rounded bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">
            ⚡ 품절임박
          </span>
          <span className="min-w-0 flex-1">
            현재 주문량 급증으로 일부 사이즈 및 컬러 재고가 얼마 남지 않았습니다.
          </span>
          <strong className="shrink-0">남은 수량 {lowLeft}개</strong>
        </p>
      ) : null}

      {product.coupon ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-line-soft bg-surface/60 px-4 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line-soft bg-white text-neutral-700">
            <DashboardIcon name="ticket" size={16} />
          </span>
          <span className="min-w-0 flex-1 text-xs">
            <strong className="block text-neutral">{product.coupon.title}</strong>
            <span className="text-[11px] text-neutral-500">{product.coupon.description}</span>
          </span>
          <button
            type="button"
            onClick={() =>
              void couponGate.guard(() => {
                setCouponTaken(true);
                setStatusError(false);
                setStatus("쿠폰을 받았어요. 주문서에서 바로 쓸 수 있어요.");
              })
            }
            disabled={couponTaken}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 hover:border-secondary disabled:text-secondary"
          >
            {couponTaken ? "받음" : "받기"}
            <DashboardIcon name={couponTaken ? "check" : "download"} size={12} />
          </button>
        </div>
      ) : null}

      {product.summary ? (
        <p className="mt-5 text-sm leading-7 text-neutral-700">{product.summary}</p>
      ) : null}

      {colors.length > 0 ? (
        <fieldset className="mt-6">
          <legend className="flex w-full items-center justify-between text-xs text-neutral-500">
            <span>색상 (COLOR)</span>
            <span className="font-semibold text-neutral">{color}</span>
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {colors.map((item) => {
              const soldOut = soldOutColors.includes(item);
              const active = item === color;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => pickColor(item)}
                  disabled={soldOut}
                  aria-pressed={active}
                  className={cn(
                    "flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-line-soft bg-white text-neutral-700 hover:border-secondary",
                    soldOut && "cursor-not-allowed border-line-soft bg-surface/60 text-neutral-300"
                  )}
                >
                  {item}
                  {soldOut ? (
                    <span className="rounded bg-neutral-100 px-1 text-[10px] text-neutral-400">
                      품절
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {sizes.length > 0 ? (
        <fieldset className="mt-5">
          <legend className="flex w-full items-center justify-between text-xs text-neutral-500">
            <span>사이즈 (SIZE)</span>
            <span className="font-semibold text-neutral">{size}</span>
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {sizes.map((item) => {
              const option =
                colors.length > 0 ? find(color, item) : options.find((o) => o.size === item);
              const soldOut = !option || !available(option);
              const low = option && !soldOut && option.stock <= product.lowStockThreshold;
              const active = item === size;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSize(item);
                    setQuantity(1);
                  }}
                  disabled={soldOut}
                  aria-pressed={active}
                  className={cn(
                    "flex h-11 items-center justify-center gap-1.5 rounded-xl border px-1 text-xs font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-line-soft bg-white text-neutral-700 hover:border-secondary",
                    soldOut &&
                      "cursor-not-allowed border-line-soft bg-surface/60 text-neutral-300 line-through"
                  )}
                >
                  {item}
                  {low ? (
                    <span className="rounded bg-danger/10 px-1 text-[10px] text-danger no-underline">
                      {option?.stock}점 남음
                    </span>
                  ) : soldOut ? (
                    <span className="rounded bg-neutral-100 px-1 text-[10px] text-neutral-400 no-underline">
                      품절
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <div className="mt-5 flex items-center justify-between">
        <span id="quantity-label" className="text-xs text-neutral-500">
          수량 (QUANTITY)
        </span>
        <div
          role="group"
          aria-labelledby="quantity-label"
          className="flex items-center rounded-lg border border-line-soft bg-white"
        >
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            aria-label="수량 줄이기"
            className="grid size-9 place-items-center text-neutral-700 disabled:text-neutral-300"
          >
            <DashboardIcon name="minus" size={14} />
          </button>
          <output aria-live="polite" className="w-8 text-center text-sm font-semibold text-neutral">
            {quantity}
          </output>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
            disabled={quantity >= maxQuantity}
            aria-label="수량 늘리기"
            className="grid size-9 place-items-center text-neutral-700 disabled:text-neutral-300"
          >
            <DashboardIcon name="plus" size={14} />
          </button>
        </div>
      </div>

      <p className="mt-4 flex items-center justify-between rounded-xl bg-surface/70 px-4 py-4">
        <span className="text-xs text-neutral-500">총 주문금액</span>
        <strong className="font-mono text-2xl font-bold text-neutral">
          {won(unitPrice * quantity)}
        </strong>
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!canBuy || pending}
          onClick={() => addToCart("cart")}
          className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-medium text-neutral transition-colors hover:border-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <DashboardIcon name="bag" size={16} />
          장바구니 담기
        </button>
        <button
          type="button"
          disabled={!canBuy || pending}
          onClick={() => addToCart("buy")}
          className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(19,56,38,0.7)] transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {canBuy ? "바로 구매하기" : "일시 품절"}
          <DashboardIcon name="arrowRight" size={16} />
        </button>
      </div>
      <p
        role="status"
        className={cn(
          "mt-2 min-h-4 text-center text-xs",
          statusError ? "text-danger" : "text-secondary"
        )}
      >
        {status}
      </p>

      <NoticeDialog
        open={added !== null}
        onClose={() => setAdded(null)}
        tone="success"
        title="장바구니에 상품이 담겼습니다"
        message={added ?? ""}
        secondary={{ label: "계속 쇼핑하기", onClick: () => setAdded(null) }}
        primary={{
          label: "장바구니 보기",
          // 창 상태도 지운다 (뒤로 와도 창이 다시 뜨지 않게)
          onClick: () => {
            setAdded(null);
            router.push(userHeaderLinks.cart);
          },
        }}
      />

      {couponGate.dialog}

      <LoginRequiredDialog
        open={loginRequired}
        onClose={() => setLoginRequired(false)}
        feature="장바구니"
        callbackPath={pathname}
      />

      <ul className="mt-2 flex flex-col gap-1.5 text-[11px]">
        {product.shippingNote ? (
          <li className="flex items-center justify-center gap-1.5 text-secondary">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {product.shippingNote}
          </li>
        ) : null}
        {soldOutNotice ? (
          <li className="flex items-center justify-center gap-1.5 text-neutral-500">
            <DashboardIcon name="info" size={12} />
            {soldOutNotice}는 전량 품절되었습니다.
          </li>
        ) : null}
      </ul>
    </div>
  );
}
