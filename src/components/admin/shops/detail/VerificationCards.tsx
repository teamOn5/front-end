import type { ReactNode } from "react";

import { AdminIcon, type AdminIconName } from "@/components/admin/common/AdminIcon";
import { AdminChip, adminCardClass } from "@/components/admin/common/adminUi";
import { formatAdminStamp } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import type { ShopApplicationDetail } from "@/service/admin/review/shopReviewPort";

type CardProps = {
  icon: AdminIconName;
  title: string;
  chip: string;
  description: ReactNode;
  rows: { label: string; value: string; accent?: boolean }[];
  foot: string;
  actionLabel: string;
  onAction: () => void;
};

function VerifyCard({
  icon,
  title,
  chip,
  description,
  rows,
  foot,
  actionLabel,
  onAction,
}: CardProps) {
  return (
    <section className={cn(adminCardClass, "flex flex-col p-5 sm:p-6")} aria-label={title}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-neutral">
          <AdminIcon name={icon} size={18} className="text-primary" />
          {title}
        </h2>
        <AdminChip tone="green">{chip}</AdminChip>
      </div>
      <p className="mt-4 text-xs leading-5 break-keep text-neutral-500">{description}</p>
      <dl className="mt-4 flex flex-col gap-2 rounded-xl border border-line-soft bg-page/60 px-4 py-3.5 text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-3">
            <dt className="shrink-0 text-neutral-500">{row.label}</dt>
            <dd
              className={cn(
                "text-right font-mono font-bold break-keep",
                row.accent ? "text-secondary" : "text-neutral"
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px]">
        <span className="truncate font-mono text-neutral-400">{foot}</span>
        <button
          type="button"
          onClick={onAction}
          className="flex shrink-0 items-center gap-1 text-xs font-medium text-neutral-700 hover:text-secondary"
        >
          {actionLabel}
          <AdminIcon name="externalLink" size={13} />
        </button>
      </div>
    </section>
  );
}

type VerificationCardsProps = {
  application: ShopApplicationDetail;
  onOpenFile: (label: string) => void;
};

/** 통신판매업신고증 대조 · 정산 통장 및 실명 인증 (2단) */
export function VerificationCards({ application, onOpenFile }: VerificationCardsProps) {
  const { ecommerce, settlement } = application;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <VerifyCard
        icon="store"
        title="통신판매업신고증 대조"
        chip="지자체 전산 일치"
        description={
          <>
            공정거래위원회 및 지자체 통신판매업체 등록 데이터베이스와{" "}
            <b className="text-neutral">{ecommerce.matchRate}%</b> 매칭되었습니다.
          </>
        }
        rows={[
          { label: "신고번호", value: ecommerce.reportNumber },
          { label: "신고 지자체", value: ecommerce.authority },
          { label: "신고일자", value: formatAdminStamp(ecommerce.reportedAt).slice(0, 10) },
        ]}
        foot={`첨부: ${ecommerce.attachmentName}`}
        actionLabel="사본 열람"
        onAction={() => onOpenFile("통신판매업신고증 사본")}
      />
      <VerifyCard
        icon="bank"
        title="정산 통장 및 실명 인증"
        chip="1원 실명인증 완료"
        description="금융결제원 오픈뱅킹 API를 통한 법인명의 계좌 실시간 소유권 확인 완료."
        rows={[
          { label: "거래 은행", value: settlement.bankName },
          { label: "계좌번호", value: settlement.accountNumber },
          { label: "예금주 일치", value: settlement.holderName, accent: true },
        ]}
        foot={`인증일시: ${formatAdminStamp(settlement.verifiedAt)}`}
        actionLabel="통장사본 보기"
        onAction={() => onOpenFile("정산 통장 사본")}
      />
    </div>
  );
}
