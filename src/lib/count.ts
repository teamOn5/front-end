const numberFormat = new Intl.NumberFormat("ko-KR");

/** 12,450 */
export function formatCount(value: number) {
  return numberFormat.format(value);
}

/** 12.4k (영문 짧은 표시, 라이브 배지) */
export function formatCompactK(value: number) {
  if (value < 1000) return String(value);
  return `${Math.floor(value / 100) / 10}k`;
}

/** 14.2만 (조회수) */
export function formatManCount(value: number) {
  if (value < 10000) return numberFormat.format(value);
  return `${Math.floor(value / 1000) / 10}만`;
}
