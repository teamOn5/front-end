import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  AdminChip,
  adminCardClass,
  adminOutlineButtonClass,
} from "@/components/admin/common/adminUi";
import { formatAdminStamp } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import type { ShopApplicationDetail } from "@/service/admin/review/shopReviewPort";

/** 국세청 홈택스 실시간 진위확인 API 연동 결과 (가짜 데이터) */
export function NtsResultCard({
  nts,
  onRecheck,
}: {
  nts: ShopApplicationDetail["nts"];
  onRecheck: () => void;
}) {
  const normal = nts.businessStatus.startsWith("정상");
  const cells = [
    {
      label: "사업자등록 상태",
      value: (
        <span className={cn("flex items-center gap-1.5", normal ? "text-neutral" : "text-danger")}>
          <AdminIcon
            name={normal ? "checkCircle" : "alert"}
            size={16}
            className={normal ? "text-secondary" : "text-danger"}
          />
          {nts.businessStatus}
        </span>
      ),
    },
    { label: "과세 유형", value: nts.taxType },
    {
      label: "확인 일시",
      value: <span className="font-mono font-bold">{formatAdminStamp(nts.checkedAt)}</span>,
    },
    {
      label: "폐업 / 휴업 여부",
      value: <span className={normal ? "text-secondary" : "text-danger"}>{nts.closure}</span>,
    },
  ];

  return (
    <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="국세청 진위확인 결과">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-tertiary text-secondary">
            <AdminIcon name="cloudCheck" size={18} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold text-neutral">
                국세청 홈택스 실시간 진위확인 API 연동 결과
              </h2>
              <AdminChip tone="green" mono>
                API 상태: {nts.apiStatus}
              </AdminChip>
            </div>
            <p className="mt-0.5 font-mono text-[11px] break-all text-neutral-400">
              조회 세션 식별자: {nts.sessionId}
            </p>
          </div>
        </div>
        <button
          type="button"
          className={cn(adminOutlineButtonClass, "h-9 shrink-0 text-xs")}
          onClick={onRecheck}
        >
          <AdminIcon name="refresh" size={14} />
          재조회
        </button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-line-soft bg-page/60 px-4 py-3.5"
          >
            <dt className="text-[11px] text-neutral-500">{cell.label}</dt>
            <dd className="mt-2 text-[13px] break-keep text-neutral sm:text-sm">{cell.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
