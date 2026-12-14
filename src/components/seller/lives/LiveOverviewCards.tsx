import Image from "@/components/shared/media/AppImage";
import Link from "next/link";

import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  SELLER_LIVE_RULES,
  liveClock,
  minutesLabel,
  statusGroup,
  weekStart,
} from "@/lib/seller/sellerLiveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import type { SellerLiveItem } from "@/service/live/seller/sellerLivePort";

type LiveOverviewCardsProps = {
  shopUuid: string;
  now: number;
  onAir: LiveDetailBody | null;
  schedule: SellerLiveItem[];
};

const DAY = 86_400_000;
const WEEK_DAYS = ["월", "화", "수", "목", "금", "토", "일"];

/** 목록 아래 카드 3개: 현재 방송 모니터링 · 이번 주 방송 현황 · 스튜디오 가이드 */
export function LiveOverviewCards({ shopUuid, now, onAir, schedule }: LiveOverviewCardsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <MonitorCard shopUuid={shopUuid} now={now} onAir={onAir} />
      <WeekCard now={now} schedule={schedule} />
      <GuideCard />
    </div>
  );
}

function MonitorCard({
  shopUuid,
  now,
  onAir,
}: {
  shopUuid: string;
  now: number;
  onAir: LiveDetailBody | null;
}) {
  return (
    <section aria-labelledby="live-monitor" className={cn(studioCardClass, "flex flex-col p-5")}>
      <div className="flex items-center justify-between">
        <h2 id="live-monitor" className="text-sm font-bold text-neutral">
          현재 방송 모니터링
        </h2>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold",
            onAir ? "bg-primary text-white" : "bg-surface text-neutral-500"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              onAir ? "animate-pulse bg-accent" : "bg-neutral-300"
            )}
            aria-hidden="true"
          />
          {onAir ? "ON AIR" : "OFF AIR"}
        </span>
      </div>
      {onAir ? (
        <>
          <div className="mt-4 flex gap-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-primary">
              {onAir.thumbnailUrl ? (
                <Image src={onAir.thumbnailUrl} alt="" fill sizes="64px" className="object-cover" />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-neutral">{onAir.title}</p>
              <p className="mt-1 text-[11px] text-neutral-500">
                {liveClock(onAir.startedAt)} 시작 ·{" "}
                {onAir.startedAt ? minutesLabel(now - Date.parse(onAir.startedAt)) : "-"}째
              </p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              { label: "실시간 시청자", value: (onAir.viewerCount ?? 0).toLocaleString("ko-KR") },
              { label: "연결 상품", value: `${onAir.products.length}개` },
              {
                label: "공개 쿠폰",
                value: `${onAir.coupons.filter((item) => item.unlocked).length}/${onAir.coupons.length}`,
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-page px-2 py-2.5">
                <dt className="text-[10px] text-neutral-500">{item.label}</dt>
                <dd className="mt-0.5 text-sm font-bold text-neutral tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={`/studio/${encodeURIComponent(shopUuid)}/lives/${encodeURIComponent(onAir.liveId)}`}
            className="mt-4 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-white transition-colors hover:bg-primary-800"
          >
            라이브 대시보드 가기
            <DashboardIcon name="chevronRight" size={14} />
          </Link>
        </>
      ) : (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line py-8 text-center">
          <DashboardIcon name="monitor" size={22} className="text-neutral-400" />
          <p className="text-xs text-neutral-500">지금 진행 중인 방송이 없어요.</p>
        </div>
      )}
    </section>
  );
}

function WeekCard({ now, schedule }: { now: number; schedule: SellerLiveItem[] }) {
  const start = weekStart(now);
  const days = WEEK_DAYS.map((label, index) => {
    const from = start + index * DAY;
    const items = schedule.filter((item) => {
      const time = Date.parse(item.scheduledStartAt);
      return time >= from && time < from + DAY && statusGroup(item.status) !== "canceled";
    });
    return {
      label,
      total: items.length,
      done: items.filter((item) => statusGroup(item.status) !== "waiting").length,
      today: now >= from && now < from + DAY,
    };
  });
  const max = Math.max(SELLER_LIVE_RULES.maxDailyLives, ...days.map((day) => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);

  return (
    <section aria-labelledby="live-week" className={cn(studioCardClass, "flex flex-col p-5")}>
      <div className="flex items-center justify-between">
        <h2 id="live-week" className="text-sm font-bold text-neutral">
          이번 주 방송 현황
        </h2>
        <span className="text-[11px] text-neutral-500">
          총 <strong className="text-neutral">{total}</strong>회
        </span>
      </div>
      <ol className="mt-5 grid flex-1 grid-cols-7 items-end gap-2" aria-label="요일별 방송 수">
        {days.map((day) => (
          <li key={day.label} className="flex h-full flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold text-neutral-500 tabular-nums">
              {day.total}
            </span>
            <div className="relative flex h-24 w-full max-w-7 flex-col justify-end overflow-hidden rounded-md bg-page">
              <span
                className="w-full rounded-md bg-tertiary"
                style={{ height: `${(day.total / max) * 100}%` }}
              >
                <span
                  className="block w-full rounded-md bg-secondary"
                  style={{ height: day.total > 0 ? `${(day.done / day.total) * 100}%` : 0 }}
                />
              </span>
            </div>
            <span
              className={cn(
                "text-[11px]",
                day.today ? "font-bold text-primary" : "text-neutral-500"
              )}
            >
              {day.label}
              <span className="sr-only">
                요일 {day.total}회 (진행 {day.done}회){day.today ? ", 오늘" : ""}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 flex items-center gap-3 text-[10px] text-neutral-500">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-sm bg-secondary" aria-hidden="true" />
          진행·종료
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-sm bg-tertiary" aria-hidden="true" />
          예정
        </span>
        <span className="ml-auto">하루 최대 {SELLER_LIVE_RULES.maxDailyLives}회</span>
      </p>
    </section>
  );
}

function GuideCard() {
  const tips = [
    "OBS 송출 해상도는 1080×1920 (세로) · 30fps 를 권장해요.",
    `방송 시작 ${SELLER_LIVE_RULES.editLockMinutes}분 전부터는 라이브 정보를 수정할 수 없어요.`,
    `예정 시각 ${SELLER_LIVE_RULES.autoCancelMinutes}분 뒤까지 시작하지 않으면 자동 취소돼요.`,
    "스트림 키는 외부에 공유하지 말고, 노출되면 고객센터로 재발급을 요청해 주세요.",
  ];
  return (
    <section
      aria-labelledby="live-guide"
      className="flex flex-col rounded-2xl bg-primary p-5 text-white shadow-[0_6px_24px_-18px_rgba(19,56,38,0.6)]"
    >
      <p className="text-[10px] font-bold tracking-[0.2em] text-accent">STUDIO GUIDE</p>
      <h2 id="live-guide" className="mt-1.5 text-sm font-bold">
        안정적인 라이브를 위한 체크리스트
      </h2>
      <ul className="mt-4 flex flex-col gap-2.5">
        {tips.map((tip) => (
          <li key={tip} className="flex gap-2 text-xs leading-relaxed text-white/80">
            <DashboardIcon name="checkCircle" size={14} className="mt-0.5 shrink-0 text-accent" />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}
