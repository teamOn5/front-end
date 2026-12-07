import type { MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import { gatewayClient } from "@/service/gatewayClient";

import type { ShopMediaPort } from "./shopMediaPort";

const MEDIA_PATH = "/api/v1/seller/shops/media";

const auth = (accessToken: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

/** 진짜 shop-service 파일 업로드 (SHOP-04 아래 upload-url / complete) */
export const shopMediaApi: ShopMediaPort = {
  requestUploadUrl(request, accessToken) {
    return gatewayClient.post<MediaUploadTicket>(`${MEDIA_PATH}/upload-url`, request, {
      headers: auth(accessToken),
    });
  },
  completeUpload(uploadId, accessToken) {
    return gatewayClient.post<UploadedMedia>(
      `${MEDIA_PATH}/${encodeURIComponent(uploadId)}/complete`,
      {},
      { headers: auth(accessToken) }
    );
  },
};
