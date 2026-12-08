"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

import {
  searchLivesAction,
  type LiveListResult,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioCardClass,
  studioInputClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { downloadCsv } from "@/lib/seller/csv";
import {
  LIVE_CATEGORIES,
  liveStatusLabel,
  STATUS_FILTER,
  liveCategoryLabel,
  liveClock,
  liveDay,
  type LiveStatusGroup,
} from "@/lib/seller/sellerLiveRules";
import type { LiveCategory, LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import type {
  SellerLiveItem,
  SellerLiveQuery,
  SellerLiveSort,
} from "@/service/live/seller/sellerLivePort";

import { EquipmentTestMenu } from "./EquipmentTestMenu";
import { LiveOverviewCards } from "./LiveOverviewCards";
import { LiveTable } from "./LiveTable";

type LiveManagementProps = {
  shopUuid: string;
  initial: LiveListResult;
  initialQuery: SellerLiveQuery;
  now: number;
  /** 지금 방송 중인 라이브 (모니터링 카드) */
  onAir: LiveDetailBody | null;
  /** 이번 주 방송 현황·장비 테스트용 (예정순 50개) */
  schedule: SellerLiveItem[];
};

type StatusTab = "all" | Exclude<LiveStatusGroup, "canceled">;

const STATUS_TABS: { value: StatusTab; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "live", label: "방송 중" },
  { value: "waiting", label: "방송 대기" },
  { value: "ended", label: "방송 종료" },
];

const selectClass = cn(studioInputClass, "h-10 cursor-pointer pr-8 text-xs");

function tabOf(query: SellerLiveQuery): StatusTab {
  const key = query.status.join(",");
  return (
    (Object.keys(STATUS_FILTER) as StatusTab[]).find(
      (tab) => STATUS_FILTER[tab].join(",") === key
    ) ?? "all"
  );
}

/** 라이브 관리 (오너·직원 공통) */
export function LiveManagement({
  shopUuid,
  initial,
  initialQuery,
  now,
  onAir,
  schedule,
}: LiveManagementProps) {
  const [data, setData] = useState(initial);
  const [query, setQuery] = useState(initialQuery);
  const [keyword, setKeyword] = useState(initialQuery.keyword);
  // 장비 테스트를 마치고 돌아오면 (?done=라이브ID) 생성 완료를 알려 준다
  const done = useSearchParams().get("done");
  const [notice, setNotice] = useState<StudioNotice>(() => {
    const finished = done ? schedule.find((item) => item.liveId === done) : null;
    return finished
      ? {
          tone: "success",
          text: `장비 테스트를 통과해 "${finished.title}" 라이브 생성이 완료됐어요.`,
        }
      : null;
  });
  const [loading, startLoading] = useTransition();
  const base = `/studio/${encodeURIComponent(shopUuid)}/lives`;
  const tab = tabOf(query);
  const counts = data.counts;

  const load = (next: SellerLiveQuery) => {
    setQuery(next);
    startLoading(async () => {
      const result = await searchLivesAction(shopUuid, next);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setNotice(null);
      setData(result.data);
    });
  };

  const countOf = (value: StatusTab) => (counts ? counts[value] : null);

  // 장비 테스트는 예약한 라이브의 스트림 키로 한다 (예약 → 장비 테스트 → 생성 완료)
  const reserved = schedule
    .filter((item) => item.status === "CREATED" || item.status === "READY")
    .sort((a, b) => Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt));

  const exportCsv = () => {
    downloadCsv(`${shopUuid}-lives-page${data.page.page + 1}.csv`, [
      [
        "라이브 ID",
        "등록일",
        "방송 제목",
        "카테고리",
        "상태",
        "예정 시작",
        "예정 종료",
        "실제 시작",
        "실제 종료",
        "호스트 수",
        "상품 수",
        "쿠폰 수",
      ],
      ...data.page.content.map((item) => [
        item.liveId,
        liveDay(item.createdAt),
        item.title,
        liveCategoryLabel(item.category),
        liveStatusLabel(item.status, item.ingestChecked),
        `${liveDay(item.scheduledStartAt)} ${liveClock(item.scheduledStartAt)}`,
        `${liveDay(item.scheduledEndAt)} ${liveClock(item.scheduledEndAt)}`,
        item.startedAt ? `${liveDay(item.startedAt)} ${liveClock(item.startedAt)}` : "",
        item.endedAt ? `${liveDay(item.endedAt)} ${liveClock(item.endedAt)}` : "",
        item.hostCount,
        item.productCount,
        item.couponCount,
      ]),
    ]);
    setNotice({ tone: "success", text: "지금 보이는 라이브 목록을 엑셀(CSV)로 내려받았어요." });
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={["라이브 방송 스튜디오", "라이브 관리"]}
        title="라이브 관리"
        description="예정된 방송을 준비하고, 진행 중·종료된 라이브의 일정과 연결 상품·쿠폰을 한눈에 관리합니다."
        actions={
          <>
            <EquipmentTestMenu base={base} reserved={reserved} />
            <Link href={`${base}/new`} className={cn(studioPrimaryButtonClass, "h-11")}>
              <DashboardIcon name="plus" size={16} />
              라이브 생성하기
            </Link>
          </>
        }
      />

      <StudioNoticeBar notice={notice} />

      {/* 진행 상태 · 카테고리 · 검색 · 정렬 */}
      <section
        aria-label="라이브 찾기"
        className={cn(
          studioCardClass,
          "flex flex-col gap-3 p-4 2xl:flex-row 2xl:items-center 2xl:justify-between"
        )}
      >
        <div
          role="tablist"
          aria-label="진행 상태"
          className="flex shrink-0 gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible"
        >
          {STATUS_TABS.map((item) => {
            const active = tab === item.value;
            const count = countOf(item.value);
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => load({ ...query, status: STATUS_FILTER[item.value], page: 0 })}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs whitespace-nowrap transition-colors",
                  active
                    ? "border-primary bg-primary font-semibold text-white"
                    : "border-line-soft bg-surface text-neutral-700 hover:border-secondary"
                )}
              >
                {item.value === "live" ? (
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      active ? "bg-accent" : "bg-secondary",
                      (count ?? 0) > 0 && "animate-pulse"
                    )}
                    aria-hidden="true"
                  />
                ) : null}
                {item.label}
                {count !== null ? (
                  <span
                    className={cn("text-[11px]", active ? "text-white/70" : "text-neutral-400")}
                  >
                    {count.toLocaleString("ko-KR")}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <label className="sr-only" htmlFor="live-category">
            카테고리
          </label>
          <select
            id="live-category"
            value={query.category ?? ""}
            onChange={(event) =>
              load({
                ...query,
                category: (event.target.value || null) as LiveCategory | null,
                page: 0,
              })
            }
            className={cn(selectClass, "sm:w-32")}
          >
            <option value="">전체 카테고리</option>
            {LIVE_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="live-sort">
            정렬
          </label>
          <select
            id="live-sort"
            value={query.sort}
            onChange={(event) =>
              load({ ...query, sort: event.target.value as SellerLiveSort, page: 0 })
            }
            className={cn(selectClass, "sm:w-28")}
          >
            <option value="LATEST">최신순</option>
            <option value="SCHEDULED">방송 일정순</option>
          </select>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              load({ ...query, keyword: keyword.trim(), page: 0 });
            }}
            className="relative col-span-2 sm:w-60"
          >
            <DashboardIcon
              name="search"
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="방송 제목 검색"
              aria-label="방송 제목 검색"
              maxLength={20}
              className={cn(studioInputClass, "h-10 pl-9 text-xs")}
            />
          </form>
          <button
            type="button"
            onClick={exportCsv}
            className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-secondary/40 bg-tertiary/40 px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-tertiary sm:col-span-1"
          >
            <DashboardIcon name="download" size={14} />
            목록 다운로드
          </button>
        </div>
      </section>

      <LiveTable
        shopUuid={shopUuid}
        page={data.page}
        now={now}
        loading={loading}
        onPageChange={(page) => load({ ...query, page })}
      />

      <LiveOverviewCards shopUuid={shopUuid} now={now} onAir={onAir} schedule={schedule} />
    </div>
  );
}
