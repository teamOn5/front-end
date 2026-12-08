import type { UploadedImage } from "@/components/seller/common/ImageUploadBox";
import type { MediaRule } from "@/lib/media/mediaTypes";
import type {
  LiveCategory,
  LiveDetailBody,
  LiveStatus,
} from "@/service/live/detail/liveDetailPort";
import { SELLER_LIVE_RULES } from "@/service/live/seller/sellerLiveData";
import type {
  SellerLiveCreateBody,
  SellerLiveUpdateBody,
} from "@/service/live/seller/sellerLivePort";

export { SELLER_LIVE_RULES };

const MINUTE = 60_000;
const KST = 9 * 60 * MINUTE;

/** live-service 미디어: image/* 10MB (Media.java). 썸네일·호스트 사진 공통 */
export const LIVE_IMAGE_RULE: MediaRule = {
  accept: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  maxMb: SELLER_LIVE_RULES.imageMaxMb,
};

export const LIVE_CATEGORIES: { value: LiveCategory; label: string }[] = [
  { value: "FASHION", label: "패션" },
  { value: "BEAUTY", label: "뷰티" },
  { value: "FOOD", label: "푸드" },
  { value: "LIVING", label: "리빙" },
  { value: "DIGITAL_APPLIANCE", label: "디지털/가전" },
  { value: "KIDS", label: "키즈" },
  { value: "SPORTS", label: "스포츠" },
];

export const liveCategoryLabel = (category: LiveCategory) =>
  LIVE_CATEGORIES.find((item) => item.value === category)?.label ?? category;

/** 목록·화면 상태 묶음 (LIVE-33 과 같은 묶음) */
export type LiveStatusGroup = "live" | "waiting" | "ended" | "canceled";

export function statusGroup(status: LiveStatus): LiveStatusGroup {
  if (status === "RUNNING" || status === "PAUSED") return "live";
  if (status === "CREATED" || status === "READY") return "waiting";
  if (status === "TERMINATED") return "ended";
  return "canceled";
}

/**
 * 예약만 하고 장비 테스트(OBS 송출 확인)를 아직 통과하지 못한 라이브.
 * 백엔드는 처음 송출이 들어오면 ingestCheckedAt 을 남긴다. 모르면(undefined) 테스트 필요로 보지 않는다.
 */
export const needsEquipmentTest = (status: LiveStatus, ingestChecked?: boolean) =>
  status === "CREATED" && ingestChecked === false;

/**
 * 백엔드 상태
 * - CREATED: 예약됨 (예정 시각 전)
 * - READY: 예정 시각이 지났고 송출 점검 기록이 있어 시작할 수 있음 (LiveReadyScheduler)
 */
export const LIVE_STATUS_LABEL: Record<LiveStatus, string> = {
  CREATED: "방송 대기",
  READY: "방송 준비 완료",
  RUNNING: "방송 중",
  PAUSED: "송출 끊김",
  TERMINATED: "방송 종료",
  CANCELED: "방송 취소",
};

/** 상태 이름 (장비 테스트를 안 한 예약은 따로 알려 준다) */
export const liveStatusLabel = (status: LiveStatus, ingestChecked?: boolean) =>
  needsEquipmentTest(status, ingestChecked) ? "장비 테스트 필요" : LIVE_STATUS_LABEL[status];

/** 목록 필터 → LIVE-09 status 값 */
export const STATUS_FILTER: Record<"all" | LiveStatusGroup, LiveStatus[]> = {
  all: [],
  live: ["RUNNING", "PAUSED"],
  waiting: ["CREATED", "READY"],
  ended: ["TERMINATED"],
  canceled: ["CANCELED"],
};

export type LiveHostDraft = {
  /** 화면에서 줄을 구분하는 값 (서버에 안 보낸다) */
  key: string;
  nickname: string;
  /** mediaId 가 "" 면 원래 사진 그대로 (수정 화면) */
  image: UploadedImage | null;
};

export type LiveProductPick = { productId: string; productOptionId: string };

/** 라이브 생성·수정 화면 입력값. 날짜·시각은 한국 시각 */
export type LiveDraft = {
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  startTime: string;
  endTime: string;
  /** mediaId 가 "" 면 원래 썸네일 그대로 (수정 화면) */
  thumbnail: UploadedImage | null;
  category: LiveCategory | "";
  hashtags: string[];
  hosts: LiveHostDraft[];
  chatEnabled: boolean;
  products: LiveProductPick[];
  couponIds: string[];
};

