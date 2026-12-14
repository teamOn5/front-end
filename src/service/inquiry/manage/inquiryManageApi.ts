import { gatewayClient } from "@/service/gatewayClient";

import type {
  InquiryDetail,
  InquiryList,
  InquiryManagePort,
  InquirySummary,
} from "./inquiryManagePort";

function base(shopUuid: string) {
  return `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/inquiries`;
}

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** 문의 API (INQUIRY-06, 07 + 임시 경로 2개) */
export const inquiryManageApi: InquiryManagePort = {
  getInquiries({ shopUuid, accessToken }, query) {
    const params = new URLSearchParams({ page: String(query.page), size: String(query.size) });
    if (query.status !== "ALL") params.set("status", query.status);
    if (query.type !== "ALL") params.set("type", query.type);
    return gatewayClient.get<InquiryList>(`${base(shopUuid)}?${params}`, auth(accessToken));
  },

  getSummary({ shopUuid, accessToken }) {
    return gatewayClient.get<InquirySummary>(`${base(shopUuid)}/summary`, auth(accessToken));
  },

  getInquiry({ shopUuid, accessToken }, inquiryId) {
    return gatewayClient.get<InquiryDetail>(
      `${base(shopUuid)}/${encodeURIComponent(inquiryId)}`,
      auth(accessToken)
    );
  },

  reply({ shopUuid, accessToken }, inquiryId, body) {
    // 백엔드에는 mediaId 만 보낸다 (파일 이름·주소는 화면용)
    const { content, attachmentMediaIds, notifyCustomer } = body;
    return gatewayClient.post<InquiryDetail>(
      `${base(shopUuid)}/${encodeURIComponent(inquiryId)}/reply`,
      { content, attachmentMediaIds, notifyCustomer },
      auth(accessToken)
    );
  },
};
