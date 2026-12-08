import { cn } from "@/lib/cn";
import { liveStatusLabel, needsEquipmentTest, statusGroup } from "@/lib/seller/sellerLiveRules";
import type { LiveStatus } from "@/service/live/detail/liveDetailPort";

/** 진행 상태 알약 (방송 중 · 장비 테스트 필요 · 방송 대기 · 방송 준비 완료 · 방송 종료 · 방송 취소) */
export function LiveStatusPill({
  status,
  ingestChecked,
  className,
}: {
  status: LiveStatus;
  /** (임시) 장비 테스트 통과 여부. 모르면 undefined */
  ingestChecked?: boolean;
  className?: string;
}) {
  const group = statusGroup(status);
  const untested = needsEquipmentTest(status, ingestChecked);
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap",
        group === "live" && "bg-primary text-white",
        group === "waiting" &&
          (untested ? "bg-amber-50 text-amber-700" : "bg-tertiary text-secondary"),
        group === "ended" && "bg-surface text-neutral-700",
        group === "canceled" && "bg-surface text-neutral-400",
        className
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          group === "live" && "animate-pulse bg-accent",
          group === "waiting" && (untested ? "animate-pulse bg-amber-500" : "bg-secondary"),
          group === "ended" && "bg-neutral-400",
          group === "canceled" && "bg-neutral-300"
        )}
        aria-hidden="true"
      />
      {liveStatusLabel(status, ingestChecked)}
    </span>
  );
}
