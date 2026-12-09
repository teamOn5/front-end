"use client";

import { useEffect, useRef, useState } from "react";

import { ShortformIcon } from "../ShortformIcon";

/**
 * 공유: 숏폼 링크를 보여 주고 [복사] 를 눌러야 복사한다.
 * 브라우저 기본 <dialog> — ESC·바깥 클릭·닫기로 닫힌다 (로그인 안내창과 같은 모양).
 */
export function ShareLinkModal({ url, onClose }: { url: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (url && !dialog.open) dialog.showModal();
    if (!url && dialog.open) dialog.close();
  }, [url]);

  const close = () => {
    setCopied(null);
    onClose();
  };

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
      aria-labelledby="shortform-share-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-2xl bg-white p-6 shadow-xl backdrop:bg-neutral/30 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between">
        <h2 id="shortform-share-title" className="text-lg font-bold text-neutral">
          공유하기
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="닫기"
          className="grid size-8 place-items-center rounded-full text-neutral-500 hover:bg-page hover:text-neutral"
        >
          <ShortformIcon name="close" size={18} />
        </button>
      </div>
      <p className="mt-1 text-sm text-neutral-500">링크를 복사해서 친구에게 보내 보세요.</p>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line-soft bg-page p-1.5 pl-3">
        <input
          readOnly
          value={url ?? ""}
          aria-label="숏폼 링크"
          onFocus={(event) => event.currentTarget.select()}
          className="min-w-0 flex-1 bg-transparent text-sm text-neutral-700 outline-none"
        />
        <button
          type="button"
          onClick={() => void copy()}
          className="h-9 shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-800"
        >
          {copied === "ok" ? "복사됨" : "복사"}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-4 text-xs">
        {copied === "ok" ? (
          <span className="text-secondary">링크를 복사했어요.</span>
        ) : copied === "fail" ? (
          <span className="text-danger">복사하지 못했어요. 링크를 직접 선택해 복사해 주세요.</span>
        ) : null}
      </p>
    </dialog>
  );
}
