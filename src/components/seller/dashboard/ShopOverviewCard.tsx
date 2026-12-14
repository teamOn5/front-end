import Link from "next/link";

import { studioHref } from "@/config/seller/navigation";
import type { ShopDashboardSummary, ShopStatus } from "@/service/shop/dashboard/shopDashboardPort";

import { DashboardIcon } from "./DashboardIcon";

const STATUS_LABEL: Record<ShopStatus, { label: string; tone: string }> = {
  ACTIVE: { label: "정상 운영중", tone: "bg-tertiary text-primary" },
  PENDING: { label: "입점 심사중", tone: "bg-surface text-neutral-500" },
  INACTIVE: { label: "휴업", tone: "bg-amber-100 text-amber-800" },
  SUSPENDED: { label: "운영 정지", tone: "bg-danger/10 text-danger" },
};

/**
 * 대시보드 맨 위 쇼핑몰 카드
 * [🏪] 모노 아카이브 (● 정상 운영중) (LIVE PICK 공식 입점몰)
 *      대표자 · 사업자등록번호 · 최근 데이터 동기화
 * 버튼: 오너 = [쇼핑몰 정보 수정] [직원 초대코드 관리] [+ 신규 상품 등록] / 직원 = [+ 신규 상품 등록]
 */
export function ShopOverviewCard({ summary }: { summary: ShopDashboardSummary }) {
  const isOwner = summary.sellerRole === "OWNER";
  const status = STATUS_LABEL[summary.shopStatus];
  const href = (path: string) => studioHref(summary.shopUuid, path);

  return (
    <section
      aria-label="쇼핑몰 정보"
      className="flex flex-col gap-4 rounded-2xl border border-line-soft bg-white p-4 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-5 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-deep text-white sm:size-14">
          <DashboardIcon name="store" size={26} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-[-0.02em] text-neutral sm:text-2xl">
              {summary.shopName}
            </h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${status.tone}`}
            >
              <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
              {status.label}
            </span>
            <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-bold text-neutral-700">
              LIVE PICK 공식 입점몰
            </span>
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-500 sm:text-xs">
            {summary.representativeName ? (
              <span className="inline-flex items-center gap-1">
                <DashboardIcon name="shield" size={13} className="text-secondary" />
                대표자:{" "}
                <span className="font-semibold text-neutral-700">
                  {summary.representativeName} 대표
                </span>
                {isOwner ? <span className="text-neutral-400">(오너 권한)</span> : null}
              </span>
            ) : null}
            {summary.businessNumber ? (
              <>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
                <span>
                  사업자등록번호:{" "}
                  <span className="font-mono font-semibold text-neutral-700">
                    {summary.businessNumber}
                  </span>
                </span>
              </>
            ) : null}
            <span aria-hidden="true" className="text-neutral-300">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <DashboardIcon name="sync" size={12} className="text-secondary" />
              최근 데이터 동기화: 방금 전
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 lg:shrink-0 lg:justify-end">
        {isOwner ? (
          <>
            <Link href={href("/settings")} className={outlineButton}>
              <DashboardIcon name="edit" size={15} />
              쇼핑몰 정보 수정
            </Link>
            <Link href={href("/staff")} className={outlineButton}>
              <DashboardIcon name="userPlus" size={15} />
              직원 초대코드 관리
            </Link>
          </>
        ) : null}
        <Link
          href={href("/products")}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-[13px] font-bold text-white transition-colors hover:bg-primary-800"
        >
          <DashboardIcon name="plusCircle" size={16} />
          신규 상품 등록
        </Link>
      </div>
    </section>
  );
}

const outlineButton =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface/60 px-3.5 text-[13px] font-semibold text-neutral-700 transition-colors hover:border-secondary-500 hover:text-primary";
