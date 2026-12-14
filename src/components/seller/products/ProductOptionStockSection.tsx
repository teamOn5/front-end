"use client";

import { useState, useTransition } from "react";

import { updateOptionStockAction } from "@/app/(seller)/studio/[shopUuid]/products/actions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { newOptionKey, parseAmount, type ProductDraftOption } from "@/lib/seller/productRules";
import type { ProductDetail } from "@/service/product/manage/productManagePort";

import { digitsOnly, FieldError, ProductSection } from "./productFormUi";

type ProductOptionStockSectionProps = {
  shopUuid: string;
  productId: string;
  options: ProductDraftOption[];
  onChange: (options: ProductDraftOption[]) => void;
  /** 옵션 재고를 바로 저장했을 때 (서버 최신 상세) */
  onStockSaved: (product: ProductDetail, optionId: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  onMessage: (tone: "success" | "error" | "info", text: string) => void;
  error?: string;
};

type RowState = "LOW" | "NORMAL" | "SOLD_OUT" | "DISABLED";

function rowState(option: ProductDraftOption): RowState {
  if (!option.enabled) return "DISABLED";
  const stock = parseAmount(option.stock);
  const safety = parseAmount(option.safetyStock);
  if (!Number.isFinite(stock) || stock === 0) return "SOLD_OUT";
  if (Number.isFinite(safety) && stock < safety) return "LOW";
  return "NORMAL";
}

const STATE_BADGE: Record<RowState, { label: string; className: string }> = {
  LOW: {
    label: "⚡ 품절 임박 경고",
    className: "border border-amber-300 bg-amber-50 text-amber-700",
  },
  NORMAL: { label: "● 정상 판매중", className: "bg-tertiary text-secondary" },
  SOLD_OUT: { label: "품절 처리됨", className: "bg-danger/10 text-danger" },
  DISABLED: { label: "전량 품절 (비활성)", className: "bg-surface text-neutral-400" },
};

/** SECTION 03 · 옵션 및 실시간 재고 현황 (상품 수정) */
export function ProductOptionStockSection({
  shopUuid,
  productId,
  options,
  onChange,
  onStockSaved,
  onRefresh,
  refreshing,
  onMessage,
  error,
}: ProductOptionStockSectionProps) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newOption, setNewOption] = useState({ color: "", size: "", stock: "0" });
  const [, startSaving] = useTransition();

  const lowRow = options.find((option) => rowState(option) === "LOW");

  const saveStock = (option: ProductDraftOption) => {
    const value = edits[option.key] ?? option.stock;
    const stock = parseAmount(value);
    if (!Number.isFinite(stock)) {
      onMessage("error", "재고는 0 이상 숫자로 입력해 주세요.");
      return;
    }
    // 아직 저장 안 한 새 옵션은 화면 값만 바꾼다 (수정 내용 저장하기 때 같이 저장)
    if (!option.optionId) {
      onChange(
        options.map((item) => (item.key === option.key ? { ...item, stock: String(stock) } : item))
      );
      return;
    }
    const optionId = option.optionId;
    setSavingKey(option.key);
    startSaving(async () => {
      const result = await updateOptionStockAction(shopUuid, productId, optionId, stock);
      setSavingKey(null);
      if (!result.ok) {
        onMessage("error", result.message);
        return;
      }
      setEdits((prev) => {
        const next = { ...prev };
        delete next[option.key];
        return next;
      });
      onStockSaved(result.data, optionId);
      onMessage(
        "success",
        `${[option.color, option.size].filter(Boolean).join(" / ")} 재고를 ${stock}개로 바꿨어요.`
      );
    });
  };

  const addOption = () => {
    const color = newOption.color.trim();
    const size = newOption.size.trim();
    if (!color && !size) {
      onMessage("error", "색상이나 사이즈를 입력해 주세요.");
      return;
    }
    if (options.some((option) => option.color === color && option.size === size)) {
      onMessage("error", "같은 옵션이 이미 있어요.");
      return;
    }
    onChange([
      ...options,
      {
        key: newOptionKey(),
        color,
        size,
        extraPrice: "0",
        stock: digitsOnly(newOption.stock) || "0",
        safetyStock: options[0]?.safetyStock ?? "5",
        enabled: true,
      },
    ]);
    setNewOption({ color: "", size: "", stock: "0" });
    setAdding(false);
  };

  return (
    <ProductSection
      id="edit-options"
      number="SECTION 03"
      variant="edit"
      title="옵션 및 실시간 재고 현황"
      aside={
        <span className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-surface px-2.5 text-[11px] font-medium text-neutral-700 hover:bg-tertiary disabled:opacity-60"
          >
            <DashboardIcon name="sync" size={13} />
            {refreshing ? "불러오는 중…" : "동기화 리프레시"}
          </button>
          <button
            type="button"
            onClick={() => setAdding((open) => !open)}
            aria-expanded={adding}
            aria-controls="edit-option-add"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-secondary/40 bg-tertiary/40 px-2.5 text-[11px] font-semibold text-primary hover:bg-tertiary"
          >
            + 옵션 항목 추가
          </button>
        </span>
      }
    >
      {adding ? (
        <form
          id="edit-option-add"
          onSubmit={(event) => {
            event.preventDefault();
            addOption();
          }}
          className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-line-soft bg-page/60 p-3 sm:grid-cols-[1fr_1fr_6rem_auto]"
        >
          {(
            [
              ["color", "색상", "예: 네이비"],
              ["size", "사이즈", "예: 03 (L 105)"],
              ["stock", "재고", "0"],
            ] as const
          ).map(([key, label, placeholder]) => (
            <label key={key} className="flex flex-col gap-1 text-[11px] text-neutral-500">
              {label}
              <input
                value={newOption[key]}
                inputMode={key === "stock" ? "numeric" : undefined}
                maxLength={20}
                onChange={(event) =>
                  setNewOption((prev) => ({
                    ...prev,
                    [key]: key === "stock" ? digitsOnly(event.target.value) : event.target.value,
                  }))
                }
                placeholder={placeholder}
                className="h-9 rounded-md border border-line-soft bg-white px-2 text-xs text-neutral"
              />
            </label>
          ))}
          <button
            type="submit"
            className="col-span-2 h-9 self-end rounded-md bg-primary px-4 text-xs font-semibold text-white sm:col-span-1"
          >
            추가
          </button>
        </form>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-page/70 text-[11px] font-semibold text-neutral-700">
            <tr>
              <th scope="col" className="w-12 py-3 pl-3">
                No.
              </th>
              <th scope="col" className="px-3">
                색상 및 규격 옵션
              </th>
              <th scope="col" className="w-24 px-3 text-center">
                현재 보유 재고
              </th>
              <th scope="col" className="w-36 px-3 text-center">
                상태 식별
              </th>
              <th scope="col" className="w-40 px-3 text-center">
                재고 변경 / 액션
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {options.map((option, index) => {
              const state = rowState(option);
              const name = [option.color, option.size].filter(Boolean).join(" / ");
              const stock = parseAmount(option.stock);
              const disabled = state === "DISABLED";
              const inputId = `edit-stock-${option.key}`;
              const showInput =
                state !== "SOLD_OUT" || revealed.has(option.key) || !option.optionId;
              return (
                <tr key={option.key} className={cn(disabled && "text-neutral-300")}>
                  <td className="py-3 pl-3 font-mono text-[10px] text-neutral-400">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td
                    className={cn("px-3", disabled ? "line-through" : "font-medium text-neutral")}
                  >
                    <span
                      className={cn(
                        "mr-2 inline-block size-2 rounded-full align-middle",
                        disabled
                          ? "bg-neutral-200"
                          : state === "SOLD_OUT"
                            ? "bg-neutral-300"
                            : "bg-neutral"
                      )}
                      aria-hidden="true"
                    />
                    {name}
                    {!option.optionId ? (
                      <span className="ml-2 rounded bg-tertiary px-1.5 py-0.5 text-[10px] font-semibold text-secondary no-underline">
                        새 옵션
                      </span>
                    ) : null}
                  </td>
                  <td
                    className={cn(
                      "px-3 text-center font-semibold",
                      state === "LOW" && "text-amber-600",
                      state === "SOLD_OUT" && "text-danger",
                      state === "NORMAL" && "text-neutral"
                    )}
                  >
                    {Number.isFinite(stock) ? stock : 0}개{state === "LOW" ? " 남음" : ""}
                  </td>
                  <td className="px-3 text-center">
                    <span
                      className={cn(
                        "inline-block rounded-md px-2 py-1 text-[10px] font-semibold",
                        STATE_BADGE[state].className
                      )}
                    >
                      {STATE_BADGE[state].label}
                    </span>
                  </td>
                  <td className="px-3">
                    {disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          onChange(
                            options.map((item) =>
                              item.key === option.key ? { ...item, enabled: true } : item
                            )
                          )
                        }
                        className="mx-auto block rounded-md bg-surface px-3 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-tertiary"
                      >
                        옵션 복구
                      </button>
                    ) : showInput ? (
                      <div className="flex items-center justify-center gap-2">
                        <label htmlFor={inputId} className="sr-only">
                          {name} 재고
                        </label>
                        <input
                          id={inputId}
                          inputMode="numeric"
                          value={edits[option.key] ?? option.stock}
                          onChange={(event) =>
                            setEdits((prev) => ({
                              ...prev,
                              [option.key]: digitsOnly(event.target.value),
                            }))
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              saveStock(option);
                            }
                          }}
                          className="h-9 w-16 rounded-md border border-line-soft px-2 text-right"
                        />
                        <button
                          type="button"
                          onClick={() => saveStock(option)}
                          disabled={savingKey === option.key}
                          className={cn(
                            "h-9 rounded-md px-3 text-[11px] font-semibold disabled:opacity-60",
                            state === "LOW"
                              ? "bg-primary text-white hover:bg-primary-800"
                              : "bg-surface text-neutral-700 hover:bg-tertiary"
                          )}
                        >
                          {savingKey === option.key ? "…" : "수정"}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealed((prev) => new Set(prev).add(option.key))}
                        className="mx-auto block text-[11px] text-neutral-400 italic hover:text-secondary"
                      >
                        옵션 재입고 예정
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <FieldError id="edit-options-error" message={error} />

      {lowRow ? (
        <p className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-neutral-700">
          <span className="flex gap-2">
            <DashboardIcon name="bell" size={15} className="mt-0.5 shrink-0 text-amber-600" />
            <span>
              <strong className="text-danger">실시간 주문 현황:</strong> 최근 24시간 동안{" "}
              <strong className="text-danger">
                {[lowRow.color, lowRow.size].filter(Boolean).join(" ")}
              </strong>{" "}
              재고가 라이브 방송 및 스토어 주문으로 긴급 소진되었습니다.
            </span>
          </span>
          <span className="shrink-0 text-[11px] text-amber-600">10분 전</span>
        </p>
      ) : null}
    </ProductSection>
  );
}
