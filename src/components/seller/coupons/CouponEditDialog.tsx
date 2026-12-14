"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";

import {
  getCouponAction,
  updateCouponAction,
} from "@/app/(seller)/studio/[shopUuid]/coupons/actions";
import {
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
} from "@/components/seller/common/studioUi";
import {
  COUPON_LIMITS,
  type CouponUpdateBody,
  type ShopCoupon,
  type ShopCouponDetail,
} from "@/service/coupon/manage/couponManagePort";

type Form = {
  couponName: string;
  couponDescription: string;
  totalQuantity: string;
  perUserLimit: string;
  startAt: string;
  endAt: string;
  active: boolean;
};

function toForm(coupon: ShopCouponDetail): Form {
  return {
    couponName: coupon.couponName,
    couponDescription: coupon.couponDescription ?? "",
    totalQuantity: coupon.totalQuantity === null ? "" : String(coupon.totalQuantity),
    perUserLimit: String(coupon.perUserLimit),
    startAt: coupon.startAt.slice(0, 16),
    endAt: coupon.endAt.slice(0, 16),
    active: coupon.isActive,
  };
}

/** 바뀐 값만 보낸다 (손대지 않은 시각을 다시 보내면 "시작 시각 변경"으로 거절될 수 있다) */
function changes(before: Form, after: Form): CouponUpdateBody {
  const body: CouponUpdateBody = {};
  const name = after.couponName.trim();
  if (name !== before.couponName) body.couponName = name;
  if (after.couponDescription !== before.couponDescription) {
    body.couponDescription = after.couponDescription.trim();
  }
  if (after.totalQuantity && after.totalQuantity !== before.totalQuantity) {
    body.totalQuantity = Number(after.totalQuantity);
  }
  if (after.perUserLimit && after.perUserLimit !== before.perUserLimit) {
    body.perUserLimit = Number(after.perUserLimit);
  }
  if (after.startAt !== before.startAt) body.startAt = `${after.startAt}:00`;
  if (after.endAt !== before.endAt) body.endAt = `${after.endAt}:59`;
  if (after.active !== before.active) body.active = after.active;
  return body;
}

/** 쿠폰 수정 창. 열 때 상세를 다시 읽는다 */
export function CouponEditDialog({
  shopUuid,
  coupon,
  onClose,
  onSaved,
}: {
  shopUuid: string;
  coupon: ShopCoupon;
  onClose: () => void;
  onSaved: (coupons: ShopCoupon[]) => void;
}) {
  const [before, setBefore] = useState<Form | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let alive = true;
    getCouponAction(shopUuid, coupon.shopCouponId).then((result) => {
      if (!alive) return;
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setBefore(toForm(result.data));
      setForm(toForm(result.data));
    });
    return () => {
      alive = false;
    };
  }, [shopUuid, coupon.shopCouponId]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const change = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  const submit = () => {
    if (!before || !form) return;
    if (!form.couponName.trim()) {
      setMessage("쿠폰명을 입력해 주세요.");
      return;
    }
    if (!form.startAt || !form.endAt || form.endAt <= form.startAt) {
      setMessage("종료 일시는 시작 일시보다 뒤여야 해요.");
      return;
    }
    const body = changes(before, form);
    if (Object.keys(body).length === 0) {
      onClose();
      return;
    }
    startTransition(async () => {
      const result = await updateCouponAction(shopUuid, coupon.shopCouponId, body);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      onSaved(result.data);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="coupon-edit-title"
        className="w-full max-w-md rounded-2xl bg-white p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="coupon-edit-title" className="text-base font-semibold text-neutral">
          쿠폰 수정
        </h2>
        <p className="mt-1 text-[11px] text-neutral-500">
          할인 조건과 쿠폰 유형은 바꿀 수 없어요. 필요하면 새 쿠폰을 발행해 주세요.
        </p>

        {form ? (
          <div className="mt-4 flex flex-col gap-3">
            <Field label="쿠폰명">
              <input
                className={studioInputClass}
                value={form.couponName}
                maxLength={Math.max(COUPON_LIMITS.nameMax, before?.couponName.length ?? 0)}
                onChange={(event) => change("couponName", event.target.value)}
              />
            </Field>
            <Field label="설명">
              <input
                className={studioInputClass}
                value={form.couponDescription}
                maxLength={COUPON_LIMITS.descriptionMax}
                onChange={(event) => change("couponDescription", event.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="총 발급 수량 (비우면 유지)">
                <input
                  className={studioInputClass}
                  inputMode="numeric"
                  placeholder="무제한"
                  value={form.totalQuantity}
                  onChange={(event) =>
                    change("totalQuantity", event.target.value.replace(/\D/g, "").slice(0, 9))
                  }
                />
              </Field>
              <Field label="1인당 발급 제한">
                <input
                  className={studioInputClass}
                  inputMode="numeric"
                  value={form.perUserLimit}
                  onChange={(event) =>
                    change("perUserLimit", event.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                />
              </Field>
            </div>
            <Field label="발급 시작">
              <input
                type="datetime-local"
                className={studioInputClass}
                value={form.startAt}
                onChange={(event) => change("startAt", event.target.value)}
              />
            </Field>
            <Field label="발급 종료">
              <input
                type="datetime-local"
                className={studioInputClass}
                value={form.endAt}
                onChange={(event) => change("endAt", event.target.value)}
              />
            </Field>
            <label className="flex items-center gap-2 text-xs text-neutral-700">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(event) => change("active", event.target.checked)}
              />
              활성 (끄면 발급이 멈춰요)
            </label>
          </div>
        ) : (
          !message && <p className="mt-4 text-xs text-neutral-500">불러오는 중...</p>
        )}

        {message ? (
          <p role="alert" className="mt-3 text-xs text-danger">
            {message}
          </p>
        ) : null}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={studioOutlineButtonClass} onClick={onClose}>
            닫기
          </button>
          <button
            type="button"
            className={studioPrimaryButtonClass}
            disabled={!form || pending}
            onClick={submit}
          >
            {pending ? "저장 중" : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-neutral-700">
      {label}
      {children}
    </label>
  );
}
