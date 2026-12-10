import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import {
  MypageEmpty,
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { ConfirmPurchaseButton } from "@/components/user/order/ConfirmPurchaseButton";
import { ORDER_TAB_BADGE } from "@/components/user/order/orderStatus";
import { OrderCard, Pill, ProductThumb } from "@/components/user/order/orderUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { currentTime, formatDot, formatDotTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";
import type { MyOrderCard, MyOrderTab } from "@/service/order/my/myOrderPort";
import { MY_ORDER_TABS } from "@/service/order/my/myOrderRules";

export const metadata: Metadata = {
  title: "주문 내역 관리 | LIVE PICK",
};

const STEP = 10;
type State = { tab: MyOrderTab; months: 1 | 3 | 6; keyword: string; limit: number };

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function hrefOf(state: State, patch: Partial<State>) {
  const next = { ...state, ...patch };
  if (!("limit" in patch)) next.limit = STEP;
  const params = new URLSearchParams();
  if (next.tab !== "ALL") params.set("tab", next.tab);
  if (next.months !== 1) params.set("months", String(next.months));
  if (next.keyword) params.set("q", next.keyword);
  if (next.limit > STEP) params.set("limit", String(next.limit));
  const query = params.toString();
  return query ? `${mypageRoutes.orders}?${query}` : mypageRoutes.orders;
}

/** yyyy-MM-dd (한국 날짜) */
function ymd(time: number) {
  return new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);
}

/**
 * 주문 내역 관리 (/mypage/orders?tab=&months=&q=&limit=)
 * GET /api/v1/orders (order-service)
 */