export type LiveDraftField =
  | "title"
  | "description"
  | "schedule"
  | "thumbnail"
  | "category"
  | "hashtags"
  | "hosts"
  | "products"
  | "coupons";

export type LiveDraftErrors = Partial<Record<LiveDraftField, string>>;

/**
 * 이미 잡힌 일정 (겹침·개수 확인용). 취소된 라이브는 넣지 않는다.
 * - active: 대기·방송 중 (일정 겹침 검사 대상, 백엔드 ACTIVE_STATUSES)
 * - waiting: 방송 전 (예정 라이브 3개 제한, 백엔드 WAITING_STATUSES)
 * 같은 날 2개 제한은 취소만 빼고 끝난 방송까지 센다 (백엔드 countByScheduledStartBetween)
 */
export type LiveSlot = {
  liveId: string;
  start: number;
  end: number;
  waiting: boolean;
  active: boolean;
};

let hostSeq = 0;
export const newHostKey = () => `host-${Date.now().toString(36)}-${(hostSeq += 1)}`;

export function emptyLiveDraft(): LiveDraft {
  return {
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    thumbnail: null,
    category: "",
    hashtags: [],
    hosts: [{ key: newHostKey(), nickname: "", image: null }],
    chatEnabled: true,
    products: [],
    couponIds: [],
  };
}

/** LIVE-19 상세 → 수정 화면 입력값 (사진은 mediaId 없이 주소만 있다) */
export function draftFromDetail(detail: LiveDetailBody, chatEnabled: boolean): LiveDraft {
  const start = Date.parse(detail.scheduledStartAt);
  const end = Date.parse(detail.scheduledEndAt);
  return {
    title: detail.title,
    description: detail.description ?? "",
    date: kstDate(start),
    startTime: kstClock(start),
    endTime: kstClock(end),
    thumbnail: detail.thumbnailUrl ? { mediaId: "", url: detail.thumbnailUrl } : null,
    category: detail.category,
    hashtags: detail.hashtags,
    hosts: detail.hosts.map((host) => ({
      key: newHostKey(),
      nickname: host.nickname,
      image: host.profileImageUrl ? { mediaId: "", url: host.profileImageUrl } : null,
    })),
    chatEnabled,
    products: detail.products.map((item) => ({
      productId: item.productId,
      productOptionId: item.productOptionId,
    })),
    couponIds: detail.coupons.map((item) => item.couponId),
  };
}

/** ms → YYYY-MM-DD (한국 시각) */
export const kstDate = (time: number) => new Date(time + KST).toISOString().slice(0, 10);
/** ms → HH:MM (한국 시각) */
export const kstClock = (time: number) => new Date(time + KST).toISOString().slice(11, 16);

/** 입력한 시작·종료 시각 (ms). 비어 있으면 NaN */
export function draftSchedule(draft: Pick<LiveDraft, "date" | "startTime" | "endTime">) {
  const at = (clock: string) =>
    draft.date && clock ? Date.parse(`${draft.date}T${clock}:00+09:00`) : Number.NaN;
  return { start: at(draft.startTime), end: at(draft.endTime) };
}

/** 시각 고르기 간격 (분) */
export const TIME_STEP_MINUTES = 10;

/** 00:00 ~ 23:50 (10분 간격) */
export const TIME_OPTIONS: string[] = Array.from(
  { length: (24 * 60) / TIME_STEP_MINUTES },
  (_, i) => {
    const minutes = i * TIME_STEP_MINUTES;
    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  }
);

const at = (date: string, clock: string) => Date.parse(`${date}T${clock}:00+09:00`);

/** 다른 대기·방송 중 라이브와 겹치는 구간인지 */
const overlaps = (start: number, end: number, slots: LiveSlot[], exceptLiveId: string | null) =>
  slots.some(
    (slot) => slot.active && slot.liveId !== exceptLiveId && start < slot.end && slot.start < end
  );

