import type { MediaUploadRequest, MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

export const MY_INQUIRY_TYPES = [
  { code: "DELIVERY", label: "배송 / 수령", hint: "배송지연, 송장오류, 배송지변경", icon: "truck" },
  { code: "ORDER", label: "주문 / 결제", hint: "결제실패, 영수증발급, 결제수단", icon: "card" },
  {
    code: "CANCEL",
    label: "취소 / 반품 / 교환",
    hint: "단순변심, 파손불량, 수거요청",
    icon: "refund",
  },
  { code: "LIVE", label: "라이브 / 이벤트", hint: "방송특가, 쿠폰 미지급, 드롭스", icon: "liveTv" },
  { code: "ACCOUNT", label: "회원 / 계정", hint: "로그인 보안, 인증, 정보변경", icon: "userCog" },
  { code: "ETC", label: "기타 / 시스템 문의", hint: "앱 오류 제보, 서비스 제안", icon: "wrench" },
] as const;

export type MyInquiryType = (typeof MY_INQUIRY_TYPES)[number]["code"];
export type MyInquiryStatus = "WAITING" | "ANSWERED";
/** SHOP = 입점 쇼핑몰(판매자), PLATFORM = LIVE PICK 고객센터 */
export type InquiryRecipient = "SHOP" | "PLATFORM";

/** 첨부 파일 규칙 (디자인 안내 문구 그대로) */
export const INQUIRY_ATTACHMENT_RULE = {
  accept: ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"],
  maxMb: 20,
  maxCount: 5,
  maxTotalMb: 100,
};
export const INQUIRY_ATTACHMENT_PURPOSE = "INQUIRY_ATTACHMENT";

export type MyInquiryAttachment = {
  mediaId: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  fileUrl: string | null;
};

/** 문의에 연결한 주문 */
export type MyInquiryOrder = {
  orderNumber: string;
  productName: string;
  /** "외 n건" */
  extraCount: number;
  thumbnailUrl: string | null;
  orderedAt: string;
  /** 배송준비중 … */
  deliveryStatusLabel: string;
  quantity: number;
  price: number;
  sellerName: string;
  /** 라이브 방송 중 주문 */
  fromLive: boolean;
};

export type MyInquiryAnswer = {
  responderName: string;
  answeredAt: string;
  content: string;
  /** 해결 완료 … */
  ticketStatusLabel: string;
  /** 배송 문의 답변에 붙는 배송 정보 */
  shipping: { carrier: string; trackingNumber: string; expectedArrival: string } | null;
};

export type MyInquiry = {
  inquiryId: string;
  /** #INQ-20250228-044 */
  inquiryNumber: string;
  type: MyInquiryType;
  status: MyInquiryStatus;
  title: string;
  content: string;
  recipient: InquiryRecipient;
  shopUuid: string | null;
  shopName: string | null;
  order: MyInquiryOrder | null;
  attachments: MyInquiryAttachment[];
  /** 답변 알림 받는 곳 (SMS 문자메시지 …) */
  notifyChannelLabel: string | null;
  createdAt: string;
  answer: MyInquiryAnswer | null;
};

export type MyInquirySort = "ANSWERED_DESC" | "CREATED_DESC";

export type MyInquiryQuery = {
  status: MyInquiryStatus | null;
  type: MyInquiryType | null;
  /** 최근 n개월 (1 / 3 / 6) */
  months: number;
  keyword: string;
  sort: MyInquirySort;
  page: number;
  size: number;
};

export type MyInquiryCounts = { all: number; waiting: number; answered: number };

export type MyInquiryList = { page: PageResult<MyInquiry>; counts: MyInquiryCounts };

export type CreateMyInquiryRequest = {
  type: MyInquiryType;
  recipient: InquiryRecipient;
  shopUuid: string | null;
  orderNumber: string | null;
  title: string;
  content: string;
  attachmentMediaIds: string[];
};

/** 상담 데스크 현황 (평균 답변 대기, 당일 처리율) */
export type InquiryDeskStats = { averageWaitHours: number; sameDayResolvedRate: number };

export type InquiryShopOption = { shopUuid: string; shopName: string };
export type InquiryOrderOption = MyInquiryOrder & { shopUuid: string };

/**
 * (임시) 사용자 1:1 문의. 백엔드 API 가 아직 없다.
 * - 목록·작성: /api/v1/inquiries
 * - 첨부: /api/v1/inquiries/media/upload-url · /{uploadId}/complete (공통 미디어 업로드 흐름)
 */
export interface MyInquiryPort {
  getInquiries(viewer: UserViewer, query: MyInquiryQuery): Promise<ApiResponse<MyInquiryList>>;
  createInquiry(
    viewer: UserViewer,
    request: CreateMyInquiryRequest
  ): Promise<ApiResponse<MyInquiry>>;
  getShopOptions(viewer: UserViewer): Promise<ApiResponse<InquiryShopOption[]>>;
  getOrderOptions(viewer: UserViewer): Promise<ApiResponse<InquiryOrderOption[]>>;
  getDeskStats(): Promise<ApiResponse<InquiryDeskStats>>;
  requestUploadUrl(
    viewer: UserViewer,
    request: MediaUploadRequest
  ): Promise<ApiResponse<MediaUploadTicket>>;
  completeUpload(viewer: UserViewer, uploadId: string): Promise<ApiResponse<UploadedMedia>>;
}
