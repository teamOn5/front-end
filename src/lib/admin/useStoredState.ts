import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGED = "livepick:stored-state";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parse<T>(raw: string | null, fallback: T): T {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * (임시) 백엔드 API 가 없는 관리자 조치를 이 브라우저(localStorage)에 남기는 상태.
 * 새로고침해도 남는다. 서버에는 저장되지 않는다. fallback 은 모듈 상수를 넘긴다.
 */
export function useStoredState<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key),
    () => null
  );
  const value = useMemo(() => parse(raw, fallback), [raw, fallback]);
  const update = useCallback(
    (next: (previous: T) => T) => {
      const previous = parse(window.localStorage.getItem(key), fallback);
      window.localStorage.setItem(key, JSON.stringify(next(previous)));
      window.dispatchEvent(new Event(CHANGED));
    },
    [key, fallback]
  );
  return [value, update] as const;
}
