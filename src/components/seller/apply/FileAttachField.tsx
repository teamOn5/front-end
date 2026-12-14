"use client";

import { useRef } from "react";

import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import type { MediaRule } from "@/lib/media/mediaTypes";
import { cn } from "@/lib/cn";
import type { ShopMediaPurpose } from "@/service/shop/media/shopMediaPort";

import { useShopMediaUpload } from "./useShopMediaUpload";

type FileAttachFieldProps = {
  id: string;
  icon: DashboardIconName;
  purpose: ShopMediaPurpose;
  rule: MediaRule;
  invalid?: boolean;
  describedBy?: string;
  onChange: (mediaId: string | null) => void;
};

/** [📄 파일을 선택해 주세요 (PDF, JPG, PNG) ........ (파일 첨부)] 서류 첨부 한 줄 */
export function FileAttachField({
  id,
  icon,
  purpose,
  rule,
  invalid,
  describedBy,
  onChange,
}: FileAttachFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { state, upload } = useShopMediaUpload(purpose, rule);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const result = await upload(file);
    onChange(result.status === "done" ? result.media.mediaId : null);
  };

  const text =
    state.status === "uploading"
      ? `업로드 중… ${state.fileName}`
      : state.status === "done"
        ? state.fileName
        : "파일을 선택해 주세요 (PDF, JPG, PNG)";

  return (
    <div>
      <div
        className={cn(
          "flex h-11 items-center gap-2.5 rounded-md border bg-white pr-2 pl-4",
          invalid || state.status === "error" ? "border-danger" : "border-line"
        )}
      >
        <DashboardIcon name={icon} size={18} className="shrink-0 text-neutral-700" />
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-[13px]",
            state.status === "done" ? "text-neutral" : "text-neutral-500"
          )}
        >
          {text}
        </span>
        <label
          htmlFor={id}
          className="shrink-0 cursor-pointer rounded border border-line px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-secondary hover:text-primary"
        >
          {state.status === "done" ? "다시 첨부" : "파일 첨부"}
        </label>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={rule.accept.join(",")}
          className="sr-only"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          disabled={state.status === "uploading"}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      </div>
      {state.status === "error" ? (
        <p className="mt-1.5 text-xs text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
