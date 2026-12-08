"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { formatDotTime } from "@/lib/user/mypageFormat";
import type { MyDeliveryTracking } from "@/service/order/my/myOrderPort";

/** 조회 갱신 (서버에서 다시 읽는다) */
export function DeliveryRefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
      className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3.5 py-2 text-xs text-neutral hover:bg-tertiary disabled:opacity-60"
    >
      <DashboardIcon name="refresh" size={14} className={cn(pending && "animate-spin")} />
      조회 갱신
    </button>
  );
}

/** 배송기사 정보 + 운송장 이동 이력 (접기/펼치기) */
export function DeliveryHistory({ tracking }: { tracking: MyDeliveryTracking }) {
  const [open, setOpen] = useState(true);
  const driver = tracking.driver;
  return (
    <>
      {driver && (
        <div className="mt-10 flex flex-wrap items-center gap-5 rounded-2xl bg-surface px-6 py-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-primary">
            <DashboardIcon name="users" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-lg text-neutral">
              {driver.name} 배송기사
              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] text-neutral-700">
                {driver.hub}
              </span>
              <span className="font-mono text-xs text-neutral-700">{driver.phone} (안심번호)</span>
            </p>
            <p className="mt-1.5 flex items-start gap-1.5 text-sm text-neutral-700">
              <DashboardIcon name="arrowRight" size={14} className="mt-1 shrink-0 text-secondary" />
              {driver.message}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${driver.phone.replace(/[^\d]/g, "")}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs text-white hover:bg-primary-800"
            >
              <DashboardIcon name="phone" size={14} />
              배송기사 안심 통화
            </a>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs text-neutral hover:text-primary"
            >
              <DashboardIcon name="list" size={14} />
              배송 상세이력 접기/펼치기
              <DashboardIcon name="chevronDown" size={13} className={cn(open && "rotate-180")} />
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="mt-8">
          <p className="flex justify-between gap-3 px-1 text-[11px] font-medium tracking-wide">
            <span className="text-neutral-500">
              운송장 이동 이력 상세 로그 (TB_DELIVERY_TRACKING)
            </span>
            <span className="font-mono text-secondary">TOTAL: {tracking.events.length} EVENTS</span>
          </p>
          <div className="mt-2 overflow-x-auto rounded-xl">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-surface text-[11px] text-neutral-500">
                <tr>
                  <th className="px-4 py-3 font-medium">시간 (TIME)</th>
                  <th className="px-4 py-3 font-medium">현재 위치 (HUB/SUB)</th>
                  <th className="px-4 py-3 font-medium">배송 상태 (STATUS)</th>
                  <th className="px-4 py-3 font-medium">상세 내용 및 담당자 (DESCRIPTION)</th>
                </tr>
              </thead>
              <tbody>
                {tracking.events.map((event, index) => (
                  <tr
                    key={`${event.at}-${index}`}
                    className={cn(index % 2 === 1 && "bg-surface/50")}
                  >
                    <td className="px-4 py-5 font-mono text-xs whitespace-nowrap text-neutral-700">
                      {formatDotTime(event.at)}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-5 whitespace-nowrap",
                        index === 0 ? "text-secondary" : "text-neutral"
                      )}
                    >
                      {index === 0 && (
                        <span className="mr-1.5 inline-block size-1.5 rounded-full bg-secondary align-middle" />
                      )}
                      {event.location}
                    </td>
                    <td className="px-4 py-5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] whitespace-nowrap",
                          index === 0
                            ? "bg-accent-soft text-secondary"
                            : "bg-surface text-neutral-700"
                        )}
                      >
                        {event.status}
                      </span>
                    </td>
                    <td className="px-4 py-5 text-neutral">{event.description}</td>
                  </tr>
                ))}
                {tracking.events.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-xs text-neutral-500">
                      아직 이동 이력이 없어요. 판매자가 상품을 발송하면 여기에 표시됩니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
