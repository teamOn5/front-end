import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";

import type { LiveMediaPort } from "./liveMediaPort";

const pending = new Map<
  string,
  { fileName: string; contentType: string; fileSize: number; purpose: string }
>();

/** 가짜 모드: S3 로 보내지 않는다 (uploadUrl = null). 완료하면 가짜 mediaId(UUID) 를 준다 */
export const liveMediaMock: LiveMediaPort = {
  async requestUploadUrl(request) {
    const uploadId = randomUUID();
    pending.set(uploadId, {
      fileName: request.originalFileName,
      contentType: request.contentType,
      fileSize: request.fileSize,
      purpose: request.purpose,
    });
    return mockOk({
      uploadId,
      uploadUrl: null,
      mediaKey: `live/${request.purpose.toLowerCase()}/${uploadId}`,
      expiresIn: 300,
      requiredHeaders: { "Content-Type": request.contentType },
    });
  },
  async completeUpload(uploadId) {
    const file = pending.get(uploadId);
    pending.delete(uploadId);
    return mockOk({
      mediaId: randomUUID(),
      mediaKey: `live/mock/${uploadId}`,
      fileUrl: null,
      originalFileName: file?.fileName ?? "file",
      contentType: file?.contentType ?? "application/octet-stream",
      fileSize: file?.fileSize ?? 0,
      purpose: file?.purpose ?? "LIVE_THUMBNAIL",
      createdAt: new Date().toISOString(),
    });
  },
};
