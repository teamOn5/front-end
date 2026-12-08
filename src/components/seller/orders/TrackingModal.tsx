"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";

import { registerTrackingAction } from "@/app/(seller)/studio/[shopUuid]/orders/actions";
import { studioPrimaryButtonClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { COURIERS, type SellerOrderRow } from "@/service/order/seller/sellerOrderPort";
import { isValidTracking, maskName } from "@/service/order/seller/sellerOrderRules";

import { SellerProductCell, ymdOf, fieldClass } from "./sellerOrderUi";

type Draft = { courier: string; tracking: string };

type Props = {
  shopUuid: string;
  rows: SellerOrderRow[];
  now: number;
  onClose: () => void;
  onDone: (message: string) => void;
};

/** 송장 번호 등록 및 발송 처리 (개별 입력 / CSV 일괄 업로드) */
export function TrackingModal({ shopUuid, rows, now, onClose, onDone }: Props) {
  const [tab, setTab] = useState<"single" | "csv">("single");
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      rows.map((row) => [
        row.orderShopId,
        { courier: row.courierCompany ?? COURIERS[0], tracking: row.trackingNumber ?? "" },
      ])
    )
  );
  const [bulkCourier, setBulkCourier] = useState<string>(COURIERS[0]);
  const [shipDate, setShipDate] = useState(() => ymdOf(now));
  const [notify, setNotify] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const filled = rows.filter((row) => isValidTracking(drafts[row.orderShopId]?.tracking ?? ""));
  const invalid = rows.filter((row) => {
    const value = drafts[row.orderShopId]?.tracking ?? "";
    return value.length > 0 && !isValidTracking(value);
  });

  const update = (id: string, patch: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [id]: { ...current[id], ...patch } }));

  const applyBulk = () =>
    setDrafts((current) =>
      Object.fromEntries(
        Object.entries(current).map(([id, draft]) => [id, { ...draft, courier: bulkCourier }])
      )
    );

  /** 주문번호,택배사,송장번호 */
  const readCsv = async (file: File) => {
    const text = await file.text();
    let matched = 0;
    const next = { ...drafts };
    for (const line of text.split(/\r?\n/)) {
      const [orderNumber, courier, tracking] = line
        .split(",")
        .map((cell) => cell.trim().replace(/^"|"$/g, ""));
      const row = rows.find((entry) => entry.orderNumber === orderNumber);
      if (!row || !tracking) continue;
      next[row.orderShopId] = {
        courier: (COURIERS as readonly string[]).includes(courier)
          ? courier
          : next[row.orderShopId].courier,
        tracking,
      };
      matched += 1;
    }
    setDrafts(next);
    setTab("single");
    setMessage(
      matched > 0
        ? `CSV에서 ${matched}건을 불러왔어요. 확인 후 등록해 주세요.`
        : "CSV에서 선택한 주문과 맞는 행을 찾지 못했어요."
    );
  };

  const submit = () => {
    setMessage(null);
    if (invalid.length > 0) {
      setMessage("송장 번호는 '-' 제외 숫자 10~13자리로 입력해 주세요.");
      return;
    }
    startTransition(async () => {
      const result = await registerTrackingAction(
        shopUuid,
        filled.map((row) => ({
          orderShopId: row.orderShopId,
          courierCompany: drafts[row.orderShopId].courier,
          trackingNumber: drafts[row.orderShopId].tracking,
        }))
      );
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      onDone(
        result.data.failed.length > 0
          ? `${result.data.done}건 등록, ${result.data.failed.length}건은 처리하지 못했어요.`
          : `${result.data.done}건을 배송중으로 처리하고 송장을 등록했어요.`
      );
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-neutral/50 px-3 py-6 sm:px-6 sm:py-10"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tracking-title"
        className="w-full max-w-4xl rounded-2xl bg-white shadow-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line-soft px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
              <DashboardIcon name="truck" size={18} />
            </span>
            <div>
              <h2 id="tracking-title" className="text-lg font-bold text-neutral">
                송장 번호 등록 및 발송 처리
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                선택한 {rows.length}건의 주문에 택배사와 송장 번호를 입력하면 즉시 배송중 상태로
                변경됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="송장 등록 창 닫기"
            className="grid size-9 place-items-center rounded-full text-neutral-500 hover:bg-surface"
          >
            <DashboardIcon name="x" size={18} />
          </button>
        </header>

        <div className="px-6 py-5">
          <div role="tablist" className="inline-flex rounded-lg bg-surface p-1">
            {(
              [
                ["single", "개별 입력"],
                ["csv", "CSV 일괄 업로드"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={cn(
                  "rounded-md px-4 py-1.5 text-xs font-semibold transition-colors",
                  tab === value
                    ? "bg-white text-neutral shadow-sm"
                    : "text-neutral-500 hover:text-neutral"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "csv" ? (
            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line px-4 py-12 text-center hover:border-secondary">
              <DashboardIcon name="upload" size={22} className="text-neutral-500" />
              <span className="text-sm font-semibold text-neutral">CSV 파일을 선택해 주세요</span>
              <span className="text-[11px] text-neutral-500">
                형식: 주문번호, 택배사, 송장번호 (한 줄에 한 건)
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void readCsv(file);
                  event.target.value = "";
                }}
              />
            </label>
          ) : (
            <>
              <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl bg-surface px-4 py-3.5">
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-neutral-700">
                  택배사 일괄 설정
                  <select
                    value={bulkCourier}
                    onChange={(event) => setBulkCourier(event.target.value)}
                    className={cn(fieldClass, "h-9 w-40 text-xs")}
                  >
                    {COURIERS.map((courier) => (
                      <option key={courier}>{courier}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-neutral-700">
                  발송일
                  <input
                    type="date"
                    value={shipDate}
                    onChange={(event) => setShipDate(event.target.value)}
                    className={cn(fieldClass, "h-9 w-40 text-xs")}
                  />
                </label>
                <button
                  type="button"
                  onClick={applyBulk}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-neutral hover:border-secondary hover:text-secondary"
                >
                  <DashboardIcon name="copy" size={13} />
                  일괄 적용
                </button>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-line-soft">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="bg-page text-[11px] text-neutral-500">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">주문 정보</th>
                      <th className="px-4 py-2.5 font-medium">상품</th>
                      <th className="px-4 py-2.5 font-medium">택배사</th>
                      <th className="px-4 py-2.5 font-medium">송장 번호</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      const draft = drafts[row.orderShopId];
                      const bad = draft.tracking.length > 0 && !isValidTracking(draft.tracking);
                      const ok = isValidTracking(draft.tracking);
                      return (
                        <tr
                          key={row.orderShopId}
                          className="border-t border-line-soft align-middle"
                        >
                          <td className="px-4 py-3">
                            <p className="font-mono text-[11px] font-semibold whitespace-nowrap text-neutral">
                              {row.orderNumber}
                            </p>
                            <p className="mt-0.5 text-[11px] text-neutral-500">
                              수령인 {maskName(row.receiverName)}
                            </p>
                          </td>
                          <td className="max-w-[220px] px-4 py-3">
                            <SellerProductCell row={row} />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`${row.orderNumber} 택배사`}
                              value={draft.courier}
                              onChange={(event) =>
                                update(row.orderShopId, { courier: event.target.value })
                              }
                              className={cn(fieldClass, "h-9 w-32 text-xs")}
                            >
                              {COURIERS.map((courier) => (
                                <option key={courier}>{courier}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <div className="relative">
                              <input
                                aria-label={`${row.orderNumber} 송장 번호`}
                                aria-invalid={bad}
                                inputMode="numeric"
                                value={draft.tracking}
                                onChange={(event) =>
                                  update(row.orderShopId, {
                                    tracking: event.target.value.replace(/[^\d-]/g, ""),
                                  })
                                }
                                placeholder="'-' 제외 숫자 입력"
                                className={cn(fieldClass, "h-9 w-48 pr-8 font-mono text-xs")}
                              />
                              {ok ? (
                                <DashboardIcon
                                  name="checkCircle"
                                  size={15}
                                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-secondary"
                                />
                              ) : null}
                            </div>
                            {bad ? (
                              <p className="mt-1 text-[10px] text-danger">
                                숫자 10~13자리로 입력해 주세요
                              </p>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <DashboardIcon name="alert" size={14} />
              발송 처리 전 확인해 주세요
            </p>
            <ul className="mt-1.5 list-disc pl-5 text-[11px] leading-5 text-amber-900/80">
              <li>
                등록 즉시 주문 상태가 &apos;배송중&apos;으로 변경되며 고객이 배송 조회를 할 수
                있습니다.
              </li>
              <li>잘못된 송장 번호는 배송 추적 오류와 고객 문의로 이어질 수 있습니다.</li>
            </ul>
            <label className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold text-neutral">
              <input
                type="checkbox"
                checked={notify}
                onChange={(event) => setNotify(event.target.checked)}
                className="size-4 accent-primary"
              />
              발송 즉시 고객에게 배송 시작 푸시 알림 발송 (권장)
            </label>
          </div>

          {message ? (
            <p
              role="status"
              className="mt-3 rounded-lg bg-surface px-3 py-2 text-xs text-neutral-700"
            >
              {message}
            </p>
          ) : null}
        </div>

        <footer className="flex flex-col gap-3 border-t border-line-soft px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">
            선택 <b className="text-neutral">{rows.length}</b>건 · 입력 완료{" "}
            <b className="text-secondary">{filled.length}</b>건
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg whitespace-nowrap border border-line bg-white px-5 text-sm font-medium text-neutral hover:border-secondary"
            >
              취소/닫기
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={pending || filled.length === 0}
              className={cn(studioPrimaryButtonClass, "whitespace-nowrap")}
            >
              <DashboardIcon name="truck" size={15} />
              {pending ? "처리 중…" : `${filled.length}건 배송중 처리 및 송장 등록 완료`}
            </button>
          </div>
        </footer>
      </div>
    </div>,
    document.body
  );
}
