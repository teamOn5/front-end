import type { MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import { gatewayClient } from "@/service/gatewayClient";

import type { LiveMediaPort } from "./liveMediaPort";

const MEDIA_PATH = "/api/v1/media";

const auth = (accessToken: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

export const liveMediaApi: LiveMediaPort = {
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
