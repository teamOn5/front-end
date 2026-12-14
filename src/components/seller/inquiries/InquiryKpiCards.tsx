import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type { InquirySummary } from "@/service/inquiry/manage/inquiryManagePort";

/** 지연 주의 기준 (분) */
const DELAY_MINUTES = 10;

function Count({ value, unit }: { value: number; unit: string }) {
  return (
    <p className="mt-3 flex items-baseline gap-1.5">
      <span className="font-mono text-[32px] leading-none font-bold text-neutral">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-xs text-neutral-500">{unit}</span>
    </p>
  );
}

/** 미답변 문의 / 오늘 접수 문의 / 오늘 답변 완료 */
export function InquiryKpiCards({ summary }: { summary: InquirySummary }) {
  const delayed = summary.waitingCount > 0 && summary.oldestWaitingMinutes >= DELAY_MINUTES;
  const total = summary.todayReceived;
  const rate = total > 0 ? Math.round((summary.todayAnswered / total) * 1000) / 10 : 0;
  return (
    <div className="grid gap-3 md:grid-cols-3 sm:gap-4">
      <div className={cn(studioCardClass, "p-5")}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-neutral-700">미답변 문의</p>
          {delayed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-danger/10 px-2 py-0.5 text-[10px] font-semibold text-danger">
              <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
              지연 주의
            </span>
          ) : null}
        </div>
        <Count value={summary.waitingCount} unit="건" />
        <p className="mt-4 flex items-center justify-between border-t border-line-soft pt-3 text-[11px] text-neutral-500">
          평균 응답 소요시간
          <b className="text-xs text-neutral">{summary.averageResponseMinutes}분</b>
        </p>
      </div>

      <div className={cn(studioCardClass, "p-5")}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-neutral-700">오늘 접수 문의</p>
          <span className="grid size-8 place-items-center rounded-lg border border-line-soft bg-page text-neutral-700">
            <DashboardIcon name="fileText" size={15} />
          </span>
        </div>
        <Count value={total} unit="건" />
        <p className="mt-4 flex items-center gap-1 border-t border-line-soft pt-3 text-[11px] text-secondary">
          <DashboardIcon name="trendUp" size={13} />
          전일 동일 시간 대비 {summary.todayReceivedDiff >= 0 ? "+" : ""}
          {summary.todayReceivedDiff}건 {summary.todayReceivedDiff >= 0 ? "증가" : "감소"}
        </p>
      </div>

      <div className={cn(studioCardClass, "p-5")}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-neutral-700">오늘 답변 완료</p>
          <span className="rounded-md bg-tertiary px-2 py-0.5 text-[10px] font-bold text-primary">
            완료율 {rate}%
          </span>
        </div>
        <Count value={summary.todayAnswered} unit="건" />
        <div className="mt-4 border-t border-line-soft pt-3">
          <p className="flex items-center justify-between text-[11px] text-neutral-500">
            진척도
            <span className="font-mono font-semibold text-neutral">
              {summary.todayAnswered} / {total}
            </span>
          </p>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface"
            role="progressbar"
            aria-label="오늘 답변 진척도"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={summary.todayAnswered}
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${rate}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
