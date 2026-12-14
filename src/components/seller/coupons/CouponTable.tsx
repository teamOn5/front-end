"use client";

import { forwardRef, useState } from "react";

import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { cn } from "@/lib/cn";
import {
  COUPON_STATUS_LABEL,
  type ShopCoupon,
  type ShopCouponStatus,
} from "@/service/coupon/manage/couponManagePort";

type Tab = "ALL" | "ISSUING" | "ENDED";

const TABS: { value: Tab; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "ISSUING", label: "진행 중" },
  { value: "ENDED", label: "종료됨" },
];

const STATUS_STYLE: Record<ShopCouponStatus, string> = {
  ISSUING: "border-secondary/40 bg-tertiary/50 text-secondary",
  SCHEDULED: "border-sky-200 bg-sky-50 text-sky-700",
  ENDED: "border-line bg-surface text-neutral-400",
  INACTIVE: "border-amber-200 bg-amber-50 text-amber-800",
};

function won(value: number | null) {
  return `₩${(value ?? 0).toLocaleString("ko-KR")}`;
}

type CouponTableProps = {
  coupons: ShopCoupon[];
  onEdit: (coupon: ShopCoupon) => void;
  /** 삭제는 쇼핑몰 오너만 */
  onDelete: ((coupon: ShopCoupon) => void) | null;
  pending: boolean;
};

