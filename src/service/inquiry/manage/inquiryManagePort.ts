import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 1:1 고객 문의 및 실시간 답변 관리 (오너·직원 공통)
 * 명세에 있는 것
 * - INQUIRY-06 GET  /api/v1/seller/shops/{shop_id}/inquiries?status=&type=&page=&size=
 * - INQUIRY-07 POST /api/v1/seller/shops/{shop_id}/inquiries/{inquiry_id}/reply
 * (임시) 디자인에 필요해서 정한 것 — 명세가 나오면 inquiryManageApi.ts 만 고친다
 * - GET /api/v1/seller/shops/{shop_id}/inquiries/summary        상단 숫자 카드
 * - GET /api/v1/seller/shops/{shop_id}/inquiries/{inquiry_id}   고객·상품·내부 메모가 붙은 상세
 * 답변 사진은 공통 미디어 업로드(service/inquiry/media)로 올리고 attachmentMediaIds(UUID) 만 보낸다.
 */

export type InquiryType = "DELIVERY" | "SIZE" | "EXCHANGE" | "COUPON" | "ETC";
export type InquiryStatus = "WAITING" | "ANSWERED";

/** 목록 위 거르기 칩 */
export const INQUIRY_TYPE_FILTERS: { value: InquiryType; label: string }[] = [
  { value: "DELIVERY", label: "배송 문의" },
  { value: "SIZE", label: "사이즈/상품" },
  { value: "EXCHANGE", label: "교환/반품" },
  { value: "COUPON", label: "쿠폰/결제" },
];

/** 카드에 붙는 꼬리표 */
export const INQUIRY_TYPE_TAG: Record<InquiryType, string> = {
  DELIVERY: "배송 일정",
  SIZE: "사이즈 문의",
  EXCHANGE: "교환/반품",
  COUPON: "쿠폰 적용",
  ETC: "기타 문의",
};

/** 상세 제목 */
export const INQUIRY_TYPE_TITLE: Record<InquiryType, string> = {
  DELIVERY: "배송/출고 문의",
  SIZE: "사이즈/실측 문의",
  EXCHANGE: "교환/반품 문의",
  COUPON: "쿠폰/결제 문의",
  ETC: "기타 문의",
};

export const INQUIRY_REPLY_LIMITS = { contentMax: 2000, attachmentMax: 3 } as const;

export type InquiryProduct = {
  productId: string;
  productName: string;
  /** 상세 옵션 (예: 차콜 / L) */
  optionLabel: string | null;
  sku: string;
  thumbnailUrl: string | null;
  price: number;
  availableStock: number;
};

export type InquiryAttachment = { mediaId: string; url: string | null; fileName: string };

export type InquiryReply = {
  content: string;
  attachments: InquiryAttachment[];
  answeredBy: string;
  answeredAt: string;
};

export type SellerInquiry = {
  inquiryId: string;
  /** 화면 표시 번호 (예: INQ-20261207-089) */
  inquiryNo: string;
  status: InquiryStatus;
  type: InquiryType;
  /** 가려진 고객 이름 (예: 김*서) */
  customerName: string;
  /** 고객 꼬리표 (예: 단골 VIP). 없으면 null */
  customerTag: string | null;
  /** 실구매 횟수. 0 이면 일반회원, 알 수 없으면 null */
  purchaseCount: number | null;
  /** 문의 제목. 없으면 본문만 보여 준다 */
  title?: string | null;
  content: string;
  product: InquiryProduct | null;
  createdAt: string;
  reply: InquiryReply | null;
};

export type InquiryCustomer = {
  phoneMasked: string;
  membershipLabel: string | null;
  /** 최근 6개월 */
  recentPurchaseCount: number;
  totalPaidAmount: number;
  returnCount: number;
};

export type InquiryMemo = { memoId: string; author: string; content: string; createdAt: string };

export type InquiryDetail = SellerInquiry & {
  /** 백엔드에 고객 정보가 없으면 null */
  customer: InquiryCustomer | null;
  memos: InquiryMemo[];
  /** 같은 고객·같은 유형의 이전 답변 (이전 답변 불러오기) */
  previousReply: string | null;
};

export type InquirySummary = {
  waitingCount: number;
  averageResponseMinutes: number;
  /** 가장 오래 기다린 문의가 이 분 넘으면 지연 주의 */
  oldestWaitingMinutes: number;
  todayReceived: number;
  /** 전일 같은 시간 대비 */
  todayReceivedDiff: number;
  todayAnswered: number;
};

export type InquiryListQuery = {
  status: InquiryStatus | "ALL";
  type: InquiryType | "ALL";
  page: number;
  size: number;
};

export type InquiryList = PageResult<SellerInquiry> & {
  statusCounts: Record<InquiryStatus | "ALL", number>;
};

export type InquiryReplyBody = {
  content: string;
  attachmentMediaIds: string[];
  /** 답변 등록 시 고객에게 푸시 알림 발송 */
  notifyCustomer: boolean;
};

export type InquiryRequest = {
  shopUuid: string;
  accessToken: string | null;
};

export interface InquiryManagePort {
  getInquiries(request: InquiryRequest, query: InquiryListQuery): Promise<ApiResponse<InquiryList>>;
  getSummary(request: InquiryRequest): Promise<ApiResponse<InquirySummary>>;
  getInquiry(request: InquiryRequest, inquiryId: string): Promise<ApiResponse<InquiryDetail>>;
  reply(
    request: InquiryRequest,
    inquiryId: string,
    body: InquiryReplyBody & { answeredBy: string; attachments: InquiryAttachment[] }
  ): Promise<ApiResponse<InquiryDetail>>;
}
