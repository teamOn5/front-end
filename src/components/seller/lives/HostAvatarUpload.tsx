"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useRef, useState } from "react";

import type { UploadedImage } from "@/components/seller/common/ImageUploadBox";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { useMediaUpload, type MediaUploadOptions } from "@/lib/media/useMediaUpload";

type HostAvatarUploadProps = MediaUploadOptions & {
  id: string;
  label: string;
  value: UploadedImage | null;
  onChange: (value: UploadedImage | null) => void;
  onError: (message: string) => void;
};

/** 호스트 프로필 사진 (동그란 버튼 하나, 공통 미디어 업로드 흐름) */
export function HostAvatarUpload({
  id,
  label,
  value,
  onChange,
  onError,
  ...options
}: HostAvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const { state, upload } = useMediaUpload(options);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const preview = value ? (localPreview ?? value.url) : null;
  const uploading = state.status === "uploading";

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const result = await upload(file);
    if (result.status === "done") {
      setLocalPreview(URL.createObjectURL(file));
      onChange({ mediaId: result.media.mediaId, url: result.media.fileUrl });
    }
    if (result.status === "error") onError(result.message);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="relative shrink-0">
      <label
        htmlFor={id}
        className={cn(
          "relative grid size-12 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-line bg-page text-neutral-400 transition-colors hover:border-secondary hover:text-secondary",
          preview && "border-solid border-white shadow-sm",
          uploading && "cursor-wait opacity-60"
        )}
      >
        {preview ? (
          <Image src={preview} alt="" fill unoptimized sizes="48px" className="object-cover" />
        ) : (
          <DashboardIcon name="imagePlus" size={18} />
        )}
        <span className="sr-only">{uploading ? "올리는 중" : label}</span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={options.rule.accept.join(",")}
          className="sr-only"
          disabled={uploading}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      </label>
      {value ? (
        <button
          type="button"
          onClick={() => {
            setLocalPreview(null);
            onChange(null);
          }}
          className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full border border-line bg-white text-neutral-500 shadow-sm hover:text-danger"
          aria-label={`${label} 지우기`}
        >
          <DashboardIcon name="x" size={10} />
        </button>
      ) : null}
    </div>
  );
}
