/**
 * shop-service 시각은 시간대 없는 LocalDateTime(한국 시각)이다. 시간대가 없으면 +09:00 으로 읽는다.
 * 가짜 모드에서 저장한 시각은 ISO(Z) 라서 그대로 읽는다.
 */
export function parseServerTime(value: string): number {
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/.test(value);
  return new Date(hasZone ? value : `${value}+09:00`).getTime();
}

const kstParts = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function parts(value: string) {
  const map = Object.fromEntries(
    kstParts.formatToParts(parseServerTime(value)).map((part) => [part.type, part.value])
  );
  return map as Record<"year" | "month" | "day" | "hour" | "minute" | "second", string>;
}

/** 2026.11.17 15:40 */
export function kstDateTime(value: string) {
  const p = parts(value);
  return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}`;
}

/** 15:47:12 */
export function kstClock(value: string) {
  const p = parts(value);
  return `${p.hour}:${p.minute}:${p.second}`;
}

/** 방금 전 / 3분 전 / 2시간 전 / 4일 전 */
export function timeAgo(value: string, now: number) {
  const minutes = Math.floor((now - parseServerTime(value)) / 60000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

/** 3000 → "3,000" */
export function won(value: number) {
  return value.toLocaleString("ko-KR");
}
