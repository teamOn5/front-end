import { cn } from "@/lib/cn";
import { formatWon } from "@/lib/money";
import type { OrderDashboard } from "@/service/order/dashboard/orderDashboardPort";

import { CardBadge, CardUnavailable, DashboardCard } from "./DashboardCard";
import { DashboardIcon } from "./DashboardIcon";
import { dayLabel, formatMillions } from "./dashboardFormat";

type Point = { x: number; y: number };

/** 점들을 부드러운 곡선으로 잇는 SVG 경로 (Catmull-Rom → 베지어) */
function smoothPath(points: Point[]) {
  if (points.length === 0) return "";
  let path = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    path += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

/**
 * 주간 매출 및 결제 추이 (최근 7일 선 그래프)
 * - 진한 선: 이번 주 / 점선: 전주 같은 요일
 * - 가장 높은 날에 금액 표시, 라이브가 있던 날은 "LIVE", 마지막 날은 "오늘"
 * - 선은 SVG(가로 세로 늘어남), 점·말풍선은 HTML 로 얹어서 화면 폭이 바뀌어도 동그랗게 유지된다
 */
export function WeeklySalesCard({
  orders,
  isOwner,
}: {
  orders: OrderDashboard | null;
  isOwner: boolean;
}) {
  return (
    <DashboardCard
      title={isOwner ? "매출 분석 - 주간 매출 및 결제 추이" : "주간 매출 및 결제 추이"}
      titleId="dashboard-weekly-sales"
      description="최근 7일간 실시간 결제 완료 금액 통계"
      badge={orders ? <CardBadge tone="mint">정산율 {orders.settlementRate}%</CardBadge> : null}
      action={<span className="text-[11px] text-neutral-400">단위: 백만원</span>}
    >
      {orders && orders.weeklySales.length > 1 ? (
        <WeeklySalesChart days={orders.weeklySales} />
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}

function WeeklySalesChart({ days }: { days: OrderDashboard["weeklySales"] }) {
  const max = Math.max(1, ...days.flatMap((day) => [day.amount, day.previousAmount])) * 1.12;
  const toPoint = (value: number, index: number): Point => ({
    x: (index / (days.length - 1)) * 100,
    y: 100 - (value / max) * 100,
  });
  const current = days.map((day, index) => toPoint(day.amount, index));
  const previous = days.map((day, index) => toPoint(day.previousAmount, index));
  const linePath = smoothPath(current);
  const areaPath = `${linePath} L 100 100 L 0 100 Z`;

  const peakIndex = days.reduce(
    (best, day, index) => (day.amount > (days[best]?.amount ?? 0) ? index : best),
    0
  );
  const peak = days[peakIndex]!;
  const peakPoint = current[peakIndex]!;
  const peakGrowth =
    peak.previousAmount > 0 ? Math.round((peak.amount / peak.previousAmount - 1) * 100) : null;
  const weekTotal = days.reduce((sum, day) => sum + day.amount, 0);
  const lastIndex = days.length - 1;

  return (
    <>
      <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2 text-[11px] text-neutral-700 sm:text-xs">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <DashboardIcon name="trendUp" size={14} className="shrink-0 text-secondary" />
          <span className="truncate">
            최고 매출 기록: {dayLabel(peak.date).weekday}요일{peak.hadLive ? " 라이브 방송" : ""} (
            {formatWon(peak.amount)} 달성)
          </span>
        </span>
        {peakGrowth !== null ? (
          <span className="font-mono font-bold text-secondary">
            {peakGrowth >= 0 ? "+" : ""}
            {peakGrowth}% 스파이크
          </span>
        ) : null}
      </p>

      <div className="relative mt-6 h-44 sm:h-52">
        {/* 가로 눈금선 */}
        <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
          {[0, 1, 2, 3].map((line) => (
            <span key={line} className="border-t border-dashed border-line-soft" />
          ))}
        </div>

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          role="img"
          aria-label={`최근 7일 매출. 가장 높은 날 ${formatWon(peak.amount)}`}
        >
          <defs>
            <linearGradient id="weekly-sales-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#40916c" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#40916c" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#weekly-sales-fill)" />
          <path
            d={smoothPath(previous)}
            fill="none"
            stroke="#b7c4bc"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={linePath}
            fill="none"
            stroke="#133826"
            strokeWidth="2.4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* 점 (HTML 이라 찌그러지지 않는다) */}
        {current.map((point, index) => (
          <span
            key={days[index]!.date}
            aria-hidden="true"
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white",
              index === peakIndex
                ? "size-3.5 bg-primary"
                : index === lastIndex
                  ? "size-3 bg-secondary"
                  : "size-2.5 bg-primary"
            )}
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          />
        ))}

        {/* 최고 매출 말풍선 */}
        <span
          className="absolute -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-md bg-primary-deep px-2 py-1 font-mono text-[10px] font-bold whitespace-nowrap text-white"
          style={{
            left: `${Math.min(Math.max(peakPoint.x, 12), 88)}%`,
            top: `${peakPoint.y}%`,
          }}
        >
          ₩{formatMillions(peak.amount)}
          {peak.hadLive ? " (LIVE)" : ""}
        </span>
      </div>

      <ol className="mt-3 grid grid-cols-7 text-center font-mono text-[9px] text-neutral-400 sm:text-[10px]">
        {days.map((day, index) => {
          const { weekday, monthDay } = dayLabel(day.date);
          const isToday = index === lastIndex;
          return (
            <li
              key={day.date}
              className={cn(
                "truncate",
                isToday && "font-bold text-secondary",
                day.hadLive && !isToday && "font-bold text-neutral"
              )}
            >
              {isToday ? `오늘(${weekday})` : weekday}
              <span className={cn("hidden sm:inline", isToday && "sm:hidden")}>
                {isToday ? "" : `(${monthDay})`}
              </span>
              {day.hadLive && !isToday ? <span className="block text-secondary">LIVE</span> : null}
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line-soft pt-3 text-[11px] text-neutral-500">
        <span className="inline-flex items-center gap-1.5 font-semibold text-neutral">
          <span className="h-0.5 w-4 rounded bg-primary" aria-hidden="true" />
          이번 주 실적 (누적 ₩{formatMillions(weekTotal)})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-neutral-300" aria-hidden="true" />
          전주 동기 실적
        </span>
        <span className="font-mono text-[10px] sm:ml-auto">
          정산 집계 기준: KST 24:00 자동 마감
        </span>
      </div>
    </>
  );
}

/**
 * 주문 유입 패턴 (오늘 시간대별 주문 수 막대)
 * - 가장 많은 시간: 진한 초록 + "피크" / 마지막(지금) 시간: 민트 / 나머지: 연한 회색
 */
export function HourlyOrdersCard({ orders }: { orders: OrderDashboard | null }) {
  const hours = orders?.hourlyOrders ?? [];
  const first = hours[0];
  const last = hours[hours.length - 1];

  return (
    <DashboardCard
      title="주문 유입 패턴"
      titleId="dashboard-hourly-orders"
      description="시간대별 주문 접수 및 트래픽 밀도"
      badge={
        first ? (
          <CardBadge tone="gray">오늘 {String(first.hour).padStart(2, "0")}시 ~ 현재</CardBadge>
        ) : null
      }
    >
      {orders && hours.length > 0 ? (
        <HourlyOrdersChart
          hours={hours}
          lastHour={last?.hour ?? 0}
          maxConcurrentViewers={orders.maxConcurrentViewers}
        />
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}

function HourlyOrdersChart({
  hours,
  lastHour,
  maxConcurrentViewers,
}: {
  hours: OrderDashboard["hourlyOrders"];
  lastHour: number;
  maxConcurrentViewers: number;
}) {
  const max = Math.max(...hours.map((hour) => hour.count), 1);
  const peak = hours.reduce((best, hour) => (hour.count > best.count ? hour : best), hours[0]!);
  const total = hours.reduce((sum, hour) => sum + hour.count, 0);
  const average = (total / hours.length).toFixed(1);
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    <>
      <p className="flex items-start gap-1.5 rounded-xl bg-surface px-3 py-2 text-[11px] leading-relaxed text-neutral-700 sm:text-xs">
        <DashboardIcon name="lightbulb" size={14} className="mt-0.5 shrink-0 text-secondary" />
        <span>
          오늘 {pad(peak.hour)}:00 ~ {pad(peak.hour + 1)}:00에 총{" "}
          <strong className="font-bold text-primary">{peak.count}건</strong>의 주문이 집중
          유입되었습니다.
        </span>
      </p>

      <ol
        className="mt-6 flex h-44 items-end gap-1.5 sm:h-52 sm:gap-2.5"
        aria-label="시간대별 주문 수"
      >
        {hours.map((hour) => {
          const isPeak = hour.hour === peak.hour;
          const isNow = hour.hour === lastHour;
          return (
            <li
              key={hour.hour}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1"
            >
              {isPeak ? (
                <span className="rounded bg-primary-deep px-1.5 py-0.5 text-center font-mono text-[9px] leading-tight font-bold text-white">
                  피크
                  <br />
                  {hour.count}
                </span>
              ) : (
                <span className="font-mono text-[10px] text-neutral-400">{hour.count}건</span>
              )}
              <span
                className={cn(
                  "w-full max-w-10 rounded-t-md",
                  isPeak ? "bg-primary-deep" : isNow ? "bg-secondary-300" : "bg-line-soft"
                )}
                style={{ height: `${Math.max((hour.count / max) * 78, 4)}%` }}
              />
              <span
                className={cn(
                  "font-mono text-[10px]",
                  isNow
                    ? "font-bold text-secondary"
                    : isPeak
                      ? "font-bold text-neutral"
                      : "text-neutral-400"
                )}
              >
                <span className="sr-only">{hour.count}건, </span>
                {isNow ? "현재" : `${pad(hour.hour)}시`}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 flex flex-wrap justify-between gap-2 border-t border-line-soft pt-3 text-[11px] text-neutral-500">
        <span>
          시간당 평균 접수: <strong className="font-mono text-neutral">{average}건</strong>
        </span>
        <span>
          최대 동시 세션:{" "}
          <strong className="font-mono text-neutral">
            {maxConcurrentViewers.toLocaleString("ko-KR")}명
          </strong>
        </span>
      </p>
    </>
  );
}
