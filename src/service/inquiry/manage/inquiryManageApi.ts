import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import {
  bearer,
  readAllInquiries,
  createdIso,
  repliedIso,
  withDetails,
  type BackendInquiryDetail,
  type BackendInquirySubtype,
} from "../inquiryBackend";
import type {
  InquiryDetail,
  InquiryManagePort,
  InquiryType,
  SellerInquiry,
} from "./inquiryManagePort";

function base(shopUuid: string) {
  return `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/inquiries`;
}

const TYPE_OF: Record<BackendInquirySubtype, InquiryType> = {
  DELIVERY: "DELIVERY",
  PRODUCT: "SIZE",
  CANCEL_RETURN: "EXCHANGE",
  ORDER: "COUPON",
  PAYMENT: "COUPON",
  LIVE: "ETC",
  SHORTFORM: "ETC",
  USER: "ETC",
  ETC: "ETC",
};

/** 백엔드에 고객 정보·연결 상품이 없어 이름은 "고객", 구매 이력은 비워 둔다 */
function toSellerInquiry(item: BackendInquiryDetail): SellerInquiry {
  return {
    inquiryId: item.inquiryId,
    inquiryNo: item.inquiryNo,
    status: item.status === "ANSWERED" ? "ANSWERED" : "WAITING",
    type: TYPE_OF[item.subtype ?? "ETC"],
    customerName: "고객",
    customerTag: null,
    purchaseCount: null,
    title: item.title,
    content: item.content ?? "",
    product: null,
    createdAt: createdIso(item.createdAt),
    reply: item.replyContent
      ? {
          content: item.replyContent,
          attachments: [],
          answeredBy: item.repliedByDisplayName || "판매자",
          answeredAt: item.repliedAt ? repliedIso(item.repliedAt) : createdIso(item.createdAt),
        }
      : null,
  };
}

const day = (value: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(value);

/** 문의 API. 답변 등록 · 목록 · 상세 · 이전 답변은 utility-service 의 Controller 그대로 */
export const inquiryManageApi: InquiryManagePort = {
  async getInquiries({ shopUuid, accessToken }, query) {
    const response = await readAllInquiries(base(shopUuid), accessToken);
    if (!response.data) return { ...response, data: null };
    const all = response.data;
    const waiting = all.filter((item) => item.status === "WAITING").length;
    const found = all
      .filter((item) => query.status === "ALL" || item.status === query.status)
      .filter((item) => query.type === "ALL" || TYPE_OF[item.subtype ?? "ETC"] === query.type)
      // 미답변 먼저, 그 안에서는 최신순
      .sort(
        (a, b) =>
          Number(b.status === "WAITING") - Number(a.status === "WAITING") ||
          b.createdAt.localeCompare(a.createdAt)
      );
    const start = query.page * query.size;
    const details = await withDetails(
      found.slice(start, start + query.size),
      (id) => `${base(shopUuid)}/${encodeURIComponent(id)}`,
      accessToken
    );
    return {
      ...response,
      data: {
        content: details.map(toSellerInquiry),
        page: query.page,
        size: query.size,
        totalElements: found.length,
        totalPages: Math.ceil(found.length / query.size),
        hasNext: start + query.size < found.length,
        statusCounts: { ALL: all.length, WAITING: waiting, ANSWERED: all.length - waiting },
      },
    };
  },

  async getSummary({ shopUuid, accessToken }) {
    const response = await readAllInquiries(base(shopUuid), accessToken);
    if (!response.data) return { ...response, data: null };
    const now = Date.now();
    const at = (value: string) => Date.parse(createdIso(value));
    const minutes = (ms: number) => Math.max(0, Math.round(ms / 60_000));
    const today = day(now);
    const yesterday = day(now - 86_400_000);
    const waiting = response.data.filter((item) => item.status === "WAITING");
    const answered = response.data.flatMap((item) =>
      item.repliedAt
        ? [{ created: at(item.createdAt), replied: Date.parse(repliedIso(item.repliedAt)) }]
        : []
    );
    const received = response.data.filter((item) => day(at(item.createdAt)) === today).length;
    const receivedBefore = response.data.filter(
      (item) => day(at(item.createdAt)) === yesterday && at(item.createdAt) <= now - 86_400_000
    ).length;
    return {
      ...response,
      data: {
        waitingCount: waiting.length,
        averageResponseMinutes: answered.length
          ? minutes(
              answered.reduce((sum, item) => sum + item.replied - item.created, 0) / answered.length
            )
          : 0,
        oldestWaitingMinutes: waiting.length
          ? minutes(now - Math.min(...waiting.map((item) => at(item.createdAt))))
          : 0,
        todayReceived: received,
        todayReceivedDiff: received - receivedBefore,
        todayAnswered: answered.filter((item) => day(item.replied) === today).length,
      },
    };
  },

  async getInquiry({ shopUuid, accessToken }, inquiryId) {
    const headers = bearer(accessToken);
    const [response, answers] = await Promise.all([
      gatewayClient.get<BackendInquiryDetail>(
        `${base(shopUuid)}/${encodeURIComponent(inquiryId)}`,
        { headers }
      ),
      gatewayClient.get<PageResult<BackendInquiryDetail>>(
        `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/inquiry-answers`,
        { headers, params: { page: 0, size: 20 } }
      ),
    ]);
    if (!response.data) return { ...response, data: null };
    const detail = response.data;
    const previous = answers.data?.content.find(
      (item) => item.inquiryId !== detail.inquiryId && item.subtype === detail.subtype
    );
    const data: InquiryDetail = {
      ...toSellerInquiry(detail),
      customer: null,
      memos: [],
      previousReply: previous?.replyContent ?? null,
    };
    return { ...response, data };
  },

  async reply(request, inquiryId, body) {
    // 백엔드에는 mediaId 만 보낸다 (파일 이름·주소는 화면용)
    const { content, attachmentMediaIds, notifyCustomer } = body;
    const response = await gatewayClient.post<{ inquiryId: string }>(
      `${base(request.shopUuid)}/${encodeURIComponent(inquiryId)}/answers`,
      { content, attachmentMediaIds, notifyCustomer },
      { headers: bearer(request.accessToken) }
    );
    if (!response.data) return { ...response, data: null };
    return inquiryManageApi.getInquiry(request, inquiryId);
  },
};
