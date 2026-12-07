"use client";

import { useState } from "react";

import { DashboardIcon } from "./DashboardIcon";

/** 초대코드 복사. 복사되면 2초 동안 "복사됨" */
export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold text-neutral-700 transition-colors hover:border-secondary-500 hover:text-primary"
    >
      <DashboardIcon name="copy" size={13} />
      <span aria-live="polite">{copied ? "복사됨" : "코드 복사"}</span>
    </button>
  );
}
