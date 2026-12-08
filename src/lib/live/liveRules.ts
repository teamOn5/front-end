import { isCanceled, type LiveDetail } from "@/service/live/detail/liveDetailPort";
import type {
  LiveCategory,
  LiveDetailBody,
  LiveEndReason,
  LiveStatus,
} from "@/service/live/detail/liveDetailPort";

/** 채팅 한 번에 보낼 수 있는 글자 수 (디자인 0/100자) */
export const LIVE_CHAT_MAX_LENGTH = 100;

/** 상세 다시 읽기 주기. 소켓(LIVE-31)이 생기면 소켓 신호로 바꾼다 */
export const LIVE_REFRESH_MS = 10_000;
/** 채팅 다시 읽기 주기 (채팅 탭이 열려 있을 때만) */
export const LIVE_CHAT_REFRESH_MS = 3_000;

const ZONE = "Asia/Seoul";

/** 백엔드 LiveCategory.displayName 과 같은 이름 */
export const LIVE_CATEGORY_LABEL: Record<LiveCategory, string> = {
  FASHION: "패션",
  BEAUTY: "뷰티",
  FOOD: "푸드",
  LIVING: "리빙",
  DIGITAL_APPLIANCE: "디지털/가전",
  KIDS: "키즈",
  SPORTS: "스포츠",
};

export const LIVE_END_MESSAGE: Record<LiveEndReason, string> = {
  SELLER_ENDED: "판매자에 의해 라이브 스트리밍이 종료되었습니다.",
  TIME_LIMIT: "방송 가능 시간이 끝나 라이브 스트리밍이 종료되었습니다.",
  DISCONNECTED: "송출 연결이 여러 번 끊겨 라이브 스트리밍이 종료되었습니다.",
  ADMIN_FORCED: "운영 정책에 따라 라이브 스트리밍이 종료되었습니다.",
};

/** 화면이 보여 줄 상태 (영상 연결 상태까지 합친 것) */
export type LiveStage = "waiting" | "connecting" | "live" | "disconnected" | "ended" | "canceled";

export function isWaiting(status: LiveStatus) {
  return status === "CREATED" || status === "READY";
}

export function isOnAir(status: LiveStatus) {
  return status === "RUNNING" || status === "PAUSED";
}

/** 영상 연결 상태를 모를 때(서버에서 그릴 때)의 화면 상태 */
export function stageWithoutVideo(detail: LiveDetail): LiveStage {
  if (isCanceled(detail)) return "canceled";
  if (isWaiting(detail.status)) return "waiting";
  if (detail.status === "TERMINATED") return "ended";
  if (detail.status === "PAUSED") return "disconnected";
  return "connecting";
}

/** "19:00" (서울 시각) */
export function clock(iso: string | null) {
  if (!iso) return "--:--";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

/** "2025.02.26 23:59" (서울 시각) */
export function dateTime(iso: string | null) {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}.${get("month")}.${get("day")} ${get("hour")}:${get("minute")}`;
}

/** 남은 시간 → { 시, 분, 초 } (지나면 0) */
export function remaining(targetIso: string | null, now: number) {
  const ms = targetIso ? Math.max(0, Date.parse(targetIso) - now) : 0;
  const totalSeconds = Math.floor(ms / 1000);
  return {
    total: ms,
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** 만료일까지 남은 날 → "D-1", 오늘이면 "D-DAY" */
export function dDay(targetIso: string | null, now: number) {
  if (!targetIso) return null;
  const days = Math.ceil((Date.parse(targetIso) - now) / 86_400_000);
  if (days < 0) return null;
  return days === 0 ? "D-DAY" : `D-${days}`;
}

export const won = (value: number) => value.toLocaleString("ko-KR");

/** 1234 → "1.2천", 12840 → "1.2만" */
export function compactCount(value: number) {
  if (value >= 10_000) return `${(value / 10_000).toFixed(1).replace(/\.0$/, "")}만`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}천`;
  return value.toLocaleString("ko-KR");
}

/** PIP 와 영상 위 카드에 보여 줄 대표 상품 (재고 있는 첫 상품) */
export function featuredProduct(detail: LiveDetailBody) {
  const sorted = [...detail.products].sort((a, b) => a.displayOrder - b.displayOrder);
  return sorted.find((product) => product.stockStatus === "IN_STOCK") ?? sorted[0] ?? null;
}
