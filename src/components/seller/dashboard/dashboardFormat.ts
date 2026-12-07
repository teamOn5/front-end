/** 대시보드 표시용 도우미 (날짜·시간 글자 만들기) */

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** YYYY-MM-DD → { weekday: "월", monthDay: "03/10" } */
export function dayLabel(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1)).getUTCDay()];
  return {
    weekday: weekday ?? "",
    monthDay: `${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`,
  };
}

/** 14분 전 / 3시간 전 / 2일 전 */
export function timeAgo(iso: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

/** 쿠폰 발급 마감: 오늘 자정 마감 / 3일 후 종료 / 상시 진행중 (한국 날짜 기준) */
export function couponDeadline(endsAt: string | null, now: number) {
  if (!endsAt) return { label: "상시 진행중", urgent: false };
  const seoulDay = (time: number) =>
    Date.parse(new Date(time).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }));
  const days = Math.round((seoulDay(Date.parse(endsAt)) - seoulDay(now)) / 86400000);
  if (days <= 0) return { label: "오늘 자정 마감", urgent: true };
  return { label: `${days}일 후 종료`, urgent: false };
}

/** 24,190,000 → "24.19M" */
export function formatMillions(value: number) {
  return `${Math.round(value / 10000) / 100}M`;
}
