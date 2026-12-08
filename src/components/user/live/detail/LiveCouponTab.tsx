"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { claimLiveCouponsAction } from "@/actions/live/liveActions";
import { cn } from "@/lib/cn";
import { dateTime, dDay, remaining, won } from "@/lib/live/liveRules";
import type { LiveCoupon, LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { LiveIcon } from "../LiveIcon";

/** (임시) 내 쿠폰함은 A팀원 화면. 주소가 정해지면 맞춘다 */
const MY_COUPONS_HREF = "/mypage/coupons";

/**
 * 쿠폰 탭. 라이브 쿠폰(LIVE-19 coupons)을 보여 주고 받는다(LIVE-26).
 * 시청자 수 조건(unlockViewerCount)이 있는 쿠폰은 공개(unlocked) 전까지 잠겨 있다.
 */
export function LiveCouponTab({
  detail,
  now,
  claimed,
  onClaimed,
}: {
  detail: LiveDetailBody;
  now: number;
  /** 받은 쿠폰 ID. 탭 점(받을 쿠폰 남음)을 계산하려고 오른쪽 패널이 들고 있다 */
  claimed: string[];
  onClaimed: (couponIds: string[]) => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const ended = detail.status === "TERMINATED";

  const claimable = claimableCoupons(detail.coupons, claimed, now);

  const claim = (couponIds: string[]) =>
    startTransition(async () => {
      const result = await claimLiveCouponsAction(detail.liveId, couponIds);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      onClaimed(result.data);
      setMessage(`쿠폰 ${result.data.length}장을 받았어요. 주문서에서 바로 쓸 수 있어요.`);
    });

  if (detail.coupons.length === 0) {
    return (
      <p className="m-4 rounded-xl border border-dashed border-line px-4 py-12 text-center text-sm text-neutral-500">
        이 라이브에는 쿠폰이 없어요.
      </p>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 px-4 pt-4 pb-4 sm:px-5">
      <div className="flex shrink-0 items-center gap-2 text-xs text-neutral-700">
        <span className="rounded-md bg-primary px-2 py-1 font-semibold text-white">
          쿠폰 {detail.coupons.length}개
        </span>
        <span className="min-w-0 flex-1 truncate">
          {ended ? "방송 종료 후에도 유효기간까지 사용 가능" : "발급 후 즉시 주문서 적용 가능"}
        </span>
        <span title="쿠폰은 한 주문에 하나만 쓸 수 있어요." className="text-neutral-400">
          <LiveIcon name="info" size={16} />
        </span>
      </div>

      <ul className="-mx-1 flex min-h-24 flex-1 flex-col gap-3.5 overflow-y-auto px-1 py-1">
        {detail.coupons.map((coupon) => (
          <CouponCard
            key={coupon.couponId}
            coupon={coupon}
            now={now}
            claimed={claimed.includes(coupon.couponId)}
            disabled={pending}
            onClaim={() => claim([coupon.couponId])}
          />
        ))}
      </ul>

      <button
        type="button"
        onClick={() => claim(claimable.map((coupon) => coupon.couponId))}
        disabled={pending || claimable.length === 0}
        className="mt-1 inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(19,56,38,0.7)] hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LiveIcon name="download" size={16} />
        {claimable.length > 0
          ? `쿠폰 모두 받기 (${claimable.length}장)`
          : "받을 수 있는 쿠폰을 모두 받았어요"}
      </button>
      <Link
        href={MY_COUPONS_HREF}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-surface text-sm font-medium text-neutral hover:bg-tertiary"
      >
        <LiveIcon name="ticket" size={16} />내 쿠폰함으로 이동하기
      </Link>
      <p role="status" className="min-h-4 shrink-0 text-center text-xs text-secondary">
        {message}
      </p>
    </div>
  );
}

/** 지금 받을 수 있는 쿠폰 (공개됨 · 아직 안 받음 · 기간 안 지남) */
export function claimableCoupons(coupons: LiveCoupon[], claimed: string[], now: number) {
  return coupons.filter(
    (coupon) => coupon.unlocked && !claimed.includes(coupon.couponId) && !expired(coupon, now)
  );
}

function expired(coupon: LiveCoupon, now: number) {
  return coupon.validUntil !== null && Date.parse(coupon.validUntil) <= now;
}

/** 쿠폰 왼쪽 큰 숫자 (정률: 15% / 정액: 20,000원) */
function couponHeadline(coupon: LiveCoupon) {
  if (coupon.discountType === "PERCENT") {
    return {
      value: String(coupon.discountValue),
      unit: "%",
      sub: coupon.maxDiscountAmount ? `최대 ${won(coupon.maxDiscountAmount)}원` : "정률 할인",
    };
  }
  return { value: won(coupon.discountValue), unit: "원", sub: "정액 할인" };
}

/**
 * 티켓 모양 쿠폰 한 장: 왼쪽 할인 금액 | 점선 | 오른쪽 이름·조건·남은 시간·받기.
 * 쿠폰 내용을 누르면 아래로 펼쳐져 잘린 이름과 자세한 조건을 모두 볼 수 있다.
 */
function CouponCard({
  coupon,
  now,
  claimed,
  disabled,
  onClaim,
}: {
  coupon: LiveCoupon;
  now: number;
  claimed: boolean;
  disabled: boolean;
  onClaim: () => void;
}) {
  const [open, setOpen] = useState(false);
  const left = remaining(coupon.validUntil, now);
  const day = dDay(coupon.validUntil, now);
  const headline = couponHeadline(coupon);
  const locked = !coupon.unlocked;
  const isExpired = expired(coupon, now);
  const muted = locked || isExpired;
  const pad = (value: number) => String(value).padStart(2, "0");
  const detailId = `live-coupon-detail-${coupon.couponId}`;

  return (
    <li
      className={cn(
        "relative shrink-0 overflow-hidden rounded-2xl border bg-white shadow-[0_6px_18px_-14px_rgba(19,56,38,0.45)]",
        muted ? "border-line-soft" : "border-accent-soft"
      )}
    >
      <div className="flex">
        {/* 왼쪽: 할인 금액 */}
        <div
          className={cn(
            "flex w-[92px] shrink-0 flex-col items-center justify-center gap-0.5 px-2 py-3 text-center sm:w-[100px]",
            muted ? "bg-surface text-neutral-400" : "bg-primary text-white"
          )}
        >
          <span className="text-[10px] font-semibold tracking-wider opacity-80">LIVE 한정</span>
          <strong
            className={cn(
              "font-mono leading-tight font-bold whitespace-nowrap",
              headline.value.length > 4 ? "text-base sm:text-lg" : "text-xl sm:text-2xl"
            )}
          >
            {headline.value}
            <span className="ml-0.5 text-xs font-semibold">{headline.unit}</span>
          </strong>
          <span className={cn("text-[10px]", muted ? "" : "text-accent-soft")}>{headline.sub}</span>
        </div>

        {/* 티켓 절취선 + 반원 홈 */}
        <span aria-hidden="true" className="relative w-0 border-l border-dashed border-line">
          <span className="absolute -top-2 -left-2 size-4 rounded-full border border-line-soft bg-white" />
          <span className="absolute -bottom-2 -left-2 size-4 rounded-full border border-line-soft bg-white" />
        </span>

        {/* 오른쪽: 이름·조건·남은 시간 (누르면 펼침) + 받기 */}
        <div className="flex min-w-0 flex-1 items-center gap-1 py-2 pr-3 pl-1.5">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={detailId}
            className="min-w-0 flex-1 rounded-xl px-2 py-1 text-left transition-colors hover:bg-surface/70"
          >
            <span
              className={cn(
                "flex items-start gap-1 text-sm leading-snug font-semibold",
                muted ? "text-neutral-500" : "text-neutral"
              )}
            >
              <span className={cn("min-w-0 flex-1", !open && "line-clamp-2")}>{coupon.name}</span>
              <LiveIcon
                name="arrowRight"
                size={14}
                className={cn(
                  "mt-0.5 shrink-0 text-neutral-400 transition-transform",
                  open ? "-rotate-90" : "rotate-90"
                )}
              />
            </span>
            <span className="mt-1 block truncate text-[11px] text-neutral-500">
              {coupon.minOrderAmount > 0
                ? `${won(coupon.minOrderAmount)}원 이상 구매 시`
                : "금액 조건 없음"}
              {" · 쇼핑몰 전 상품"}
            </span>
            {locked ? (
              <span className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-secondary">
                <LiveIcon name="lock" size={12} className="shrink-0" />
                <span className="truncate">
                  접속자 {won(coupon.unlockViewerCount)}명 달성 시 공개
                </span>
              </span>
            ) : coupon.validUntil ? (
              <span className="mt-1.5 flex items-center gap-1 font-mono text-[11px] text-secondary">
                <LiveIcon name="clock" size={12} className="shrink-0" />
                {isExpired ? (
                  "기간이 끝났어요"
                ) : (
                  <span className="truncate">
                    {day ? <span className="mr-1 font-semibold">{day}</span> : null}
                    {left.days > 0 ? `${left.days}일 ` : ""}
                    {pad(left.hours)}:{pad(left.minutes)}:{pad(left.seconds)} 남음
                  </span>
                )}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={onClaim}
            disabled={disabled || muted || claimed}
            aria-label={claimed ? "받은 쿠폰" : `${coupon.name} 받기`}
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full transition-colors disabled:cursor-not-allowed",
              claimed
                ? "bg-accent-soft text-secondary"
                : muted
                  ? "bg-surface text-neutral-300"
                  : "bg-tertiary text-primary hover:bg-accent-soft"
            )}
          >
            <LiveIcon name={claimed ? "check" : locked ? "lock" : "download"} size={16} />
          </button>
        </div>
      </div>

      {open ? (
        <dl
          id={detailId}
          className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-dashed border-line bg-surface/50 px-4 py-3 text-xs"
        >
          <dt className="text-neutral-500">할인</dt>
          <dd className="font-medium text-neutral">
            {coupon.discountType === "PERCENT"
              ? `${coupon.discountValue}% 할인${coupon.maxDiscountAmount ? ` (최대 ${won(coupon.maxDiscountAmount)}원)` : ""}`
              : `${won(coupon.discountValue)}원 할인`}
          </dd>
          <dt className="text-neutral-500">사용 조건</dt>
          <dd className="text-neutral">
            {coupon.minOrderAmount > 0
              ? `${won(coupon.minOrderAmount)}원 이상 구매 시 사용 가능`
              : "금액 조건 없이 사용 가능"}
          </dd>
          <dt className="text-neutral-500">적용 상품</dt>
          <dd className="text-neutral">이 라이브 쇼핑몰의 전 상품</dd>
          <dt className="text-neutral-500">유효기간</dt>
          <dd className="font-mono text-neutral">
            {coupon.validUntil ? `${dateTime(coupon.validUntil)}까지` : "기간 제한 없음"}
          </dd>
          {coupon.unlockViewerCount > 0 ? (
            <>
              <dt className="text-neutral-500">공개 조건</dt>
              <dd className="text-neutral">
                라이브 접속자 {won(coupon.unlockViewerCount)}명 이상
                {coupon.unlocked ? " · 달성 완료" : " · 미션 진행 중"}
              </dd>
            </>
          ) : null}
          <dt className="text-neutral-500">안내</dt>
          <dd className="text-neutral-700">
            한 주문에 쿠폰 하나만 쓸 수 있어요. 받은 쿠폰은 주문서에서 바로 적용돼요.
          </dd>
        </dl>
      ) : null}
    </li>
  );
}
