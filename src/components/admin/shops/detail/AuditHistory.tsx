import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { adminCardClass } from "@/components/admin/common/adminUi";
import { formatAdminStamp } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import type { ReviewAuditLog } from "@/service/admin/review/shopReviewPort";

/** 신청서 처리 이력 및 보안 감사 로그 (타임라인) */
export function AuditHistory({ logs, auditLogId }: { logs: ReviewAuditLog[]; auditLogId: string }) {
  return (
    <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="처리 이력 및 감사 로그">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-neutral">
          <AdminIcon name="users" size={18} className="text-primary" />
          신청서 처리 이력 및 보안 감사 로그 (Audit History)
        </h2>
        <p className="font-mono text-[10px] break-all text-neutral-400">
          감사 로그 식별자: {auditLogId}
        </p>
      </div>

      <ol className="mt-6 flex flex-col">
        {logs.map((log, index) => {
          const last = index === logs.length - 1;
          const first = index === 0;
          return (
            <li key={log.id} className="relative flex gap-4 pb-6 last:pb-0">
              {!last && (
                <span
                  className="absolute top-3 left-[5px] h-full w-px bg-line"
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  "relative mt-1 size-[11px] shrink-0 rounded-full ring-4 ring-white",
                  log.current ? "bg-neutral" : first ? "bg-neutral-300" : "bg-accent"
                )}
                aria-hidden="true"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-neutral">
                    {log.title}
                    {log.tag && (
                      <span className="rounded bg-tertiary px-1.5 font-mono text-[9px] font-bold text-secondary">
                        {log.tag}
                      </span>
                    )}
                    {log.meta && (
                      <span className="font-mono text-[11px] font-normal text-secondary">
                        {log.meta}
                      </span>
                    )}
                    {log.current && (
                      <span className="rounded bg-neutral px-1.5 font-mono text-[9px] font-bold text-white">
                        CURRENT STAGE
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs break-keep text-neutral-500">{log.detail}</p>
                </div>
                {log.current ? (
                  <span className="shrink-0 text-xs font-medium text-secondary">현재 상태</span>
                ) : (
                  <span className="shrink-0 font-mono text-[11px] text-neutral-400">
                    {formatAdminStamp(log.at)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
