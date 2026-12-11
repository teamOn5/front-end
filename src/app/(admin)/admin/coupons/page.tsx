import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import {
  adminCardClass,
  adminInputClass,
  adminOutlineButtonClass,
  AdminPage,
  AdminPageTitle,
  adminPrimaryButtonClass,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { readSession } from "@/lib/session";
import { adminCouponService } from "@/service/admin/coupon";
import type { AdminCouponQuery } from "@/service/admin/coupon/adminCouponPort";
import { COUPON_STATUS_LABEL } from "@/service/coupon/manage/couponManagePort";

export const metadata = { title: "쿠폰 현황 | LIVE PICK ADMIN" };

type Params = PageProps<"/admin/coupons">["searchParams"];

const PAGE_SIZE = 20;
const STATUSES = ["SCHEDULED", "ISSUING", "ENDED", "INACTIVE"] as const;
const TYPES = ["GENERAL", "LIVE"] as const;

/** 전체 쇼핑몰 쿠폰 현황 (조회 전용: 백엔드에 관리자용 수정·삭제 API 는 없다) */
export default function Page({ searchParams }: PageProps<"/admin/coupons">) {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="쿠폰 현황"
          description="전체 쇼핑몰의 쿠폰과 발급 수를 조회합니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <CouponsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </AdminPage>
  );
}

const text = (value: string | string[] | undefined) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

async function CouponsContent({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  await connection();
  const session = await readSession();
  const query: AdminCouponQuery = {
    keyword: text(params.keyword),
    shopId: text(params.shopId),
    couponType: TYPES.find((value) => value === params.couponType),
    status: STATUSES.find((value) => value === params.status),
    includeDeleted: params.includeDeleted === "true" || undefined,
    page: Math.max(0, Number(text(params.page)) || 0),
    size: PAGE_SIZE,
  };
  const response = await adminCouponService().getCoupons(session?.accessToken ?? null, query);

  const hrefOf = (page: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...query, page })) {
      if (value !== undefined && key !== "size") search.set(key, String(value));
    }
    return `/admin/coupons?${search}`;
  };

  return (
    <>
      <form action="/admin/coupons" className="flex flex-wrap items-center gap-2">
        <input
          name="keyword"
          defaultValue={query.keyword}
          placeholder="쿠폰명"
          aria-label="쿠폰명"
          className={`${adminInputClass} sm:w-48`}
        />
        <input
          name="shopId"
          defaultValue={query.shopId}
          placeholder="쇼핑몰 UUID"
          aria-label="쇼핑몰 UUID"
          className={`${adminInputClass} sm:w-72`}
        />
        <select
          name="couponType"
          defaultValue={query.couponType ?? ""}
          aria-label="쿠폰 유형"
          className={`${adminInputClass} sm:w-32`}
        >
          <option value="">전체 유형</option>
          <option value="GENERAL">일반</option>
          <option value="LIVE">라이브</option>
        </select>
        <select
          name="status"
          defaultValue={query.status ?? ""}
          aria-label="운영 상태"
          className={`${adminInputClass} sm:w-32`}
        >
          <option value="">전체 상태</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {COUPON_STATUS_LABEL[value]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-xs text-neutral-700">
          <input
            type="checkbox"
            name="includeDeleted"
            value="true"
            defaultChecked={query.includeDeleted}
          />
          삭제 포함
        </label>
        <button type="submit" className={adminPrimaryButtonClass}>
          조회
        </button>
      </form>

      {response.data ? (
        <>
          <div className={`${adminCardClass} overflow-x-auto`}>
            <table className="w-full min-w-[860px] text-left text-xs">
              <caption className="sr-only">전체 쿠폰 목록</caption>
              <thead className="border-b border-line-soft text-neutral-500">
                <tr>
                  {["쿠폰명", "쇼핑몰", "유형", "할인", "발급", "발급 기간", "상태"].map(
                    (label) => (
                      <th key={label} scope="col" className="px-4 py-3 font-medium">
                        {label}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft text-neutral-700">
                {response.data.content.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-neutral-500">
                      해당하는 쿠폰이 없어요.
                    </td>
                  </tr>
                ) : (
                  response.data.content.map((coupon) => (
                    <tr key={coupon.shopCouponId}>
                      <td className="px-4 py-3 font-semibold text-neutral">{coupon.couponName}</td>
                      <td className="px-4 py-3 font-mono" title={coupon.shopId}>
                        {coupon.shopId.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3">
                        {coupon.couponType === "LIVE" ? "라이브" : "일반"}
                      </td>
                      <td className="px-4 py-3">
                        {coupon.discountType === "PERCENT"
                          ? `${coupon.discountRate ?? 0}%`
                          : `${(coupon.discountAmount ?? 0).toLocaleString("ko-KR")}원`}
                      </td>
                      <td className="px-4 py-3">
                        {coupon.issuedQuantity.toLocaleString("ko-KR")} /{" "}
                        {coupon.totalQuantity?.toLocaleString("ko-KR") ?? "무제한"}
                      </td>
                      <td className="px-4 py-3">
                        {coupon.startAt.slice(0, 10)} ~ {coupon.endAt.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3">
                        {coupon.deletedAt ? "삭제됨" : COUPON_STATUS_LABEL[coupon.status]}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <nav aria-label="쪽 이동" className="flex items-center justify-between gap-3 text-xs">
            <span className="text-neutral-500">
              총 {response.data.totalElements.toLocaleString("ko-KR")}건
            </span>
            <span className="flex gap-2">
              {response.data.page > 0 ? (
                <Link href={hrefOf(response.data.page - 1)} className={adminOutlineButtonClass}>
                  이전
                </Link>
              ) : null}
              {response.data.hasNext ? (
                <Link href={hrefOf(response.data.page + 1)} className={adminOutlineButtonClass}>
                  다음
                </Link>
              ) : null}
            </span>
          </nav>
        </>
      ) : (
        <AdminApiNotice>쿠폰 서버가 응답하지 않아 0 건이에요. {response.message}</AdminApiNotice>
      )}
    </>
  );
}
