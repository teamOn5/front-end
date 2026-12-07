"use client";

import { forwardRef, useId, useState, useTransition } from "react";

import {
  completeProductMediaUploadAction,
  createProductAction,
  requestProductMediaUploadAction,
} from "@/app/(seller)/studio/[shopUuid]/products/actions";
import { ImageUploadBox } from "@/components/seller/common/ImageUploadBox";
import {
  studioCardClass,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type { MediaRule } from "@/lib/media/mediaTypes";
import {
  PRODUCT_LIMITS,
  parseAmount,
  validateProductDraft,
  type ProductDraft,
  type ProductDraftErrors,
  type ProductDraftOption,
} from "@/lib/seller/productRules";
import { useLocalDraft } from "@/lib/seller/useLocalDraft";
import {
  PRODUCT_CATEGORIES,
  type ProductSummary,
  type SellerProduct,
} from "@/service/product/manage/productManagePort";

/** 디자인: JPG, PNG / 최대 10MB */
const THUMBNAIL_RULE: MediaRule = { accept: ["image/jpeg", "image/png"], maxMb: 10 };

type ProductQuickFormProps = {
  shopUuid: string;
  nextSku: string;
  onCreated: (product: SellerProduct, summary: ProductSummary | null) => void;
  onMessage: (tone: "success" | "error" | "info", text: string) => void;
};

let optionSeq = 0;
function newOption(color = "", size = "", stock = ""): ProductDraftOption {
  optionSeq += 1;
  return { key: `option-${optionSeq}`, color, size, stock };
}

function emptyDraft(sku: string): ProductDraft {
  return {
    productName: "",
    category: "",
    sku,
    price: "",
    salePrice: "",
    thumbnail: null,
    options: [newOption()],
  };
}

/** 숫자 입력칸 표시: 69000 → 69,000 */
function formatAmount(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  return digits ? Number(digits).toLocaleString("ko-KR") : "";
}

function Label({
  htmlFor,
  children,
  required,
  side,
  id,
}: {
  htmlFor?: string;
  children: string;
  required?: boolean;
  side?: string;
  id?: string;
}) {
  const text = (
    <>
      {children}
      {required ? (
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      ) : null}
    </>
  );
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-xs font-semibold text-neutral">
          {text}
        </label>
      ) : (
        <p id={id} className="text-xs font-semibold text-neutral">
          {text}
        </p>
      )}
      {side ? <span className="text-[10px] text-neutral-400">{side}</span> : null}
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-[11px] text-danger">
      {message}
    </p>
  );
}

