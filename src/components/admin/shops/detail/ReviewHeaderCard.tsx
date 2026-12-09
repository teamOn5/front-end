import Link from "next/link";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  AdminChip,
  adminCardClass,
  adminOutlineButtonClass,
} from "@/components/admin/common/adminUi";
import { adminLinks } from "@/config/admin/navigation";
import { cn } from "@/lib/cn";
import {
  SHOP_REVIEW_STATUS_LABEL,
  type ReviewStepState,
  type ShopApplicationDetail,
  type ShopReviewStatus,
} from "@/service/admin/review/shopReviewPort";

import { SHOP_REVIEW_STATUS_TONE } from "../reviewTone";

const STATUS_EN: Record<ShopReviewStatus, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  SUPPLEMENT_REQUESTED: "Supplement Requested",
  ON_HOLD: "On Hold",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const STEP_TAG: Record<ReviewStepState, string> = {
  DONE: "완료",
  CHECKED: "확인",
  IN_PROGRESS: "진행중",
  WAITING: "대기",
};

type ReviewHeaderCardProps = {
  application: ShopApplicationDetail;
  status: ShopReviewStatus;
  steps: ShopApplicationDetail["steps"];
  onCompareHistory: () => void;
  onToggleHold: () => void;
  holdDisabled: boolean;
};

/** 상세 위 카드: ← 제목 · 신청번호 · 상태 · 우선 심사 · 신청 정보 · 버튼 · 4단계 */
export function ReviewHeaderCard({
  application,
  status,
  steps,
  onCompareHistory,
  onToggleHold,
  holdDisabled,
}: ReviewHeaderCardProps) {
  const info = [
    ["대표 브랜드", application.brandName],
    ["대표자", application.representative],
  ];
  const info2 = [
    ["사업자구분", application.businessType],
    ["카테고리", application.category],
  ];

  return (
    <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="신청 요약">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <Link
              href={adminLinks.shops}
              aria-label="입점 심사 목록으로"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line text-neutral-700 transition-colors hover:border-secondary hover:text-secondary"
            >
              <AdminIcon name="arrowLeft" size={16} />
            </Link>
            <h1 className="text-lg leading-snug font-semibold break-keep text-neutral sm:text-xl">
              {application.shopName} 입점 및 판매자 적격성 심사 상세
            </h1>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 sm:pl-11">
            <AdminChip tone="muted" mono>
              {application.applicationId}
            </AdminChip>
            <AdminChip tone={SHOP_REVIEW_STATUS_TONE[status]} dot>
              {SHOP_REVIEW_STATUS_LABEL[status]} ({STATUS_EN[status]})
            </AdminChip>
            {application.priorityReason && (
              <AdminChip tone="yellow" icon="star">
                우선 심사 대상 ({application.priorityReason})
              </AdminChip>
            )}
          </div>
          <dl className="mt-3 flex flex-col gap-1 text-xs text-neutral-500 sm:pl-11">
            {[info, info2].map((line, index) => (
              <div key={index} className="flex flex-wrap gap-x-3 gap-y-1">
                {line.map(([label, value]) => (
                  <div key={label} className="flex gap-1">
                    <dt>{label}:</dt>
                    <dd className="text-neutral-700">{value}</dd>
                  </div>
                ))}
              </div>
            ))}
            <div className="flex gap-1">
              <dt>스토어 URI:</dt>
              <dd className="font-mono text-neutral-700">{application.storeUri}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:pl-11 xl:pl-0">
          <button
            type="button"
            className={cn(adminOutlineButtonClass, "h-9 text-xs")}
            onClick={onCompareHistory}
          >
            <AdminIcon name="history" size={15} />
            신청 이력 비교
          </button>
          <button
            type="button"
            className={cn(adminOutlineButtonClass, "h-9 text-xs")}
            onClick={onToggleHold}
            disabled={holdDisabled}
          >
            <AdminIcon name="pause" size={15} />
            {status === "ON_HOLD" ? "보류 해제" : "임시 보류"}
          </button>
          <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-secondary/30 bg-tertiary/60 px-3 text-xs font-semibold text-primary">
            <AdminIcon name="userCheck" size={15} />
            배정:{" "}
            <span className="font-mono">
              {application.assignee.loginId} ({application.assignee.label})
            </span>
          </span>
        </div>
      </div>

      <ol className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.label}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-[13px]",
              step.state === "DONE" && index === 0 && "border-primary bg-primary text-white",
              step.state === "DONE" &&
                index !== 0 &&
                "border-secondary/40 bg-tertiary/50 text-neutral",
              step.state === "CHECKED" && "border-secondary/40 bg-tertiary/50 text-neutral",
              step.state === "IN_PROGRESS" && "border-line bg-white text-neutral-700",
              step.state === "WAITING" && "border-line-soft bg-page text-neutral-400"
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <AdminIcon
                name={
                  step.state === "IN_PROGRESS" || step.state === "WAITING" ? "clock" : "checkCircle"
                }
                size={16}
                className={cn(
                  "shrink-0",
                  step.state === "IN_PROGRESS" && "text-amber-500",
                  (step.state === "CHECKED" || (step.state === "DONE" && index !== 0)) &&
                    "text-secondary"
                )}
              />
              <span className="truncate">
                {index + 1}. {step.label}
              </span>
            </span>
            <span
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold",
                step.state === "DONE" &&
                  index === 0 &&
                  "bg-white/15 text-white ring-1 ring-white/30",
                (step.state === "CHECKED" || (step.state === "DONE" && index !== 0)) &&
                  "bg-white text-secondary ring-1 ring-secondary/30",
                step.state === "IN_PROGRESS" && "bg-amber-50 text-amber-700 ring-1 ring-amber-300",
                step.state === "WAITING" && "bg-white text-neutral-400 ring-1 ring-line"
              )}
            >
              {STEP_TAG[step.state]}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
