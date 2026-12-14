"use client";

import { useState } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";

/** 주문번호 복사 */
export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? "복사했어요" : label}
      title={copied ? "복사했어요" : label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-md bg-white text-neutral-700 shadow-sm hover:text-primary",
        className
      )}
    >
      <DashboardIcon name={copied ? "check" : "copy"} size={14} />
    </button>
  );
}
