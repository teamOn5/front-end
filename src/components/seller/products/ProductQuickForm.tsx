"use client";

import { useState, useTransition, type Ref } from "react";

import { createProductAction } from "@/app/(seller)/studio/[shopUuid]/products/actions";
import { ImageUploadBox } from "@/components/seller/common/ImageUploadBox";
import {
  studioCardClass,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  combineOptions,
  emptyProductDraft,
  formatAmountInput,
  validateProductDraft,
  type ProductDraft,
  type ProductDraftErrors,
  type ProductDraftOption,
} from "@/lib/seller/productRules";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SUB_CATEGORIES,
  type ProductCategory,
  type ProductDetail,
} from "@/service/product/manage/productManagePort";

import { OptionTagInput } from "./OptionTagInput";
import { productMediaOptions } from "./productMedia";

type ProductQuickFormProps = {
  ref?: Ref<HTMLElement>;
  shopUuid: string;
  onMessage: (tone: "success" | "error" | "info", text: string) => void;
  onCreated: (product: ProductDetail) => void;
};

/** 디자인 예시 값 (색상 2 × 사이즈 2 = 4개 조합) */
const SAMPLE_COLORS = ["차콜", "오트밀"];
const SAMPLE_SIZES = ["01 (M)", "02 (L)"];
const SAMPLE_STOCKS = ["30", "30", "25", "25"];

function sampleOptions(): ProductDraftOption[] {
  return combineOptions(SAMPLE_COLORS, SAMPLE_SIZES, [], { stock: "0", safetyStock: "10" }).map(
    (option, index) => ({ ...option, stock: SAMPLE_STOCKS[index] ?? "0" })
  );
}

function firstDraft(): ProductDraft {
  return { ...emptyProductDraft("OUTER"), safetyStock: "10", options: sampleOptions() };
}

const labelClass = "mb-1.5 block text-xs font-semibold text-neutral";

