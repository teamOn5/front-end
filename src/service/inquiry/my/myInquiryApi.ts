import type { MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";

import type {
  InquiryDeskStats,
  InquiryOrderOption,
  InquiryShopOption,
  MyInquiry,
  MyInquiryList,
  MyInquiryPort,
} from "./myInquiryPort";

/** (임시 경로) 백엔드 명세가 나오면 경로와 응답 변환만 바꾼다 */
const INQUIRY_PATH = "/api/v1/inquiries";

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

export const myInquiryApi: MyInquiryPort = {
  getInquiries(viewer, { status, type, months, keyword, sort, page, size }) {
    return gatewayClient.get<MyInquiryList>(INQUIRY_PATH, {
      params: { status, type, months, keyword, sort, page, size },
      headers: auth(viewer),
    });
  },
  createInquiry(viewer, request) {
    return gatewayClient.post<MyInquiry>(INQUIRY_PATH, request, { headers: auth(viewer) });
  },
  getShopOptions(viewer) {
    return gatewayClient.get<InquiryShopOption[]>(`${INQUIRY_PATH}/shop-options`, {
      headers: auth(viewer),
    });
  },
  getOrderOptions(viewer) {
    return gatewayClient.get<InquiryOrderOption[]>(`${INQUIRY_PATH}/order-options`, {
      headers: auth(viewer),
    });
  },
  getDeskStats() {
    return gatewayClient.get<InquiryDeskStats>(`${INQUIRY_PATH}/desk-stats`);
  },
  requestUploadUrl(viewer, request) {
    return gatewayClient.post<MediaUploadTicket>(`${INQUIRY_PATH}/media/upload-url`, request, {
      headers: auth(viewer),
    });
  },
  completeUpload(viewer, uploadId) {
    return gatewayClient.post<UploadedMedia>(
      `${INQUIRY_PATH}/media/${encodeURIComponent(uploadId)}/complete`,
      {},
      { headers: auth(viewer) }
    );
  },
};
