"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { StudioPagination, studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  LIVE_STATUS_LABEL,
  liveCategoryLabel,
  liveClock,
  liveDay,
  minutesLabel,
  needsEquipmentTest,
  statusGroup,
} from "@/lib/seller/sellerLiveRules";
import type { PageResult } from "@/types/response/pageResult";
import type { SellerLiveItem } from "@/service/live/seller/sellerLivePort";

import { LiveStatusPill } from "./LiveStatusPill";

type LiveTableProps = {
  shopUuid: string;
  page: PageResult<SellerLiveItem>;
  now: number;
  loading: boolean;
  onPageChange: (page: number) => void;
};

const actionClass =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-[11px] font-semibold whitespace-nowrap transition-colors";

/** 라이브 목록 표 (LIVE-09) */
export function LiveTable({ shopUuid, page, now, loading, onPageChange }: LiveTableProps) {
  const rows = page.content;
  const from = page.totalElements === 0 ? 0 : page.page * page.size + 1;
  const to = page.page * page.size + rows.length;

  return (
    <section aria-label="라이브 목록" className={cn(studioCardClass, "overflow-hidden")}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-xs">
          <thead className="border-b border-line-soft bg-page/60 text-[11px] font-semibold text-neutral-700">
            <tr>
              <th scope="col" className="w-28 py-4 pl-5">
                등록일
              </th>
              <th scope="col" className="min-w-64 px-3">
                방송 정보
              </th>
              <th scope="col" className="w-28 px-3 text-center">
                진행 상태
              </th>
              <th scope="col" className="w-56 px-3">
                방송 일정 / 실제 시간
              </th>
              <th scope="col" className="w-44 px-3">
                연결 상품 · 쿠폰
              </th>
              <th scope="col" className="w-48 px-5 text-center">
                관리
              </th>
            </tr>
          </thead>
          <tbody className={cn("divide-y divide-line-soft", loading && "opacity-50")}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-sm text-neutral-500">
                  조건에 맞는 라이브가 없어요.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <LiveRow key={row.liveId} shopUuid={shopUuid} row={row} now={now} />
              ))
            )}
          </tbody>
        </table>
      </div>
      <footer className="flex flex-col items-center justify-between gap-3 border-t border-line-soft px-5 py-4 sm:flex-row">
        <p className="text-xs text-neutral-500">
          표시 중:{" "}
          <strong className="text-neutral">
            {from} - {to}
          </strong>{" "}
          / 전체 {page.totalElements.toLocaleString("ko-KR")}개
        </p>
        <StudioPagination
          page={page.page}
          totalPages={page.totalPages}
          onChange={onPageChange}
          disabled={loading}
        />
      </footer>
    </section>
  );
}

