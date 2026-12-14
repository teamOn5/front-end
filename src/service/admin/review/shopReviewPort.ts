import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 입점 신청 심사 상태.
 * shop-service 쇼핑몰 상태(PENDING → ACTIVE)와 별개로, 관리자 심사 단계를 화면에서 나눠 보여 주려고 둔 값이다.
 * 관리자 API 가 나오면 백엔드 값에 맞춰 바꾼다.
 */
export type ShopReviewStatus =
  "SUBMITTED" | "UNDER_REVIEW" | "SUPPLEMENT_REQUESTED" | "ON_HOLD" | "APPROVED" | "REJECTED";

export const SHOP_REVIEW_STATUS_LABEL: Record<ShopReviewStatus, string> = {
  SUBMITTED: "신규 접수",
  UNDER_REVIEW: "심사 대기중",
  SUPPLEMENT_REQUESTED: "서류 보완 요청",
  ON_HOLD: "임시 보류",
  APPROVED: "승인 완료",
  REJECTED: "반려",
};

/** 아직 결론이 나지 않은 상태 (= "대기") */
export function isWaitingReview(status: ShopReviewStatus) {
  return status !== "APPROVED" && status !== "REJECTED";
}

/** 국세청 진위확인 결과 */
export type NtsCheck = "NORMAL" | "SUSPENDED" | "CLOSED";

export const NTS_CHECK_LABEL: Record<NtsCheck, string> = {
  NORMAL: "국세청 진위확인 [정상]",
  SUSPENDED: "국세청 진위확인 [휴업]",
  CLOSED: "국세청 진위확인 [폐업]",
};

/** 심사 큐 표 한 줄 */
export type ShopApplicationSummary = {
  applicationId: string;
  submittedAt: string;
  shopName: string;
  storeId: string;
  thumbnailUrl: string | null;
  businessNumber: string;
  ntsCheck: NtsCheck;
  representative: string;
  contact: string;
  address: string;
  postalCode: string;
  category: string;
  status: ShopReviewStatus;
  /** 우선 심사 대상 (신규 라이브 기획전 등) */
  priority: boolean;
};

export type ShopReviewQueue = {
  applications: ShopApplicationSummary[];
  /** 오늘 처리한 건수 */
  processedToday: number;
};

export type ReviewStepState = "DONE" | "CHECKED" | "IN_PROGRESS" | "WAITING";

export type ReviewAuditLog = {
  id: string;
  title: string;
  /** 제목 옆 작은 태그 (API AUTO-PASS 등) */
  tag: string | null;
  /** 제목 옆 mono 글씨 (IP, Inspector) */
  meta: string | null;
  detail: string;
  at: string;
  /** 지금 단계 (검은 점 + CURRENT STAGE) */
  current: boolean;
};

/** 심사 상세 */
export type ShopApplicationDetail = ShopApplicationSummary & {
  corporateName: string;
  brandName: string;
  businessType: string;
  storeUri: string;
  priorityReason: string | null;
  assignee: { loginId: string; label: string };
  steps: { label: string; state: ReviewStepState }[];
  nts: {
    apiStatus: string;
    sessionId: string;
    businessStatus: string;
    taxType: string;
    checkedAt: string;
    closure: string;
  };
  document: {
    fileName: string;
    sizeLabel: string;
    hashLabel: string;
    address: string;
    businessKind: string;
    taxOffice: string;
    issuedAt: string;
    forgeryResult: string;
  };
  ecommerce: {
    matchRate: number;
    reportNumber: string;
    authority: string;
    reportedAt: string;
    attachmentName: string;
  };
  settlement: {
    bankName: string;
    accountNumber: string;
    holderName: string;
    verifiedAt: string;
  };
  auditLogId: string;
  auditLogs: ReviewAuditLog[];
  /** 신청 이력 비교 (이전 신청) */
  previousApplications: {
    applicationId: string;
    submittedAt: string;
    status: ShopReviewStatus;
    note: string;
  }[];
};

/**
 * 관리자 입점 심사.
 * 관리자 입점 심사 API 는 아직 없다 (docs 4-3: "입점 심사(관리자)" 미구현) → Mock 만 있다.
 * 승인·반려·보완 요청·보류는 포트에 두지 않고 화면 상태만 바꾼다 (연동 전 안내).
 */
export interface ShopReviewPort {
  getQueue(): Promise<ApiResponse<ShopReviewQueue>>;
  getApplication(applicationId: string): Promise<ApiResponse<ShopApplicationDetail>>;
}
