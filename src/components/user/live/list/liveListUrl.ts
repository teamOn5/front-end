import {
  LIVE_CATEGORIES,
  type LiveCategoryCode,
  type LiveListQuery,
  type LiveListScope,
  type LiveListSort,
  type LiveListStatus,
} from "@/service/live/list/liveListPort";

export type LiveListView = "grid" | "list";

/** 주소(?scope=&status=&category=&q=&sort=&view=&page=)에서 읽은 라이브 목록 상태. page 는 0 부터 */
export type LiveListState = {
  scope: LiveListScope;
  status: LiveListStatus | null;
  category: LiveCategoryCode | null;
  keyword: string;
  sort: LiveListSort;
  view: LiveListView;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function oneOf<T extends string>(value: string | undefined, allowed: readonly T[]): T | null {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

export function parseLiveListParams(
  params: Params,
  defaults: Partial<LiveListState> = {}
): LiveListState {
  const page = Number.parseInt(one(params.page) ?? "1", 10);
  return {
    scope:
      oneOf(one(params.scope), ["ALL", "RESERVED", "RECENT"] as const) ?? defaults.scope ?? "ALL",
    status: oneOf(one(params.status), ["LIVE", "WAITING", "ENDED"] as const),
    category: oneOf(
      one(params.category),
      LIVE_CATEGORIES.map((category) => category.code)
    ),
    keyword: (one(params.q) ?? "").trim().slice(0, 20),
    sort: oneOf(one(params.sort), ["LATEST", "POPULAR"] as const) ?? "LATEST",
    view: oneOf(one(params.view), ["grid", "list"] as const) ?? "grid",
    page: Number.isFinite(page) && page > 0 ? page - 1 : 0,
  };
}

/** 바꿀 값만 넘기면 나머지는 그대로 둔 주소를 만든다. 필터가 바뀌면 1페이지로 */
export function liveListHref(
  basePath: string,
  state: LiveListState,
  patch: Partial<LiveListState>
) {
  const keepPage = Object.keys(patch).every((key) => key === "page" || key === "view");
  const next = { ...state, ...patch, page: keepPage ? (patch.page ?? state.page) : 0 };
  const params = new URLSearchParams();
  if (next.scope !== "ALL") params.set("scope", next.scope);
  if (next.status) params.set("status", next.status);
  if (next.category) params.set("category", next.category);
  if (next.keyword) params.set("q", next.keyword);
  if (next.sort !== "LATEST") params.set("sort", next.sort);
  if (next.view !== "grid") params.set("view", next.view);
  if (next.page > 0) params.set("page", String(next.page + 1));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** 한 페이지 18개 (가로 3개 × 6줄, 2개 · 1개 배열에서도 줄이 딱 맞는다) */
export const LIVE_LIST_PAGE_SIZE = 18;

export function toLiveListQuery(state: LiveListState): LiveListQuery {
  return {
    scope: state.scope,
    status: state.status,
    category: state.category,
    keyword: state.keyword,
    sort: state.sort,
    page: state.page,
    size: LIVE_LIST_PAGE_SIZE,
  };
}
