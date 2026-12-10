"use client";

import Link from "next/link";
import { useState } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { formatWon } from "@/lib/money";
import type { MyOrderDetail } from "@/service/order/my/myOrderPort";

import { OrderCard, Pill, ProductThumb } from "./orderUi";

/** 주문 상품 목록 (쇼핑몰·입점사별 배송 묶음). 체크·접기는 화면에서만 */
export function OrderShopGroups({ order }: { order: MyOrderDetail }) {
  const allIds = order.shops.flatMap((shop) => shop.items.map((item) => item.orderItemId));
  const [checked, setChecked] = useState<Set<string>>(() => new Set(allIds.slice(0, 1)));
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const itemCount = allIds.length;

  const toggle = (ids: string[], on: boolean) =>
    setChecked((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex flex-wrap items-center gap-3 text-xl text-neutral">
          주문 상품 목록 (쇼핑몰·입점사별 배송 묶음)
          <Pill>
            총 {order.shops.length}개 입점몰 / {itemCount}개 품목
          </Pill>
        </h2>
        <p className="flex items-center gap-3 text-xs text-neutral-700">
          <span className="flex items-center gap-1.5">
            <DashboardIcon name="fileText" size={14} className="text-secondary" />
            입점사별 묶음 배송 단위로 관리 및 부분 취소가 가능합니다.
          </span>
          <button
            type="button"
            onClick={() => toggle(allIds, true)}
            className="font-medium text-neutral hover:text-primary"
          >
            전체 선택
          </button>
          <span className="text-neutral-300">|</span>
          <button
            type="button"
            onClick={() => toggle(allIds, false)}
            className="hover:text-primary"
          >
            선택 해제
          </button>
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-6">
        {order.shops.map((shop) => {
          const ids = shop.items.map((item) => item.orderItemId);
          const open = !closed.has(shop.orderShopId);
          const coupon = order.coupons.find((entry) => entry.orderShopId === shop.orderShopId);
          const live = shop.items.some((item) => item.purchaseChannel === "LIVE");
          return (
            <OrderCard key={shop.orderShopId} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-6 py-4">
                <p className="flex items-center gap-2 text-lg text-neutral">
                  <DashboardIcon name="store" size={18} />
                  {shop.shopName}
                  {shop.deliveryFee === 0 && <Pill tone="mint">직송 배송</Pill>}
                </p>
                <span className="flex items-center gap-3 text-xs text-neutral-700">
                  <Link
                    href={orderRoutes.inquiry}
                    className="flex items-center gap-1 hover:text-primary"
                  >
                    <DashboardIcon name="phone" size={13} />
                    고객센터 문의
                  </Link>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setClosed((prev) => {
                        const next = new Set(prev);
                        if (open) next.add(shop.orderShopId);
                        else next.delete(shop.orderShopId);
                        return next;
                      })
                    }
                    className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 hover:text-primary"
                  >
                    그룹 접기/펼치기
                    <DashboardIcon
                      name={open ? "chevronDown" : "chevronRight"}
                      size={13}
                      className={cn(open && "rotate-180")}
                    />
                  </button>
                </span>
              </div>

              {open && (
                <>
                  <div className="hidden grid-cols-[32px_minmax(0,1fr)_80px_140px_140px] items-center gap-4 border-b border-line-soft px-6 py-3 text-[11px] text-neutral-500 md:grid">
                    <input
                      type="checkbox"
                      aria-label={`${shop.shopName} 전체 선택`}
                      checked={ids.every((id) => checked.has(id))}
                      onChange={(event) => toggle(ids, event.target.checked)}
                      className="size-4 accent-primary"
                    />
                    <span className="pl-20">상품 / 옵션 상세 정보</span>
                    <span className="text-center">수량</span>
                    <span className="text-right">정상가 / 판매가</span>
                    <span className="text-right">실 결제금액</span>
                  </div>
                  {shop.items.map((item, index) => (
                    <div
                      key={item.orderItemId}
                      className={cn(
                        "grid grid-cols-[32px_minmax(0,1fr)] items-center gap-4 px-6 py-5 md:grid-cols-[32px_minmax(0,1fr)_80px_140px_140px]",
                        index % 2 === 1 && "bg-surface/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        aria-label={`${item.productName} 선택`}
                        checked={checked.has(item.orderItemId)}
                        onChange={(event) => toggle([item.orderItemId], event.target.checked)}
                        className="size-4 accent-primary"
                      />
                      <div className="flex min-w-0 items-center gap-4">
                        <ProductThumb src={item.imageUrl} alt={item.productName} size={68} />
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-neutral-500">
                            {item.sku ?? item.productId}
                          </p>
                          <p className="mt-1 truncate text-base text-neutral">{item.productName}</p>
                          <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                            옵션: {item.optionName ?? "-"}
                          </p>
                        </div>
                      </div>
                      <span className="hidden text-center text-xs text-neutral-700 md:block">
                        {item.quantity}개
                      </span>
                      <span className="hidden text-right font-mono text-xs text-neutral-500 md:block">
                        {item.regularUnitPrice > item.saleUnitPrice ? (
                          <span className="line-through">
                            {formatWon(item.regularUnitPrice * item.quantity)}
                          </span>
                        ) : (
                          formatWon(item.regularUnitPrice * item.quantity)
                        )}
                      </span>
                      <span className="col-start-2 text-right text-xl font-semibold text-neutral md:col-start-auto">
                        {formatWon(item.lineAmount - item.couponDiscountAmount)}
                      </span>
                    </div>
                  ))}

                  {coupon && (
                    <div className="mx-6 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border-l-4 border-secondary bg-surface px-6 py-5">
                      <div className="min-w-0">
                        <p className="flex flex-wrap gap-1.5 text-[10px]">
                          {live && (
                            <span className="rounded bg-[#fde8e8] px-1.5 py-0.5 font-semibold text-danger">
                              LIVE 한정
                            </span>
                          )}
                          <span className="rounded bg-white px-1.5 py-0.5 text-neutral-700">
                            {shop.shopName}
                          </span>
                          <span className="rounded bg-white px-1.5 py-0.5 text-neutral-700">
                            {coupon.issuerType === "SELLER" ? "스토어 쿠폰" : "플랫폼 쿠폰"}
                          </span>
                        </p>
                        <p className="mt-2 text-lg text-neutral">{coupon.couponName}</p>
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-700">
                          <span className="flex items-center gap-1">
                            <DashboardIcon name="cash" size={12} />
                            {formatWon(coupon.minimumOrderAmount)} 이상 결제 시 사용 가능
                          </span>
                          <span className="flex items-center gap-1">
                            <DashboardIcon name="store" size={12} />
                            해당 쇼핑몰 전 상품 적용 가능
                          </span>
                          {coupon.maxDiscountAmount !== null && (
                            <span>· 최대 {formatWon(coupon.maxDiscountAmount)} 할인</span>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-semibold text-neutral">
                          {formatWon(coupon.discountAmount)}
                        </p>
                        <p className="mt-1 text-[11px] text-neutral-500">
                          {coupon.discountType === "PERCENT"
                            ? `${coupon.discountRate ?? 0}% 할인 적용`
                            : "정액 할인"}
                        </p>
                        <Link
                          href={`/shops/${encodeURIComponent(shop.shopId)}`}
                          className="mt-2 inline-block rounded-lg bg-accent px-4 py-2 text-xs font-medium text-primary hover:brightness-95"
                        >
                          쇼핑몰 바로가기
                        </Link>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-6 py-4 text-[11px] text-neutral-700">
                <p>
                  <span className="flex items-center gap-1.5">
                    <DashboardIcon name="truck" size={13} />
                    배송비 정책:{" "}
                    {shop.deliveryFee === 0
                      ? "무료배송 (묶음배송 적용 완료)"
                      : `기본 배송비 ${formatWon(shop.deliveryFee)}`}
                  </span>
                  <span className="mt-0.5 block">
                    {shop.shopName} 배송비:{" "}
                    <b className="text-neutral">
                      {shop.deliveryFee === 0 ? "₩0 (무료)" : formatWon(shop.deliveryFee)}
                    </b>
                  </span>
                </p>
                <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <span>
                    상품소계:{" "}
                    <b className="font-mono text-neutral">{formatWon(shop.productAmount)}</b>
                  </span>
                  <span>
                    쿠폰할인:{" "}
                    <b className="font-mono text-danger">-{formatWon(shop.discountAmount)}</b>
                  </span>
                  <span>
                    배송비: <b className="font-mono text-neutral">{formatWon(shop.deliveryFee)}</b>
                  </span>
                  <span className="text-sm">
                    결제소계:{" "}
                    <b className="text-lg text-neutral">{formatWon(shop.paymentAmount)}</b>
                  </span>
                </p>
              </div>
            </OrderCard>
          );
        })}
      </div>
    </section>
  );
}
