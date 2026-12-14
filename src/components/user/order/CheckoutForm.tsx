"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { placeOrderAction } from "@/actions/user/orderActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { AddressFormModal } from "@/components/user/mypage/address/AddressFormModal";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { randomId } from "@/lib/randomId";
import type { CartShop } from "@/service/cart/cartPort";
import { cartTotals } from "@/service/cart/cartRules";
import { MAX_ADDRESS_COUNT, type DeliveryAddress } from "@/service/profile/address/addressPort";

import { AmountRow, OrderCard, Pill, Price, ProductThumb, signed } from "./orderUi";
import { TossPaymentPanel, type TossPayment } from "./TossPaymentPanel";

const REQUESTS = [
  "부재 시 경비실에 맡겨주세요",
  "문 앞에 놓아주세요",
  "배송 전 연락 바랍니다",
  "택배함에 넣어주세요",
  "직접 받겠습니다",
];

const TERMS = [
  "[필수] 토스페이먼츠 전자금융거래 이용약관 동의",
  "[필수] 개인정보 수집 및 제3자 제공 동의 (입점 셀러 및 배송사)",
  "[필수] 상품/주문 정보 및 취소/환불 규정 확인 동의",
];

const TERM_BODIES = [
  "토스페이먼츠가 제공하는 전자지급결제대행 서비스 이용에 관한 약관입니다. 결제 정보는 토스페이먼츠에서 안전하게 처리됩니다.",
  "주문 처리와 배송을 위해 수령인 이름·연락처·주소를 입점 셀러와 배송사에 제공합니다. 제공 기간은 배송 완료 후 3개월입니다.",
  "주문 상품의 정보와 가격, 배송 예정일, 취소·반품·환불 규정을 확인했습니다.",
];

/** 토스페이 등록 결제수단 (결제위젯이 고르는 값의 화면 표시) */
const METHODS = [
  {
    id: "card",
    name: "현대카드 (1029)",
    sub: "M포인트 5% 사용 가능",
    badge: "기본",
    icon: "card" as const,
  },
  {
    id: "bank",
    name: "토스뱅크 계좌 (8821)",
    sub: "잔액: 1,450,000원",
    badge: null,
    icon: "bank" as const,
  },
];

const KIND_LABEL: Record<string, string> = { HOME: "집", OFFICE: "회사", ETC: "기타" };

