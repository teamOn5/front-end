import Image from "@/components/shared/media/AppImage";
import Link from "next/link";
import type { ReactNode } from "react";

import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  SELLER_LIVE_RULES,
  draftSchedule,
  kstDate,
  liveDayLong,
  type LiveDraft,
  type LiveSlot,
} from "@/lib/seller/sellerLiveRules";
import type { LiveProduct } from "@/service/live/detail/liveDetailPort";

const rules = SELLER_LIVE_RULES;

function AsideCard({
  title,
  eyebrow,
  children,
  className,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(studioCardClass, "p-5", className)}>
      {eyebrow ? (
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-secondary">
          {eyebrow}
        </p>
      ) : null}
      <h2 className={cn("text-sm font-bold text-neutral", eyebrow && "mt-1")}>{title}</h2>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

function Meter({ used, max, label }: { used: number; max: number; label: string }) {
  const full = used >= max;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs text-neutral-500">{label}</span>
        <span className="text-sm font-bold text-neutral tabular-nums">
          {used} <span className="text-neutral-400">/ {max}</span>
        </span>
      </div>
      <div
        className="mt-1.5 flex gap-1"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={used}
      >
        {Array.from({ length: max }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              index < used ? (full ? "bg-amber-500" : "bg-secondary") : "bg-page"
            )}
          />
        ))}
      </div>
    </div>
  );
}

/** 이 라이브 일정으로 쓰는 슬롯 (예정 전체 · 같은 날짜) */
function quota(draft: LiveDraft, slots: LiveSlot[], exceptLiveId: string | null) {
  const others = slots.filter((slot) => slot.liveId !== exceptLiveId);
  const { start } = draftSchedule(draft);
  const day = Number.isNaN(start) ? null : kstDate(start);
  return {
    // 이 라이브도 예정 1개로 센다
    scheduled: others.filter((slot) => slot.waiting).length + 1,
    day,
    sameDay: day ? others.filter((slot) => kstDate(slot.start) === day).length + 1 : null,
    dayLabel: Number.isNaN(start) ? null : liveDayLong(new Date(start).toISOString()),
  };
}

const NOTES_CREATE = [
  "예약한 뒤 그 라이브의 스트림 키로 방송 장비 테스트를 통과해야 라이브 생성이 완료돼요.",
  `방송 시작 ${rules.editLockMinutes}분 전부터는 라이브 정보를 수정할 수 없어요.`,
  `예정 시각 ${rules.autoCancelMinutes}분 뒤까지 방송을 시작하지 않으면 자동으로 취소돼요.`,
  "연결한 상품의 가격·재고는 상품 관리의 값이 그대로 방송에 보여요.",
  "타인의 초상·음원·영상이 담긴 썸네일과 방송은 제재될 수 있어요.",
];

