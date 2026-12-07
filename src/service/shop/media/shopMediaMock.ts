import { mockOk } from "@/service/mockOk";

import type { ShopMediaPort } from "./shopMediaPort";

const pending = new Map<
  string,
  { fileName: string; contentType: string; fileSize: number; purpose: string }
>();

/** 가짜 모드: S3 로 보내지 않는다 (uploadUrl = null). 완료하면 가짜 mediaId 를 준다 */
export const shopMediaMock: ShopMediaPort = {
  async requestUploadUrl(request) {
    const uploadId = `mock-upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    pending.set(uploadId, {
      fileName: request.originalFileName,
      contentType: request.contentType,
      fileSize: request.fileSize,
      purpose: request.purpose,
    });
    return mockOk({
      uploadId,
      uploadUrl: null,
      mediaKey: `shop/${request.purpose.toLowerCase()}/${uploadId}`,
      expiresIn: 300,
      requiredHeaders: {},
    });
  },
  async completeUpload(uploadId) {
    const file = pending.get(uploadId);
    pending.delete(uploadId);
    return mockOk({
      mediaId: Math.floor(Date.now() % 1_000_000),
      mediaKey: `shop/mock/${uploadId}`,
      fileUrl: null,
      originalFileName: file?.fileName ?? "file",
      contentType: file?.contentType ?? "application/octet-stream",
      fileSize: file?.fileSize ?? 0,
      purpose: file?.purpose ?? "SHOP_LOGO",
      createdAt: new Date().toISOString(),
    });
  },
};
