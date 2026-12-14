import { minutesAgo } from "@/service/admin/mockTime";
import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { PROCESSED_TODAY, shopApplicationRows } from "./shopReviewData";
import type {
  ReviewStepState,
  ShopApplicationDetail,
  ShopApplicationSummary,
  ShopReviewPort,
  ShopReviewStatus,
} from "./shopReviewPort";

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "ADMIN4040",
    message: "입점 신청서를 찾을 수 없어요.",
    data: null,
    errors: null,
  };
}

/** 상태에 맞는 심사 4단계 */
function steps(status: ShopReviewStatus): ShopApplicationDetail["steps"] {
  const states: Record<ShopReviewStatus, ReviewStepState[]> = {
    SUBMITTED: ["IN_PROGRESS", "WAITING", "WAITING", "WAITING"],
    UNDER_REVIEW: ["DONE", "CHECKED", "DONE", "IN_PROGRESS"],
    SUPPLEMENT_REQUESTED: ["DONE", "IN_PROGRESS", "WAITING", "WAITING"],
    ON_HOLD: ["DONE", "CHECKED", "IN_PROGRESS", "WAITING"],
    APPROVED: ["DONE", "CHECKED", "DONE", "DONE"],
    REJECTED: ["DONE", "CHECKED", "DONE", "DONE"],
  };
  const labels = [
    "사업자 등록증 검증",
    "통신판매업신고 대조",
    "정산통장 1원 인증",
    "브랜드·스토어 검수",
  ];
  return labels.map((label, index) => ({ label, state: states[status][index] }));
}

/** 표 한 줄 → 상세 (가짜 서류 값은 신청 정보로 채운다) */
function detail(row: ShopApplicationSummary, index: number): ShopApplicationDetail {
  const corporate = row.shopName.startsWith("(주)")
    ? `주식회사 ${row.shopName.replace("(주)", "")}`
    : row.shopName;
  const brand = row.shopName === "(주)모던어패럴코리아" ? "모던스탠다드 라이브" : row.shopName;
  const submitted = new Date(row.submittedAt).getTime();
  const after = (minutes: number) => new Date(submitted + minutes * 60_000).toISOString();
  const suffix = row.applicationId.slice(-4);
  const reviewing = row.status !== "SUBMITTED";

  const auditLogs: ShopApplicationDetail["auditLogs"] = [
    {
      id: "submitted",
      title: "판매자 입점 신청서 제출 (Application Submitted)",
      tag: null,
      meta: `IP: 121.134.42.${100 + index}`,
      detail: `신청자 ${row.representative}, 기본 서류 3종 PDF 업로드 완료`,
      at: row.submittedAt,
      current: !reviewing,
    },
  ];
  if (reviewing) {
    auditLogs.push(
      {
        id: "nts",
        title: "국세청 홈택스 및 공정위 스크래핑 대조 완료",
        tag: "API AUTO-PASS",
        meta: null,
        detail: "사업자등록 진위확인 일치 (계속사업자), 통신판매업 대조 일치, 1원 계좌인증 통과",
        at: after(1),
        current: false,
      },
      {
        id: "commenced",
        title: "심사관 열람 및 검토 시작 (Review Commenced)",
        tag: null,
        meta: "Inspector: super_root",
        detail: "총괄운영본부 관리자 콘솔을 통한 서류 정밀 심사 워크스페이스 세션 연결",
        at: after(2),
        current: false,
      },
      {
        id: "pending",
        title: "심사관 최종 결과 대기 중 (Pending Final Decision)",
        tag: null,
        meta: null,
        detail: "승인/반려/보완요청 결정 대기",
        at: after(3),
        current: true,
      }
    );
  }

  return {
    ...row,
    corporateName: corporate,
    brandName: brand,
    businessType: "일반과세 (법인사업자)",
    storeUri: `livepick.com/store/${row.storeId}`,
    priorityReason: row.priority ? "신규 라이브 기획전" : null,
    assignee: { loginId: "super_root", label: "총괄" },
    steps: steps(row.status),
    nts: {
      apiStatus: "정상 회신 (200 OK)",
      sessionId: `NTS-SCRAP-${row.applicationId.slice(4, 8)}${row.applicationId.slice(9, 13)}-88${suffix.slice(-3)}`,
      businessStatus:
        row.ntsCheck === "NORMAL"
          ? "정상 (계속사업자)"
          : row.ntsCheck === "SUSPENDED"
            ? "휴업자"
            : "폐업자",
      taxType: "일반과세자 (부가가치세)",
      checkedAt: after(1),
      closure: row.ntsCheck === "NORMAL" ? "해당없음 (정상가동)" : "확인 필요",
    },
    document: {
      fileName: `사업자등록증_사본_${row.applicationId.slice(4, 8)}.pdf`,
      sizeLabel: "2.4 MB",
      hashLabel: "SHA-256 서명됨",
      address: row.address,
      businessKind: `업태: 도소매업 / 종목: 전자상거래, ${row.category.split(" ")[0]}`,
      taxOffice: "삼성세무서장 (인)",
      issuedAt: minutesAgo(60 * 24 * 200 + index),
      forgeryResult: "메타데이터 위조 없음, 진본성 99.8%",
    },
    ecommerce: {
      matchRate: 100,
      reportNumber: `${new Date(row.submittedAt).getFullYear() - 1}-서울강남-0${4192 + index}호`,
      authority: "서울특별시 강남구 일자리경제과",
      reportedAt: minutesAgo(60 * 24 * 410 + index),
      attachmentName: "통신판매업신고증_스캔.pdf",
    },
    settlement: {
      bankName: "신한은행 (Shinhan Bank)",
      accountNumber: `110-482-99${String(1204 + index).padStart(4, "0")}`,
      holderName: row.shopName,
      verifiedAt: after(-3),
    },
    auditLogId: `AUDIT-LOG-${row.applicationId.slice(4, 8)}${row.applicationId.slice(9, 13)}-${row.storeId.toUpperCase()}`,
    auditLogs,
    previousApplications:
      index % 3 === 2
        ? [
            {
              applicationId: row.applicationId.replace(suffix, String(Number(suffix) - 600)),
              submittedAt: minutesAgo(60 * 24 * 95),
              status: "REJECTED",
              note: "통신판매업신고증 지자체 정보 불일치로 반려",
            },
          ]
        : [],
  };
}

export const shopReviewMock: ShopReviewPort = {
  async getQueue() {
    return mockOk({ applications: shopApplicationRows(), processedToday: PROCESSED_TODAY });
  },

  async getApplication(applicationId) {
    const rows = shopApplicationRows();
    const index = rows.findIndex((row) => row.applicationId === applicationId);
    if (index < 0) return notFound();
    return mockOk(detail(rows[index], index));
  },
};
