"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { useMediaUpload, type MediaUploadOptions } from "@/lib/media/useMediaUpload";

export type UploadedImage = {
  /** 서비스 Media 테이블의 UUID. 저장할 때 도메인 API 에 이것을 보낸다 */
  mediaId: string;
  /** 표시용 주소 (가짜 모드는 null → 내 컴퓨터 미리보기로 보여 준다) */
  url: string | null;
};

type ImageUploadBoxProps = MediaUploadOptions & {
  id: string;
  value: UploadedImage | null;
  onChange: (value: UploadedImage | null) => void;
  /** 상자 안 첫 줄 (예: 이미지를 드래그하거나 <파일 찾기>) */
  title: ReactNode;
  /** 상자 안 둘째 줄 (권장 규격) */
  guide: string;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
};

/**
 * 점선 상자 이미지 업로드 (공통 미디어 업로드: 주소 받기 → S3 PUT → 완료 → mediaId).
 * 끌어다 놓기도 된다. 다시 올리면 새 업로드 주소부터 받는다.
 */
export function ImageUploadBox({
  id,
  value,
  onChange,
  title,
  guide,
  invalid,
  describedBy,
  className,
  ...options
}: ImageUploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const { state, upload, reset } = useMediaUpload(options);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const preview = value ? (localPreview ?? value.url) : null;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const result = await upload(file);
    if (result.status === "done") {
      setLocalPreview(URL.createObjectURL(file));
      onChange({ mediaId: result.media.mediaId, url: result.media.fileUrl });
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const clear = () => {
    setLocalPreview(null);
    reset();
    onChange(null);
  };

  const uploading = state.status === "uploading";

  return (
    <div className={className}>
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
          "relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors",
          dragging
            ? "border-secondary bg-tertiary/60"
            : "border-line bg-white hover:border-secondary",
          invalid && "border-danger/60",
          uploading && "cursor-wait"
        )}
      >
        {preview ? (
          <Image
            src={preview}
            alt="올린 이미지 미리보기"
            fill
            unoptimized
            sizes="(min-width: 1024px) 400px, 100vw"
            className="object-contain p-2"
          />
        ) : (
          <>
            <span className="grid size-10 place-items-center rounded-full border border-line bg-white text-neutral-700">
              <DashboardIcon name="upload" size={18} />
            </span>
            <span className="text-xs text-neutral-700 sm:text-[13px]">
              {uploading ? "올리는 중…" : title}
            </span>
            <span className="text-[11px] text-neutral-400">{guide}</span>
          </>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={options.rule.accept.join(",")}
          className="sr-only"
          disabled={uploading}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      </label>
      {state.status === "error" || value ? (
        <div className="mt-1.5 flex min-h-5 items-center justify-between gap-2 text-xs">
          {state.status === "error" ? (
            <p className="text-danger" role="alert">
              {state.message}
            </p>
          ) : (
            <p className="truncate text-secondary">
              업로드 완료{state.status === "done" ? ` · ${state.fileName}` : ""}
            </p>
          )}
          {value ? (
            <button
              type="button"
              onClick={clear}
              className="shrink-0 text-neutral-500 hover:text-danger"
            >
              삭제
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
