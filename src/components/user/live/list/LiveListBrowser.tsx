import Link from "next/link";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { chipClass, MypageEmpty, MypagePagination } from "@/components/user/mypage/common/mypageUi";
import { MypageSortSelect } from "@/components/user/mypage/common/MypageSortSelect";
import { cn } from "@/lib/cn";
import {
  LIVE_CATEGORIES,
  type LiveCategoryCode,
  type LiveListResult,
} from "@/service/live/list/liveListPort";

import { LiveListCard, type LiveCardVariant } from "./LiveListCard";
import { liveListHref, type LiveListState } from "./liveListUrl";

/** 디자인에 나온 카테고리만 칩으로 보여 준다 (전체 · 패션 · 뷰티 · 리빙 · 푸드) */
const CATEGORY_CHIPS: LiveCategoryCode[] = ["FASHION", "BEAUTY", "LIVING", "FOOD"];

const SCOPES = [
  { value: "ALL", label: "전체" },
  { value: "RESERVED", label: "라이브 예약 중" },
  { value: "RECENT", label: "최근 시청한 채널" },
] as const;

const SORTS = [
  { value: "LATEST", label: "최신순" },
  { value: "POPULAR", label: "인기순" },
] as const;

/**
 * 라이브 목록 공통 본문: 필터(범위·상태·카테고리·검색·정렬·보기) + 카드 + 페이지
 * 필터는 모두 링크(주소)라서 새로고침·뒤로가기에도 그대로다.
 * - browse(/lives): 범위(예약 중 · 최근 시청) 칩과 라이브명 검색은 빼고 상태 · 카테고리 · 정렬만 (검색은 통합 검색에서)
 * - manage(마이페이지): 범위 칩 · 검색까지 모두
 */
export function LiveListBrowser({
  basePath,
  state,
  result,
  errorMessage,
  now,
  variant,
  framed,
  loggedIn,
}: {
  basePath: string;
  /** 로그인한 회원인지. 비회원이면 카드에서 "로그인이 필요합니다" 창을 띄운다 */
  loggedIn: boolean;
  state: LiveListState;
  result: LiveListResult | null;
  errorMessage: string | null;
  now: number;
  variant: LiveCardVariant;
  /** 필터를 흰 카드 안에 넣을지 (마이페이지 디자인) */
  framed: boolean;
}) {
  const href = (patch: Partial<LiveListState>) => liveListHref(basePath, state, patch);
  const browse = variant === "browse";
  const counts = result?.statusCounts ?? { all: 0, live: 0, waiting: 0, ended: 0 };
  const page = result?.page;
  const label = (category: LiveCategoryCode) =>
    LIVE_CATEGORIES.find((item) => item.code === category)?.label ?? category;

  const statusChips = [
    { value: null, label: `전체 (${counts.all})` },
    { value: "LIVE" as const, label: `방송 중 (${counts.live})`, dot: true },
    { value: "WAITING" as const, label: `방송 대기 (${counts.waiting})` },
    { value: "ENDED" as const, label: `방송 종료 (${counts.ended})` },
  ];

  const filters = (
    <div className="flex flex-col gap-3">
      {!browse && (
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((scope) => (
            <Link
              key={scope.value}
              href={href({ scope: scope.value, status: null })}
              className={chipClass(state.scope === scope.value)}
            >
              {scope.label}
              {state.scope === scope.value && scope.value === "ALL" && ` (${counts.all})`}
            </Link>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {statusChips.map((chip) => (
          <Link
            key={chip.label}
            href={href({ status: chip.value })}
            className={chipClass(state.status === chip.value)}
          >
            {chip.dot && <span className="size-2 rounded-full bg-danger" />}
            {chip.label}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[null, ...CATEGORY_CHIPS].map((category) => (
          <Link
            key={category ?? "all"}
            href={href({ category })}
            className={cn(
              "rounded-md px-3 py-1 text-xs transition-colors",
              state.category === category
                ? "bg-primary text-white"
                : "bg-surface text-neutral-700 hover:bg-tertiary"
            )}
          >
            {category ? label(category) : "전체"}
          </Link>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        {browse ? (
          <p className="text-sm text-neutral-700">
            총 <b className="font-semibold text-primary">{page?.totalElements ?? 0}</b>개의 라이브
          </p>
        ) : (
          <form action={basePath} className="relative min-w-0 flex-1 sm:max-w-xl">
            {state.scope !== "ALL" && <input type="hidden" name="scope" value={state.scope} />}
            {state.status && <input type="hidden" name="status" value={state.status} />}
            {state.category && <input type="hidden" name="category" value={state.category} />}
            {state.sort !== "LATEST" && <input type="hidden" name="sort" value={state.sort} />}
            {state.view !== "grid" && <input type="hidden" name="view" value={state.view} />}
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-700">
              <MypageIcon name="search" size={18} />
            </span>
            <input
              type="search"
              name="q"
              defaultValue={state.keyword}
              maxLength={20}
              placeholder="라이브명 입력"
              aria-label="라이브명 검색"
              className={cn(
                "h-11 w-full rounded-xl pr-4 pl-11 text-sm text-neutral outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-secondary-300",
                framed ? "bg-surface" : "bg-white"
              )}
            />
          </form>
        )}
        <div className="flex items-center gap-2">
          <MypageSortSelect
            label="정렬"
            value={state.sort}
            className={framed ? undefined : "[&_select]:bg-white"}
            options={SORTS.map((sort) => ({ ...sort, href: href({ sort: sort.value }) }))}
          />
          <span className={cn("flex rounded-lg p-1", framed ? "bg-surface" : "bg-white")}>
            {(["grid", "list"] as const).map((view) => (
              <Link
                key={view}
                href={href({ view })}
                aria-label={view === "grid" ? "카드로 보기" : "목록으로 보기"}
                aria-current={state.view === view ? "true" : undefined}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md",
                  state.view === view
                    ? "bg-white text-primary shadow-sm"
                    : "text-neutral-400 hover:text-primary"
                )}
              >
                <MypageIcon name={view === "grid" ? "grid" : "list"} size={17} />
              </Link>
            ))}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      {framed ? (
        <div className="rounded-2xl bg-white px-4 py-4 shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)]">
          {filters}
        </div>
      ) : (
        filters
      )}

      {errorMessage && <p className="text-sm text-danger">{errorMessage}</p>}

      {page && page.content.length > 0 ? (
        <ul
          className={cn(
            "grid gap-4 sm:gap-5",
            state.view === "grid" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
          )}
        >
          {page.content.map((live) => (
            <li key={live.liveId} className="flex min-w-0">
              <LiveListCard
                live={live}
                now={now}
                variant={variant}
                view={state.view}
                loggedIn={loggedIn}
              />
            </li>
          ))}
        </ul>
      ) : (
        <MypageEmpty>
          {state.scope === "RESERVED" ? "예약한 라이브가 없어요." : "조건에 맞는 라이브가 없어요."}
        </MypageEmpty>
      )}

      {page && page.totalPages > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-sm tracking-wider text-neutral-700">
            PAGE {page.page + 1} OF {Math.max(1, page.totalPages)}
          </p>
          <MypagePagination
            page={page.page}
            totalPages={page.totalPages}
            hrefFor={(target) => href({ page: target })}
          />
        </div>
      )}
    </div>
  );
}
