/**
 * UUID v4 만들기 (브라우저 · 서버 공용).
 * crypto.randomUUID 는 https 나 localhost 에서만 있어서, http 주소로 접속하면 화면이 멈춘다.
 * 그때는 어디서나 있는 getRandomValues 로 같은 모양의 값을 만든다.
 */
export function randomId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
