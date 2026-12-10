import { loginRequiredHref } from "@/config/auth/loginRequired";
import type { ShortformPreview } from "@/lib/shortform/shortformViewer";
import type {
  ShortformCategory,
  ShortformSort,
} from "@/service/shortform/viewer/shortformViewerPort";

/** 주소(?cat=&sort=&preview=)에서 읽은 숏폼 목록 상태. 뷰어도 같은 값으로 피드 순서를 맞춘다 */
export type ShortformListState = {
  category: string | null;
  sort: ShortformSort;
  preview: ShortformPreview | null;
};

type Params = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

export function parseShortformParams(params: Params): ShortformListState {
  const category = one(params.cat)?.trim();
  const preview = one(params.preview);
  return {
    category: category && /^[A-Z_]{1,40}$/.test(category) ? category : null,
    sort: one(params.sort) === "VIEWS" ? "VIEWS" : "LATEST",
    preview: preview === "member" || preview === "guest" ? preview : null,
  };
}

function query(state: ShortformListState) {
  const params = new URLSearchParams();
  if (state.category) params.set("cat", state.category);
  if (state.sort !== "LATEST") params.set("sort", state.sort);
  if (state.preview) params.set("preview", state.preview);
  const text = params.toString();
  return text ? `?${text}` : "";
}

/** 바꿀 값만 넘기면 나머지는 그대로 둔 목록 주소 */
export function shortformListHref(state: ShortformListState, patch: Partial<ShortformListState>) {
  return `/shorts${query({ ...state, ...patch })}`;
}

/** 뷰어 주소 (목록의 카테고리·정렬을 그대로 넘겨 피드가 같은 순서로 이어진다) */
export function shortformViewerHref(shortformId: string, state: ShortformListState) {
  return `/shorts/${encodeURIComponent(shortformId)}${query(state)}`;
}

/** 고른 코드까지의 경로 (대 → 중 → 소). 없는 코드면 빈 배열 */
export function categoryTrail(tree: ShortformCategory[], code: string | null): ShortformCategory[] {
  if (!code) return [];
  for (const node of tree) {
    if (node.code === code) return [node];
    const rest = categoryTrail(node.children ?? [], code);
    if (rest.length > 0) return [node, ...rest];
  }
  return [];
}

/** 00:40 */
export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/** 방금 전 / 5분 전 / 2시간 전 / 3일 전 */
export function timeAgo(iso: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

/** 비회원 → 로그인 ("로그인이 필요합니다" 창이 뜨고, 로그인하면 돌아온다) */
export function loginHref(callbackUrl: string) {
  return loginRequiredHref(callbackUrl);
}
