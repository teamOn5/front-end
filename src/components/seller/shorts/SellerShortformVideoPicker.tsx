"use client";

import { useEffect, useId, useRef, useState } from "react";

import { studioOutlineButtonClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";

/** 고른 파일 (이 브라우저 안에서만 미리 본다. 서버로 올리지 않는다) */
export type PickedFile = { file: File; previewUrl: string };

/** 고른 파일의 미리보기 주소를 만들고, 바뀌거나 화면을 떠나면 정리한다 */
export function useLocalPreview() {
  const [picked, setPicked] = useState<PickedFile | null>(null);
  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.previewUrl);
  }, [picked]);
  const pick = (file: File | null | undefined) =>
    setPicked(file ? { file, previewUrl: URL.createObjectURL(file) } : null);
  return { picked, pick };
}

function fileSize(bytes: number) {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)}GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

/**
 * 영상 고르기 + 9:16 미리보기 + 업로드 진행 상태.
 * - 용량·길이 검사는 하지 않는다 (정책 확정 전).
 * - (임시) 숏폼 영상 업로드 API 연동 전: 진행 막대는 "업로드 대기" 로만 보여 주고 올라간 척하지 않는다.
 */
export function SellerShortformVideoPicker({
  picked,
  onPick,
  existingUrl,
  error,
}: {
  picked: PickedFile | null;
  onPick: (file: File | null | undefined) => void;
  /** 수정 화면: 이미 등록된 영상 주소 */
  existingUrl?: string | null;
  error?: string;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const src = picked?.previewUrl ?? existingUrl ?? null;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-neutral">
        영상 <span className="text-danger">*</span>
      </p>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={(event) => {
          onPick(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div
        className={cn(
          "relative mx-auto aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-2xl bg-[#121417]",
          error && "ring-2 ring-danger/60"
        )}
      >
        {src ? (
          <video
            key={src}
            src={src}
            controls
            muted
            playsInline
            className="size-full object-contain"
          />
        ) : (
          <label
            htmlFor={inputId}
            className="flex size-full cursor-pointer flex-col items-center justify-center gap-2 text-center text-white/70 hover:text-white"
          >
            <DashboardIcon name="upload" size={28} />
            <span className="text-sm font-semibold">영상 선택</span>
            <span className="px-6 text-[11px] text-white/45">세로(9:16) 영상을 권장해요</span>
          </label>
        )}
      </div>

      {picked ? (
        <div className="rounded-xl border border-line-soft bg-page/60 p-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="min-w-0 truncate font-medium text-neutral">{picked.file.name}</span>
            <span className="shrink-0 text-neutral-500">{fileSize(picked.file.size)}</span>
          </div>
          <div
            role="progressbar"
            aria-label="업로드 진행"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft"
          >
            <div className="h-full w-0 rounded-full bg-primary" />
          </div>
          <p className="mt-1.5 text-[11px] text-neutral-500">
            업로드 대기 · 영상 업로드 API 연동 전이라 아직 올라가지 않아요.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(studioOutlineButtonClass, "w-full justify-center")}
      >
        {src ? "다른 영상 선택" : "영상 선택"}
      </button>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}

/** 썸네일 고르기 (없으면 영상 첫 장면). 미리보기만 한다 */
export function SellerShortformThumbnailPicker({
  picked,
  onPick,
}: {
  picked: PickedFile | null;
  onPick: (file: File | null | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-neutral">썸네일</p>
      <div className="flex items-center gap-4">
        <span className="grid aspect-[9/16] w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-line-soft bg-page text-neutral-400">
          {picked ? (
            // eslint-disable-next-line @next/next/no-img-element -- 로컬 미리보기 (blob 주소)
            <img src={picked.previewUrl} alt="고른 썸네일" className="size-full object-cover" />
          ) : (
            <DashboardIcon name="image" size={18} />
          )}
        </span>
        <div className="flex flex-col items-start gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="썸네일 이미지 선택"
            onChange={(event) => {
              onPick(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-8 rounded-md border border-line bg-white px-3 text-xs text-neutral hover:border-secondary"
            >
              이미지 선택
            </button>
            {picked ? (
              <button
                type="button"
                onClick={() => onPick(null)}
                className="h-8 rounded-md px-2 text-xs text-neutral-500 hover:text-neutral"
              >
                빼기
              </button>
            ) : null}
          </div>
          <p className="text-[11px] text-neutral-500">없으면 영상 첫 장면을 사용합니다</p>
        </div>
      </div>
    </div>
  );
}