/** 주문서 작성 및 결제 */
export function CheckoutForm({
  shops,
  cartItemIds,
  addresses,
  gatewayPending = false,
  tossClientKey = null,
}: {
  shops: CartShop[];
  cartItemIds: string[];
  addresses: DeliveryAddress[];
  /** 결제위젯 클라이언트 키가 없어 결제창을 열 수 없음 */
  gatewayPending?: boolean;
  /** 토스 결제위젯 클라이언트 키 (진짜 결제). 가짜 모드면 null */
  tossClientKey?: string | null;
}) {
  const router = useRouter();
  const [idempotencyKey] = useState(() => randomId());
  /** 화면이 잠기기 전의 연속 클릭도 한 번만 보낸다 */
  const sending = useRef(false);
  const [addressId, setAddressId] = useState(
    addresses.find((address) => address.isDefault)?.addressId ?? addresses[0]?.addressId ?? null
  );
  const [picking, setPicking] = useState(false);
  /** 주문서에서 바로 새 배송지 추가 (마이페이지로 이동하지 않는다) */
  const [adding, setAdding] = useState(false);
  const address = addresses.find((entry) => entry.addressId === addressId) ?? null;
  const [request, setRequest] = useState(address?.deliveryMemo || REQUESTS[0]);
  const [method, setMethod] = useState(METHODS[0].id);
  const [installment, setInstallment] = useState("0");
  const [openTerm, setOpenTerm] = useState<number | null>(null);
  const [agreed, setAgreed] = useState<boolean[]>(TERMS.map(() => false));
  const [error, setError] = useState<string | null>(null);
  /** 접수됐지만 결제하지 못한 주문 (같은 주문서를 다시 보내지 않는다) */
  const [placed, setPlaced] = useState<(TossPayment & { orderId: string }) | null>(null);
  const [pending, startTransition] = useTransition();

  const picked = new Set(cartItemIds);
  const totals = cartTotals({ cartId: "", shops }, picked);
  const allAgreed = agreed.every(Boolean);
  const live = shops
    .flatMap((shop) => shop.items)
    .find((item) => item.purchaseChannel === "LIVE" && item.contentId);

  const pay = () => {
    if (!address) return setError("배송지를 등록해 주세요.");
    if (!allAgreed) return setError("필수 약관에 모두 동의해 주세요.");
    if (sending.current) return;
    sending.current = true;
    setError(null);
    startTransition(async () => {
      const done = await placeOrderAction({
        cartItemIds,
        addressId,
        deliveryRequest: request,
        idempotencyKey,
      });
      if (!done.ok) {
        sending.current = false;
        setError(done.message);
        return;
      }
      if (done.data.redirectTo) {
        router.push(done.data.redirectTo);
        return;
      }
      // 클라이언트 키가 있으면 아래 결제위젯(TossPaymentPanel)이 열린다
      setPlaced(done.data);
    });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex min-w-0 flex-col gap-6">
        <OrderCard className="px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-lg text-neutral">
              <span className="flex size-8 items-center justify-center rounded-lg bg-surface">
                <DashboardIcon name="truck" size={17} />
              </span>
              배송지 정보
              {address?.isDefault && <Pill tone="mint">기본 배송지</Pill>}
            </h2>
            <button
              type="button"
              onClick={() => setPicking((prev) => !prev)}
              aria-expanded={picking}
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-2 text-xs text-neutral-700 hover:bg-tertiary"
            >
              <DashboardIcon name="swap" size={14} />
              배송지 변경
            </button>
          </div>

          {picking && (
            <ul className="mt-4 flex flex-col gap-2">
              {addresses.map((entry) => (
                <li key={entry.addressId}>
                  <button
                    type="button"
                    onClick={() => {
                      setAddressId(entry.addressId);
                      if (entry.deliveryMemo) setRequest(entry.deliveryMemo);
                      setPicking(false);
                    }}
                    className={cn(
                      "w-full rounded-xl border px-4 py-3 text-left text-xs",
                      entry.addressId === addressId
                        ? "border-secondary bg-accent-soft/40"
                        : "border-line-soft hover:bg-surface"
                    )}
                  >
                    <b className="text-sm text-neutral">{entry.label}</b> · {entry.recipientName} ·{" "}
                    {entry.address1}
                  </button>
                </li>
              ))}
              <li>
                {addresses.length < MAX_ADDRESS_COUNT ? (
                  <button
                    type="button"
                    onClick={() => setAdding(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-soft px-4 py-3 text-xs text-secondary hover:border-secondary hover:bg-surface"
                  >
                    <DashboardIcon name="plus" size={14} />새 배송지 추가 ({addresses.length}/
                    {MAX_ADDRESS_COUNT})
                  </button>
                ) : (
                  <p className="text-xs text-neutral-500">
                    배송지는 최대 {MAX_ADDRESS_COUNT}개까지 등록할 수 있어요.{" "}
                    <Link href={mypageRoutes.addresses} className="text-secondary underline">
                      배송지 관리
                    </Link>
                  </p>
                )}
              </li>
            </ul>
          )}

          {address ? (
            <div className="mt-4 rounded-xl bg-surface px-5 py-4">
              <p className="flex flex-wrap items-center gap-2 text-sm text-neutral">
                <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] text-white">
                  {KIND_LABEL[address.kind] ?? address.label}
                </span>
                <b className="text-base">{address.recipientName}</b>
                <span className="font-mono text-xs text-neutral-700">{address.phone}</span>
              </p>
              <p className="mt-2 text-sm text-neutral">
                [{address.zipCode}] {address.address1} {address.address2}
              </p>
              {live && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-secondary">
                  <DashboardIcon name="info" size={13} />
                  라이브 주문 배송은 방송 종료 후 익일 정오 일괄 출고 예정입니다.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-surface px-5 py-6 text-center text-sm text-neutral-500">
              등록된 배송지가 없어요.{" "}
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="text-secondary underline"
              >
                배송지 추가하기
              </button>
            </p>
          )}

          {adding && (
            <AddressFormModal
              open
              address={null}
              registeredCount={addresses.length}
              onClose={() => setAdding(false)}
              onSaved={(saved) => {
                // 저장한 배송지를 바로 이번 주문 배송지로 고른다 (목록은 서버 새로고침으로 들어온다)
                setAddressId(saved.addressId);
                if (saved.deliveryMemo) setRequest(saved.deliveryMemo);
                setPicking(false);
              }}
            />
          )}

          <label className="mt-5 block">
            <span className="text-xs font-medium text-neutral-700">배송 요청사항</span>
            <span className="relative mt-2 block">
              <select
                value={REQUESTS.includes(request) ? request : "__custom"}
                onChange={(event) =>
                  setRequest(event.target.value === "__custom" ? "" : event.target.value)
                }
                className="h-12 w-full appearance-none rounded-xl bg-surface px-4 text-sm text-neutral outline-none focus:ring-2 focus:ring-secondary-300"
              >
                {REQUESTS.map((value) => (
                  <option key={value}>{value}</option>
                ))}
                <option value="__custom">직접 입력</option>
              </select>
              <DashboardIcon
                name="chevronDown"
                size={16}
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
              />
            </span>
            {!REQUESTS.includes(request) && (
              <input
                value={request}
                maxLength={100}
                onChange={(event) => setRequest(event.target.value)}
                placeholder="배송 요청사항을 입력해 주세요 (100자 이내)"
                className="mt-2 h-11 w-full rounded-xl bg-surface px-4 text-sm outline-none focus:ring-2 focus:ring-secondary-300"
              />
            )}
          </label>
        </OrderCard>

        <OrderCard className="px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-lg text-neutral">
              <span className="flex size-8 items-center justify-center rounded-lg bg-surface">
                <DashboardIcon name="box" size={17} />
              </span>
              주문 상품 정보
              <Pill>총 {totals.selectedCount}건</Pill>
            </h2>
            <p className="text-xs text-neutral-500">입점 스토어별 개별 배송 정책이 적용됩니다.</p>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            {shops.map((shop) => {
              const shopTotal = totals.shops.find((entry) => entry.shopId === shop.shopId)!;
              const coupon = shop.coupons.find(
                (entry) => entry.userCouponId === shop.appliedCouponId
              );
              const items = shop.items.filter((item) => picked.has(item.cartItemId));
              if (items.length === 0) return null;
              return (
                <div key={shop.shopId} className="rounded-xl bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <p className="flex items-center gap-2 text-sm text-neutral">
                      <DashboardIcon name="store" size={15} />
                      {shop.shopName}
                      {items.some((item) => item.purchaseChannel === "LIVE") && (
                        <span className="rounded bg-line-soft px-1.5 py-0.5 text-[10px] text-neutral-700">
                          라이브 공식 제휴
                        </span>
                      )}
                    </p>
                    <span className="text-xs text-secondary">
                      {shopTotal.deliveryFee === 0 ? (
                        items.some((item) => item.purchaseChannel === "LIVE") ? (
                          "무료배송 (라이브 단독 특가)"
                        ) : (
                          "무료배송"
                        )
                      ) : (
                        <span className="font-mono text-neutral-700">
                          배송비 +{formatPrice(shopTotal.deliveryFee)}
                        </span>
                      )}
                    </span>
                  </div>
                  {items.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="mt-3 flex items-center gap-4 rounded-xl bg-white p-4"
                    >
                      <ProductThumb src={item.imageUrl} alt={item.productName} size={72} />
                      <div className="min-w-0 flex-1">
                        {item.exclusive && (
                          <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] text-white">
                            단독특가
                          </span>
                        )}
                        <p className="mt-1 truncate text-sm text-neutral">{item.productName}</p>
                        <p className="mt-1 text-xs text-neutral-500">
                          옵션: {item.optionName} / 수량: {item.quantity}개
                        </p>
                      </div>
                      <Price value={item.saleUnitPrice * item.quantity} className="text-xl" />
                    </div>
                  ))}
                  {shopTotal.couponDiscount > 0 && coupon ? (
                    <p className="mt-3 flex justify-between px-1 text-xs text-neutral-700">
                      <span className="flex items-center gap-1.5">
                        <DashboardIcon name="ticket" size={14} />
                        스토어 쿠폰 할인 적용 ({coupon.name})
                      </span>
                      <span className="font-mono text-danger">
                        {signed(shopTotal.couponDiscount, "-")}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-3 flex justify-between px-1 text-xs text-neutral-500">
                      스토어 기본 배송 정책 적용
                      <span>
                        {shopTotal.deliveryFee > 0
                          ? `배송비 ${formatPrice(shopTotal.deliveryFee)} 부과`
                          : "무료배송"}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </OrderCard>

        <OrderCard className="px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-lg text-neutral">
              <span className="flex size-8 items-center justify-center rounded-lg bg-surface">
                <DashboardIcon name="card" size={17} />
              </span>
              결제 수단
            </h2>
            <Pill>
              <DashboardIcon name="lock" size={12} />
              토스페이먼츠(Toss Payments) 보안 결제
            </Pill>
          </div>
          {gatewayPending ? (
            <p className="mt-5 rounded-xl bg-surface px-4 py-4 text-xs leading-5 text-neutral-700">
              결제창이 아직 연결되지 않아 지금은 결제할 수 없어요. 주문만 접수되며, 15분 안에
              결제되지 않으면 자동으로 취소돼요.
            </p>
          ) : tossClientKey ? (
            // 실제 결제 수단(카드 · 간편결제)은 토스 결제위젯이 보여 준다. 예시 카드 · 계좌는 그리지 않는다
            <p className="mt-5 rounded-xl bg-surface px-4 py-4 text-xs leading-5 text-neutral-700">
              결제하기를 누르면 주문이 접수되고, 토스페이먼츠 결제창에서 결제 수단을 고를 수 있어요.
            </p>
          ) : (
            <>
              <div className="mt-5 flex w-40 flex-col gap-3 rounded-xl bg-primary p-4 text-white">
                <span className="flex items-center justify-between">
                  <DashboardIcon name="signal" size={18} />
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-primary">
                    추천
                  </span>
                </span>
                <span className="text-sm">
                  토스페이
                  <span className="block text-[11px] text-white/70">원클릭 간편결제</span>
                </span>
              </div>
              <div className="mt-4 rounded-xl bg-surface p-4">
                <p className="flex flex-wrap justify-between gap-2 text-xs text-neutral-700">
                  토스페이 등록 결제수단 선택
                  <span className="text-neutral-500">생체인증/비밀번호 간편결제</span>
                </p>
                <div
                  className="mt-3 grid gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label="결제수단"
                >
                  {METHODS.map((entry) => {
                    const active = method === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setMethod(entry.id)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-4 py-4 text-left",
                          active ? "bg-white shadow-sm" : "bg-white/50 text-neutral-500"
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                            active ? "border-primary" : "border-line"
                          )}
                        >
                          {active && <span className="size-2.5 rounded-full bg-primary" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-sm text-neutral">
                            {entry.name}
                            {entry.badge && (
                              <Pill tone="mint" className="px-1.5 py-0">
                                {entry.badge}
                              </Pill>
                            )}
                          </span>
                          <span className="text-[11px] text-neutral-500">{entry.sub}</span>
                        </span>
                        <DashboardIcon name={entry.icon} size={17} />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs text-neutral-700">
                    할부 개월수
                    <span className="relative mt-2 block">
                      <select
                        value={installment}
                        onChange={(event) => setInstallment(event.target.value)}
                        disabled={method !== "card"}
                        className="h-11 w-full appearance-none rounded-lg bg-white px-4 text-sm text-neutral outline-none disabled:text-neutral-400"
                      >
                        <option value="0">일시불 결제</option>
                        {[2, 3, 6, 12].map((month) => (
                          <option key={month} value={month}>
                            {month}개월 {month <= 3 ? "(무이자)" : ""}
                          </option>
                        ))}
                      </select>
                      <DashboardIcon
                        name="chevronDown"
                        size={15}
                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
                      />
                    </span>
                  </label>
                  <div className="text-xs text-neutral-700">
                    현금영수증 및 결제 알림
                    <p className="mt-2 flex h-11 items-center justify-between rounded-lg bg-white px-4 text-sm text-neutral">
                      토스앱 푸시 알림 전송
                      <DashboardIcon name="checkCircle" size={18} className="text-secondary" />
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </OrderCard>

        <OrderCard className="px-6 py-6">
          <h2 className="text-lg text-neutral">약관 동의</h2>
          <label className="mt-4 flex items-center gap-3 rounded-xl bg-surface px-4 py-4 text-sm text-neutral">
            <input
              type="checkbox"
              checked={allAgreed}
              onChange={(event) => setAgreed(TERMS.map(() => event.target.checked))}
              className="size-5 accent-primary"
            />
            주문 내용 확인 및 전자금융 결제 서비스 약관에 모두 동의합니다.
          </label>
          <ul className="mt-3 flex flex-col gap-2.5 px-1">
            {TERMS.map((term, index) => (
              <li
                key={term}
                className="flex items-center justify-between gap-3 text-xs text-neutral-700"
              >
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={agreed[index]}
                    onChange={(event) =>
                      setAgreed((prev) =>
                        prev.map((value, position) =>
                          position === index ? event.target.checked : value
                        )
                      )
                    }
                    className="size-4 accent-primary"
                  />
                  {term}
                </label>
                <button
                  type="button"
                  onClick={() => setOpenTerm(openTerm === index ? null : index)}
                  aria-expanded={openTerm === index}
                  className="shrink-0 text-neutral-500 underline"
                >
                  보기
                </button>
              </li>
            ))}
          </ul>
          {openTerm !== null && (
            <p className="mt-3 rounded-lg bg-surface px-4 py-3 text-[11px] leading-5 text-neutral-700">
              {TERM_BODIES[openTerm]}
            </p>
          )}
        </OrderCard>
      </div>

      <OrderCard as="aside" className="px-6 py-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
        <h2 className="text-lg font-semibold text-neutral">최종 결제 금액</h2>
        <div className="mt-5 flex flex-col gap-3">
          <AmountRow label="총 상품 금액" value={formatPrice(totals.productAmount)} />
          <AmountRow
            label="스토어 쿠폰 할인"
            value={<span className="text-secondary">{signed(totals.couponDiscount, "-")}</span>}
          />
          <div>
            <AmountRow label="총 배송비 합계" value={signed(totals.deliveryFee, "+")} />
            <ul className="mt-1.5 flex flex-col gap-1 text-[11px] text-neutral-500">
              {shops.map((shop) => {
                const fee =
                  totals.shops.find((entry) => entry.shopId === shop.shopId)?.deliveryFee ?? 0;
                return (
                  <li key={shop.shopId} className="flex justify-between">
                    <span>· {shop.shopName}</span>
                    <span>{fee === 0 ? "0원 (무료)" : `+${formatPrice(fee)}`}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="mt-5 rounded-xl bg-surface px-4 py-4">
          <div className="flex items-end justify-between gap-2">
            <span className="text-sm text-neutral">최종 결제 금액</span>
            <Price
              value={totals.total}
              className="text-[28px] leading-none"
              unitClassName="text-base"
            />
          </div>
          <p className="mt-2 text-right text-[11px] text-secondary">
            {gatewayPending ? "부가세 포함" : "부가세 포함"}
          </p>
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-[#fde8e8] px-3 py-2.5 text-xs text-danger">
            {error}
          </p>
        )}
        {placed && tossClientKey && <TossPaymentPanel clientKey={tossClientKey} payment={placed} />}
        {placed && !tossClientKey && (
          <p role="status" className="mt-4 rounded-lg bg-surface px-3 py-2.5 text-xs leading-5">
            주문이 접수되었어요 (결제 예정 {formatPrice(placed.amount)}). 결제는 완료되지 않았어요.{" "}
            <Link href={orderRoutes.detail(placed.orderId)} className="text-secondary underline">
              주문 상세 보기
            </Link>
          </p>
        )}
        <button
          type="button"
          onClick={pay}
          disabled={pending || placed !== null || totals.selectedCount === 0}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-base font-semibold text-white hover:bg-primary-800 disabled:opacity-60"
        >
          <DashboardIcon name="lock" size={17} />
          {pending
            ? "요청 중…"
            : placed
              ? "주문 접수됨"
              : `${formatPrice(totals.total)} ${gatewayPending ? "주문 접수하기" : "결제하기"}`}
        </button>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-surface px-4 py-3 text-[11px] leading-4 text-neutral-700">
          <DashboardIcon name="shieldCheck" size={15} className="shrink-0 text-secondary" />
          토스페이먼츠(주)의 256bit SSL 암호화 결제 엔진으로 안전하게 보호됩니다.
        </p>
        <div className="mt-5 text-[11px] leading-5 text-neutral-500">
          <p className="flex items-center gap-1.5 font-medium text-neutral-700">
            <DashboardIcon name="info" size={13} />
            결제 안내 사항
          </p>
          <p>· 라이브 한정 할인 및 특가 사은품은 결제 순서대로 수량이 마감될 수 있습니다.</p>
          <p>
            {gatewayPending
              ? "· 주문 후 15분 안에 결제되지 않으면 주문이 자동 취소됩니다."
              : "· 무통장 가상계좌의 경우 24시간 내 미입금 시 자동 주문 취소 처리됩니다."}
          </p>
        </div>
      </OrderCard>
    </div>
  );
}
