"use client";

import { forwardRef, useId, type ReactNode } from "react";

import {
  studioCardClass,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type { CouponDraft, CouponDraftErrors } from "@/lib/seller/couponRules";
import { parseAmount } from "@/lib/seller/productRules";
import { COUPON_LIMITS, RECOMMENDED_COUPONS } from "@/service/coupon/manage/couponManagePort";

type CouponFormProps = {
  draft: CouponDraft;
  errors: CouponDraftErrors;
  pending: boolean;
  onChange: <K extends keyof CouponDraft>(key: K, value: CouponDraft[K]) => void;
  onReset: () => void;
  onSubmit: () => void;
};

function formatAmount(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 9);
  return digits ? Number(digits).toLocaleString("ko-KR") : "";
}

function Required() {
  return (
    <span className="ml-0.5 text-danger" aria-hidden="true">
      *
    </span>
  );
}

function Hint({ id, error, children }: { id: string; error?: string; children: ReactNode }) {
  return error ? (
    <p id={id} role="alert" className="mt-1.5 text-[11px] text-danger">
      {error}
    </p>
  ) : (
    <div id={id} className="mt-1.5 text-[11px] leading-relaxed text-neutral-400">
      {children}
    </div>
  );
}

/** 신규 쿠폰 생성 (정액·기간 기반·수량 무제한) */
export const CouponForm = forwardRef<HTMLElement, CouponFormProps>(function CouponForm(
  { draft, errors, pending, onChange, onReset, onSubmit },
  ref
) {
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    amount: `${uid}-amount`,
    minimum: `${uid}-minimum`,
    from: `${uid}-from`,
    until: `${uid}-until`,
    unlock: `${uid}-unlock`,
  };
  const live = draft.couponType === "LIVE";
  const amount = parseAmount(draft.discountAmount);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={`${uid}-title`}
      className={cn(
        studioCardClass,
        "scroll-mt-[calc(var(--header-h)+1rem)] p-5 outline-none sm:p-6"
      )}
    >
      <div className="flex flex-col gap-3 border-b border-line-soft pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line-soft bg-page text-neutral-700">
            <DashboardIcon name="plus" size={16} />
          </span>
          <div>
            <h2 id={`${uid}-title`} className="text-base font-semibold text-neutral">
              신규 쿠폰 생성
            </h2>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              오직 유효기간 기반으로 자유롭게 발급되는 정액 할인권
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-surface px-2.5 py-1 text-[11px] text-neutral-700">
          <DashboardIcon name="info" size={13} />
          수량 제한 없음 (무제한)
        </span>
      </div>

      <form
        noValidate
        className="mt-5 flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-neutral">
            쿠폰 종류
            <Required />
          </legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="쿠폰 종류">
            {(
              [
                { value: "GENERAL", title: "일반 쿠폰", text: "쇼핑몰 어디서나 받는 쿠폰" },
                {
                  value: "LIVE",
                  title: "라이브 쿠폰",
                  text: "라이브에 연결해 방송 중에만 받는 쿠폰",
                },
              ] as const
            ).map((option) => {
              const active = (draft.couponType ?? "GENERAL") === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange("couponType", option.value)}
                  className={cn(
                    "rounded-lg border px-3.5 py-2.5 text-left transition-colors",
                    active
                      ? "border-secondary bg-tertiary/40 ring-1 ring-secondary"
                      : "border-line-soft bg-white hover:border-secondary"
                  )}
                >
                  <span className="block text-xs font-semibold text-neutral">{option.title}</span>
                  <span className="mt-0.5 block text-[11px] text-neutral-500">{option.text}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {live ? (
          <div>
            <label htmlFor={ids.unlock} className="mb-2 block text-xs font-semibold text-neutral">
              공개 조건 (시청자 수)
            </label>
            <div className="relative">
              <input
                id={ids.unlock}
                inputMode="numeric"
                value={draft.unlockViewerCount ?? ""}
                onChange={(event) =>
                  onChange("unlockViewerCount", formatAmount(event.target.value))
                }
                placeholder="비우면 방송 시작부터 공개"
                aria-invalid={errors.unlockViewerCount ? true : undefined}
                aria-describedby={`${ids.unlock}-hint`}
                className={cn(studioInputClass, "pr-24")}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-neutral-400">
                명 돌파 시 공개
              </span>
            </div>
            <Hint id={`${ids.unlock}-hint`} error={errors.unlockViewerCount}>
              라이브 등록 화면에서 이 쿠폰을 방송에 연결할 수 있어요.
            </Hint>
          </div>
        ) : null}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor={ids.name} className="text-xs font-semibold text-neutral">
              쿠폰명
              <Required />
            </label>
            <span className="font-mono text-[10px] text-neutral-400">
              {draft.couponName.length}/{COUPON_LIMITS.nameMax}자
            </span>
          </div>
          <input
            id={ids.name}
            value={draft.couponName}
            maxLength={COUPON_LIMITS.nameMax}
            onChange={(event) => onChange("couponName", event.target.value)}
            placeholder="예: 봄맞이 감사 5,000원 특별 할인 쿠폰"
            aria-invalid={errors.couponName ? true : undefined}
            aria-describedby={`${ids.name}-hint`}
            className={studioInputClass}
          />
          <Hint id={`${ids.name}-hint`} error={errors.couponName}>
            고객 쇼핑몰 상품 상세 및 주문서에서 직관적으로 노출되는 명칭입니다.
          </Hint>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={ids.amount} className="mb-2 block text-xs font-semibold text-neutral">
              할인 혜택 (원 단위 고정)
              <Required />
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-neutral-500">
                ₩
              </span>
              <input
                id={ids.amount}
                inputMode="numeric"
                value={draft.discountAmount}
                onChange={(event) => onChange("discountAmount", formatAmount(event.target.value))}
                placeholder="5,000"
                aria-invalid={errors.discountAmount ? true : undefined}
                aria-describedby={`${ids.amount}-hint`}
                className={cn(studioInputClass, "pr-9 pl-8 font-semibold")}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-neutral-400">
                원
              </span>
            </div>
            <Hint id={`${ids.amount}-hint`} error={errors.discountAmount}>
              <span className="flex items-start gap-1 text-secondary">
                <DashboardIcon name="checkCircle" size={12} className="mt-px shrink-0" />
                LIVE PICK 쿠폰 정책에 따라 정액(₩) 할인만 등록 가능합니다.
              </span>
            </Hint>
          </div>
          <div>
            <label htmlFor={ids.minimum} className="mb-2 block text-xs font-semibold text-neutral">
              최소 주문 금액 조건
              <Required />
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-neutral-500">
                ₩
              </span>
              <input
                id={ids.minimum}
                inputMode="numeric"
                value={draft.minimumOrderAmount}
                onChange={(event) =>
                  onChange("minimumOrderAmount", formatAmount(event.target.value))
                }
                placeholder="30,000"
                aria-invalid={errors.minimumOrderAmount ? true : undefined}
                aria-describedby={`${ids.minimum}-hint`}
                className={cn(studioInputClass, "pr-24 pl-8 font-semibold")}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-neutral-400">
                원 이상 구매 시
              </span>
            </div>
            <Hint id={`${ids.minimum}-hint`} error={errors.minimumOrderAmount}>
              해당 금액 이상 단일 주문 건에만 할인이 적용됩니다.
            </Hint>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs text-neutral-500">추천 정액 금액:</p>
          <div className="flex flex-wrap gap-2">
            {RECOMMENDED_COUPONS.map((item) => {
              const active = amount === item.amount;
              return (
                <button
                  key={item.amount}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChange("discountAmount", item.amount.toLocaleString("ko-KR"));
                    onChange("minimumOrderAmount", item.minimumOrder.toLocaleString("ko-KR"));
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-xs transition-colors",
                    active
                      ? "border-2 border-primary font-bold text-primary"
                      : "border-line text-neutral-700 hover:border-secondary"
                  )}
                >
                  ₩{item.amount.toLocaleString("ko-KR")}{" "}
                  <span className="text-[10px] font-normal text-neutral-400">({item.hint})</span>
                </button>
              );
            })}
          </div>
        </div>

        <fieldset className="rounded-xl border border-line-soft bg-page/50 p-4">
          <legend className="sr-only">발급 및 유효 일정 설정</legend>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              aria-hidden="true"
              className="flex items-center gap-1.5 text-xs font-semibold text-neutral"
            >
              <DashboardIcon name="calendar" size={14} />
              발급 및 유효 일정 설정
            </p>
            <span className="rounded bg-tertiary/70 px-2 py-0.5 text-[10px] font-medium text-secondary">
              기간 내 무제한 다운로드 가능
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-[11px]">
            <span className="text-neutral-700">사용 유효기간 (결제 시 사용 가능 기간)</span>
            <span className="text-secondary">다운로드 후 기간 내 자유롭게 사용 가능</span>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div>
              <label htmlFor={ids.from} className="sr-only">
                사용 시작 일시
              </label>
              <input
                id={ids.from}
                type="datetime-local"
                value={draft.usableFrom}
                onChange={(event) => onChange("usableFrom", event.target.value)}
                aria-invalid={errors.usableFrom ? true : undefined}
                aria-describedby={errors.usableFrom ? `${ids.from}-error` : undefined}
                className={cn(studioInputClass, "h-10 text-xs")}
              />
              {errors.usableFrom ? (
                <p id={`${ids.from}-error`} role="alert" className="mt-1 text-[11px] text-danger">
                  {errors.usableFrom}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor={ids.until} className="sr-only">
                사용 종료 일시
              </label>
              <input
                id={ids.until}
                type="datetime-local"
                value={draft.usableUntil}
                onChange={(event) => onChange("usableUntil", event.target.value)}
                aria-invalid={errors.usableUntil ? true : undefined}
                aria-describedby={errors.usableUntil ? `${ids.until}-error` : undefined}
                className={cn(studioInputClass, "h-10 text-xs")}
              />
              {errors.usableUntil ? (
                <p id={`${ids.until}-error`} role="alert" className="mt-1 text-[11px] text-danger">
                  {errors.usableUntil}
                </p>
              ) : null}
            </div>
          </div>
          <p className="mt-2 text-[10px] text-neutral-400">한국 시각 기준</p>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-neutral">쿠폰 노출 상태</legend>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-8">
            <label className="inline-flex items-center gap-2 text-xs text-neutral">
              <input
                type="radio"
                name={`${uid}-active`}
                checked={draft.isActive}
                onChange={() => onChange("isActive", true)}
                className="size-4 accent-primary"
              />
              즉시 활성화 (쇼핑몰 노출)
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-neutral-500">
              <input
                type="radio"
                name={`${uid}-active`}
                checked={!draft.isActive}
                onChange={() => onChange("isActive", false)}
                className="size-4 accent-primary"
              />
              비활성화 (임시 저장 및 대기)
            </label>
          </div>
        </fieldset>

        <div className="flex justify-end gap-2 border-t border-line-soft pt-5">
          <button
            type="button"
            onClick={onReset}
            className={cn(studioOutlineButtonClass, "h-11")}
            disabled={pending}
          >
            초기화
          </button>
          <button type="submit" className={cn(studioPrimaryButtonClass, "h-11")} disabled={pending}>
            <DashboardIcon name="checkCircle" size={16} />
            {pending ? "등록 중…" : "쿠폰 등록 완료"}
          </button>
        </div>
      </form>
    </section>
  );
});
