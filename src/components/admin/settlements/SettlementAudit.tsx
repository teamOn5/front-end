"use client";

import { useState } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  ADMIN_MOCK_NOTICE,
  AdminChip,
  AdminNoticeBar,
  adminCardClass,
  adminDangerButtonClass,
  adminOutlineButtonClass,
  type AdminChipTone,
  type AdminNotice,
} from "@/components/admin/common/adminUi";
import { useStoredState } from "@/lib/admin/useStoredState";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { formatWon } from "@/lib/money";
import {
  ADMIN_SETTLEMENT_STATUS_LABEL,
  type AdminSettlement,
  type AdminSettlementStatus,
} from "@/service/admin/settlement/adminSettlementPort";

const STATUS_TONE: Record<AdminSettlementStatus, AdminChipTone> = {
  SCHEDULED: "muted",
  HELD: "yellow",
  PAID: "green",
  FLAGGED: "danger",
};

type Filter = "ALL" | AdminSettlementStatus;

const FILTERS: Filter[] = ["ALL", "FLAGGED", "HELD", "SCHEDULED", "PAID"];

/** 주문 및 정산 감사: 쇼핑몰별 정산 · 이상 거래 · 지급 보류 / 해제 (화면 상태만) */
const NO_DECISIONS: Record<string, AdminSettlementStatus> = {};

export function SettlementAudit({ initial }: { initial: AdminSettlement[] }) {
  const [decided, saveDecided] = useStoredState("livepick-admin-settlements", NO_DECISIONS);
  const rows = initial.map((row) => ({
    ...row,
    status: decided[row.settlementId] ?? row.status,
  }));
  const [filter, setFilter] = useState<Filter>("ALL");
  const [notice, setNotice] = useState<AdminNotice>(null);

  const visible = filter === "ALL" ? rows : rows.filter((row) => row.status === filter);
  const sum = (pick: (row: AdminSettlement) => number) =>
    rows.reduce((total, row) => total + pick(row), 0);
  const stats = [
    { label: "총 판매액", value: formatWon(sum((row) => row.grossAmount)) },
    { label: "플랫폼 수수료 (8%)", value: formatWon(sum((row) => row.feeAmount)) },
    {
      label: "지급 예정 금액",
      value: formatWon(sum((row) => (row.status === "SCHEDULED" ? row.netAmount : 0))),
    },
    {
      label: "보류 · 이상 거래",
      value: `${rows.filter((row) => row.status === "HELD" || row.status === "FLAGGED").length}건`,
      danger: true,
    },
  ];

  function change(row: AdminSettlement, status: AdminSettlementStatus, label: string) {
    saveDecided((prev) => ({ ...prev, [row.settlementId]: status }));
    setNotice({ tone: "info", text: `${row.shopName} ${label}: ${ADMIN_MOCK_NOTICE}` });
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={cn(adminCardClass, "px-5 py-4")}>
            <dt className="text-xs text-neutral-500">{stat.label}</dt>
            <dd
              className={cn(
                "mt-1 font-display text-lg font-extrabold break-all sm:text-xl",
                stat.danger ? "text-danger" : "text-neutral"
              )}
            >
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <AdminNoticeBar notice={notice} />

      <section className={cn(adminCardClass, "overflow-hidden")} aria-label="쇼핑몰별 정산">
        <header className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-semibold text-neutral">쇼핑몰별 정산 감사</h2>
            <AdminChip tone="muted">정산 {rows.length}건</AdminChip>
          </div>
          <div role="tablist" aria-label="정산 상태" className="flex flex-wrap gap-1.5">
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  "h-8 rounded-lg border px-3 text-xs font-medium transition-colors",
                  filter === key
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-white text-neutral-700 hover:border-secondary"
                )}
              >
                {key === "ALL" ? "전체" : ADMIN_SETTLEMENT_STATUS_LABEL[key]}
              </button>
            ))}
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-[13px]">
            <thead className="border-y border-secondary/20 bg-tertiary/50 text-xs text-neutral-700">
              <tr>
                <th scope="col" className="py-3.5 pl-5 font-medium">
                  정산번호 / 쇼핑몰
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  주문 수
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  판매액
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  환불
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  수수료
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  지급액
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  상태
                </th>
                <th scope="col" className="px-3 py-3.5 pr-5 text-right font-medium">
                  조치
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {visible.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-sm text-neutral-500">
                    해당 상태의 정산이 없어요.
                  </td>
                </tr>
              )}
              {visible.map((row) => (
                <tr
                  key={row.settlementId}
                  className={cn(
                    "align-middle hover:bg-page/70",
                    row.status === "FLAGGED" && "bg-danger/3"
                  )}
                >
                  <td className="py-4 pl-5">
                    <p className="font-mono text-[11px] text-neutral-500">{row.settlementId}</p>
                    <p className="font-medium text-neutral">{row.shopName}</p>
                  </td>
                  <td className="px-3 py-4 text-right font-mono">{formatCount(row.orderCount)}</td>
                  <td className="px-3 py-4 text-right font-mono">{formatWon(row.grossAmount)}</td>
                  <td
                    className={cn(
                      "px-3 py-4 text-right font-mono",
                      row.refundAmount > 0 && "text-danger"
                    )}
                  >
                    {row.refundAmount > 0 ? `-${formatWon(row.refundAmount)}` : "-"}
                  </td>
                  <td className="px-3 py-4 text-right font-mono text-neutral-500">
                    {formatWon(row.feeAmount)}
                  </td>
                  <td className="px-3 py-4 text-right font-mono font-bold text-neutral">
                    {formatWon(row.netAmount)}
                  </td>
                  <td className="max-w-56 px-3 py-4">
                    <AdminChip tone={STATUS_TONE[row.status]} dot>
                      {ADMIN_SETTLEMENT_STATUS_LABEL[row.status]}
                    </AdminChip>
                    {row.flag && (
                      <p className="mt-1 flex items-start gap-1 text-[11px] break-keep text-danger">
                        <AdminIcon name="alert" size={12} className="mt-0.5 shrink-0" />
                        {row.flag}
                      </p>
                    )}
                    <p className="mt-0.5 text-[11px] text-neutral-400">{row.payoutDate}</p>
                  </td>
                  <td className="px-3 py-4 pr-5 text-right">
                    {row.status === "SCHEDULED" || row.status === "FLAGGED" ? (
                      <button
                        type="button"
                        className={cn(adminDangerButtonClass, "h-8 px-3 text-xs")}
                        onClick={() => change(row, "HELD", "지급 보류")}
                      >
                        <AdminIcon name="pause" size={14} />
                        지급 보류
                      </button>
                    ) : row.status === "HELD" ? (
                      <button
                        type="button"
                        className={cn(adminOutlineButtonClass, "h-8 px-3 text-xs")}
                        onClick={() => change(row, "SCHEDULED", "보류 해제")}
                      >
                        <AdminIcon name="unlock" size={14} />
                        보류 해제
                      </button>
                    ) : (
                      <span className="text-xs text-neutral-400">지급 완료</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
