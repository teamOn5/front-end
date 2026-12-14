"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  AdminChip,
  AdminPagination,
  adminCardClass,
  adminIconButtonClass,
} from "@/components/admin/common/adminUi";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { adminLinks } from "@/config/admin/navigation";
import { formatAdminDate, formatAdminTime } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import {
  NTS_CHECK_LABEL,
  SHOP_REVIEW_STATUS_LABEL,
  isWaitingReview,
  type ShopApplicationSummary,
} from "@/service/admin/review/shopReviewPort";

import { SHOP_REVIEW_STATUS_TONE } from "./reviewTone";

const PAGE_SIZE = 10;

type Tab = "ALL" | "UNDER_REVIEW" | "APPROVED";

const TABS: { key: Tab; label: string }[] = [
  { key: "ALL", label: "전체" },
  { key: "UNDER_REVIEW", label: "승인 대기중" },
  { key: "APPROVED", label: "승인 완료" },
];

type ShopReviewQueueProps = {
  applications: ShopApplicationSummary[];
  processedToday: number;
};

/** 신규 쇼핑몰 입점 심사 큐 (탭 · 검색 · 선택 · 쪽 나누기) */
export function ShopReviewQueue({ applications, processedToday }: ShopReviewQueueProps) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [tab, setTab] = useState<Tab>("ALL");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const waitingCount = applications.filter((row) => isWaitingReview(row.status)).length;
  const counts: Record<Tab, number> = {
    ALL: applications.length,
    UNDER_REVIEW: applications.filter((row) => row.status === "UNDER_REVIEW").length,
    APPROVED: applications.filter((row) => row.status === "APPROVED").length,
  };

  const filtered = useMemo(() => {
    const word = keyword.trim().replaceAll("-", "").toLowerCase();
    return applications.filter((row) => {
      if (tab !== "ALL" && row.status !== tab) return false;
      if (!word) return true;
      return [row.shopName, row.representative, row.businessNumber.replaceAll("-", "")]
        .join(" ")
        .toLowerCase()
        .includes(word);
    });
  }, [applications, tab, keyword]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const rows = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const allChecked = rows.length > 0 && rows.every((row) => selected.has(row.applicationId));

  function changeTab(next: Tab) {
    setTab(next);
    setPage(0);
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const row of rows) {
        if (allChecked) next.delete(row.applicationId);
        else next.add(row.applicationId);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 탭 */}
      <div role="tablist" aria-label="심사 상태" className="flex flex-wrap gap-2">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeTab(item.key)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-lg border px-4 text-[13px] font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-white text-neutral-700 hover:border-secondary"
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px] font-bold",
                  active && "bg-white/20 text-white",
                  !active && item.key === "UNDER_REVIEW" && "bg-danger/10 text-danger",
                  !active && item.key !== "UNDER_REVIEW" && "bg-page text-neutral-500"
                )}
              >
                {counts[item.key]}
              </span>
            </button>
          );
        })}
      </div>

      <section
        className={cn(adminCardClass, "overflow-hidden")}
        aria-label="신규 쇼핑몰 입점 심사 큐"
      >
        <header className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-semibold text-neutral">신규 쇼핑몰 입점 심사 큐</h2>
            <AdminChip tone="green">
              총 대기: {waitingCount}건 / 처리완료: {processedToday}건 (금일)
            </AdminChip>
          </div>
          <div className="flex items-center gap-2">
            <label className="relative min-w-0 flex-1 lg:w-64 lg:flex-none">
              <span className="sr-only">쇼핑몰명, 대표자, 사업자번호 검색</span>
              <AdminIcon
                name="search"
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="search"
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setPage(0);
                }}
                placeholder="쇼핑몰명, 대표자, 사업자번호 검색..."
                className="h-9 w-full rounded-lg border border-line-soft bg-white pr-3 pl-9 text-[13px] outline-none placeholder:text-neutral-400 focus:border-secondary"
              />
            </label>
            <button
              type="button"
              className={adminIconButtonClass}
              aria-label="목록 새로고침"
              disabled={refreshing}
              onClick={() => startRefresh(() => router.refresh())}
            >
              <AdminIcon name="refresh" size={16} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead className="border-y border-secondary/20 bg-tertiary/50 text-xs text-neutral-700">
              <tr>
                <th scope="col" className="w-12 py-3.5 pl-5">
                  <input
                    type="checkbox"
                    aria-label="이 쪽 전체 선택"
                    checked={allChecked}
                    onChange={toggleAll}
                    className="size-4 accent-primary"
                  />
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  신청일시
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  쇼핑몰 정보 (대표이미지/명칭)
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  사업자등록번호 (국세청 검증)
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  대표자 / 연락처
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  사업장 주소
                </th>
                <th scope="col" className="px-3 py-3.5 pr-5 font-medium">
                  카테고리
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-sm text-neutral-500">
                    조건에 맞는 입점 신청이 없어요.
                  </td>
                </tr>
              )}
              {rows.map((row) => (
                <tr
                  key={row.applicationId}
                  className="align-middle transition-colors hover:bg-page/70"
                >
                  <td className="py-5 pl-5">
                    <input
                      type="checkbox"
                      aria-label={`${row.shopName} 선택`}
                      checked={selected.has(row.applicationId)}
                      onChange={() => toggle(row.applicationId)}
                      className="size-4 accent-primary"
                    />
                  </td>
                  <td className="px-3 py-5">
                    <p className="font-mono text-xs font-bold text-neutral">
                      {formatAdminDate(row.submittedAt)}
                    </p>
                    <p className="font-mono text-xs text-neutral-500">
                      {formatAdminTime(row.submittedAt)}
                    </p>
                    <AdminChip tone={SHOP_REVIEW_STATUS_TONE[row.status]} className="mt-1.5">
                      {SHOP_REVIEW_STATUS_LABEL[row.status]}
                    </AdminChip>
                  </td>
                  <td className="px-3 py-5">
                    <Link
                      href={adminLinks.shopDetail(row.applicationId)}
                      className="group flex items-center gap-3"
                    >
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-line-soft">
                        <MediaImage src={row.thumbnailUrl} alt="" sizes="44px" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span className="text-[15px] font-medium text-neutral group-hover:text-secondary group-hover:underline">
                            {row.shopName}
                          </span>
                          {row.priority && (
                            <AdminIcon name="star" size={13} className="shrink-0 text-yellow-500" />
                          )}
                        </span>
                        <span className="block font-mono text-[11px] text-neutral-500">
                          ID: {row.storeId}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-5">
                    <p className="font-mono text-xs font-bold text-neutral">{row.businessNumber}</p>
                    <p
                      className={cn(
                        "mt-0.5 flex items-center gap-1 text-xs",
                        row.ntsCheck === "NORMAL" ? "text-secondary" : "text-danger"
                      )}
                    >
                      <AdminIcon
                        name={row.ntsCheck === "NORMAL" ? "checkCircle" : "alert"}
                        size={14}
                      />
                      {NTS_CHECK_LABEL[row.ntsCheck]}
                    </p>
                  </td>
                  <td className="px-3 py-5">
                    <p className="text-neutral">{row.representative}</p>
                    <p className="font-mono text-[11px] text-neutral-500">{row.contact}</p>
                  </td>
                  <td className="max-w-60 px-3 py-5">
                    <p className="leading-5 break-keep text-neutral">{row.address}</p>
                    <p className="font-mono text-[11px] text-neutral-400">
                      우편번호 {row.postalCode}
                    </p>
                  </td>
                  <td className="px-3 py-5 pr-5">
                    <AdminChip tone="green" className="rounded-md">
                      {row.category}
                    </AdminChip>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-col gap-3 border-t border-line-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">
            선택된 항목: <b className="text-neutral">{selected.size}건</b> / 페이지{" "}
            <b className="text-neutral">{currentPage + 1}</b> / {totalPages} (대기 총 {waitingCount}
            건)
          </p>
          <AdminPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
        </footer>
      </section>
    </div>
  );
}