/** 시작 시각으로 고를 수 없는 이유 (고를 수 있으면 null) */
export function startOptionBlock(
  date: string,
  clock: string,
  now: number,
  slots: LiveSlot[],
  exceptLiveId: string | null
): string | null {
  const start = at(date, clock);
  if (start <= now) return "지난 시각";
  // 최소 방송 시간만큼도 비어 있지 않으면 시작할 수 없다
  if (overlaps(start, start + SELLER_LIVE_RULES.minDurationMinutes * MINUTE, slots, exceptLiveId))
    return "다른 라이브와 겹침";
  return null;
}

/** 종료 시각으로 고를 수 없는 이유 (고를 수 있으면 null). 같은 날 안에서만 끝난다 */
export function endOptionBlock(
  date: string,
  startTime: string,
  clock: string,
  slots: LiveSlot[],
  exceptLiveId: string | null
): string | null {
  if (!startTime) return "시작 시각을 먼저 골라 주세요";
  const start = at(date, startTime);
  const end = at(date, clock);
  if (end <= start) return "시작보다 이른 시각";
  if (end - start < SELLER_LIVE_RULES.minDurationMinutes * MINUTE)
    return `최소 ${SELLER_LIVE_RULES.minDurationMinutes}분`;
  if (overlaps(start, end, slots, exceptLiveId)) return "다른 라이브와 겹침";
  return null;
}

/** 그 날짜에 이미 잡힌 라이브 수 (취소 제외) */
export const livesOnDate = (date: string, slots: LiveSlot[], exceptLiveId: string | null) =>
  slots.filter((slot) => slot.liveId !== exceptLiveId && kstDate(slot.start) === date).length;