export default function MypageOrdersPage({ searchParams }: PageProps<"/mypage/orders">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersContent({ searchParams }: Pick<PageProps<"/mypage/orders">, "searchParams">) {
  const params = await searchParams;
  const tab = one(params.tab);
  const months = Number(one(params.months));
  const limit = Number.parseInt(one(params.limit) ?? "", 10);
  const state: State = {
    tab: MY_ORDER_TABS.some((item) => item.tab === tab) ? (tab as MyOrderTab) : "ALL",
    months: months === 3 || months === 6 ? months : 1,
    keyword: (one(params.q) ?? "").trim().slice(0, 30),
    limit: Number.isFinite(limit) && limit > STEP ? Math.min(limit, 100) : STEP,
  };

  const viewer = await requireUserViewer(mypageRoutes.orders);
  await connection();
  const now = currentTime();
  const from = ymd(now - state.months * 30 * 86_400_000);
  const to = ymd(now);
  const response = await myOrderService().getOrders(viewer, { ...state, from, to });
  const list = response.data;

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[{ label: "마이페이지", href: mypageRoutes.home }, { label: "주문 내역 관리" }]}
        title="주문 내역 관리"
        description="주문 이력을 조회하고, 주문 상태·결제 정보·배송 현황 및 취소 내역을 확인하고 관리합니다."
      />

      <OrderCard className="flex flex-col gap-4 px-6 py-6">
        <nav aria-label="주문 상태" className="flex flex-wrap gap-2">
          {MY_ORDER_TABS.map((item) => {
            const active = state.tab === item.tab;
            const count = list?.counts[item.tab] ?? 0;
            return (
              <Link
                key={item.tab}
                href={hrefOf(state, { tab: item.tab })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs",
                  active ? "bg-primary text-white" : "bg-surface text-neutral-700 hover:bg-tertiary"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "rounded px-1.5 font-mono text-[11px]",
                    active
                      ? "bg-white/15"
                      : item.tab === "CANCELED" || item.tab === "PAID"
                        ? "bg-[#fde8e8] text-danger"
                        : item.tab === "IN_DELIVERY"
                          ? "bg-accent-soft text-secondary"
                          : "bg-white"
                  )}
                >
                  {count}
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex gap-1 rounded-lg bg-surface p-1 text-xs">
            {([1, 3, 6] as const).map((value) => (
              <Link
                key={value}
                href={hrefOf(state, { months: value })}
                className={cn(
                  "rounded-md px-4 py-1.5",
                  state.months === value
                    ? "bg-primary text-white"
                    : "text-neutral-700 hover:bg-white"
                )}
              >
                {value === 1 ? "최근 1개월" : `${value}개월`}
              </Link>
            ))}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-surface px-4 py-2 font-mono text-xs text-neutral">
            <DashboardIcon name="calendar" size={14} />
            {formatDot(`${from}T00:00:00+09:00`)} ~ {formatDot(`${to}T00:00:00+09:00`)}
          </span>
          <form action={mypageRoutes.orders} className="flex min-w-0 flex-1 gap-3">
            {state.tab !== "ALL" && <input type="hidden" name="tab" value={state.tab} />}
            {state.months !== 1 && <input type="hidden" name="months" value={state.months} />}
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">주문 검색</span>
              <DashboardIcon
                name="search"
                size={15}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500"
              />
              <input
                type="search"
                name="q"
                defaultValue={state.keyword}
                maxLength={30}
                placeholder="주문번호, 쇼핑몰명, 상품명 검색"
                className="h-10 w-full rounded-lg bg-surface pr-3 pl-10 text-xs outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-secondary-300"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-4 text-xs text-neutral-700 hover:bg-tertiary"
            >
              <DashboardIcon name="sliders" size={14} />
              필터
            </button>
          </form>
        </div>
      </OrderCard>

      {!list && (
        <p className="mt-6 text-sm text-danger">
          {response.message || "주문 내역을 불러오지 못했어요."}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-8">
        {list && list.cards.length === 0 && (
          <MypageEmpty>조건에 맞는 주문 내역이 없어요.</MypageEmpty>
        )}
        {list?.cards.map((card) => (
          <OrderListCard key={`${card.order.orderId}-${card.shop.orderShopId}`} card={card} />
        ))}
      </div>

      {list?.hasMore && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-secondary">
            <span className="size-1.5 rounded-full bg-secondary" />
            LOAD MORE ORDERS (SCROLL OR CLICK)
          </p>
          <Link
            href={hrefOf(state, { limit: state.limit + STEP })}
            scroll={false}
            className="rounded-lg bg-white px-10 py-3 text-xs text-neutral shadow-sm hover:bg-surface"
          >
            이전 주문 <b>{STEP}건</b> 더 불러오기
          </Link>
        </div>
      )}
    </MypageMain>
  );
}

function OrderListCard({ card }: { card: MyOrderCard }) {
  const { order, shop, tab } = card;
  const badge = ORDER_TAB_BADGE[tab as Exclude<MyOrderTab, "ALL">];
  const [date, time] = formatDotTime(order.orderedAt).split(" ");
  const seconds = String(new Date(order.orderedAt).getSeconds()).padStart(2, "0");
  const inquiry = (
    <Link
      href={orderRoutes.inquiry}
      className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3.5 py-2.5 text-xs text-neutral-700 hover:bg-tertiary"
    >
      <DashboardIcon name="chat" size={14} />
      문의하기
    </Link>
  );

  return (
    <section>
      <h2 className="mb-3 flex items-baseline gap-3 px-1">
        <span className="text-lg text-neutral">{date}</span>
        <span className="font-mono text-xs text-neutral-500">
          TIMESTAMP: {time}:{seconds} KST
        </span>
      </h2>
      <OrderCard as="article" className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-6 py-4">
          <p className="flex flex-wrap items-center gap-3 text-xs text-neutral-700">
            <b className="font-mono text-sm text-neutral">{order.orderNumber}</b>
            <span className="rounded-md bg-white px-2 py-1 text-neutral">{shop.shopName}</span>
            {order.paymentLabel && tab !== "CANCELED" && (
              <span>결제수단: {order.paymentLabel}</span>
            )}
          </p>
          <span className="flex gap-2">
            {tab === "CANCELED" && (
              <Link
                href={orderRoutes.inquiry}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs text-neutral-700 hover:text-primary"
              >
                <DashboardIcon name="chat" size={14} />
                문의하기
              </Link>
            )}
            <Link
              href={orderRoutes.detail(order.orderId)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs text-neutral hover:text-primary"
            >
              주문 상세 조회
              <DashboardIcon name="arrowRight" size={14} />
            </Link>
          </span>
        </div>
        <div className="px-6 py-6">
          <p className="flex items-center gap-2 font-mono text-xs text-neutral-700">
            <Pill tone={badge.tone}>{order.status === "CREATED" ? "결제 대기" : badge.label}</Pill>
            SKU: {shop.items[0]?.sku ?? shop.items[0]?.productId.slice(0, 12).toUpperCase()}
          </p>
          {shop.items.map((item, index) => {
            const last = index === shop.items.length - 1;
            const discount =
              item.regularUnitPrice > item.saleUnitPrice
                ? Math.round(
                    ((item.regularUnitPrice - item.saleUnitPrice) / item.regularUnitPrice) * 100
                  )
                : 0;
            return (
              <div key={item.orderItemId} className="mt-5 flex flex-wrap items-end gap-4">
                <div className="flex min-w-0 flex-1 gap-4">
                  <ProductThumb src={item.imageUrl} alt={item.productName} size={92} />
                  <div className="min-w-0">
                    <p className="text-lg font-medium text-neutral">{item.productName}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      옵션: {item.optionName ?? "-"} | 수량: {item.quantity}개
                    </p>
                    <p className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-2xl font-semibold text-neutral">
                        {formatPrice(item.lineAmount)}
                      </span>
                      {item.quantity > 1 && (
                        <span className="text-xs text-neutral-500">
                          (개당 {formatPrice(item.saleUnitPrice)})
                        </span>
                      )}
                      {discount > 0 && (
                        <>
                          <span className="font-mono text-xs text-neutral-500 line-through">
                            {formatPrice(item.regularUnitPrice * item.quantity)}
                          </span>
                          <span className="text-xs font-semibold text-danger">{discount}% OFF</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                {last && tab !== "CANCELED" && (
                  <div className="flex flex-wrap items-start gap-2">
                    {tab === "IN_DELIVERY" && (
                      <>
                        <Link
                          href={`${orderRoutes.delivery(order.orderId)}?shop=${encodeURIComponent(shop.orderShopId)}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-800"
                        >
                          <DashboardIcon name="truck" size={15} />
                          배송조회
                        </Link>
                        <Link
                          href={orderRoutes.return(order.orderId)}
                          className="rounded-lg bg-surface px-4 py-2.5 text-xs text-neutral-700 hover:bg-tertiary"
                        >
                          반품 신청
                        </Link>
                      </>
                    )}
                    {tab === "PAID" && (
                      <Link
                        href={orderRoutes.cancel(order.orderId)}
                        className="rounded-lg bg-surface px-4 py-2.5 text-xs text-neutral-700 hover:bg-tertiary"
                      >
                        주문 취소
                      </Link>
                    )}
                    {tab === "DELIVERED" && <ConfirmPurchaseButton orderId={order.orderId} />}
                    {inquiry}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </OrderCard>
    </section>
  );
}
