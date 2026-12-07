"use client";

import { useState } from "react";

import {
  completeShopMediaUploadAction,
  requestShopMediaUploadAction,
} from "@/app/(seller)/seller/apply/actions";
import type { MediaRule, UploadedMedia } from "@/lib/media/mediaTypes";
import { uploadMedia } from "@/lib/media/uploadMedia";
import type { ShopMediaPurpose } from "@/service/shop/media/shopMediaPort";

export type MediaUploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string }
  | { status: "done"; media: UploadedMedia; fileName: string }
  | { status: "error"; message: string };

/** 쇼핑몰 파일 하나 올리기 (공통 uploadMedia + shop-service 서버 액션) */
export function useShopMediaUpload(purpose: ShopMediaPurpose, rule: MediaRule) {
  const [state, setState] = useState<MediaUploadState>({ status: "idle" });

  const upload = async (file: File) => {
    setState({ status: "uploading", fileName: file.name });
    const result = await uploadMedia(file, {
      purpose,
      rule,
      requestUploadUrl: requestShopMediaUploadAction,
      completeUpload: completeShopMediaUploadAction,
    });
    const next: MediaUploadState = result.ok
      ? { status: "done", media: result.data, fileName: file.name }
      : { status: "error", message: result.message };
    setState(next);
    return next;
  };

  const reset = () => setState({ status: "idle" });

  return { state, upload, reset };
}
