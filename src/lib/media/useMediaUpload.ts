"use client";

import { useState } from "react";

import type {
  ActionResult,
  MediaRule,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "./mediaTypes";
import { uploadMedia } from "./uploadMedia";

export type MediaUploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string }
  | { status: "done"; media: UploadedMedia; fileName: string }
  | { status: "error"; message: string };

export type MediaUploadOptions = {
  purpose: string;
  rule: MediaRule;
  /** 서비스별 서버 액션 (업로드 주소 받기) */
  requestUploadUrl: (request: MediaUploadRequest) => Promise<ActionResult<MediaUploadTicket>>;
  /** 서비스별 서버 액션 (업로드 완료 알리기) */
  completeUpload: (uploadId: string) => Promise<ActionResult<UploadedMedia>>;
};

/**
 * 파일 하나 올리기 (어느 서비스든 같은 모양). 공통 uploadMedia + 그 서비스의 서버 액션 두 개.
 * 상태: idle → uploading → done(mediaId) / error(안내 문구)
 */
export function useMediaUpload(options: MediaUploadOptions) {
  const [state, setState] = useState<MediaUploadState>({ status: "idle" });

  const upload = async (file: File) => {
    setState({ status: "uploading", fileName: file.name });
    const result = await uploadMedia(file, options);
    const next: MediaUploadState = result.ok
      ? { status: "done", media: result.data, fileName: file.name }
      : { status: "error", message: result.message };
    setState(next);
    return next;
  };

  const reset = () => setState({ status: "idle" });

  return { state, upload, reset };
}
