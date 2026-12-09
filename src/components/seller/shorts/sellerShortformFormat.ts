/** 00:42 / 1:42:00 */
export function formatDuration(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}`
    : `${String(minutes).padStart(2, "0")}:${rest}`;
}

/** "1:30" / "01:30" / "90" → 초. 읽을 수 없으면 null */
export function parseDuration(text: string): number | null {
  const parts = text
    .trim()
    .split(":")
    .map((part) => Number(part));
  if (parts.length === 0 || parts.some((part) => !Number.isFinite(part) || part < 0)) return null;
  return parts.reduce((sum, part) => sum * 60 + part, 0);
}
