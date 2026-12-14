import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import { receiveCustomerInquiry, sellerReplyOf } from "@/service/inquiry/manage/inquiryManageMock";
import { hasMockSamples } from "@/service/mockSampleAccount";

import {
  MOCK_INQUIRY_DESK_STATS,
  MOCK_INQUIRY_SHOPS,
  mockInquiryOrders,
  mockMyInquiries,
} from "./myInquiryData";
import type { MyInquiry, MyInquiryAttachment, MyInquiryPort } from "./myInquiryPort";

type Store = { inquiries: Map<string, MyInquiry[]>; uploads: Map<string, MyInquiryAttachment> };
const shared = globalThis as typeof globalThis & { __livepickMyInquiryStoreV2?: Store };

function store() {
  shared.__livepickMyInquiryStoreV2 ??= { inquiries: new Map(), uploads: new Map() };
  return shared.__livepickMyInquiryStoreV2;
}

function list(accountUuid: string) {
  const { inquiries } = store();
  if (!inquiries.has(accountUuid))
    inquiries.set(accountUuid, hasMockSamples(accountUuid) ? mockMyInquiries(Date.now()) : []);
  return inquiries.get(accountUuid)!.map(withSellerReply);
}

/** 판매자가 답변했으면 회원 문의도 답변 완료로 보인다 */
function withSellerReply(inquiry: MyInquiry): MyInquiry {
  if (!inquiry.shopUuid || inquiry.answer) return inquiry;
  const reply = sellerReplyOf(inquiry.shopUuid, inquiry.inquiryId);
  if (!reply) return inquiry;
  return {
    ...inquiry,
    status: "ANSWERED",
    answer: {
      responderName: reply.answeredBy,
      answeredAt: reply.answeredAt,
      content: reply.content,
      ticketStatusLabel: "답변 완료",
      shipping: null,
    },
  };
}

const pendingUploads = new Map<string, Omit<MyInquiryAttachment, "mediaId" | "fileUrl">>();

const SELLER_TYPE = {
  DELIVERY: "DELIVERY",
  ORDER: "COUPON",
  CANCEL: "EXCHANGE",
  LIVE: "COUPON",
  ACCOUNT: "SIZE",
  ETC: "SIZE",
} as const;

export const myInquiryMock: MyInquiryPort = {
  async getInquiries(viewer, { status, type, months, keyword, sort, page, size }) {
    const since = Date.now() - months * 30 * 86_400_000;
    const words = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const base = list(viewer.accountUuid).filter((inquiry) => {
      if (type && inquiry.type !== type) return false;
      if (new Date(inquiry.createdAt).getTime() < since) return false;
      if (words.length === 0) return true;
      const text = [
        inquiry.title,
        inquiry.content,
        inquiry.inquiryNumber,
        inquiry.order?.orderNumber ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return words.some((word) => text.includes(word));
    });
    const counts = {
      all: base.length,
      waiting: base.filter((inquiry) => inquiry.status === "WAITING").length,
      answered: base.filter((inquiry) => inquiry.status === "ANSWERED").length,
    };
    const filtered = (status ? base.filter((inquiry) => inquiry.status === status) : base).sort(
      (a, b) => {
        const key = (item: MyInquiry) =>
          sort === "ANSWERED_DESC" ? (item.answer?.answeredAt ?? item.createdAt) : item.createdAt;
        return key(b).localeCompare(key(a));
      }
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / size));
    return mockOk({
      page: {
        content: filtered.slice(page * size, page * size + size),
        page,
        size,
        totalElements: filtered.length,
        totalPages,
        hasNext: page + 1 < totalPages,
      },
      counts,
    });
  },
  async createInquiry(viewer, request) {
    const now = Date.now();
    const shop = MOCK_INQUIRY_SHOPS.find((item) => item.shopUuid === request.shopUuid);
    const order = mockInquiryOrders(now).find((item) => item.orderNumber === request.orderNumber);
    const { uploads } = store();
    const date = new Date(now + 9 * 3_600_000).toISOString().slice(0, 10).replaceAll("-", "");
    const created: MyInquiry = {
      inquiryId: randomUUID(),
      inquiryNumber: `INQ-${date}-${String(list(viewer.accountUuid).length + 1).padStart(3, "0")}`,
      type: request.type,
      status: "WAITING",
      title: request.title,
      content: request.content,
      recipient: request.recipient,
      shopUuid: request.recipient === "SHOP" ? (shop?.shopUuid ?? null) : null,
      shopName: request.recipient === "SHOP" ? (shop?.shopName ?? null) : null,
      order: order ? { ...order } : null,
      attachments: request.attachmentMediaIds
        .map((mediaId) => uploads.get(mediaId))
        .filter((file): file is MyInquiryAttachment => Boolean(file)),
      notifyChannelLabel: "앱 푸시 알림",
      createdAt: new Date(now).toISOString(),
      answer: null,
    };
    store().inquiries.set(viewer.accountUuid, [created, ...list(viewer.accountUuid)]);
    if (created.shopUuid) {
      receiveCustomerInquiry(created.shopUuid, {
        inquiryId: created.inquiryId,
        inquiryNo: created.inquiryNumber,
        type: SELLER_TYPE[created.type],
        content: `${created.title}\n${created.content}`,
      });
    }
    return mockOk(created);
  },
  async getShopOptions() {
    return mockOk(MOCK_INQUIRY_SHOPS);
  },
  async getOrderOptions() {
    return mockOk(mockInquiryOrders(Date.now()));
  },
  async getDeskStats() {
    return mockOk(MOCK_INQUIRY_DESK_STATS);
  },
  async requestUploadUrl(_viewer, request) {
    const uploadId = randomUUID();
    pendingUploads.set(uploadId, {
      fileName: request.originalFileName,
      contentType: request.contentType,
      fileSize: request.fileSize,
    });
    return mockOk({
      uploadId,
      uploadUrl: null,
      mediaKey: `inquiry/${request.purpose.toLowerCase()}/${uploadId}`,
      expiresIn: 300,
      requiredHeaders: {},
    });
  },
  async completeUpload(_viewer, uploadId) {
    const file = pendingUploads.get(uploadId);
    pendingUploads.delete(uploadId);
    const mediaId = randomUUID();
    const attachment: MyInquiryAttachment = {
      mediaId,
      fileName: file?.fileName ?? "file",
      contentType: file?.contentType ?? "application/octet-stream",
      fileSize: file?.fileSize ?? 0,
      fileUrl: null,
    };
    store().uploads.set(mediaId, attachment);
    return mockOk({
      mediaId,
      mediaKey: `inquiry/mock/${uploadId}`,
      fileUrl: null,
      originalFileName: attachment.fileName,
      contentType: attachment.contentType,
      fileSize: attachment.fileSize,
      purpose: "INQUIRY_ATTACHMENT",
      createdAt: new Date().toISOString(),
    });
  },
};
