"use client";

import Image from "@/components/shared/media/AppImage";

import { StudioPagination, studioCardClass } from "@/components/seller/common/studioUi";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { cn } from "@/lib/cn";
import {
  INQUIRY_TYPE_FILTERS,
  INQUIRY_TYPE_TAG,
  type InquiryList,
  type InquiryListQuery,
} from "@/service/inquiry/manage/inquiryManagePort";

type InquiryListPanelProps = {
  list: InquiryList;
  query: InquiryListQuery;
  now: number;
  selectedId: string | null;
  loading: boolean;
  onQuery: (query: InquiryListQuery) => void;
  onSelect: (inquiryId: string) => void;
};

/** 14분 전 / 2시간 전 / 어제 17:40 / 12.03 10:00 (한국 시각) */
export function inquiryTime(iso: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const today = kstDateTime(new Date(now).toISOString()).slice(0, 10);
  const yesterday = kstDateTime(new Date(now - 86_400_000).toISOString()).slice(0, 10);
  const value = kstDateTime(iso);
  if (value.startsWith(today)) return `${Math.floor(minutes / 60)}시간 전`;
  if (value.startsWith(yesterday)) return `어제 ${value.slice(11)}`;
  return value.slice(5);
}

const STATUS_TABS = [
  { value: "ALL", label: "전체" },
  { value: "WAITING", label: "미답변" },
  { value: "ANSWERED", label: "답변완료" },
] as const;

/** 왼쪽: 문의 목록 (상태 탭, 유형 칩, 카드, 쪽 이동) */
export function InquiryListPanel({
  list,
  query,
  now,
  selectedId,
  loading,
  onQuery,
  onSelect,
}: InquiryListPanelProps) {
  const from = list.totalElements === 0 ? 0 : list.page * list.size + 1;
  const to = list.page * list.size + list.content.length;

  return (
    <section
      aria-label="고객 문의 목록"
      className={cn(studioCardClass, "flex flex-col overflow-hidden")}
    >
      <div className="flex flex-col gap-3 p-4">
        <div
          role="tablist"
          aria-label="답변 상태"
          className="grid grid-cols-3 gap-1 rounded-xl bg-page p-1"
        >
          {STATUS_TABS.map((tab) => {
            const active = query.status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onQuery({ ...query, status: tab.value, page: 0 })}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs transition-colors",
                  active
                    ? "bg-white font-semibold text-neutral shadow-sm"
                    : "text-neutral-500 hover:text-neutral"
                )}
              >
                {tab.label}
                {tab.value === "WAITING" ? (
                  <span className="grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                    {list.statusCounts.WAITING}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-neutral-500">
                    {list.statusCounts[tab.value]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div
          className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]"
          role="group"
          aria-label="문의 유형"
        >
          {[{ value: "ALL" as const, label: "전체 유형" }, ...INQUIRY_TYPE_FILTERS].map(
            (filter) => {
              const active = query.type === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onQuery({ ...query, type: filter.value, page: 0 })}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[11px] whitespace-nowrap transition-colors",
                    active
                      ? "border-primary bg-primary font-semibold text-white"
                      : "border-line text-neutral-700 hover:border-secondary"
                  )}
                >
                  {filter.label}
                </button>
              );
            }
          )}
        </div>
      </div>

      <ul
        className={cn(
          "divide-y divide-line-soft border-t border-line-soft transition-opacity",
          loading && "opacity-60"
        )}
        aria-busy={loading}
      >
        {list.content.length === 0 ? (
          <li className="px-5 py-14 text-center text-sm text-neutral-500">
            해당하는 문의가 없어요.
          </li>
        ) : (
          list.content.map((inquiry) => {
            const selected = inquiry.inquiryId === selectedId;
            const waiting = inquiry.status === "WAITING";
            return (
              <li key={inquiry.inquiryId}>
                <button
                  type="button"
                  onClick={() => onSelect(inquiry.inquiryId)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "block w-full border-l-4 px-4 py-4 text-left transition-colors",
                    selected ? "border-primary bg-tertiary/30" : "border-transparent hover:bg-page"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {waiting ? (
                        <span className="inline-flex items-center gap-1 rounded border border-danger/30 bg-danger/5 px-1.5 py-0.5 text-[10px] font-semibold text-danger">
                          <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
                          미답변 (대기)
                        </span>
                      ) : (
                        <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                          답변 완료
                        </span>
                      )}
                      <span className="rounded border border-line px-1.5 py-0.5 text-[10px] text-neutral-700">
                        {INQUIRY_TYPE_TAG[inquiry.type]}
                      </span>
                      {inquiry.customerTag ? (
                        <span className="rounded bg-tertiary px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          {inquiry.customerTag}
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-[10px] text-neutral-400">
                      {inquiryTime(inquiry.createdAt, now)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-neutral">
                    {inquiry.customerName} 님
                    {inquiry.purchaseCount !== null ? (
                      <span className="ml-1.5 text-[11px] font-normal text-neutral-400">
                        ·{" "}
                        {inquiry.purchaseCount > 0
                          ? `실구매 ${inquiry.purchaseCount}건 회원`
                          : "일반회원"}
                      </span>
                    ) : null}
                  </p>
                  {inquiry.product ? (
                    <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-line-soft bg-white px-3 py-2.5">
                      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-surface text-neutral-500">
                        <Image
                          src={inquiry.product.thumbnailUrl}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-neutral">
                          {inquiry.product.productName}
                          {inquiry.product.optionLabel ? ` (${inquiry.product.optionLabel})` : ""}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-neutral-400">
                          SKU: {inquiry.product.sku}
                        </span>
                      </span>
                    </div>
                  ) : null}
                  {inquiry.title ? (
                    <p className="mt-2.5 truncate text-xs font-semibold text-neutral">
                      {inquiry.title}
                    </p>
                  ) : null}
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-neutral-700">
                    {inquiry.content}
                  </p>
                </button>
              </li>
            );
          })
        )}
      </ul>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line-soft px-4 py-3.5">
        <p className="text-[11px] text-neutral-500">
          {from} - {to} of {list.totalElements} 건
        </p>
        <StudioPagination
          page={list.page}
          totalPages={list.totalPages}
          onChange={(page) => onQuery({ ...query, page })}
          disabled={loading}
        />
      </div>
    </section>
  );
}
