"use client";

import { useState } from "react";

import { decideShopApplicationAction } from "@/actions/admin/shopReviewActions";
import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  AdminBreadcrumb,
  AdminChip,
  AdminNoticeBar,
  adminDangerButtonClass,
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
  type AdminNotice,
} from "@/components/admin/common/adminUi";
import { Modal } from "@/components/shared/ui/Modal";
import { formatAdminDateTime } from "@/lib/admin/adminFormat";
import {
  SHOP_REVIEW_STATUS_LABEL,
  type ReviewAuditLog,
  type ShopApplicationDetail,
  type ShopReviewStatus,
} from "@/service/admin/review/shopReviewPort";

import { SHOP_REVIEW_STATUS_TONE } from "../reviewTone";
import { AuditHistory } from "./AuditHistory";
import { DocumentViewer } from "./DocumentViewer";
import { FinalDecisionCard, REVIEW_REASONS, type ReviewReasonKey } from "./FinalDecisionCard";
import { NtsResultCard } from "./NtsResultCard";
import { ReviewHeaderCard } from "./ReviewHeaderCard";
import { VerificationCards } from "./VerificationCards";

/** 백엔드 심사 API 가 없어 프론트 임시 심사함에 남긴다 */
const REVIEW_NOTICE =
  "판매자 화면에도 반영돼요. 백엔드 심사 API 연동 전이라 서버를 다시 켜면 처음으로 돌아가요.";

type ShopReviewDetailProps = {
  application: ShopApplicationDetail;
  /** 서버에서 구한 "2시간 15분 전" */
  elapsedLabel: string;
};

type Dialog =
  | { kind: "history" }
  | { kind: "file"; label: string }
  | { kind: "confirm"; decision: "APPROVED" | "REJECTED" }
  | null;

const DECISION_LOG: Record<
  Exclude<ShopReviewStatus, "SUBMITTED" | "UNDER_REVIEW">,
  { title: string; detail: string }
> = {
  APPROVED: {
    title: "최종 승인 처리 (Approved)",
    detail: "쇼핑몰 ACTIVE 전환 요청 (임시 심사함)",
  },
  REJECTED: {
    title: "반려 처리 (Rejected)",
    detail: "판매자에게 반려 사유 안내 (임시 심사함)",
  },
  SUPPLEMENT_REQUESTED: {
    title: "서류 보완 요청 (Supplement Requested)",
    detail: "판매자에게 보완 서류 요청 (임시 심사함)",
  },
  ON_HOLD: { title: "임시 보류 (On Hold)", detail: "심사관 판단으로 심사 일시 중단" },
};

/**
 * 입점 심사 상세 화면 (디자인: 입점 및 판매자 적격성 심사 상세).
 * 승인·반려·보완 요청·보류는 관리자 API 가 없어 이 화면의 상태만 바꾼다. 저장되지 않는다고 안내한다.
 */
