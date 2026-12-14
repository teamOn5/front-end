"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import type { NoticeCategory } from "@/service/shop/notice/shopNoticePort";
import type { StorefrontNotice } from "@/service/shop/storefront/storefrontPort";

import { noticeDate, STOREFRONT_NOTICE_LABEL } from "../common/noticeLabels";

const PAGE_SIZE = 5;

type Filter = "ALL" | "PINNED" | NoticeCategory;

/** 디자인 분류 버튼: 전체 · 중요 · 배송/교환 · 이벤트 · 서비스 안내 */
const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "PINNED", label: "중요" },
  { value: "DELIVERY", label: "배송/교환" },
  { value: "EVENT", label: "이벤트" },
  { value: "SYSTEM", label: "서비스 안내" },
];

/**
 * 공지사항 목록 (검색 · 분류 · 펼쳐 보기 · 페이지)
 * 받은 공지 안에서 화면이 거른다. 고정 공지는 "필독" 배지.
 * 주소 끝 #공지UUID 로 오면 그 공지를 펼친다 (홈의 공지 미리보기에서 온 경우).
 * 제목·검색 줄은 가로 전체, 그 아래 [목록 | aside(1:1 고객문의)] (디자인 4번)
 */
export function NoticeBoard({
  notices,
  aside,
}: {
  notices: StorefrontNotice[];
  aside?: ReactNode;
}) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return notices.filter((notice) => {
      if (filter === "PINNED" && !notice.isPinned) return false;
      if (filter !== "ALL" && filter !== "PINNED" && notice.noticeCategory !== filter) return false;
      if (!keyword) return true;
      return (
        notice.noticeTitle.toLowerCase().includes(keyword) ||
        notice.noticeContent.toLowerCase().includes(keyword)
      );
    });
  }, [notices, filter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages - 1);
  const shown = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const index = notices.findIndex((notice) => notice.noticeUuid === id);
    if (index < 0) return;
    // 주소의 #공지 를 한 번만 반영한다 (외부 값과 맞추기)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpenId(id);
    setPage(Math.floor(index / PAGE_SIZE));
    requestAnimationFrame(() =>
      document.getElementById(`notice-${id}`)?.scrollIntoView({ block: "center" })
    );
  }, [notices]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
            STORE NOTICES &amp; UPDATES
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-neutral sm:text-[28px]">
            공지사항
            <span className="rounded-full bg-tertiary px-2 py-0.5 text-[11px] font-bold text-secondary">
              총 {formatCount(notices.length)}건
            </span>
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            스토어의 새로운 배송 일정, 혜택, 공식 안내사항을 확인하세요.
          </p>
        </div>
        <label className="relative block w-full md:w-80">
          <span className="sr-only">공지사항 검색</span>
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400">
            <Icon name="search" size={15} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="공지사항 제목 및 키워드 검색"
            className="h-11 w-full rounded-xl border border-line-soft bg-white pr-3 pl-10 text-xs text-neutral outline-none placeholder:text-neutral-400 focus:border-secondary"
          />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="공지 분류" className="flex flex-wrap gap-1.5">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setFilter(item.value);
                    setPage(0);
                  }}
                  aria-pressed={filter === item.value}
                  className={cn(
                    "h-8 rounded-full px-3.5 text-[11px] font-semibold transition-colors",
                    filter === item.value
                      ? "bg-primary text-white"
                      : "bg-surface text-neutral-500 hover:bg-tertiary hover:text-neutral"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="font-mono text-[10px] text-neutral-500">최신순</p>
          </div>

          {shown.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-xs text-neutral-500">
              {notices.length === 0
                ? "등록된 공지사항이 없어요."
                : "조건에 맞는 공지사항이 없어요."}
            </p>
          ) : (
            <ul className="mt-5 flex flex-col gap-3">
              {shown.map((notice) => (
                <NoticeItem
                  key={notice.noticeUuid}
                  notice={notice}
                  open={openId === notice.noticeUuid}
                  onToggle={() =>
                    setOpenId((prev) => (prev === notice.noticeUuid ? null : notice.noticeUuid))
                  }
                />
              ))}
            </ul>
          )}

          {totalPages > 1 && (
            <nav aria-label="공지 페이지" className="mt-6 flex items-center justify-center gap-1.5">
              <PageButton
                label="이전 페이지"
                disabled={current === 0}
                onClick={() => setPage(current - 1)}
              >
                <DashboardIcon name="chevronLeft" size={14} />
              </PageButton>
              {Array.from({ length: totalPages }, (_, index) => (
                <PageButton
                  key={index}
                  label={`${index + 1} 페이지`}
                  active={index === current}
                  onClick={() => setPage(index)}
                >
                  {index + 1}
                </PageButton>
              ))}
              <PageButton
                label="다음 페이지"
                disabled={current >= totalPages - 1}
                onClick={() => setPage(current + 1)}
              >
                <Icon name="chevronRight" size={14} />
              </PageButton>
            </nav>
          )}
        </div>
        {aside}
      </div>
    </div>
  );
}

function NoticeItem({
  notice,
  open,
  onToggle,
}: {
  notice: StorefrontNotice;
  open: boolean;
  onToggle: () => void;
}) {
  const bodyId = `notice-body-${notice.noticeUuid}`;
  return (
    <li
      id={`notice-${notice.noticeUuid}`}
      className="scroll-mt-28 rounded-2xl border border-line-soft bg-white"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={bodyId}
        className="flex w-full items-start gap-3 px-5 py-4 text-left sm:px-6 sm:py-5"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-neutral-500">
            {notice.isPinned && (
              <span className="rounded bg-primary px-1.5 py-0.5 font-bold text-white">필독</span>
            )}
            <span className="rounded bg-tertiary px-1.5 py-0.5 font-semibold text-secondary">
              {STOREFRONT_NOTICE_LABEL[notice.noticeCategory]}
            </span>
            <span className="font-mono">{noticeDate(notice.publishedAt)}</span>
            {notice.viewCount > 0 && (
              <span className="font-mono">· 조회 {formatCount(notice.viewCount)}</span>
            )}
          </span>
          <span
            className={cn(
              "mt-1.5 block text-[15px] leading-snug text-neutral sm:text-base",
              open || notice.isPinned ? "font-bold" : "font-medium"
            )}
          >
            {notice.noticeTitle}
          </span>
          {!open && (
            <span className="mt-1 line-clamp-1 text-[11px] text-neutral-500">
              {notice.noticeContent.replace(/\s+/g, " ")}
            </span>
          )}
        </span>
        <span
          className={cn(
            "mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-neutral-500 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        >
          <Icon name="chevronDown" size={14} />
        </span>
      </button>
      {open && (
        <div id={bodyId} className="border-t border-line-soft px-5 pt-4 pb-6 sm:px-6">
          <p className="text-[13px] leading-relaxed whitespace-pre-line text-neutral-700">
            {notice.noticeContent}
          </p>
        </div>
      )}
    </li>
  );
}

function PageButton({
  children,
  label,
  active = false,
  disabled = false,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg font-mono text-xs transition-colors disabled:opacity-40",
        active ? "bg-primary font-bold text-white" : "bg-white text-neutral-700 hover:bg-tertiary"
      )}
    >
      {children}
    </button>
  );
}
