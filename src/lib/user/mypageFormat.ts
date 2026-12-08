/** 마이페이지 표시용 포맷 (모두 한국 시간 기준) */

const DAY_MS = 24 * 60 * 60 * 1000;
const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 백엔드 LocalDateTime(오프셋 없음)은 한국 시간으로 본다 */
export function toIso(value: string | null | undefined): string | null {
  if (!value) return null;
  return /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}+09:00`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function seoulFields(iso: string) {
  const date = new Date(new Date(iso).getTime() + SEOUL_OFFSET_MS);
  return {
    y: date.getUTCFullYear(),
    m: date.getUTCMonth() + 1,
    d: date.getUTCDate(),
    h: date.getUTCHours(),
    min: date.getUTCMinutes(),
    weekday: date.getUTCDay(),
  };
}

/** 2025.02.10 */
export function formatDot(iso: string | null | undefined) {
  const value = toIso(iso);
  if (!value) return "-";
  const f = seoulFields(value);
  return `${f.y}.${pad(f.m)}.${pad(f.d)}`;
}

/** 2025.02.10 14:22 */
export function formatDotTime(iso: string | null | undefined) {
  const value = toIso(iso);
  if (!value) return "-";
  const f = seoulFields(value);
  return `${f.y}.${pad(f.m)}.${pad(f.d)} ${pad(f.h)}:${pad(f.min)}`;
}

/** 4월 28일 */
export function formatMonthDay(iso: string | null | undefined) {
  const value = toIso(iso);
  if (!value) return "";
  const f = seoulFields(value);
  return `${f.m}월 ${f.d}일`;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 4월 28일 (월) 오후 8시 */
export function formatMonthDayWeekTime(iso: string | null | undefined) {
  const value = toIso(iso);
  if (!value) return "";
  const f = seoulFields(value);
  const noon = f.h < 12 ? "오전" : "오후";
  const hour = f.h % 12 === 0 ? 12 : f.h % 12;
  const minute = f.min ? ` ${f.min}분` : "";
  return `${f.m}월 ${f.d}일 (${WEEKDAYS[f.weekday]}) ${noon} ${hour}시${minute}`;
}

/** 19:00 */
export function formatHourMinute(iso: string | null | undefined) {
  const value = toIso(iso);
  if (!value) return "";
  const f = seoulFields(value);
  return `${pad(f.h)}:${pad(f.min)}`;
}

/** 한국 날짜 기준 남은 날 수 (오늘 0, 지났으면 음수) */
export function daysUntil(iso: string | null | undefined, now: number) {
  const value = toIso(iso);
  if (!value) return null;
  const day = (time: number) => {
    const f = seoulFields(new Date(time).toISOString());
    return Date.UTC(f.y, f.m - 1, f.d);
  };
  return Math.round((day(Date.parse(value)) - day(now)) / DAY_MS);
}

/** 오늘 / 내일(토) / 4월 28일 */
export function relativeDayLabel(iso: string | null | undefined, now: number) {
  const days = daysUntil(iso, now);
  const value = toIso(iso);
  if (days === null || !value) return "";
  if (days === 0) return "오늘";
  if (days === 1) return `내일(${WEEKDAYS[seoulFields(value).weekday]})`;
  return formatMonthDay(value);
}

/** 남은시간: 14시간 22분 15초 (지났으면 null) */
export function remainingParts(iso: string | null | undefined, now: number) {
  const value = toIso(iso);
  if (!value) return null;
  const left = Date.parse(value) - now;
  if (left <= 0) return null;
  const totalSeconds = Math.floor(left / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** 010-8832-7210 → 010-8832-**** */
export function maskPhone(phone: string | null | undefined) {
  if (!phone) return "-";
  return phone.replace(/(\d{3}-?\d{3,4}-?)\d{4}$/, "$1****");
}

/** 숫자만 남겨 010-0000-0000 모양으로 */
export function formatPhoneInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

/** 1.2 MB / 480 KB */
export function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** 며칠 전인지 (86일 전) */
export function daysAgo(iso: string | null | undefined, now: number) {
  const days = daysUntil(iso, now);
  return days === null ? null : -days;
}

/** 오늘 14:22 / 어제 22:40 / 3일 전 */
export function recentDayLabel(iso: string | null | undefined, now: number) {
  const ago = daysAgo(iso, now);
  if (ago === null) return "";
  if (ago <= 0) return `오늘 ${formatHourMinute(iso)}`;
  if (ago === 1) return `어제 ${formatHourMinute(iso)}`;
  return `${ago}일 전`;
}

/** 지금 시각 (서버 화면에서는 connection() 뒤에 불러서 요청마다 새 값) */
export function currentTime() {
  return Date.now();
}