function LiveRow({ shopUuid, row, now }: { shopUuid: string; row: SellerLiveItem; now: number }) {
  const group = statusGroup(row.status);
  const href = `/studio/${encodeURIComponent(shopUuid)}/lives/${encodeURIComponent(row.liveId)}`;
  return (
    <tr className={cn("align-middle", group === "canceled" && "bg-page/40")}>
      <td className="py-4 pl-5 text-neutral-500 tabular-nums">{liveDay(row.createdAt)}</td>
      <td className="px-3 py-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-xl",
              group === "live" ? "bg-primary text-accent" : "bg-tertiary/70 text-secondary",
              group === "canceled" && "bg-surface text-neutral-400"
            )}
            aria-hidden="true"
          >
            <DashboardIcon name={group === "live" ? "signal" : "video"} size={20} />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "truncate text-[13px] font-semibold text-neutral",
                group === "canceled" && "text-neutral-400"
              )}
            >
              {row.title}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
              <span className="rounded bg-surface px-1.5 py-0.5 text-neutral-700">
                {liveCategoryLabel(row.category)}
              </span>
              <span>호스트 {row.hostCount}명</span>
            </p>
          </div>
        </div>
      </td>
      <td className="px-3 py-4 text-center">
        <LiveStatusPill status={row.status} ingestChecked={row.ingestChecked} />
      </td>
      <td className="px-3 py-4">
        <ScheduleCell row={row} now={now} />
      </td>
      <td className="px-3 py-4">
        <p className="truncate text-neutral-700">
          {/* 상품 이름이 아직 반영되지 않은 라이브는 개수만 보여 준다 */}
          {row.productPreviewName ??
            (row.productCount > 0 ? `상품 ${row.productCount}개` : "상품 없음")}
          {row.productPreviewName && row.productCount > 1 ? (
            <span className="text-neutral-400"> 외 {row.productCount - 1}개</span>
          ) : null}
        </p>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-neutral-500">
          <DashboardIcon name="ticket" size={12} />
          쿠폰 {row.couponCount}개
        </p>
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-center gap-1.5">
          {group === "live" || group === "ended" ? (
            <Link
              href={href}
              className={cn(
                actionClass,
                group === "live"
                  ? "bg-primary text-white hover:bg-primary-800"
                  : "border border-line bg-white text-neutral-700 hover:border-secondary hover:text-secondary"
              )}
            >
              라이브 대시보드 가기
              <DashboardIcon name="chevronRight" size={12} />
            </Link>
          ) : null}
          {group === "waiting" ? (
            <>
              {needsEquipmentTest(row.status, row.ingestChecked) ? (
                // 장비 테스트를 통과해야 생성이 끝난다 (예약 → 장비 테스트 → 생성 완료)
                <Link
                  href={`${href}/test`}
                  className={cn(actionClass, "bg-amber-500 text-white hover:bg-amber-600")}
                >
                  <DashboardIcon name="signal" size={12} />
                  장비 테스트
                </Link>
              ) : (
                <Link
                  href={href}
                  className={cn(actionClass, "bg-primary text-white hover:bg-primary-800")}
                >
                  <DashboardIcon name="video" size={12} />
                  방송 준비
                </Link>
              )}
              <Link
                href={`${href}/edit`}
                className={cn(
                  actionClass,
                  "border border-line bg-white text-neutral-700 hover:border-secondary hover:text-secondary"
                )}
              >
                <DashboardIcon name="edit" size={12} />
                수정
              </Link>
            </>
          ) : null}
          {group === "canceled" ? (
            <span
              aria-disabled="true"
              className={cn(actionClass, "cursor-not-allowed bg-surface text-neutral-400")}
            >
              관리할 수 없는 방송
            </span>
          ) : null}
        </div>
      </td>
    </tr>
  );
}

function ScheduleCell({ row, now }: { row: SellerLiveItem; now: number }) {
  const planned = (
    <p className="font-medium text-neutral tabular-nums">
      {liveDay(row.scheduledStartAt)}{" "}
      <span className="text-neutral-500">
        {liveClock(row.scheduledStartAt)} - {liveClock(row.scheduledEndAt)}
      </span>
    </p>
  );
  const group = statusGroup(row.status);
  let note: ReactNode = null;
  if (group === "waiting" && row.autoCancelAt) {
    note = (
      <span className="text-amber-700">
        {liveClock(row.autoCancelAt)}까지 시작하지 않으면 자동 취소
      </span>
    );
  } else if (group === "live" && row.startedAt) {
    note = (
      <span className="text-secondary">
        {liveClock(row.startedAt)} 시작 · {minutesLabel(now - Date.parse(row.startedAt))}째 방송 중
      </span>
    );
  } else if (group === "ended") {
    note = (
      <span>
        실제 {liveClock(row.startedAt)} - {liveClock(row.endedAt)}
      </span>
    );
  } else if (group === "canceled") {
    note = (
      <span>
        {liveClock(row.canceledAt)} {LIVE_STATUS_LABEL.CANCELED}
      </span>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      {planned}
      {note ? <p className="text-[11px] text-neutral-500">{note}</p> : null}
    </div>
  );
}