/** 라이브 생성 화면 오른쪽 */
export function LiveCreateAside({ draft, slots }: { draft: LiveDraft; slots: LiveSlot[] }) {
  const { scheduled, sameDay, dayLabel } = quota(draft, slots, null);
  const left = Math.max(0, rules.maxScheduledLives - (scheduled - 1));
  return (
    <>
      <AsideCard eyebrow="SCHEDULE SLOT" title="예정 라이브 슬롯">
        <p className="text-2xl font-bold text-primary tabular-nums">
          {left}
          <span className="text-sm font-semibold text-neutral-500">
            {" "}
            / {rules.maxScheduledLives}개 예약 가능
          </span>
        </p>
        <div className="mt-3 flex flex-col gap-3">
          <Meter
            used={scheduled}
            max={rules.maxScheduledLives}
            label="예정 라이브 (이 라이브 포함)"
          />
          {sameDay !== null && dayLabel ? (
            <Meter used={sameDay} max={rules.maxDailyLives} label={`${dayLabel} 편성`} />
          ) : (
            <p className="text-[11px] text-neutral-400">
              날짜를 고르면 그날 편성 수를 보여 드려요.
            </p>
          )}
        </div>
      </AsideCard>

      <section className="rounded-2xl bg-primary p-5 text-white">
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-accent">
          SCREEN GUIDE
        </p>
        <h2 className="mt-1 text-sm font-bold">화면 기획 가이드</h2>
        <dl className="mt-3.5 grid grid-cols-2 gap-2 text-[11px]">
          {[
            { label: "송출 방식", value: "RTMP (OBS)" },
            { label: "시청 방식", value: "HLS" },
            { label: "권장 해상도", value: "1080×1920" },
            { label: "화면 비율", value: "9:16 세로" },
            { label: "썸네일", value: `${rules.imageMaxMb}MB 이하` },
            { label: "방송 길이", value: `최소 ${rules.minDurationMinutes}분` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-white/10 px-2.5 py-2">
              <dt className="text-white/60">{item.label}</dt>
              <dd className="mt-0.5 font-semibold">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <AsideCard title="판매자 유의사항">
        <ul className="flex flex-col gap-2">
          {NOTES_CREATE.map((note) => (
            <li key={note} className="flex gap-2 text-xs leading-relaxed text-neutral-600">
              <DashboardIcon name="alert" size={13} className="mt-0.5 shrink-0 text-amber-600" />
              {note}
            </li>
          ))}
        </ul>
      </AsideCard>
    </>
  );
}

/** 라이브 수정 화면 오른쪽 */
export function LiveEditAside({
  shopUuid,
  liveId,
  draft,
  slots,
  pinned,
}: {
  shopUuid: string;
  liveId: string;
  draft: LiveDraft;
  slots: LiveSlot[];
  now: number;
  pinned: LiveProduct | null;
}) {
  const { scheduled, sameDay, dayLabel } = quota(draft, slots, liveId);
  const prepareHref = `/studio/${encodeURIComponent(shopUuid)}/lives/${encodeURIComponent(liveId)}`;
  return (
    <>
      <section className="rounded-2xl bg-primary p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-accent">
            BROADCAST CONSOLE
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            READY
          </span>
        </div>
        <h2 className="mt-1 text-sm font-bold">실시간 송출 상태 콘솔</h2>
        {pinned ? (
          <div className="mt-3.5 flex items-center gap-3 rounded-xl bg-white/10 p-2.5">
            <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-white/10">
              {pinned.imageUrl ? (
                <Image src={pinned.imageUrl} alt="" fill sizes="44px" className="object-cover" />
              ) : null}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-[10px] text-accent">
                <DashboardIcon name="pin" size={11} />
                대표 상품
              </span>
              <span className="block truncate text-xs font-semibold">{pinned.productName}</span>
            </span>
          </div>
        ) : null}
        <Link
          href={prepareHref}
          className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-semibold text-primary transition-colors hover:bg-tertiary"
        >
          <DashboardIcon name="video" size={14} />
          방송 준비 화면에서 OBS 연결 확인
        </Link>
      </section>

      <AsideCard eyebrow="RTMP · HLS" title="스트림 키 보안">
        <p className="text-xs leading-relaxed text-neutral-600">
          스트림 키와 송출 서버 주소는 방송 준비 화면에서만 보여요. 키가 외부에 노출되면 다른 사람이
          내 방송으로 송출할 수 있으니 공유하지 마세요.
        </p>
        <p className="mt-2.5 flex items-center gap-2 rounded-lg bg-page px-3 py-2 font-mono text-[11px] text-neutral-500">
          <DashboardIcon name="lock" size={13} />
          lp_••••••••••••••••
        </p>
      </AsideCard>

      <AsideCard title="주간 라이브 편성 쿼터">
        <div className="flex flex-col gap-3">
          {sameDay !== null && dayLabel ? (
            <Meter used={sameDay} max={rules.maxDailyLives} label={`${dayLabel} 슬롯`} />
          ) : null}
          <Meter used={scheduled} max={rules.maxScheduledLives} label="전체 예약" />
        </div>
      </AsideCard>

      <AsideCard title="라이브 수정 유의사항">
        <ul className="flex flex-col gap-2">
          {[
            `방송 시작 ${rules.editLockMinutes}분 전부터는 수정이 잠겨요.`,
            "썸네일을 새로 올리지 않으면 지금 썸네일이 그대로 쓰여요.",
            "시청자 수 조건이 있는 쿠폰은 조건을 넘는 즉시 자동으로 공개돼요.",
          ].map((note) => (
            <li key={note} className="flex gap-2 text-xs leading-relaxed text-neutral-600">
              <DashboardIcon name="alert" size={13} className="mt-0.5 shrink-0 text-amber-600" />
              {note}
            </li>
          ))}
        </ul>
      </AsideCard>
    </>
  );
}