/** 신규 상품 빠른 등록 (썸네일은 공통 미디어 업로드 → thumbnailMediaId) */
export const ProductQuickForm = forwardRef<HTMLElement, ProductQuickFormProps>(
  function ProductQuickForm({ shopUuid, nextSku, onCreated, onMessage }, ref) {
    const uid = useId();
    const [draft, setDraft] = useState<ProductDraft>(() => emptyDraft(nextSku));
    const [errors, setErrors] = useState<ProductDraftErrors>({});
    const [bulkOpen, setBulkOpen] = useState(false);
    const [bulkColors, setBulkColors] = useState("");
    const [bulkSizes, setBulkSizes] = useState("");
    const [pending, startTransition] = useTransition();
    const localDraft = useLocalDraft<ProductDraft>(`livepick:product-draft:${shopUuid}`);

    const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => {
      setDraft((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const setOption = (key: string, field: "color" | "size" | "stock", value: string) => {
      set(
        "options",
        draft.options.map((option) => (option.key === key ? { ...option, [field]: value } : option))
      );
    };

    const addBulkOptions = () => {
      const colors = bulkColors
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const sizes = bulkSizes
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (colors.length === 0 || sizes.length === 0) {
        onMessage("error", "색상과 사이즈를 쉼표(,)로 나눠 하나 이상 입력해 주세요.");
        return;
      }
      const kept = draft.options.filter((option) => option.color.trim() || option.size.trim());
      const exists = new Set(kept.map((option) => `${option.color.trim()}|${option.size.trim()}`));
      const added = colors.flatMap((color) =>
        sizes
          .filter((size) => !exists.has(`${color}|${size}`))
          .map((size) => newOption(color, size, "0"))
      );
      const next = [...kept, ...added].slice(0, PRODUCT_LIMITS.optionMax);
      set("options", next.length > 0 ? next : [newOption()]);
      setBulkColors("");
      setBulkSizes("");
      setBulkOpen(false);
    };

    const saveDraft = () => {
      const ok = localDraft.save(draft);
      onMessage(
        ok ? "success" : "error",
        ok ? "이 브라우저에 임시 저장했어요." : "임시 저장하지 못했어요."
      );
    };

    const loadDraft = () => {
      if (!localDraft.saved) return;
      setDraft({
        ...localDraft.saved,
        options: localDraft.saved.options.map((option) =>
          newOption(option.color, option.size, option.stock)
        ),
      });
      setErrors({});
      onMessage("info", "임시 저장한 내용을 불러왔어요.");
    };

    const submit = () => {
      const found = validateProductDraft(draft);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        onMessage("error", "입력값을 확인해 주세요.");
        return;
      }
      startTransition(async () => {
        const result = await createProductAction(shopUuid, draft);
        if (!result.ok) {
          onMessage("error", result.message);
          return;
        }
        localDraft.clear();
        onCreated(result.data.product, result.data.summary);
        setDraft(emptyDraft(result.data.summary?.nextSku ?? ""));
        setErrors({});
      });
    };

    const price = parseAmount(draft.price);
    const sale = parseAmount(draft.salePrice);
    const discountRate =
      Number.isFinite(price) && Number.isFinite(sale) && sale < price && price > 0
        ? Math.round(((price - sale) / price) * 100)
        : null;
    const totalStock = draft.options.reduce((sum, option) => {
      const stock = parseAmount(option.stock);
      return sum + (Number.isFinite(stock) ? stock : 0);
    }, 0);

    const ids = {
      name: `${uid}-name`,
      category: `${uid}-category`,
      sku: `${uid}-sku`,
      price: `${uid}-price`,
      sale: `${uid}-sale`,
      thumbnail: `${uid}-thumbnail`,
      options: `${uid}-options`,
    };

    return (
      <section
        ref={ref}
        tabIndex={-1}
        aria-labelledby={`${uid}-title`}
        className={cn(
          studioCardClass,
          "scroll-mt-[calc(var(--header-h)+1rem)] p-5 outline-none sm:p-6"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-wide text-primary">QUICK ONBOARDING</p>
            <h2 id={`${uid}-title`} className="mt-1 text-lg text-neutral">
              신규 상품 빠른 등록
            </h2>
          </div>
          <span className="shrink-0 rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-neutral-700">
            Step 1 of 2
          </span>
        </div>

        {localDraft.saved ? (
          <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-page px-3 py-2 text-[11px] text-neutral-500">
            임시 저장한 내용이 있어요.
            <button
              type="button"
              onClick={loadDraft}
              className="font-semibold text-secondary underline"
            >
              불러오기
            </button>
          </p>
        ) : null}

        <form
          className="mt-5 flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div>
            <Label htmlFor={ids.name} required side={`최대 ${PRODUCT_LIMITS.nameMax}자`}>
              상품명
            </Label>
            <input
              id={ids.name}
              value={draft.productName}
              maxLength={PRODUCT_LIMITS.nameMax}
              onChange={(event) => set("productName", event.target.value)}
              placeholder="[단독] 릴렉스드 헤비웨이트 코튼 크루넥"
              aria-invalid={errors.productName ? true : undefined}
              aria-describedby={errors.productName ? `${ids.name}-error` : undefined}
              className={studioInputClass}
            />
            <FieldError id={`${ids.name}-error`} message={errors.productName} />
          </div>

          <div className="grid gap-4 min-[420px]:grid-cols-2">
            <div>
              <Label htmlFor={ids.category} required>
                카테고리
              </Label>
              <div className="relative">
                <select
                  id={ids.category}
                  value={draft.category}
                  onChange={(event) => set("category", event.target.value)}
                  aria-invalid={errors.category ? true : undefined}
                  aria-describedby={errors.category ? `${ids.category}-error` : undefined}
                  className={cn(studioInputClass, "appearance-none pr-9")}
                >
                  <option value="">선택</option>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <DashboardIcon
                  name="chevronDown"
                  size={16}
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
                />
              </div>
              <FieldError id={`${ids.category}-error`} message={errors.category} />
            </div>
            <div>
              <Label htmlFor={ids.sku}>자체 관리코드 (SKU)</Label>
              <input
                id={ids.sku}
                value={draft.sku}
                maxLength={PRODUCT_LIMITS.skuMax}
                onChange={(event) => set("sku", event.target.value.toUpperCase())}
                aria-invalid={errors.sku ? true : undefined}
                aria-describedby={errors.sku ? `${ids.sku}-error` : undefined}
                className={cn(studioInputClass, "bg-page font-mono text-[13px]")}
              />
              <FieldError id={`${ids.sku}-error`} message={errors.sku} />
            </div>
          </div>

          <div className="grid gap-4 min-[420px]:grid-cols-2">
            <div>
              <Label htmlFor={ids.price} required>
                정상 판매가 (KRW)
              </Label>
              <div className="relative">
                <input
                  id={ids.price}
                  inputMode="numeric"
                  value={draft.price}
                  onChange={(event) => set("price", formatAmount(event.target.value))}
                  placeholder="69,000"
                  aria-invalid={errors.price ? true : undefined}
                  aria-describedby={errors.price ? `${ids.price}-error` : undefined}
                  className={cn(studioInputClass, "pr-9")}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-neutral-400">
                  원
                </span>
              </div>
              <FieldError id={`${ids.price}-error`} message={errors.price} />
            </div>
            <div>
              <Label htmlFor={ids.sale} side={discountRate ? `${discountRate}% 할인` : undefined}>
                할인가 / 프로모션가
              </Label>
              <div className="relative">
                <input
                  id={ids.sale}
                  inputMode="numeric"
                  value={draft.salePrice}
                  onChange={(event) => set("salePrice", formatAmount(event.target.value))}
                  placeholder="58,600"
                  aria-invalid={errors.salePrice ? true : undefined}
                  aria-describedby={errors.salePrice ? `${ids.sale}-error` : undefined}
                  className={cn(studioInputClass, "pr-9 text-secondary")}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-neutral-400">
                  원
                </span>
              </div>
              <FieldError id={`${ids.sale}-error`} message={errors.salePrice} />
            </div>
          </div>

          <div>
            <Label id={`${ids.thumbnail}-label`} required side="JPG, PNG / 최대 10MB">
              대표 썸네일 (1000 × 1000 권장)
            </Label>
            <ImageUploadBox
              id={ids.thumbnail}
              value={draft.thumbnail}
              onChange={(value) => set("thumbnail", value)}
              purpose="PRODUCT_THUMBNAIL"
              rule={THUMBNAIL_RULE}
              requestUploadUrl={(request) => requestProductMediaUploadAction(shopUuid, request)}
              completeUpload={(uploadId) => completeProductMediaUploadAction(shopUuid, uploadId)}
              title={
                <>
                  이미지를 드래그하거나{" "}
                  <span className="font-semibold text-primary underline">파일 찾기</span>
                </>
              }
              guide="고해상도 누끼 또는 갤러리 컷 권장"
              invalid={Boolean(errors.thumbnail)}
              describedBy={errors.thumbnail ? `${ids.thumbnail}-error` : undefined}
            />
            <FieldError id={`${ids.thumbnail}-error`} message={errors.thumbnail} />
          </div>

          <div role="group" aria-labelledby={`${ids.options}-label`}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p id={`${ids.options}-label`} className="text-xs font-semibold text-neutral">
                옵션 및 재고 매트릭스
              </p>
              <button
                type="button"
                onClick={() => setBulkOpen((open) => !open)}
                aria-expanded={bulkOpen}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-secondary"
              >
                <DashboardIcon name="plus" size={14} />
                옵션값 일괄 추가
              </button>
            </div>

            {bulkOpen ? (
              <div className="mb-2 grid gap-2 rounded-xl border border-line-soft bg-page p-3 min-[420px]:grid-cols-[1fr_1fr_auto]">
                <input
                  value={bulkColors}
                  onChange={(event) => setBulkColors(event.target.value)}
                  placeholder="색상 (예: 화이트, 블랙)"
                  aria-label="일괄 추가할 색상, 쉼표로 구분"
                  className={cn(studioInputClass, "h-9 text-xs")}
                />
                <input
                  value={bulkSizes}
                  onChange={(event) => setBulkSizes(event.target.value)}
                  placeholder="사이즈 (예: M(01), L(02))"
                  aria-label="일괄 추가할 사이즈, 쉼표로 구분"
                  className={cn(studioInputClass, "h-9 text-xs")}
                />
                <button
                  type="button"
                  onClick={addBulkOptions}
                  className={cn(studioPrimaryButtonClass, "h-9 px-3 text-xs")}
                >
                  추가
                </button>
              </div>
            ) : null}

            <div
              className={cn(
                "rounded-xl border bg-page/60 p-2.5",
                errors.options ? "border-danger/60" : "border-line-soft"
              )}
            >
              <div className="grid grid-cols-[1fr_1fr_4.5rem_1.75rem] gap-2 px-1 pb-2 text-[10px] font-medium text-neutral-500">
                <span>색상</span>
                <span>사이즈</span>
                <span>초기재고수량</span>
                <span className="text-center">삭제</span>
              </div>
              <ul className="flex flex-col gap-2">
                {draft.options.map((option, index) => (
                  <li
                    key={option.key}
                    className="grid grid-cols-[1fr_1fr_4.5rem_1.75rem] items-center gap-2"
                  >
                    <input
                      value={option.color}
                      onChange={(event) => setOption(option.key, "color", event.target.value)}
                      placeholder="화이트"
                      aria-label={`${index + 1}번 옵션 색상`}
                      className={cn(studioInputClass, "h-9 px-2.5 text-xs")}
                    />
                    <input
                      value={option.size}
                      onChange={(event) => setOption(option.key, "size", event.target.value)}
                      placeholder="M(01)"
                      aria-label={`${index + 1}번 옵션 사이즈`}
                      className={cn(studioInputClass, "h-9 px-2.5 text-xs")}
                    />
                    <input
                      value={option.stock}
                      inputMode="numeric"
                      onChange={(event) =>
                        setOption(
                          option.key,
                          "stock",
                          event.target.value.replace(/\D/g, "").slice(0, 5)
                        )
                      }
                      placeholder="0"
                      aria-label={`${index + 1}번 옵션 초기 재고`}
                      className={cn(studioInputClass, "h-9 px-2.5 text-xs")}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        set(
                          "options",
                          draft.options.length > 1
                            ? draft.options.filter((item) => item.key !== option.key)
                            : [newOption()]
                        )
                      }
                      aria-label={`${index + 1}번 옵션 삭제`}
                      className="grid size-7 place-items-center rounded-md text-neutral-400 hover:bg-danger/10 hover:text-danger"
                    >
                      <DashboardIcon name="x" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-neutral-500">
                <button
                  type="button"
                  onClick={() => {
                    if (draft.options.length < PRODUCT_LIMITS.optionMax) {
                      set("options", [...draft.options, newOption()]);
                    }
                  }}
                  className="inline-flex items-center gap-1 font-medium hover:text-secondary"
                >
                  <DashboardIcon name="plus" size={12} />행 추가
                </button>
                <span>
                  총 재고 <b className="text-neutral">{totalStock.toLocaleString("ko-KR")}</b>개
                </span>
              </div>
            </div>
            <FieldError id={`${ids.options}-error`} message={errors.options} />
          </div>

          <div className="mt-2 grid grid-cols-[minmax(0,2fr)_minmax(0,4fr)] gap-3">
            <button
              type="button"
              onClick={saveDraft}
              className={studioOutlineButtonClass}
              disabled={pending}
            >
              임시 저장
            </button>
            <button type="submit" className={studioPrimaryButtonClass} disabled={pending}>
              <DashboardIcon name="checkCircle" size={16} />
              {pending ? "등록 중…" : "즉시 등록 및 판매시작"}
            </button>
          </div>
        </form>
      </section>
    );
  }
);
