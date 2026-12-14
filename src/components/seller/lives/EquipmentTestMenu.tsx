"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { studioOutlineButtonClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { liveClock, liveDayLong } from "@/lib/seller/sellerLiveRules";
import type { SellerLiveItem } from "@/service/live/seller/sellerLivePort";

import { LiveStatusPill } from "./LiveStatusPill";

/**
 * 방송 장비 테스트: 예약한 라이브의 스트림 키로만 할 수 있어서, 예약된 라이브를 골라 들어간다.
 * 예약한 라이브가 없으면 먼저 라이브를 만들라고 안내한다.
 */
export function EquipmentTestMenu({
  base,
  reserved,
}: {
  base: string;
  reserved: SellerLiveItem[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !rootRef.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
        className={cn(studioOutlineButtonClass, "h-11")}
      >
        <DashboardIcon name="signal" size={16} />
        방송 장비 테스트
        <DashboardIcon
          name="chevronDown"
          size={14}
          className={cn("text-neutral-400 transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div className="absolute top-full left-0 z-30 mt-2 sm:right-0 sm:left-auto w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-line-soft bg-white p-2 shadow-[0_16px_40px_-16px_rgba(19,56,38,0.35)]">
          <p className="px-2.5 pt-1.5 pb-2 text-[11px] leading-relaxed text-neutral-500">
            장비 테스트는 예약한 라이브의 스트림 키로 해요. 테스트할 라이브를 골라 주세요.
          </p>
          {reserved.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg bg-page px-3 py-5 text-center">
              <p className="text-xs text-neutral-600">예약한 라이브가 없어요.</p>
              <Link
                href={`${base}/new`}
                className="text-xs font-semibold text-secondary hover:underline"
              >
                라이브 예약하러 가기
              </Link>
            </div>
          ) : (
            <ul className="flex max-h-72 flex-col overflow-y-auto">
              {reserved.map((item) => (
                <li key={item.liveId}>
                  <Link
                    href={`${base}/${encodeURIComponent(item.liveId)}/test`}
                    className="flex items-center gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-page"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-neutral">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-neutral-500">
                        {liveDayLong(item.scheduledStartAt)} {liveClock(item.scheduledStartAt)}
                      </span>
                    </span>
                    <LiveStatusPill status={item.status} ingestChecked={item.ingestChecked} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
