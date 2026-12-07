"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGE_EVENT = "livepick:local-draft";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * 브라우저에만 남기는 임시저장 (서버에 보내지 않는다).
 * 같은 브라우저·같은 키에서만 다시 불러올 수 있다. 서버 렌더 때는 항상 null.
 */
export function useLocalDraft<T>(key: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null
  );

  const saved = useMemo<T | null>(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }, [raw]);

  const save = useCallback(
    (value: T) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        window.dispatchEvent(new Event(CHANGE_EVENT));
        return true;
      } catch {
        return false;
      }
    },
    [key]
  );

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // 저장소를 못 쓰면 지울 것도 없다
    }
  }, [key]);

  return { saved, save, clear };
}