/** 등록된 쿠폰 목록 (전체 / 진행 중 / 종료됨) */
export const CouponTable = forwardRef<HTMLElement, CouponTableProps>(function CouponTable(
  { coupons, onEdit, onDelete, pending },
  ref
) {
  const [tab, setTab] = useState<Tab>("ALL");
  const count = (value: Tab) =>
    value === "ALL" ? coupons.length : coupons.filter((coupon) => coupon.status === value).length;
  const shown = tab === "ALL" ? coupons : coupons.filter((coupon) => coupon.status === tab);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="coupon-list-title"
      className={cn(
        studioCardClass,
        "scroll-mt-[calc(var(--header-h)+1rem)] overflow-hidden outline-none"
      )}
    >
      <div className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <h2
          id="coupon-list-title"
          className="flex items-center gap-2 text-base font-semibold text-neutral"
        >
          등록된 쿠폰 목록
          <span className="rounded-full bg-tertiary px-2 py-0.5 text-[11px] font-bold text-secondary">
            {coupons.length}건
          </span>
        </h2>
        <div
          role="tablist"
          aria-label="쿠폰 상태"
          className="flex w-fit gap-1 rounded-xl bg-page p-1"
        >
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={tab === item.value}
              onClick={() => setTab(item.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs transition-colors",
                tab === item.value
                  ? "bg-white font-semibold text-neutral shadow-sm"
                  : "text-neutral-500"
              )}
            >
              {item.label} ({count(item.value)})
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] text-left">
          <caption className="sr-only">등록된 쿠폰 목록</caption>
          <thead className="border-y border-line-soft bg-page/60 text-[11px] text-neutral-500">
            <tr>
              <th scope="col" className="py-3 pl-6 font-medium">
                쿠폰명
              </th>
              <th scope="col" className="w-28 py-3 font-medium">
                할인 혜택
              </th>
              <th scope="col" className="w-32 py-3 font-medium">
                사용 최소 기준
              </th>
              <th scope="col" className="w-40 py-3 font-medium">
                다운로드 가능 기간
              </th>
              <th scope="col" className="w-40 py-3 font-medium">
                사용 유효기간
              </th>
              <th scope="col" className="w-24 py-3 font-medium">
                발급 현황
              </th>
              <th scope="col" className="w-28 py-3 text-center font-medium">
                운영 상태
              </th>
              <th scope="col" className="w-28 py-3 pr-6 text-center font-medium">
                관리
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {shown.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-sm text-neutral-500">
                  해당하는 쿠폰이 없어요.
                </td>
              </tr>
            ) : (
              shown.map((coupon) => {
                const ended = coupon.status === "ENDED";
                return (
                  <tr key={coupon.shopCouponId} className="align-middle">
                    <td className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line-soft text-neutral-500">
                          <DashboardIcon name={ended ? "clock" : "ticket"} size={16} />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "truncate text-[13px] font-semibold",
                              ended ? "text-neutral-500" : "text-neutral"
                            )}
                          >
                            {coupon.couponType === "LIVE" ? (
                              <span className="mr-1.5 inline-flex rounded bg-primary px-1.5 py-0.5 align-middle font-mono text-[9px] font-bold text-accent">
                                LIVE
                              </span>
                            ) : null}
                            {coupon.couponName}
                          </p>
                          <p className="mt-0.5 text-[10px] text-neutral-400">
                            {coupon.createdAt
                              ? `등록일: ${kstDateTime(coupon.createdAt).slice(0, 10)} · `
                              : ""}
                            {ended
                              ? "유효기간 경과 종료"
                              : coupon.couponType === "LIVE"
                                ? coupon.unlockViewerCount
                                  ? `라이브 전용 · 시청자 ${coupon.unlockViewerCount.toLocaleString("ko-KR")}명 돌파 시 공개`
                                  : "라이브 전용 · 방송 시작부터 공개"
                                : "적용대상: 전 상품"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <p
                        className={cn(
                          "text-sm font-bold",
                          ended ? "text-neutral-400" : "text-neutral"
                        )}
                      >
                        {coupon.discountType === "PERCENT"
                          ? `${coupon.discountRate ?? 0}%`
                          : won(coupon.discountAmount)}
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        {coupon.discountType === "PERCENT" ? "정률 할인" : "정액 할인"}
                      </p>
                    </td>
                    <td className="py-4">
                      <p
                        className={cn(
                          "text-xs font-semibold",
                          ended ? "text-neutral-400" : "text-neutral"
                        )}
                      >
                        {(coupon.minimumOrderAmount ?? 0).toLocaleString("ko-KR")}원 이상
                      </p>
                      <p className="text-[10px] text-neutral-400">결제 시 사용</p>
                    </td>
                    <td
                      className={cn(
                        "py-4 text-[11px]",
                        ended ? "text-neutral-400" : "text-neutral-700"
                      )}
                    >
                      <p>{kstDateTime(coupon.startAt)}</p>
                      <p>~ {kstDateTime(coupon.endAt)}</p>
                    </td>
                    <td className="py-4 text-[11px]">
                      <p className={ended ? "text-neutral-400" : "text-neutral-700"}>
                        {kstDateTime(coupon.startAt)}
                      </p>
                      <p
                        className={cn(
                          "font-semibold",
                          ended ? "text-neutral-400" : "text-secondary"
                        )}
                      >
                        ~ {kstDateTime(coupon.usableUntil ?? coupon.endAt)}
                      </p>
                    </td>
                    <td className="py-4 text-[11px] text-neutral-700">
                      <p className="font-semibold">
                        {coupon.issuedQuantity.toLocaleString("ko-KR")}장
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        {coupon.totalQuantity === null
                          ? "수량 무제한"
                          : `총 ${coupon.totalQuantity.toLocaleString("ko-KR")}장`}
                      </p>
                    </td>
                    <td className="py-4 text-center">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                          STATUS_STYLE[coupon.status]
                        )}
                      >
                        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                        {COUPON_STATUS_LABEL[coupon.status]}
                      </span>
                    </td>
                    <td className="py-4 pr-6 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEdit(coupon)}
                        disabled={pending}
                        className="px-1.5 text-xs font-semibold text-secondary disabled:opacity-50"
                      >
                        수정
                      </button>
                      {onDelete ? (
                        <button
                          type="button"
                          onClick={() => onDelete(coupon)}
                          disabled={pending}
                          className="px-1.5 text-xs font-semibold text-danger disabled:opacity-50"
                        >
                          삭제
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
});
