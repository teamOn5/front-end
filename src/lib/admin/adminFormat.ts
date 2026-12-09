/**
 * 관리자 화면 시각 표시.
 * 서버(UTC)와 브라우저(KST)에서 같은 글자가 나오도록 항상 한국 시간으로 바꾼다.
 */
const partsFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function parts(iso: string) {
  const map: Record<string, string> = {};
  for (const part of partsFormat.formatToParts(new Date(iso))) map[part.type] = part.value;
  return map;
}

/** 2025.05.31 */
export function formatAdminDate(iso: string) {
  const p = parts(iso);
  return `${p.year}.${p.month}.${p.day}`;
}

/** 15:42:18 */
export function formatAdminTime(iso: string) {
  const p = parts(iso);
  return `${p.hour}:${p.minute}:${p.second}`;
}

/** 2025.05.31 15:42 */
export function formatAdminDateTime(iso: string) {
  const p = parts(iso);
  return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}`;
}

/** 2025-05-31 15:42:18 (감사 로그·확인 일시) */
export function formatAdminStamp(iso: string) {
  const p = parts(iso);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

/** 2시간 15분 전 (now 는 서버에서 connection() 뒤에 구한 값) */
export function formatElapsed(iso: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 ${minutes % 60}분 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

/** 지금 시각 (렌더 함수 안에서 Date.now() 를 바로 부르지 않으려고 뺐다. connection() 뒤에만 부른다) */
export function currentTime() {
  return Date.now();
}