export function ShopReviewDetail({ application, elapsedLabel }: ShopReviewDetailProps) {
  const [status, setStatus] = useState<ShopReviewStatus>(application.status);
  const [steps, setSteps] = useState(application.steps);
  const [logs, setLogs] = useState<ReviewAuditLog[]>(application.auditLogs);
  const [memo, setMemo] = useState("");
  const [reasons, setReasons] = useState<ReviewReasonKey[]>([]);
  const [notice, setNotice] = useState<AdminNotice>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  const decided = status === "APPROVED" || status === "REJECTED";

  /** 감사 로그 맨 아래에 한 줄 (화면에서만) */
  function addLog(title: string, detail: string) {
    setLogs((prev) => [
      ...prev.map((log) => ({ ...log, current: false })),
      {
        id: `local-${prev.length}`,
        title,
        tag: "MOCK",
        meta: "Inspector: super_root",
        detail,
        at: new Date().toISOString(),
        current: true,
      },
    ]);
  }

  function record(next: Exclude<ShopReviewStatus, "SUBMITTED" | "UNDER_REVIEW">, extra?: string) {
    const entry = DECISION_LOG[next];
    setStatus(next);
    void decideShopApplicationAction(application.applicationId, next).then((done) => {
      if (!done.ok) setNotice({ tone: "error", text: done.message });
    });
    addLog(entry.title, extra ? `${entry.detail} · ${extra}` : entry.detail);
    if (next === "APPROVED") setSteps((prev) => prev.map((step) => ({ ...step, state: "DONE" })));
    setNotice({ tone: "info", text: `${SHOP_REVIEW_STATUS_LABEL[next]}: ${REVIEW_NOTICE}` });
  }

  function reasonText() {
    return REVIEW_REASONS.filter((reason) => reasons.includes(reason.key))
      .map((reason) => reason.label)
      .join(", ");
  }

  function needReasons(action: string) {
    if (reasons.length > 0) return false;
    setNotice({ tone: "error", text: `${action}하려면 체크리스트에서 사유를 하나 이상 고르세요.` });
    return true;
  }

  function reset() {
    setStatus(application.status);
    setSteps(application.steps);
    setLogs(application.auditLogs);
    setReasons([]);
    setNotice({ tone: "info", text: "화면을 처음 상태로 되돌렸어요." });
  }

  return (
    <div className="flex flex-col gap-5">
      <AdminBreadcrumb
        crumbs={[
          "총괄관리자 콘솔",
          "입점 심사 관리",
          `심사 상세 조회 (${application.applicationId})`,
        ]}
        trailing={
          <p className="flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
            <AdminIcon name="clock" size={13} />
            접수: {formatAdminDateTime(application.submittedAt)} KST{" "}
            <span className="font-semibold text-secondary">(경과 {elapsedLabel})</span>
          </p>
        }
      />

      <AdminNoticeBar notice={notice} />

      <ReviewHeaderCard
        application={application}
        status={status}
        steps={steps}
        holdDisabled={decided}
        onCompareHistory={() => setDialog({ kind: "history" })}
        onToggleHold={() => {
          if (status === "ON_HOLD") {
            setStatus("UNDER_REVIEW");
            addLog("보류 해제 (Review Resumed)", "심사관 판단으로 심사 재개");
            setNotice({ tone: "info", text: `보류 해제: ${REVIEW_NOTICE}` });
          } else {
            record("ON_HOLD");
          }
        }}
      />

      <NtsResultCard
        nts={application.nts}
        onRecheck={() =>
          setNotice({
            tone: "info",
            text: "국세청 진위확인 API 연동 전이라 다시 조회하지 않았어요. 위 값은 가짜 데이터예요.",
          })
        }
      />

      <DocumentViewer application={application} />

      <VerificationCards
        application={application}
        onOpenFile={(label) => setDialog({ kind: "file", label })}
      />

      <FinalDecisionCard
        memo={memo}
        onMemoChange={setMemo}
        reasons={reasons}
        onReasonsChange={setReasons}
        decided={decided}
        onReject={() => {
          if (!needReasons("반려")) setDialog({ kind: "confirm", decision: "REJECTED" });
        }}
        onSupplement={() => {
          if (!needReasons("서류 보완을 요청")) record("SUPPLEMENT_REQUESTED", reasonText());
        }}
        onApprove={() => setDialog({ kind: "confirm", decision: "APPROVED" })}
        onReset={reset}
      />

      <AuditHistory logs={logs} auditLogId={application.auditLogId} />

      {/* 신청 이력 비교 */}
      <Modal
        open={dialog?.kind === "history"}
        onClose={() => setDialog(null)}
        title="신청 이력 비교"
      >
        {application.previousApplications.length === 0 ? (
          <p>이 사업자의 이전 입점 신청 이력이 없어요. (첫 신청)</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {application.previousApplications.map((item) => (
              <li key={item.applicationId} className="rounded-xl bg-page px-4 py-3">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-neutral">
                    {item.applicationId}
                  </span>
                  <AdminChip tone={SHOP_REVIEW_STATUS_TONE[item.status]}>
                    {SHOP_REVIEW_STATUS_LABEL[item.status]}
                  </AdminChip>
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  신청일 {formatAdminDateTime(item.submittedAt)} · {item.note}
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-neutral-500">
          이력은 가짜 데이터예요 (관리자 API 연동 전).
        </p>
      </Modal>

      {/* 첨부 사본 */}
      <Modal
        open={dialog?.kind === "file"}
        onClose={() => setDialog(null)}
        title={dialog?.kind === "file" ? dialog.label : "서류 사본"}
      >
        <p>
          서류 파일 API 가 아직 없어 사본을 열 수 없어요. 연동되면 이곳에서 원본 파일을 보여 줘요.
        </p>
      </Modal>

      {/* 승인·반려 확인 */}
      <Modal
        open={dialog?.kind === "confirm"}
        onClose={() => setDialog(null)}
        title={
          dialog?.kind === "confirm" && dialog.decision === "REJECTED" ? "반려 처리" : "최종 승인"
        }
      >
        {dialog?.kind === "confirm" && (
          <div className="flex flex-col gap-4">
            <p>
              <b className="text-neutral">{application.shopName}</b> 입점 신청을{" "}
              {dialog.decision === "APPROVED" ? "최종 승인" : "반려"}할까요?
            </p>
            {dialog.decision === "REJECTED" && (
              <p className="rounded-lg bg-page px-3.5 py-2.5 text-xs">반려 사유: {reasonText()}</p>
            )}
            <p className="text-xs text-neutral-500">{REVIEW_NOTICE}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={adminOutlineButtonClass}
                onClick={() => setDialog(null)}
              >
                취소
              </button>
              <button
                type="button"
                className={
                  dialog.decision === "APPROVED" ? adminPrimaryButtonClass : adminDangerButtonClass
                }
                onClick={() => {
                  record(
                    dialog.decision,
                    dialog.decision === "REJECTED" ? reasonText() : undefined
                  );
                  setDialog(null);
                }}
              >
                {dialog.decision === "APPROVED" ? "승인 " : "반려 "}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
