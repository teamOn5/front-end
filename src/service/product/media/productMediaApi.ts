import type { MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import { gatewayClient } from "@/service/gatewayClient";

import type { ProductMediaPort } from "./productMediaPort";

/** 백엔드 명세가 나오면 이 경로만 바꾼다 */
const MEDIA_PATH = "/api/v1/seller/products/media";

const auth = (accessToken: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

export const productMediaApi: ProductMediaPort = {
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
