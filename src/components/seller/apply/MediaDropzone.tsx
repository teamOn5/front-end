"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useRef, useState } from "react";

import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import type { MediaRule } from "@/lib/media/mediaTypes";
import { cn } from "@/lib/cn";
import type { ShopMediaPurpose } from "@/service/shop/media/shopMediaPort";

import { useShopMediaUpload } from "./useShopMediaUpload";

type MediaDropzoneProps = {
  id: string;
  icon: DashboardIconName;
  title: string;
  guide: string;
  purpose: ShopMediaPurpose;
  rule: MediaRule;
  /** 업로드가 끝나면 mediaId, 지우면 null */
  onChange: (mediaId: string | null) => void;
};

/** 점선 상자 이미지 업로드 (로고·배너). 끌어다 놓기도 된다. 미리보기는 내 컴퓨터 파일로 보여 준다 */
export function MediaDropzone({
  id,
  icon,
  title,
  guide,
  purpose,
  rule,
  onChange,
}: MediaDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const { state, upload, reset } = useShopMediaUpload(purpose, rule);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const result = await upload(file);
    if (result.status === "done") {
      setPreview(URL.createObjectURL(file));
      onChange(result.media.mediaId);
    } else {
      setPreview(null);
      onChange(null);
    }
  };

  const clear = () => {
    setPreview(null);
    reset();
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void pick(event.dataTransfer.files[0]);
        }}
        className={cn(
          "relative flex min-h-[114px] cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-md border border-dashed px-4 py-6 text-center transition-colors",
          dragging ? "border-secondary bg-tertiary" : "border-line bg-page hover:border-secondary"
        )}
      >
        {preview ? (
          <Image
            src={preview}
            alt={`${title} 미리보기`}
            fill
            unoptimized
            className="object-contain p-2"
          />
        ) : (
          <>
            <DashboardIcon name={icon} size={20} className="text-neutral-700" />
            <span className="text-xs font-medium text-neutral-700">
              {state.status === "uploading" ? "업로드 중…" : title}
            </span>
            <span className="text-[10px] text-neutral-500">{guide}</span>
          </>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={rule.accept.join(",")}
          className="sr-only"
          disabled={state.status === "uploading"}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      </label>
      <div className="mt-1.5 flex min-h-5 items-center justify-between gap-2 text-xs">
        {state.status === "error" ? (
          <p className="text-danger" role="alert">
            {state.message}
          </p>
        ) : state.status === "done" ? (
          <p className="truncate text-secondary">업로드 완료 · {state.fileName}</p>
        ) : (
          <span />
        )}
        {state.status === "done" ? (
          <button
            type="button"
            onClick={clear}
            className="shrink-0 text-neutral-500 hover:text-danger"
          >
            삭제
          </button>
        ) : null}
      </div>
    </div>
  );
}
