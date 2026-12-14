import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { seedInquiries } from "./inquiryManageData";
import type { InquiryDetail, InquiryManagePort, SellerInquiry } from "./inquiryManagePort";

/**
 * 가짜 저장소 (쇼핑몰마다 문의 18건). 개발 서버가 켜져 있는 동안 등록한 답변이 남는다.
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다.
 */
const shared = globalThis as typeof globalThis & {
  __livepickInquiryStoreV1?: Map<string, InquiryDetail[]>;
};
shared.__livepickInquiryStoreV1 ??= new Map();
const store = shared.__livepickInquiryStoreV1;

function inquiriesOf(shopUuid: string) {
  let list = store.get(shopUuid);
  if (!list) {
    list = seedInquiries(Date.now());
    store.set(shopUuid, list);
  }
  return list;
}

/** 회원이 쇼핑몰에 보낸 문의를 판매자 문의함에 넣는다 (id 는 회원 쪽과 같다) */
export function receiveCustomerInquiry(
  shopUuid: string,
  entry: Pick<InquiryDetail, "inquiryId" | "inquiryNo" | "type" | "content">
) {
  inquiriesOf(shopUuid).unshift({
    ...entry,
    status: "WAITING",
    customerName: "회*원",
    customerTag: null,
    purchaseCount: 0,
    product: null,
    createdAt: new Date().toISOString(),
    reply: null,
    customer: {
      phoneMasked: "010-****-****",
      membershipLabel: null,
      recentPurchaseCount: 0,
      totalPaidAmount: 0,
      returnCount: 0,
    },
    memos: [],
    previousReply: null,
  });
}

export function sellerReplyOf(shopUuid: string, inquiryId: string) {
  return inquiriesOf(shopUuid).find((item) => item.inquiryId === inquiryId)?.reply ?? null;
}

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "INQUIRY4040",
    message: "문의를 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

/** 목록에는 고객·메모를 빼고 보낸다 */
function toSummary(detail: InquiryDetail): SellerInquiry {
  return structuredClone({
    inquiryId: detail.inquiryId,
    inquiryNo: detail.inquiryNo,
    status: detail.status,
    type: detail.type,
    customerName: detail.customerName,
    customerTag: detail.customerTag,
    purchaseCount: detail.purchaseCount,
    content: detail.content,
    product: detail.product,
    createdAt: detail.createdAt,
    reply: detail.reply,
  });
}

function withPreviousReply(list: InquiryDetail[], detail: InquiryDetail): InquiryDetail {
  const previous = list.find(
    (item) => item.inquiryId !== detail.inquiryId && item.type === detail.type && item.reply
  );
  return structuredClone({ ...detail, previousReply: previous?.reply?.content ?? null });
}

export const inquiryManageMock: InquiryManagePort = {
  async getInquiries({ shopUuid }, query) {
    const all = [...inquiriesOf(shopUuid)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const typed = query.type === "ALL" ? all : all.filter((item) => item.type === query.type);
    const statusCounts = {
      ALL: typed.length,
      WAITING: typed.filter((item) => item.status === "WAITING").length,
      ANSWERED: typed.filter((item) => item.status === "ANSWERED").length,
    };
    const filtered =
      query.status === "ALL" ? typed : typed.filter((item) => item.status === query.status);
    // 미답변이 먼저 보이게: 전체 탭에서는 대기 → 완료 순, 각 안에서 최신순
    const ordered =
      query.status === "ALL"
        ? [
            ...filtered.filter((item) => item.status === "WAITING"),
            ...filtered.filter((item) => item.status === "ANSWERED"),
          ]
        : filtered;
    const totalPages = Math.max(1, Math.ceil(ordered.length / query.size));
    const page = Math.min(Math.max(query.page, 0), totalPages - 1);
    return mockOk({
      content: ordered.slice(page * query.size, (page + 1) * query.size).map(toSummary),
      page,
      size: query.size,
      totalElements: ordered.length,
      totalPages,
      hasNext: page < totalPages - 1,
      statusCounts,
    });
  },

  async getSummary({ shopUuid }) {
    const list = inquiriesOf(shopUuid);
    const waiting = list.filter((item) => item.status === "WAITING");
    const oldest = waiting.reduce(
      (min, item) => Math.min(min, Date.parse(item.createdAt)),
      Date.now()
    );
    return mockOk({
      waitingCount: waiting.length,
      averageResponseMinutes: 28,
      oldestWaitingMinutes: Math.round((Date.now() - oldest) / 60_000),
      todayReceived: list.length,
      todayReceivedDiff: 4,
      todayAnswered: list.length - waiting.length,
    });
  },

  async getInquiry({ shopUuid }, inquiryId) {
    const list = inquiriesOf(shopUuid);
    const detail = list.find((item) => item.inquiryId === inquiryId);
    if (!detail) return notFound();
    return mockOk(withPreviousReply(list, detail));
  },

  async reply({ shopUuid }, inquiryId, body) {
    const list = inquiriesOf(shopUuid);
    const index = list.findIndex((item) => item.inquiryId === inquiryId);
    if (index < 0) return notFound();
    if (list[index].status === "ANSWERED") {
      return {
        status: 409,
        code: "INQUIRY4090",
        message: "이미 답변한 문의예요.",
        data: null,
        errors: null,
      };
    }
    list[index] = {
      ...list[index],
      status: "ANSWERED",
      reply: {
        content: body.content,
        attachments: body.attachments,
        answeredBy: body.answeredBy,
        answeredAt: new Date().toISOString(),
      },
    };
    return { ...mockOk(withPreviousReply(list, list[index])), status: 201 };
  },
};
