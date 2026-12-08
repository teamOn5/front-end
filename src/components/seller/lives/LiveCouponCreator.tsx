"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";

import { createCouponAction } from "@/app/(seller)/studio/[shopUuid]/coupons/actions";
import { CouponForm } from "@/components/seller/coupons/CouponForm";
import { CouponPreviewCard } from "@/components/seller/coupons/CouponPreviewCard";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import {
  toKstInput,
  validateCouponDraft,
  type CouponDraft,
  type CouponDraftErrors,
} from "@/lib/seller/couponRules";
import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";

const DAY = 86_400_000;

/** 쿠폰 관리의 새 쿠폰 기본값과 같고, 유형만 라이브 쿠폰으로 시작한다 */
function emptyLiveCoupon(now: number, liveDate: string): CouponDraft {
  const today = toKstInput(now).slice(0, 10);
  const until = liveDate && liveDate >= today ? liveDate : toKstInput(now + 30 * DAY).slice(0, 10);
  return {
    couponName: "",
    discountAmount: "5,000",
    minimumOrderAmount: "30,000",
    usableFrom: `${today}T00:00`,
    usableUntil: `${until}T23:59`,
    isActive: true,
    couponType: "LIVE",
    unlockViewerCount: "",
  };
}

/**
 * 라이브 등록 화면의 [새 라이브 쿠폰 만들기].
 * 쿠폰 관리의 쿠폰 생성 창(CouponForm)을 그대로 띄운다.
 * 라이브 등록 form 안에 form 을 겹칠 수 없어서 body 로 포털을 연다.
 */
export function LiveCouponCreator({
  shopUuid,
  now,
  liveDate,
  disabled,
  onCreated,
}: {
  shopUuid: string;
  now: number;
  /** 라이브 방송 날짜 (사용 기한 기본값) */
  liveDate: string;
  /** 이미 5개를 연결했으면 더 만들어도 연결할 수 없다 */
  disabled: boolean;
  onCreated: (created: ShopCoupon, coupons: ShopCoupon[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CouponDraft>(() => emptyLiveCoupon(now, liveDate));
  const [errors, setErrors] = useState<CouponDraftErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startPending] = useTransition();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const change = <K extends keyof CouponDraft>(key: K, value: CouponDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    const found = validateCouponDraft(draft, Date.now());
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    startPending(async () => {
      const result = await createCouponAction(shopUuid, draft);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setMessage(null);
      // 라이브 등록에는 라이브 쿠폰만 연결된다 (일반 쿠폰으로 만들면 목록에만 추가)
      onCreated(result.data.created, result.data.coupons);
      setOpen(false);
    });
  };

  const openDialog = () => {
    setDraft(emptyLiveCoupon(Date.now(), liveDate));
    setErrors({});
    setMessage(null);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        disabled={disabled}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line py-3 text-xs font-medium text-neutral-600 transition-colors hover:border-secondary hover:text-secondary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <DashboardIcon name="plusCircle" size={15} />
        {disabled ? "쿠폰은 5개까지 연결할 수 있어요" : "새 라이브 쿠폰 만들기"}
      </button>
      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-neutral/50 px-3 py-6 sm:px-6 sm:py-10"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
              // 포털이어도 React 이벤트는 바깥 라이브 등록 form 으로 올라가므로 여기서 끊는다
              onSubmit={(event) => event.stopPropagation()}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="새 쿠폰 생성"
                className="relative w-full max-w-5xl"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-bold text-white">쿠폰 등록 · 라이브 등록 중</p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="쿠폰 생성 창 닫기"
                    className="grid size-9 place-items-center rounded-full bg-white/90 text-neutral-700 hover:bg-white"
                  >
                    <DashboardIcon name="x" size={16} />
                  </button>
                </div>
                {message ? (
                  <p
                    role="alert"
                    className="mb-3 rounded-lg bg-white px-4 py-2.5 text-xs font-medium text-danger"
                  >
                    {message}
                  </p>
                ) : null}
                <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                  <CouponForm
                    draft={draft}
                    errors={errors}
                    pending={pending}
                    onChange={change}
                    onReset={() => {
                      setDraft(emptyLiveCoupon(Date.now(), liveDate));
                      setErrors({});
                    }}
                    onSubmit={submit}
                  />
                  <CouponPreviewCard
                    couponName={draft.couponName}
                    discountAmount={draft.discountAmount}
                    minimumOrderAmount={draft.minimumOrderAmount}
                    usableUntil={draft.usableUntil}
                  />
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
