"use client";

import { useState } from "react";

import { studioInputClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { SELLER_SHORTFORM_FIELDS } from "@/service/shortform/seller/sellerShortformPort";
import type { ShortformCategory } from "@/service/shortform/viewer/shortformViewerPort";

/** 연결할 수 있는 상품 (쇼핑몰 상품 또는 라이브에 연결된 상품) */
export type ShortformProductChoice = {
  productId: string;
  productName: string;
  options: { productOptionId: string; name: string }[];
};

/** 직접 업로드 · 수정이 같이 쓰는 입력값 */
export type ShortformInfoDraft = {
  title: string;
  description: string;
  hashtags: string[];
  categoryPath: string[];
  products: { productId: string; productOptionId: string | null }[];
};

export const emptyShortformInfo = (): ShortformInfoDraft => ({
  title: "",
  description: "",
  hashtags: [],
  categoryPath: [],
  products: [],
});

export type ShortformInfoErrors = Partial<Record<keyof ShortformInfoDraft, string>>;

/** 필수 입력 확인 (제목 · 설명 · 카테고리 · 연결 상품). 영상 길이·용량 검사는 하지 않는다 */
export function checkShortformInfo(
  draft: ShortformInfoDraft,
  categories: ShortformCategory[]
): ShortformInfoErrors {
  const errors: ShortformInfoErrors = {};
  if (!draft.title.trim()) errors.title = "제목을 입력해 주세요.";
  if (!draft.description.trim()) errors.description = "설명을 입력해 주세요.";
  // 카테고리 API 가 없으면(빈 목록) 고를 수 없으니 검사하지 않는다
  if (categories.length > 0 && !categoryComplete(draft.categoryPath, categories)) {
    errors.categoryPath = "카테고리를 끝까지 골라 주세요.";
  }
  if (draft.products.length === 0) errors.products = "연결 상품을 1개 이상 골라 주세요.";
  return errors;
}

function categoryComplete(path: string[], tree: ShortformCategory[]): boolean {
  if (path.length === 0) return false;
  let level = tree;
  for (const code of path) {
    const node = level.find((item) => item.code === code);
    if (!node) return false;
    level = node.children ?? [];
  }
  return level.length === 0;
}

/**
 * 숏폼 정보 입력칸: 제목 · 설명 · 해시태그 · 카테고리(대/중/소) · 연결 상품(옵션).
 * 글자 수·개수 표시는 디자인(제목 30 · 설명 100 · 해시태그 5 · 상품 5) 그대로.
 */
export function SellerShortformFields({
  idPrefix,
  value,
  onChange,
  categories,
  choices,
  errors = {},
  productHint = "(내 쇼핑몰 상품 1~5개)",
  lockedHint,
}: {
  idPrefix: string;
  value: ShortformInfoDraft;
  onChange: (patch: Partial<ShortformInfoDraft>) => void;
  categories: ShortformCategory[];
  choices: ShortformProductChoice[];
  errors?: ShortformInfoErrors;
  productHint?: string;
  /** 수정 화면: 제목·설명 외 항목이 아직 수정 API 에 없다는 안내 */
  lockedHint?: string;
}) {
  const [tagInput, setTagInput] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const { titleMax, descriptionMax, hashtagMax, productMax } = SELLER_SHORTFORM_FIELDS;

  const addTag = () => {
    const tag = tagInput.trim().replace(/^#+/, "").replace(/\s+/g, "");
    setTagInput("");
    if (!tag || value.hashtags.includes(tag) || value.hashtags.length >= hashtagMax) return;
    onChange({ hashtags: [...value.hashtags, tag] });
  };

  // 카테고리 단계별 선택지
  const levels: ShortformCategory[][] = [categories];
  value.categoryPath.forEach((code, index) => {
    const node = levels[index]?.find((item) => item.code === code);
    if (node?.children) levels.push(node.children);
  });
  const pickCategory = (depth: number, code: string) =>
    onChange({ categoryPath: [...value.categoryPath.slice(0, depth), ...(code ? [code] : [])] });

  const choiceOf = (productId: string) => choices.find((item) => item.productId === productId);
  const found = choices.filter(
    (item) =>
      !value.products.some((picked) => picked.productId === item.productId) &&
      item.productName.toLowerCase().includes(keyword.trim().toLowerCase())
  );

  return (
    <div className="flex flex-col gap-7">
      {lockedHint ? (
        <p className="rounded-xl bg-surface px-4 py-3 text-xs text-neutral-700">{lockedHint}</p>
      ) : null}

      <Field
        id={`${idPrefix}-title`}
        label="제목"
        required
        counter={`${value.title.length}/${titleMax}`}
        error={errors.title}
      >
        <input
          id={`${idPrefix}-title`}
          value={value.title}
          maxLength={titleMax}
          onChange={(event) => onChange({ title: event.target.value })}
          placeholder="숏폼 제목을 입력하세요"
          aria-invalid={Boolean(errors.title)}
          className={studioInputClass}
        />
      </Field>

      <Field
        id={`${idPrefix}-description`}
        label="설명"
        required
        counter={`${value.description.length}/${descriptionMax}`}
        error={errors.description}
      >
        <textarea
          id={`${idPrefix}-description`}
          value={value.description}
          maxLength={descriptionMax}
          rows={3}
          onChange={(event) => onChange({ description: event.target.value })}
          placeholder="영상 내용을 짧게 소개해 주세요"
          aria-invalid={Boolean(errors.description)}
          className={cn(studioInputClass, "h-auto resize-none py-3")}
        />
      </Field>

      <Field
        id={`${idPrefix}-tags`}
        label="해시태그"
        counter={`${value.hashtags.length}/${hashtagMax}`}
      >
        <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-line-soft bg-white px-2.5 py-1.5 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20">
          {value.hashtags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-md border border-secondary/30 bg-tertiary px-2 py-1 text-xs font-semibold text-secondary"
            >
              #{tag}
              <button
                type="button"
                onClick={() =>
                  onChange({ hashtags: value.hashtags.filter((item) => item !== tag) })
                }
                aria-label={`#${tag} 빼기`}
                className="text-neutral-500 hover:text-neutral"
              >
                <DashboardIcon name="x" size={12} />
              </button>
            </span>
          ))}
          <input
            id={`${idPrefix}-tags`}
            value={tagInput}
            disabled={value.hashtags.length >= hashtagMax}
            onChange={(event) => setTagInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                addTag();
              }
            }}
            placeholder={value.hashtags.length >= hashtagMax ? "" : "입력 후 Enter"}
            className="h-8 min-w-24 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-neutral-400"
          />
        </div>
      </Field>

      <Field id={`${idPrefix}-cat-0`} label="카테고리" required error={errors.categoryPath}>
        <div className="grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((depth) => {
            const options = levels[depth] ?? [];
            return (
              <div key={depth} className="relative">
                <select
                  id={`${idPrefix}-cat-${depth}`}
                  value={value.categoryPath[depth] ?? ""}
                  disabled={options.length === 0}
                  onChange={(event) => pickCategory(depth, event.target.value)}
                  aria-label={["대분류", "중분류", "소분류"][depth]}
                  aria-invalid={Boolean(errors.categoryPath)}
                  className={cn(studioInputClass, "appearance-none pr-9")}
                >
                  <option value="">{["대분류", "중분류", "소분류"][depth]} 선택</option>
                  {options.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <DashboardIcon
                  name="chevronDown"
                  size={16}
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
                />
              </div>
            );
          })}
        </div>
      </Field>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-neutral">
            연결 상품 <span className="text-danger">*</span>{" "}
            <span className="text-xs font-normal text-neutral-500">{productHint}</span>
          </p>
          <button
            type="button"
            onClick={() => setPickerOpen((open) => !open)}
            disabled={value.products.length >= productMax}
            aria-expanded={pickerOpen}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-primary px-3 text-xs font-semibold text-primary hover:bg-tertiary disabled:opacity-40"
          >
            <DashboardIcon name="plus" size={13} />
            상품 추가
          </button>
        </div>

        {pickerOpen ? (
          <div className="rounded-xl border border-line-soft bg-page/60 p-3">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="상품 이름 검색"
              aria-label="연결할 상품 검색"
              className={cn(studioInputClass, "h-10")}
            />
            <ul className="mt-2 max-h-56 overflow-y-auto">
              {found.length === 0 ? (
                <li className="py-6 text-center text-xs text-neutral-500">고를 상품이 없어요.</li>
              ) : null}
              {found.map((item) => (
                <li key={item.productId}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        products: [
                          ...value.products,
                          { productId: item.productId, productOptionId: null },
                        ],
                      });
                      if (value.products.length + 1 >= productMax) setPickerOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-neutral hover:bg-white"
                  >
                    <span className="truncate">{item.productName}</span>
                    <DashboardIcon name="plus" size={14} className="shrink-0 text-secondary" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {value.products.map((picked, index) => {
          const choice = choiceOf(picked.productId);
          return (
            <div
              key={picked.productId}
              className="flex items-center gap-4 rounded-xl border border-line-soft bg-white p-4"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface text-neutral-400">
                <DashboardIcon name="box" size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral">
                  {choice?.productName ?? picked.productId}
                </p>
                <label className="mt-1.5 flex items-center gap-2 text-xs text-neutral-500">
                  옵션
                  <select
                    value={picked.productOptionId ?? ""}
                    onChange={(event) =>
                      onChange({
                        products: value.products.map((item, at) =>
                          at === index
                            ? { ...item, productOptionId: event.target.value || null }
                            : item
                        ),
                      })
                    }
                    className="h-8 rounded-md border border-line-soft bg-white px-2 text-xs text-neutral outline-none focus:border-secondary"
                  >
                    <option value="">옵션 지정 안 함</option>
                    {(choice?.options ?? []).map((option) => (
                      <option key={option.productOptionId} value={option.productOptionId}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChange({ products: value.products.filter((_, at) => at !== index) })
                }
                aria-label={`${choice?.productName ?? "상품"} 빼기`}
                className="grid size-8 place-items-center rounded-full text-neutral-400 hover:bg-page hover:text-neutral"
              >
                <DashboardIcon name="x" size={16} />
              </button>
            </div>
          );
        })}
        {errors.products ? <p className="text-xs text-danger">{errors.products}</p> : null}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  required,
  counter,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  counter?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-neutral">
          {label} {required ? <span className="text-danger">*</span> : null}
        </label>
        {counter ? <span className="text-xs text-neutral-400">{counter}</span> : null}
      </div>
      {children}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
