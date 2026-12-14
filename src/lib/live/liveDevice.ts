const KEY = "livepick-device-id";

let fallback: string | null = null;

/** 시청 세션(X-Device-Id)에 쓰는 이 브라우저의 값. 저장소를 못 쓰면 탭이 열린 동안만 기억한다 */
export function liveDeviceId() {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved) return saved;
    const created = crypto.randomUUID();
    window.localStorage.setItem(KEY, created);
    return created;
  } catch {
    fallback ??= crypto.randomUUID();
    return fallback;
  }
}