/** 해시태그 한 개 정리 (# 과 공백 제거) */
export const cleanHashtag = (value: string) => value.replace(/#/g, "").replace(/\s+/g, "").trim();

/**
 * 화면에서 먼저 확인 (최종 확인은 백엔드).
 * slots 는 이 쇼핑몰의 다른 예정·방송 중 라이브 (겹침·개수 규칙)
 */
export function validateLiveDraft(
  draft: LiveDraft,
  now: number,
  slots: LiveSlot[],
  exceptLiveId: string | null = null
): LiveDraftErrors {
  const rules = SELLER_LIVE_RULES;
  const errors: LiveDraftErrors = {};

  const title = draft.title.trim();
  if (!title) errors.title = "방송 제목을 입력해 주세요.";
  else if (title.length > rules.titleMax)
    errors.title = `방송 제목은 ${rules.titleMax}자까지 입력할 수 있어요.`;

  if (draft.description.trim().length > rules.descriptionMax)
    errors.description = `방송 설명은 ${rules.descriptionMax}자까지 입력할 수 있어요.`;

  const scheduleError = validateSchedule(draft, now, slots, exceptLiveId);
  if (scheduleError) errors.schedule = scheduleError;

  if (!draft.thumbnail) errors.thumbnail = "방송 썸네일을 올려 주세요.";
  if (!draft.category) errors.category = "카테고리를 골라 주세요.";

  if (draft.hashtags.length > rules.hashtagMax)
    errors.hashtags = `해시태그는 ${rules.hashtagMax}개까지 넣을 수 있어요.`;
  else if (draft.hashtags.some((tag) => tag.length > rules.hashtagLengthMax))
    errors.hashtags = `해시태그는 ${rules.hashtagLengthMax}자까지 입력할 수 있어요.`;

  if (draft.hosts.length === 0) errors.hosts = "호스트를 1명 이상 넣어 주세요.";
  else if (draft.hosts.length > rules.hostMax)
    errors.hosts = `호스트는 최대 ${rules.hostMax}명까지 넣을 수 있어요.`;
  else if (draft.hosts.some((host) => !host.nickname.trim()))
    errors.hosts = "호스트 이름을 입력해 주세요.";
  else if (draft.hosts.some((host) => host.nickname.trim().length > rules.hostNameMax))
    errors.hosts = `호스트 이름은 ${rules.hostNameMax}자까지 입력할 수 있어요.`;

  if (draft.products.length === 0) errors.products = "판매할 상품을 1개 이상 연결해 주세요.";
  else if (draft.products.length > rules.productMax)
    errors.products = `상품은 최대 ${rules.productMax}개까지 연결할 수 있어요.`;

  if (draft.couponIds.length > rules.couponMax)
    errors.coupons = `쿠폰은 최대 ${rules.couponMax}개까지 연결할 수 있어요.`;
  return errors;
}

/** 일정 규칙 (백엔드 LiveCommandService 와 같은 순서: 길이 → 겹침 → 예정 개수 → 하루 개수) */
function validateSchedule(
  draft: LiveDraft,
  now: number,
  slots: LiveSlot[],
  exceptLiveId: string | null
): string | null {
  const rules = SELLER_LIVE_RULES;
  if (!draft.date || !draft.startTime || !draft.endTime)
    return "방송 날짜와 시작·종료 시각을 골라 주세요.";
  const { start, end } = draftSchedule(draft);
  if (Number.isNaN(start) || Number.isNaN(end)) return "방송 일정을 다시 골라 주세요.";
  if (start <= now) return "시작 시각은 지금 이후로 골라 주세요.";
  if (end <= start) return "종료 시각은 시작 시각보다 뒤여야 해요.";
  if (end - start < rules.minDurationMinutes * MINUTE)
    return `방송 시간은 최소 ${rules.minDurationMinutes}분이어야 해요.`;
  const others = slots.filter((slot) => slot.liveId !== exceptLiveId);
  if (others.some((slot) => slot.active && start < slot.end && slot.start < end))
    return "같은 시간에 예정된 라이브가 있어요. 일정을 바꿔 주세요.";
  if (
    exceptLiveId === null &&
    others.filter((slot) => slot.waiting).length >= rules.maxScheduledLives
  )
    return `예정 라이브는 최대 ${rules.maxScheduledLives}개까지 만들 수 있어요.`;
  const day = kstDate(start);
  if (others.filter((slot) => kstDate(slot.start) === day).length >= rules.maxDailyLives)
    return `같은 날짜에는 라이브를 최대 ${rules.maxDailyLives}개까지 만들 수 있어요.`;
  return null;
}

/** OffsetDateTime 문자열 (예: 2026-12-10T19:00:00+09:00) */
const offsetDateTime = (date: string, clock: string) => `${date}T${clock}:00+09:00`;

function commonBody(draft: LiveDraft) {
  return {
    title: draft.title.trim(),
    description: draft.description.trim() || null,
    category: draft.category as LiveCategory,
    scheduledStartAt: offsetDateTime(draft.date, draft.startTime),
    scheduledEndAt: offsetDateTime(draft.date, draft.endTime),
    hosts: draft.hosts.map((host) => ({
      nickname: host.nickname.trim(),
      profileMediaId: host.image?.mediaId || null,
    })),
    hashtags: draft.hashtags.map(cleanHashtag).filter(Boolean),
    products: draft.products,
    couponIds: draft.couponIds,
  };
}

/** 확인을 통과한 입력값 → LIVE-01 생성 요청 (사진은 mediaId 로 보낸다) */
export function toLiveCreateBody(draft: LiveDraft): SellerLiveCreateBody {
  return { ...commonBody(draft), thumbnailMediaId: draft.thumbnail?.mediaId ?? "" };
}

/** (임시) LIVE-02 수정 요청. 썸네일을 바꾸지 않았으면 null */
export function toLiveUpdateBody(draft: LiveDraft): SellerLiveUpdateBody {
  return { ...commonBody(draft), thumbnailMediaId: draft.thumbnail?.mediaId || null };
}

/** 2026.11.17 (한국 시각) */
export function liveDay(iso: string | null) {
  if (!iso) return "-";
  return kstDate(Date.parse(iso)).replaceAll("-", ".");
}

/** 19:00 (한국 시각) */
export function liveClock(iso: string | null) {
  return iso ? kstClock(Date.parse(iso)) : "--:--";
}

/** 11월 17일 (화) */
export function liveDayLong(iso: string) {
  const date = new Date(Date.parse(iso) + KST);
  const week = ["일", "월", "화", "수", "목", "금", "토"][date.getUTCDay()];
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 (${week})`;
}

/** 지난 시간 → 1시간 5분 / 12분 */
export function minutesLabel(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / MINUTE));
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return `${minutes}분`;
  return minutes % 60 === 0 ? `${hours}시간` : `${hours}시간 ${minutes % 60}분`;
}

/** 이번 주 월요일 0시 (한국 시각, ms) */
export function weekStart(now: number) {
  const date = new Date(now + KST);
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime() - day * 24 * 60 * MINUTE - KST;
}
