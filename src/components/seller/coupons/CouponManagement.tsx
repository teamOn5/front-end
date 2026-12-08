"use client";

import { useRef, useState, useTransition } from "react";

import { createCouponAction } from "@/app/(seller)/studio/[shopUuid]/coupons/actions";
import {
  StudioNoticeBar,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  toKstInput,
  validateCouponDraft,
  type CouponDraft,
  type CouponDraftErrors,
} from "@/lib/seller/couponRules";
import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";

import { CouponForm } from "./CouponForm";
import { CouponPolicyCard, CouponPreviewCard } from "./CouponPreviewCard";
import { CouponTable } from "./CouponTable";

type CouponManagementProps = {
  shopUuid: string;
  initialCoupons: ShopCoupon[];
  now: number;
};

const DAY = 86_400_000;

/** 오늘 00:00 ~ 30일 뒤 23:59 (한국 시각) */
function emptyDraft(now: number): CouponDraft {
  const today = toKstInput(now).slice(0, 10);
  const until = toKstInput(now + 30 * DAY).slice(0, 10);
  return {
    couponName: "",
    discountAmount: "5,000",
    minimumOrderAmount: "30,000",
    usableFrom: `${today}T00:00`,
    usableUntil: `${until}T23:59`,
    isActive: true,
    couponType: "GENERAL",
    unlockViewerCount: "",
  };
}

/** 쿠폰 등록 및 관리 (오너·직원 공통) */
export function CouponManagement({ shopUuid, initialCoupons, now }: CouponManagementProps) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [draft, setDraft] = useState<CouponDraft>(() => emptyDraft(now));
  const [errors, setErrors] = useState<CouponDraftErrors>({});
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLElement>(null);

  const change = <K extends keyof CouponDraft>(key: K, value: CouponDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const focus = (target: HTMLElement | null) => {
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    target?.focus({ preventScroll: true });
  };

  const submit = () => {
    const found = validateCouponDraft(draft, Date.now());
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ tone: "error", text: "입력값을 확인해 주세요." });
      return;
    }
    startTransition(async () => {
      const result = await createCouponAction(shopUuid, draft);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setCoupons(result.data.coupons);
      setDraft(emptyDraft(Date.now()));
      setErrors({});
      setNotice({
        tone: "success",
        text: draft.isActive
          ? `'${result.data.created.couponName}' 쿠폰을 등록했어요. 쇼핑몰에 바로 노출돼요.`
          : `'${result.data.created.couponName}' 쿠폰을 비활성 상태로 저장했어요.`,
      });
    });
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-wide text-neutral-500">
            STORE OPERATIONS
            <span className="size-1 rounded-full bg-neutral-300" aria-hidden="true" />
            <span className="font-medium text-secondary">정액 할인 정책 가이드 준수</span>
          </p>
          <h1 className="mt-2 text-2xl font-bold text-neutral sm:text-[28px]">쿠폰 등록 및 관리</h1>
          <p className="mt-1.5 text-xs text-neutral-500 sm:text-[13px]">
            원(₩) 단위 고정 금액 할인 쿠폰을 생성하고, 다운로드 기간과 사용 유효기간을 설정합니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => focus(listRef.current)}
            className={studioOutlineButtonClass}
          >
            <DashboardIcon name="list" size={16} />
            쿠폰 목록 보기
          </button>
          <button
            type="button"
            onClick={() => focus(formRef.current)}
            className={studioPrimaryButtonClass}
          >
            <DashboardIcon name="plus" size={16} />
            신규 쿠폰 등록
          </button>
        </div>
      </header>

      <StudioNoticeBar notice={notice} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] sm:gap-6">
        <CouponForm
          ref={formRef}
          draft={draft}
          errors={errors}
          pending={pending}
          onChange={change}
          onReset={() => {
            setDraft(emptyDraft(Date.now()));
            setErrors({});
          }}
          onSubmit={submit}
        />
        <div
          className={cn(
            "flex flex-col gap-5 sm:gap-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]"
          )}
        >
          <CouponPreviewCard
            couponName={draft.couponName}
            discountAmount={draft.discountAmount}
            minimumOrderAmount={draft.minimumOrderAmount}
            usableUntil={draft.usableUntil}
          />
          <CouponPolicyCard />
        </div>
      </div>

      <CouponTable ref={listRef} coupons={coupons} />
    </div>
  );
}
