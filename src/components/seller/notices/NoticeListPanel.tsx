"use client";

import { useState } from "react";

import { studioCardClass, studioInputClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { cn } from "@/lib/cn";
import { noticeExposure } from "@/lib/seller/noticeRules";
import {
  NOTICE_CATEGORIES,
  noticeCategoryShort,
  type NoticeCategory,
  type ShopNotice,
} from "@/service/shop/notice/shopNoticePort";

type NoticeListPanelProps = {
  notices: ShopNotice[];
  now: number;
  editingUuid: string | null;
  busyUuid: string | null;
  onEdit: (notice: ShopNotice) => void;
  onDelete: (notice: ShopNotice) => void;
  onToggle: (notice: ShopNotice, visible: boolean) => void;
};

/** 오른쪽: 등록된 공지 목록 (분류·제목 검색, 노출 스위치, 수정·삭제) */
export function NoticeListPanel({
  notices,
  now,
  editingUuid,
  busyUuid,
  onEdit,
  onDelete,
  onToggle,
}: NoticeListPanelProps) {
  const [category, setCategory] = useState<NoticeCategory | "ALL">("ALL");
  const [keyword, setKeyword] = useState("");

  const word = keyword.trim().toLowerCase();
  const filtered = notices.filter(
    (notice) =>
      (category === "ALL" || notice.noticeCategory === category) &&
      (!word || notice.noticeTitle.toLowerCase().includes(word))
  );

  return (
    <section aria-labelledby="notice-list-title" className={cn(studioCardClass, "p-5 sm:p-6")}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] text-neutral-500">LIVE NOTICES</p>
          <h2 id="notice-list-title" className="mt-1 text-lg font-semibold text-neutral">
            등록된 공지 목록
          </h2>
        </div>
        <p className="text-xs text-neutral-500">
          총 <b className="text-neutral">{notices.length}</b>건
        </p>
      </div>

      <div className="mt-4 grid gap-2 min-[420px]:grid-cols-[8.5rem_1fr]">
        <div className="relative">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as NoticeCategory | "ALL")}
            aria-label="공지 분류로 거르기"
            className={cn(studioInputClass, "h-9 appearance-none pr-8 text-xs")}
          >
            <option value="ALL">전체 분류</option>
            {NOTICE_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.short}
              </option>
            ))}
          </select>
          <DashboardIcon
            name="chevronDown"
            size={14}
            className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-neutral-500"
          />
        </div>
        <div className="relative">
          <DashboardIcon
            name="search"
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="공지 제목 검색"
            aria-label="공지 제목 검색"
            className={cn(studioInputClass, "h-9 bg-page pl-8 text-xs")}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-5 rounded-xl bg-page px-4 py-10 text-center text-xs text-neutral-500">
          조건에 맞는 공지가 없어요.
        </p>
      ) : (
        <ul className="mt-4 flex max-h-[52rem] flex-col gap-3 overflow-y-auto pr-0.5">
          {filtered.map((notice) => {
            const exposure = noticeExposure(notice, now);
            const busy = busyUuid === notice.noticeUuid;
            const date = kstDateTime(notice.publishedAt ?? notice.createdAt).slice(0, 10);
            return (
              <li
                key={notice.noticeUuid}
                className={cn(
                  "rounded-xl border px-4 py-3.5 transition-colors",
                  editingUuid === notice.noticeUuid
                    ? "border-secondary ring-2 ring-secondary/15"
                    : exposure === "ENDED"
                      ? "border-line-soft bg-page/40"
                      : "border-line-soft bg-white",
                  busy && "opacity-60"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {notice.isPinned ? (
                      <span className="inline-flex items-center gap-0.5 rounded bg-primary-deep px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        <DashboardIcon name="pin" size={10} />
                        주요고정
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px]",
                        notice.noticeCategory === "EVENT"
                          ? "bg-amber-100 text-amber-800"
                          : notice.noticeCategory === "PRODUCT"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-surface text-neutral-700"
                      )}
                    >
                      {noticeCategoryShort(notice.noticeCategory)}
                    </span>
                    {exposure === "VISIBLE" ? (
                      <span className="inline-flex items-center gap-1 rounded border border-secondary/30 bg-tertiary/50 px-1.5 py-0.5 text-[10px] font-semibold text-secondary">
                        <span className="size-1 rounded-full bg-accent" aria-hidden="true" />
                        노출중
                      </span>
                    ) : exposure === "SCHEDULED" ? (
                      <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                        <DashboardIcon name="clock" size={10} />
                        예약게시
                      </span>
                    ) : (
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-neutral-500">
                        노출종료
                      </span>
                    )}
                  </div>
                  {exposure === "SCHEDULED" && notice.scheduledAt ? (
                    <span className="shrink-0 rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] text-sky-700">
                      {kstDateTime(notice.scheduledAt).slice(5, 10)} 예정
                    </span>
                  ) : (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notice.isVisible}
                      aria-label={`${notice.noticeTitle} 노출`}
                      disabled={busy}
                      onClick={() => onToggle(notice, !notice.isVisible)}
                      className={cn(
                        "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                        notice.isVisible ? "bg-primary-deep" : "bg-neutral-200"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]",
                          notice.isVisible ? "left-[1.125rem]" : "left-0.5"
                        )}
                      />
                    </button>
                  )}
                </div>
                <p
                  className={cn(
                    "mt-2.5 truncate text-sm font-semibold",
                    exposure === "ENDED" ? "text-neutral-500" : "text-neutral"
                  )}
                  title={notice.noticeTitle}
                >
                  {notice.noticeTitle}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                  <p className="min-w-0 truncate text-neutral-400">
                    {exposure === "SCHEDULED" && notice.scheduledAt ? (
                      <>대기 중 · 게시예정: {kstDateTime(notice.scheduledAt)}</>
                    ) : (
                      <>
                        조회{" "}
                        <b className="text-neutral-700">
                          {notice.viewCount.toLocaleString("ko-KR")}
                        </b>
                        회 · {date}
                      </>
                    )}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(notice)}
                      disabled={busy}
                      className="font-medium text-neutral-700 hover:text-secondary"
                    >
                      수정
                    </button>
                    <span className="h-3 w-px bg-line" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => onDelete(notice)}
                      disabled={busy}
                      className="font-medium text-danger hover:underline"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