/** 신규 상품 빠른 등록 & 옵션 매트릭스 생성 (목록 아래) */
export function ProductQuickForm({ ref, shopUuid, onMessage, onCreated }: ProductQuickFormProps) {
  const [draft, setDraft] = useState<ProductDraft>(firstDraft);
  const [colors, setColors] = useState(SAMPLE_COLORS);
  const [sizes, setSizes] = useState(SAMPLE_SIZES);
  const [errors, setErrors] = useState<ProductDraftErrors>({});
  const [saving, startSaving] = useTransition();

  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const rebuild = (nextColors: string[], nextSizes: string[]) => {
    setColors(nextColors);
    setSizes(nextSizes);
    setDraft((prev) => ({
      ...prev,
      options: combineOptions(nextColors, nextSizes, prev.options, {
        stock: "0",
        safetyStock: prev.safetyStock || "0",
      }),
    }));
  };

  const reset = () => {
    setDraft({ ...emptyProductDraft("OUTER"), safetyStock: "10" });
    setColors([]);
    setSizes([]);
    setErrors({});
  };

  const spreadFirstStock = () => {
    const first = draft.options[0]?.stock ?? "0";
    set(
      "options",
      draft.options.map((option) => ({ ...option, stock: first }))
    );
    onMessage("info", `모든 조합의 초기 입고 수량을 ${first}개로 맞췄어요.`);
  };

  const submit = () => {
    const prepared: ProductDraft = {
      ...draft,
      options: draft.options.map((option) => ({ ...option, safetyStock: draft.safetyStock })),
    };
    const found = validateProductDraft(prepared);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      onMessage("error", Object.values(found)[0] ?? "입력값을 확인해 주세요.");
      return;
    }
    startSaving(async () => {
      const result = await createProductAction(shopUuid, prepared);
      if (!result.ok) {
        onMessage("error", result.message);
        return;
      }
      reset();
      onCreated(result.data);
    });
  };

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="quick-form-title"
      className={cn(studioCardClass, "scroll-mt-24 p-5 outline-none sm:p-6")}
    >
      <header className="flex flex-col gap-2 border-b border-line-soft pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="flex items-center gap-1.5 text-xs text-neutral-500">
            <span className="size-1.5 rounded-full bg-neutral" aria-hidden="true" />
            신규 카탈로그 확장
          </span>
          <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
          <h2 id="quick-form-title" className="text-base font-bold text-neutral sm:text-lg">
            신규 상품 빠른 등록 & 옵션 매트릭스 생성
          </h2>
        </div>
        <p className="text-[11px] text-neutral-400">
          * 옵션 매트릭스 조합 시 실시간 SKU 바코드 코드가 자동 부여됩니다.
        </p>
      </header>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
      >
        {/* 왼쪽: 기본 정보 */}
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="quick-name" className={labelClass}>
              상품명
            </label>
            <input
              id="quick-name"
              value={draft.productName}
              onChange={(event) => set("productName", event.target.value)}
              placeholder="예: 미니멀 스트럭처드 블레이저"
              maxLength={50}
              aria-invalid={Boolean(errors.productName) || undefined}
              className={studioInputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
            <div>
              <label htmlFor="quick-category" className={labelClass}>
                카테고리
              </label>
              <div className="relative">
                <select
                  id="quick-category"
                  value={draft.category}
                  onChange={(event) => {
                    const category = event.target.value as ProductCategory;
                    setDraft((prev) => ({
                      ...prev,
                      category,
                      subCategory: PRODUCT_SUB_CATEGORIES[category]?.[0] ?? "",
                    }));
                  }}
                  aria-invalid={Boolean(errors.category) || undefined}
                  className={cn(studioInputClass, "appearance-none pr-9")}
                >
                  {PRODUCT_CATEGORIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <DashboardIcon
                  name="chevronDown"
                  size={15}
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
                />
              </div>
            </div>
            <div>
              <label htmlFor="quick-safety" className={labelClass}>
                안전재고 임계치(기본)
              </label>
              <div className="relative">
                <input
                  id="quick-safety"
                  inputMode="numeric"
                  value={draft.safetyStock}
                  onChange={(event) => set("safetyStock", event.target.value.replace(/[^\d]/g, ""))}
                  aria-invalid={Boolean(errors.safetyStock) || undefined}
                  className={cn(studioInputClass, "pr-12")}
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-neutral-400">
                  pcs
                </span>
              </div>
            </div>
            <AmountInput
              id="quick-price"
              label="정상 소비자 가격 (KRW)"
              value={draft.price}
              invalid={Boolean(errors.price)}
              onChange={(value) => set("price", value)}
            />
            <AmountInput
              id="quick-sale"
              label="라이브/할인 판매가 (KRW)"
              value={draft.salePrice}
              invalid={Boolean(errors.salePrice)}
              onChange={(value) => set("salePrice", value)}
            />
          </div>
          <div>
            <p id="quick-thumb-label" className={labelClass}>
              대표 이미지 등록
            </p>
            <ImageUploadBox
              id="quick-thumb"
              value={draft.thumbnail}
              onChange={(value) => set("thumbnail", value)}
              title={
                <span className="flex items-center gap-3 text-left">
                  <span className="font-semibold text-neutral">
                    정방형 고해상도 룩북 이미지 업로드
                  </span>
                </span>
              }
              guide="권장: 1200 × 1200px 이상, 최대 10MB"
              invalid={Boolean(errors.thumbnail)}
              describedBy="quick-thumb-label"
              {...productMediaOptions(shopUuid, "PRODUCT_THUMBNAIL")}
            />
          </div>
        </div>

        {/* 오른쪽: 옵션 매트릭스 */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line-soft bg-page/50 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-neutral">옵션 속성 설정</h3>
            <button
              type="button"
              onClick={() =>
                onMessage(
                  "info",
                  "빠른 등록은 색상·사이즈 2단계 옵션까지 만들 수 있어요. 더 필요하면 신규 상품 등록 화면을 이용해 주세요."
                )
              }
              className="text-xs font-semibold text-neutral hover:text-secondary"
            >
              + 옵션 타입 추가
            </button>
          </div>
          {[
            {
              id: "quick-colors",
              title: "1차: 색상",
              sub: "(Color)",
              values: colors,
              setter: (next: string[]) => rebuild(next, sizes),
            },
            {
              id: "quick-sizes",
              title: "2차: 사이즈",
              sub: "(Size)",
              values: sizes,
              setter: (next: string[]) => rebuild(colors, next),
            },
          ].map((row) => (
            <div
              key={row.id}
              className="flex flex-col gap-2 rounded-xl border border-line-soft bg-white p-3 sm:flex-row sm:items-center sm:gap-4"
            >
              <label htmlFor={row.id} className="w-20 shrink-0 text-xs font-semibold text-neutral">
                {row.title}
                <span className="block text-[10px] font-normal text-neutral-400">{row.sub}</span>
              </label>
              <OptionTagInput
                id={row.id}
                values={row.values}
                onChange={row.setter}
                placeholder="+ 태그 입력 후 Enter"
                className="flex-1"
              />
            </div>
          ))}

          <div className="flex items-center justify-between gap-2 pt-1">
            <h3 className="text-xs font-bold text-neutral">
              생성된 옵션 조합 ({draft.options.length}건)
            </h3>
            <button
              type="button"
              onClick={spreadFirstStock}
              disabled={draft.options.length === 0}
              className="text-[11px] text-secondary underline underline-offset-2 disabled:opacity-40"
            >
              일괄 초기 재고 수량 배분 가능
            </button>
          </div>
          {draft.options.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-white px-4 py-6 text-center text-xs text-neutral-500">
              색상이나 사이즈를 넣으면 조합이 만들어져요.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {draft.options.map((option, index) => {
                const inputId = `quick-stock-${option.key}`;
                const name = [option.color, option.size].filter(Boolean).join(" / ");
                return (
                  <li
                    key={option.key}
                    className="flex items-center gap-3 rounded-xl border border-line-soft bg-white px-3 py-2.5"
                  >
                    <span
                      className="size-1.5 shrink-0 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-neutral">
                      {name}
                      <span className="ml-2 font-mono text-[10px] font-normal text-neutral-400">
                        SKU-GEN-{String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <label htmlFor={inputId} className="shrink-0 text-[11px] text-neutral-400">
                      초기 입고:
                    </label>
                    <input
                      id={inputId}
                      inputMode="numeric"
                      value={option.stock}
                      onChange={(event) =>
                        set(
                          "options",
                          draft.options.map((item) =>
                            item.key === option.key
                              ? { ...item, stock: event.target.value.replace(/[^\d]/g, "") }
                              : item
                          )
                        )
                      }
                      className="h-9 w-16 rounded-md border border-line-soft px-2 text-center text-xs sm:w-20"
                    />
                    <span className="shrink-0 text-[11px] text-neutral-400">pcs</span>
                  </li>
                );
              })}
            </ul>
          )}
          {errors.options ? (
            <p className="text-xs text-danger" role="alert">
              {errors.options}
            </p>
          ) : null}

          <div className="mt-2 flex flex-col-reverse gap-2 border-t border-line-soft pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={reset} className={studioOutlineButtonClass}>
              입력 초기화
            </button>
            <button type="submit" disabled={saving} className={studioPrimaryButtonClass}>
              <DashboardIcon name="check" size={16} />
              {saving ? "등록 중…" : "상품 및 옵션 카탈로그 등록 완료"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

type AmountInputProps = {
  id: string;
  label: string;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
};

function AmountInput({ id, label, value, invalid, onChange }: AmountInputProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs text-neutral-400">
          ₩
        </span>
        <input
          id={id}
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(formatAmountInput(event.target.value))}
          placeholder="0"
          aria-invalid={invalid || undefined}
          className={cn(studioInputClass, "pl-8")}
        />
      </div>
    </div>
  );
}
