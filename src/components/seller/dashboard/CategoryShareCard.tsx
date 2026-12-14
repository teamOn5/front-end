import { cn } from "@/lib/cn";
import { formatWon } from "@/lib/money";
import type { ProductDashboard } from "@/service/product/dashboard/productDashboardPort";

import { CardBadge, CardUnavailable, DashboardCard } from "./DashboardCard";

/** 도넛 조각 색 (큰 순서대로). 카테고리가 더 많으면 마지막 색을 다시 쓴다 */
const SLICE_COLORS = ["#133826", "#40916c", "#95d5b2", "#c7d2cb"];

/**
 * 카테고리별 매출 비중 (도넛 + 범례)
 * - 오너: 도넛 위, 범례 아래 (좁은 칸)
 * - 직원: 도넛 왼쪽, 범례 2x2 오른쪽 (넓은 칸) → layout="wide"
 */
export function CategoryShareCard({
  products,
  layout = "narrow",
}: {
  products: ProductDashboard | null;
  layout?: "narrow" | "wide";
}) {
  const shares = products?.categoryShare ?? [];
  const top = shares[0];

  return (
    <DashboardCard
      icon="pie"
      title="카테고리별 매출 비중"
      titleId="dashboard-category-share"
      description="상품군별 판매 점유율"
      badge={<CardBadge tone="gray">당일 누적 집계</CardBadge>}
    >
      {products && top ? (
        <div
          className={cn(
            "flex flex-1 flex-col items-center gap-6",
            layout === "wide" && "sm:flex-row sm:items-center"
          )}
        >
          <Donut shares={shares} label={top.categoryName} percent={top.ratio} />
          <ul
            className={cn(
              "grid w-full gap-2 text-xs",
              layout === "wide" ? "grid-cols-1 sm:flex-1 md:grid-cols-2" : "grid-cols-2"
            )}
          >
            {shares.map((share, index) => (
              <li
                key={share.categoryName}
                className={cn(
                  "flex items-center justify-between gap-2",
                  layout === "wide" && "rounded-xl bg-surface px-3 py-2.5"
                )}
              >
                <span className="inline-flex min-w-0 items-center gap-1.5 text-neutral-700">
                  <span
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{
                      backgroundColor: SLICE_COLORS[Math.min(index, SLICE_COLORS.length - 1)],
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{share.categoryName}</span>
                </span>
                <span className="shrink-0 text-right font-mono">
                  <span className="font-bold text-neutral">{share.ratio}%</span>
                  <span className="ml-1 text-[10px] text-neutral-400">
                    {formatWon(share.amount)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : products ? (
        <p className="py-10 text-center text-xs text-neutral-500">판매 내역 0건</p>
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}

function Donut({
  shares,
  label,
  percent,
}: {
  shares: ProductDashboard["categoryShare"];
  label: string;
  percent: number;
}) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const total = shares.reduce((sum, share) => sum + share.ratio, 0) || 1;
  const lengths = shares.map((share) => (share.ratio / total) * circumference);
  // 각 조각이 시작하는 위치 = 앞 조각 길이의 합
  const starts = lengths.map((_, index) =>
    lengths.slice(0, index).reduce((sum, length) => sum + length, 0)
  );

  return (
    <div className="relative size-36 shrink-0 sm:size-40">
      <svg
        viewBox="0 0 100 100"
        className="size-full -rotate-90"
        role="img"
        aria-label={shares.map((share) => `${share.categoryName} ${share.ratio}%`).join(", ")}
      >
        {shares.map((share, index) => {
          const length = lengths[index];
          return (
            <circle
              key={share.categoryName}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={SLICE_COLORS[Math.min(index, SLICE_COLORS.length - 1)]}
              strokeWidth="14"
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-starts[index]}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-mono text-xl font-bold text-neutral">{percent}%</span>
        <span className="text-[10px] text-neutral-400">1위 {label}</span>
      </div>
    </div>
  );
}
