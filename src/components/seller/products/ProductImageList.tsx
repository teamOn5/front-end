"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { uploadMedia } from "@/lib/media/uploadMedia";
import type { MediaUploadOptions } from "@/lib/media/useMediaUpload";
import type { DraftImage } from "@/lib/seller/productRules";

type ProductImageListProps = {
  id: string;
  images: DraftImage[];
  onChange: (images: DraftImage[]) => void;
  max: number;
  media: MediaUploadOptions;
  /** 점선 상자 안 내용 */
  title: ReactNode;
  guide: string;
  /** 미리보기 칸 모양 */
  layout?: "grid" | "stack";
  /** 이미지마다 아래 작은 글씨 */
  captions?: string[];
  invalid?: boolean;
  className?: string;
};

/**
 * 여러 장 이미지 업로드 (상세 컷). 한 장씩 공통 미디어 업로드 → mediaId 목록.
 * 가짜 업로드는 파일 주소가 없어서 이 화면에서만 내 컴퓨터 미리보기로 보여 준다.
 */
export function ProductImageList({
  id,
  images,
  onChange,
  max,
  media,
  title,
  guide,
  layout = "grid",
  captions,
  invalid,
  className,
}: ProductImageListProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const previewsRef = useRef(previews);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(
    () => () => {
      for (const url of Object.values(previewsRef.current)) URL.revokeObjectURL(url);
    },
    []
  );

  const add = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = max - images.length;
    const picked = [...files].slice(0, Math.max(room, 0));
    if (picked.length < files.length) setError(`이미지는 ${max}장까지 올릴 수 있어요.`);
    else setError(null);
    let next = images;
    for (const file of picked) {
      setUploading((count) => count + 1);
      const result = await uploadMedia(file, media);
      setUploading((count) => count - 1);
      if (!result.ok) {
        setError(result.message);
        continue;
      }
      const image = { mediaId: result.data.mediaId, url: result.data.fileUrl };
      if (!image.url) {
        const url = URL.createObjectURL(file);
        setPreviews((prev) => ({ ...prev, [image.mediaId]: url }));
      }
      next = [...next, image];
      onChange(next);
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const remove = (mediaId: string) => {
    onChange(images.filter((image) => image.mediaId !== mediaId));
  };

  const full = images.length >= max;

  return (
    <div className={className}>
      {images.length > 0 ? (
        <ul
          className={cn(
            "mb-3 gap-3",
            layout === "grid" ? "grid grid-cols-2 sm:grid-cols-3" : "flex flex-col"
          )}
          aria-label="올린 이미지"
        >
          {images.map((image, index) => {
            const src = previews[image.mediaId] ?? image.url;
            return (
              <li
                key={image.mediaId}
                className={cn(
                  "group relative overflow-hidden rounded-xl border border-line-soft bg-surface",
                  layout === "grid" ? "aspect-square" : "aspect-[4/3]"
                )}
              >
                {src ? (
                  <Image
                    src={src}
                    alt={`상세 이미지 ${index + 1}`}
                    fill
                    unoptimized={src.startsWith("blob:")}
                    sizes="(min-width: 1024px) 240px, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <span className="grid size-full place-items-center text-[11px] text-neutral-400">
                    이미지 준비 중
                  </span>
                )}
                {captions?.[index] ? (
                  <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-[10px] font-semibold tracking-wide text-white">
                    {captions[index]}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => remove(image.mediaId)}
                  aria-label={`상세 이미지 ${index + 1} 빼기`}
                  className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-white/90 text-neutral-700 shadow hover:text-danger"
                >
                  <DashboardIcon name="x" size={13} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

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
          void add(event.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
          dragging
            ? "border-secondary bg-tertiary/60"
            : "border-line bg-white hover:border-secondary",
          invalid && "border-danger/60",
          full && "cursor-not-allowed opacity-50"
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-tertiary text-secondary">
          <DashboardIcon name="image" size={18} />
        </span>
        <span className="text-xs font-semibold text-neutral">
          {uploading > 0 ? "올리는 중…" : title}
        </span>
        <span className="text-[11px] leading-relaxed text-neutral-400">{guide}</span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept={media.rule.accept.join(",")}
          disabled={full || uploading > 0}
          className="sr-only"
          onChange={(event) => void add(event.target.files)}
        />
      </label>
      <p className="mt-1.5 min-h-4 text-[11px]" role={error ? "alert" : undefined}>
        {error ? (
          <span className="text-danger">{error}</span>
        ) : (
          <span className="text-neutral-400">
            {images.length} / {max}장
          </span>
        )}
      </p>
    </div>
  );
}
