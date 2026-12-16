"use client";

import Form from "next/form";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";

import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";

const HISTORY_MAX = 10;

type HistorySearchFormProps = {
  /** 검색 결과 주소. 제출하면 action?q=검색어 로 이동 */
  action: string;
  /** 최근 검색어를 나눠 담는 이름 (user · seller) */
  scope: string;
  defaultValue?: string;
  maxLength?: number;
  placeholder: string;
  ariaLabel: string;
  className?: string;
  inputClassName?: string;
};

const historyKey = (scope: string) => `livepick:recentSearch:${scope}`;
const saveOnKey = (scope: string) => `livepick:recentSearchOn:${scope}`;

function readHistory(scope: string): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(historyKey(scope)) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeHistory(scope: string, list: string[]) {
  if (list.length) window.localStorage.setItem(historyKey(scope), JSON.stringify(list));
  else window.localStorage.removeItem(historyKey(scope));
}

/**
 * 헤더 검색창 + 최근 검색어.
 * - 입력칸 오른쪽 X 로 쓴 검색어를 지운다
 * - 최근 검색어는 "저장 켜기"를 누른 사람만 브라우저에 남긴다 (기본은 꺼짐 = 아무것도 안 남김)
 * - 하나씩 지우기 · 전체 삭제, 저장을 끄면 남은 기록도 함께 지운다
 */
export function HistorySearchForm({
  action,
  scope,
  defaultValue = "",
  maxLength,
  placeholder,
  ariaLabel,
  className,
  inputClassName,
}: HistorySearchFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [saveOn, setSaveOn] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  // 브라우저 저장소는 마운트 뒤에만 읽을 수 있다.
  // 열 때마다 다시 읽어서 PC · 모바일 검색창(헤더에 둘 다 있음)이 같은 기록을 보이게 한다
  function syncFromStorage() {
    const on = window.localStorage.getItem(saveOnKey(scope)) === "true";
    setSaveOn(on);
    setHistory(on ? readHistory(scope) : []);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 마운트 뒤에만 읽을 수 있다
    syncFromStorage();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scope 가 바뀔 때만 다시 읽는다
  }, [scope]);

  function remember(keyword: string) {
    if (!saveOn || !keyword) return;
    const next = [keyword, ...history.filter((item) => item !== keyword)].slice(0, HISTORY_MAX);
    setHistory(next);
    writeHistory(scope, next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const keyword = value.trim();
    if (!keyword) {
      event.preventDefault();
      return;
    }
    remember(keyword);
    setOpen(false);
    inputRef.current?.blur();
  }

  function searchAgain(keyword: string) {
    flushSync(() => setValue(keyword));
    formRef.current?.requestSubmit();
  }

  function removeOne(keyword: string) {
    const next = history.filter((item) => item !== keyword);
    setHistory(next);
    writeHistory(scope, next);
  }

  function clearAll() {
    setHistory([]);
    writeHistory(scope, []);
  }

  function toggleSave() {
    const next = !saveOn;
    setSaveOn(next);
    if (next) window.localStorage.setItem(saveOnKey(scope), "true");
    else {
      // 저장을 끄면 브라우저에 남은 검색 기록도 같이 지운다
      window.localStorage.removeItem(saveOnKey(scope));
      clearAll();
    }
  }

  function clearInput() {
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <Form
      ref={formRef}
      action={action}
      role="search"
      autoComplete="off"
      onSubmit={handleSubmit}
      className={cn("relative", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <Icon
        name="search"
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-500"
      />
      <input
        ref={inputRef}
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onFocus={() => {
          syncFromStorage();
          setOpen(true);
        }}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-controls={listId}
        autoComplete="off"
        className={cn(
          "w-full pr-10 [&::-webkit-search-cancel-button]:appearance-none",
          inputClassName
        )}
      />
      {value && (
        <button
          type="button"
          onClick={clearInput}
          aria-label="검색어 지우기"
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
        >
          <Icon name="close" size={16} />
        </button>
      )}

      {open && (
        <div
          id={listId}
          // 목록을 누르는 동안 입력칸 포커스를 잃지 않게
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-[calc(100%+6px)] right-0 left-0 z-50 overflow-hidden rounded-2xl border border-line-soft bg-white text-sm shadow-[0_8px_24px_rgba(27,36,32,0.12)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line-soft px-4 py-2.5">
            <span className="text-xs font-medium text-neutral-700">최근 검색어</span>
            <div className="flex items-center gap-1 text-xs text-neutral-500">
              {saveOn && history.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="rounded-md px-2 py-1 hover:bg-neutral-100 hover:text-neutral-700"
                >
                  전체 삭제
                </button>
              )}
              <button
                type="button"
                onClick={toggleSave}
                aria-pressed={saveOn}
                className="rounded-md px-2 py-1 hover:bg-neutral-100 hover:text-primary"
              >
                {saveOn ? "저장 끄기" : "저장 켜기"}
              </button>
            </div>
          </div>

          {!saveOn ? (
            <p className="px-4 py-4 text-xs text-neutral-500">
              검색어 저장이 꺼져 있어요. 켜면 이 브라우저에 최근 검색어가 남아요.
            </p>
          ) : history.length === 0 ? (
            <p className="px-4 py-4 text-xs text-neutral-500">최근 검색어가 없어요.</p>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1">
              {history.map((keyword) => (
                <li key={keyword} className="flex items-center hover:bg-[#f0faf2]">
                  <button
                    type="button"
                    onClick={() => searchAgain(keyword)}
                    className="min-w-0 flex-1 truncate px-4 py-2.5 text-left text-neutral"
                  >
                    {keyword}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeOne(keyword)}
                    aria-label={`${keyword} 검색 기록 지우기`}
                    className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-white hover:text-neutral-700"
                  >
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Form>
  );
}
