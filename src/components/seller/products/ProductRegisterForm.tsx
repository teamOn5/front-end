"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createProductAction } from "@/app/(seller)/studio/[shopUuid]/products/actions";
import { ImageUploadBox } from "@/components/seller/common/ImageUploadBox";
import {
  StudioNoticeBar,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  combineOptions,
  emptyProductDraft,
  parseAmount,
  PRODUCT_LIMITS,
  priceGap,
  validateProductDraft,
  type ProductDraft,
  type ProductDraftErrors,
  type ProductDraftOption,
} from "@/lib/seller/productRules";
import { useLocalDraft } from "@/lib/seller/useLocalDraft";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SUB_CATEGORIES,
  type ProductSaleStatus,
} from "@/service/product/manage/productManagePort";

import { OptionTagInput } from "./OptionTagInput";
import { ProductImageList } from "./ProductImageList";
import { productMediaOptions, won } from "./productMedia";
import { digitsOnly, FieldError, FieldLabel, ProductSection, WonInput } from "./productFormUi";

type SavedRegister = {
  draft: ProductDraft;
  colors: string[];
  sizes: string[];
  useOptions: boolean;
  savedAt: string;
};

const STATUS_CHOICES: { value: ProductSaleStatus; label: string; dot: string }[] = [
  { value: "ON_SALE", label: "판매중 (ON)", dot: "bg-accent" },
  { value: "HIDDEN", label: "품절 / 비노출", dot: "bg-neutral-300" },
  { value: "PRE_ORDER", label: "예약판매 (Pre-Order)", dot: "bg-sky-500" },
];

/** 디자인 예시 옵션 (색상 3 × 사이즈 3) */
const SAMPLE_COLORS = ["차콜 그레이", "매트 블랙", "에크루"];
const SAMPLE_SIZES = ["01 (S 95)", "02 (M 100)", "03 (L 105)"];
const SAMPLE_STOCK: [string, string][] = [
  ["50", "5"],
  ["80", "10"],
  ["35", "5"],
  ["40", "5"],
  ["65", "10"],
];

function sampleOptions() {
  return combineOptions(SAMPLE_COLORS, SAMPLE_SIZES, [], { stock: "0", safetyStock: "5" }).map(
    (option, index) =>
      SAMPLE_STOCK[index]
        ? { ...option, stock: SAMPLE_STOCK[index][0], safetyStock: SAMPLE_STOCK[index][1] }
        : option
  );
}

const SINGLE_OPTION = (stock = "0"): ProductDraftOption => ({
  key: "single",
  color: "",
  size: "단일 상품",
  extraPrice: "0",
  stock,
  safetyStock: "5",
  enabled: true,
});

function optionState(option: ProductDraftOption) {
  const stock = parseAmount(option.stock);
  const safety = parseAmount(option.safetyStock);
  if (!Number.isFinite(stock) || stock === 0) return "품절";
  if (Number.isFinite(safety) && stock < safety) return "품절임박";
  return "정상";
}

/** 신규 상품 등록 (오너·직원 공통) */
export function ProductRegisterForm({ shopUuid }: { shopUuid: string }) {
  const router = useRouter();
  const listHref = `/studio/${encodeURIComponent(shopUuid)}/products`;
  const local = useLocalDraft<SavedRegister>(`livepick:product-register:${shopUuid}`);
  const [draft, setDraft] = useState<ProductDraft>(() => ({
    ...emptyProductDraft(),
    options: sampleOptions(),
  }));
  const [colors, setColors] = useState(SAMPLE_COLORS);
  const [sizes, setSizes] = useState(SAMPLE_SIZES);
  const [useOptions, setUseOptions] = useState(true);
  const [checked, setChecked] = useState<Set<string>>(
    () => new Set(sampleOptions().map((o) => o.key))
  );
  const [bulkStock, setBulkStock] = useState("");
  const [errors, setErrors] = useState<ProductDraftErrors>({});
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [saving, startSaving] = useTransition();

  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const setOption = (key: string, patch: Partial<ProductDraftOption>) =>
    set(
      "options",
      draft.options.map((option) => (option.key === key ? { ...option, ...patch } : option))
    );

  const rebuild = (nextColors: string[], nextSizes: string[]) => {
    setColors(nextColors);
    setSizes(nextSizes);
    const options = combineOptions(nextColors, nextSizes, draft.options, {
      stock: "0",
      safetyStock: "5",
    });
    set("options", options);
    setChecked(
      (prev) =>
        new Set(
          options
            .filter((o) => prev.has(o.key) || !draft.options.some((d) => d.key === o.key))
            .map((o) => o.key)
        )
    );
  };

  const toggleOptions = (on: boolean) => {
    setUseOptions(on);
    if (on) {
      set("options", combineOptions(colors, sizes, [], { stock: "0", safetyStock: "5" }));
    } else {
      set("options", [SINGLE_OPTION()]);
    }
  };

  const gap = priceGap(draft);
  const totalStock = draft.options.reduce((sum, option) => {
    const stock = parseAmount(option.stock);
    return sum + (Number.isFinite(stock) ? stock : 0);
  }, 0);
  const allChecked = draft.options.length > 0 && draft.options.every((o) => checked.has(o.key));

  const saveLocal = () => {
    const ok = local.save({ draft, colors, sizes, useOptions, savedAt: new Date().toISOString() });
    setNotice(
      ok
        ? {
            tone: "success",
            text: "이 브라우저에 임시 저장했어요. 다음에 이 화면에서 불러올 수 있어요.",
          }
        : { tone: "error", text: "임시 저장을 하지 못했어요. 브라우저 저장 공간을 확인해 주세요." }
    );
  };

  const loadLocal = () => {
    if (!local.saved) return;
    setDraft(local.saved.draft);
    setColors(local.saved.colors);
    setSizes(local.saved.sizes);
    setUseOptions(local.saved.useOptions);
    setNotice({
      tone: "info",
      text: "임시 저장한 내용을 불러왔어요. 이미지는 다시 올려야 할 수 있어요.",
    });
  };

  const submit = () => {
    const found = validateProductDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ tone: "error", text: Object.values(found)[0] ?? "입력값을 확인해 주세요." });
      return;
    }
    startSaving(async () => {
      const result = await createProductAction(shopUuid, draft);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      local.clear();
      router.push(`${listHref}/${encodeURIComponent(result.data.productId)}/edit?created=1`);
    });
  };

  const actions = (
    <>
      <button
        type="button"
        onClick={saveLocal}
        className={cn(studioOutlineButtonClass, "h-10 text-xs")}
      >
        <DashboardIcon name="bookmark" size={14} />
        임시저장
      </button>
      <button
        type="submit"
        form="product-register"
        disabled={saving}
        className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
      >
        <DashboardIcon name="check" size={14} />
        {saving ? "등록 중…" : "상품 등록 완료"}
      </button>
    </>
  );

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <nav aria-label="현재 위치" className="text-[11px] text-neutral-500 sm:text-xs">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href={listHref} className="hover:text-secondary">
                  상품 관리
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="font-semibold text-neutral">
                신규 상품 등록
              </li>
            </ol>
          </nav>
          <h1 className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-2xl font-bold text-neutral sm:text-[28px]">
            신규 상품 등록
            <span className="font-mono text-[10px] font-medium tracking-wider text-neutral-400">
              PRODUCT_REGISTRATION_CONSOLE
            </span>
          </h1>
          <p className="mt-1.5 text-xs text-neutral-500 sm:text-[13px]">
            스토어에 진열할 새로운 상품의 기본 정보, 이미지, 옵션 및 재고를 등록합니다.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </header>

      {local.saved ? (
        <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-4 py-3 text-xs text-neutral-700">
          임시 저장한 상품이 있어요 ({local.saved.draft.productName || "이름 없음"}).
          <span className="flex gap-2">
            <button type="button" onClick={loadLocal} className="font-semibold text-secondary">
              불러오기
            </button>
            <button type="button" onClick={local.clear} className="text-neutral-500">
              지우기
            </button>
          </span>
        </p>
      ) : null}

      <StudioNoticeBar notice={notice} />

      <form
        id="product-register"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex flex-col gap-5 sm:gap-6"
      >
        {/* 01 기본 정보 */}
        <ProductSection
          id="reg-basic"
          number="01"
          title="기본 정보"
          required="*필수"
          aside="CATALOG METADATA"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <FieldLabel htmlFor="reg-category" required>
                카테고리 선택
              </FieldLabel>
              <div className="relative">
                <select
                  id="reg-category"
                  value={draft.category ? `${draft.category}|${draft.subCategory}` : ""}
                  onChange={(event) => {
                    const [category, sub] = event.target.value.split("|");
                    setDraft((prev) => ({
                      ...prev,
                      category: category ?? "",
                      subCategory: sub ?? "",
                    }));
                  }}
                  aria-invalid={Boolean(errors.category) || undefined}
                  aria-describedby="reg-category-help"
                  className={cn(studioInputClass, "appearance-none pr-9")}
                >
                  <option value="">1차 카테고리를 선택하세요</option>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <optgroup key={category.value} label={category.label}>
                      {PRODUCT_SUB_CATEGORIES[category.value].map((sub) => (
                        <option key={sub} value={`${category.value}|${sub}`}>
                          {category.label} &gt; {sub}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <DashboardIcon
                  name="chevronDown"
                  size={15}
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
                />
              </div>
              <p id="reg-category-help" className="mt-1.5 text-[11px] text-neutral-400">
                정확한 카테고리 매핑은 스토어 검색 노출 품질을 결정합니다.
              </p>
              <FieldError id="reg-category-error" message={errors.category} />
            </div>
            <div>
              <FieldLabel
                htmlFor="reg-name"
                required
                hint={`${draft.productName.length} / ${PRODUCT_LIMITS.nameMax}자`}
              >
                상품명
              </FieldLabel>
              <input
                id="reg-name"
                value={draft.productName}
                onChange={(event) => set("productName", event.target.value)}
                maxLength={PRODUCT_LIMITS.nameMax}
                placeholder="아키텍처 울 싱글 블레이저"
                aria-invalid={Boolean(errors.productName) || undefined}
                aria-describedby="reg-name-help"
                className={studioInputClass}
              />
              <p id="reg-name-help" className="mt-1.5 text-[11px] text-neutral-400">
                브랜드 고유 명칭과 실루엣을 명확히 기재해 주세요.
              </p>
              <FieldError id="reg-name-error" message={errors.productName} />
            </div>
          </div>
          <div className="mt-5">
            <FieldLabel
              htmlFor="reg-summary"
              hint={`${draft.summary.length} / ${PRODUCT_LIMITS.summaryMax}자`}
            >
              간략 요약 설명 (Summary)
            </FieldLabel>
            <textarea
              id="reg-summary"
              value={draft.summary}
              onChange={(event) => set("summary", event.target.value)}
              maxLength={PRODUCT_LIMITS.summaryMax}
              rows={3}
              placeholder="구조적인 테일러링과 최고급 버진 울 90% 혼방 원단으로 완성한 미니멀 싱글 재킷입니다."
              className={cn(studioInputClass, "h-auto resize-y py-3 leading-relaxed")}
            />
          </div>
          <fieldset className="mt-5">
            <legend className="mb-2 text-xs font-semibold text-neutral">
              상품 노출 상태<span className="ml-0.5 text-danger">*</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {STATUS_CHOICES.map((choice) => {
                const active = draft.saleStatus === choice.value;
                return (
                  <label
                    key={choice.value}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-secondary/40",
                      active
                        ? "border-primary bg-primary text-white"
                        : "border-line-soft bg-surface text-neutral-700 hover:border-secondary"
                    )}
                  >
                    <input
                      type="radio"
                      name="reg-status"
                      value={choice.value}
                      checked={active}
                      onChange={() => set("saleStatus", choice.value)}
                      className="sr-only"
                    />
                    <span className={cn("size-2 rounded-full", choice.dot)} aria-hidden="true" />
                    {choice.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </ProductSection>

        {/* 02 판매가 및 정가 */}
        <ProductSection
          id="reg-price"
          number="02"
          title="판매가 및 정가 설정"
          required="*필수"
          aside="PRICE & MARGIN"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div>
              <FieldLabel htmlFor="reg-price-input" required hint="표준 권장가격">
                정가 (소비자가)
              </FieldLabel>
              <WonInput
                id="reg-price-input"
                value={draft.price}
                onChange={(value) => set("price", value)}
                invalid={Boolean(errors.price)}
                align="right"
              />
            </div>
            <div>
              <FieldLabel
                htmlFor="reg-sale-input"
                required
                hint={<span className="text-secondary">라이브 할인가</span>}
              >
                판매가 (실결제 기준가)
              </FieldLabel>
              <WonInput
                id="reg-sale-input"
                value={draft.salePrice}
                onChange={(value) => set("salePrice", value)}
                invalid={Boolean(errors.salePrice)}
                align="right"
              />
            </div>
            <p
              aria-live="polite"
              className="flex h-11 items-center gap-2 rounded-lg border border-secondary/30 bg-tertiary/40 px-3 text-xs whitespace-nowrap text-neutral-700"
            >
              실시간 산정:
              <span className="rounded bg-tertiary px-1.5 py-0.5 font-semibold text-secondary">
                ↘{gap.rate}% 할인
              </span>
              차액 <strong className="text-neutral">{won(gap.diff)}</strong> 절감
            </p>
          </div>
          <FieldError id="reg-price-error" message={errors.price ?? errors.salePrice} />
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr]">
            <div>
              <FieldLabel htmlFor="reg-max">1회 최대 구매 수량 (한정/독점 방어)</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  id="reg-max"
                  inputMode="numeric"
                  value={draft.maxPerOrder}
                  onChange={(event) => set("maxPerOrder", digitsOnly(event.target.value))}
                  aria-invalid={Boolean(errors.maxPerOrder) || undefined}
                  className={cn(studioInputClass, "w-24")}
                />
                <span className="text-xs text-neutral-500">개 (주문 건당 제한)</span>
              </div>
              <FieldError id="reg-max-error" message={errors.maxPerOrder} />
            </div>
            <p className="flex items-start gap-2 self-end rounded-lg border border-line-soft bg-page px-3.5 py-3 text-[11px] leading-relaxed text-neutral-500">
              <DashboardIcon name="info" size={14} className="mt-0.5 shrink-0" />
              라이브 커머스 방송 중 &apos;타임 딜&apos; 쿠폰이 추가 적용될 수 있도록 정가-판매가
              갭을 보수적으로 책정하는 것을 권장합니다.
            </p>
          </div>
        </ProductSection>

        {/* 03 이미지 */}
        <ProductSection
          id="reg-images"
          number="03"
          title="이미지 등록"
          required="*필수 규격"
          aside="PRODUCT_IMAGE_STORE"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <FieldLabel required hint="권장: 1:1 또는 3:4 (최대 10MB)">
                대표 썸네일 이미지
              </FieldLabel>
              <ImageUploadBox
                id="reg-thumb"
                value={draft.thumbnail}
                onChange={(value) => set("thumbnail", value)}
                title={
                  <>
                    이미지를 드래그하거나{" "}
                    <span className="font-semibold text-secondary underline">파일 찾기</span>
                  </>
                }
                guide="JPG · PNG · WEBP"
                invalid={Boolean(errors.thumbnail)}
                className="[&>label]:aspect-[3/4] [&>label]:max-h-96"
                {...productMediaOptions(shopUuid, "PRODUCT_THUMBNAIL")}
              />
              <p className="mt-1 text-[11px] text-neutral-400">
                카탈로그 리스트 및 라이브 스트리밍 PiP 팝업에 노출되는 메인 비주얼입니다.
              </p>
              <FieldError id="reg-thumb-error" message={errors.thumbnail} />
            </div>
            <div>
              <FieldLabel hint="가로 860px 이상 권장 (JPG / PNG)">
                상세 설명 이미지 (Content Cut)
              </FieldLabel>
              <ProductImageList
                id="reg-detail"
                images={draft.detailImages}
                onChange={(images) => set("detailImages", images)}
                max={PRODUCT_LIMITS.detailImageMax}
                media={productMediaOptions(shopUuid, "PRODUCT_DETAIL")}
                title="디테일 페이지 컷 업로드 또는 드래그 앤 드롭"
                guide="원단의 조직감, 마감 디테일, 라벨링을 설명하는 룩북 이미지를 추가하세요. 여러 장 추가 시 세로로 자동 스택됩니다."
                invalid={Boolean(errors.detailImages)}
              />
              <p className="text-[11px] text-neutral-400">
                모바일 뷰포트에서 깨짐 없이 선명하게 읽히도록 고해상도 규격을 사용하세요.
              </p>
            </div>
          </div>
        </ProductSection>

        {/* 04 옵션 및 재고 */}
        <ProductSection
          id="reg-options"
          number="04"
          title="옵션 및 재고 설정"
          required="*SKU 매트릭스"
          aside={
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral">
              옵션 사용 여부
              <input
                type="checkbox"
                role="switch"
                checked={useOptions}
                onChange={(event) => toggleOptions(event.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="relative h-6 w-11 rounded-full bg-neutral-200 transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-secondary/40 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
              />
            </label>
          }
        >
          {useOptions ? (
            <>
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-line-soft bg-page/50 p-4 md:grid-cols-2">
                {[
                  {
                    id: "reg-colors",
                    title: "옵션 1 (기본축: 색상)",
                    values: colors,
                    dot: true,
                    setter: (v: string[]) => rebuild(v, sizes),
                    placeholder: "새 색상명 입력 (엔터 또는 추가)",
                  },
                  {
                    id: "reg-sizes",
                    title: "옵션 2 (보조축: 사이즈)",
                    values: sizes,
                    dot: false,
                    setter: (v: string[]) => rebuild(colors, v),
                    placeholder: "새 사이즈 규격 입력",
                  },
                ].map((axis) => (
                  <div key={axis.id}>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <label htmlFor={axis.id} className="font-semibold text-neutral">
                        {axis.title}
                      </label>
                      <span className="text-[10px] text-neutral-400">
                        {axis.values.length}개 값 등록됨
                      </span>
                    </div>
                    <OptionTagInput
                      id={axis.id}
                      values={axis.values}
                      onChange={axis.setter}
                      placeholder={axis.placeholder}
                      dot={axis.dot}
                      addButton
                      stacked
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-xs font-bold text-neutral">
                  SKU 재고 조합 목록
                  <span className="rounded bg-tertiary px-1.5 py-0.5 text-[10px] font-semibold text-secondary">
                    총 {draft.options.length}개 조합
                  </span>
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="reg-bulk-stock" className="sr-only">
                    선택 항목에 넣을 재고 수량
                  </label>
                  <input
                    id="reg-bulk-stock"
                    inputMode="numeric"
                    value={bulkStock}
                    onChange={(event) => setBulkStock(digitsOnly(event.target.value))}
                    placeholder="수량"
                    className="h-9 w-20 rounded-md border border-line-soft px-2 text-right text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!bulkStock) return;
                      set(
                        "options",
                        draft.options.map((option) =>
                          checked.has(option.key) ? { ...option, stock: bulkStock } : option
                        )
                      );
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-[11px] font-medium text-neutral hover:border-secondary"
                  >
                    <DashboardIcon name="edit" size={13} />
                    선택 항목 재고 일괄 입력
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const left = draft.options.filter((option) => !checked.has(option.key));
                      set("options", left);
                      setChecked(new Set());
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-danger/30 bg-white px-3 text-[11px] font-medium text-danger hover:bg-danger/5"
                  >
                    <DashboardIcon name="trash" size={13} />
                    선택 삭제
                  </button>
                </div>
              </div>

              <div className="mt-3 overflow-x-auto rounded-xl border border-line-soft">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="bg-page/70 text-[11px] font-semibold text-neutral-700">
                    <tr>
                      <th scope="col" className="w-10 py-3 pl-4">
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={(event) =>
                            setChecked(
                              event.target.checked
                                ? new Set(draft.options.map((o) => o.key))
                                : new Set()
                            )
                          }
                          aria-label="옵션 모두 고르기"
                          className="size-4 accent-primary"
                        />
                      </th>
                      <th scope="col" className="w-12 px-2 text-center">
                        No.
                      </th>
                      <th scope="col" className="px-3">
                        옵션 조합 (색상 • 사이즈)
                      </th>
                      <th scope="col" className="w-28 px-3 text-right">
                        추가금액
                      </th>
                      <th scope="col" className="w-28 px-3 text-center">
                        재고수량(개)
                      </th>
                      <th scope="col" className="w-32 px-3 text-center">
                        안전재고(품절임박)
                      </th>
                      <th scope="col" className="w-20 px-3 text-center">
                        관리상태
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-soft">
                    {draft.options.map((option, index) => {
                      const state = optionState(option);
                      const label = [option.color, option.size].filter(Boolean);
                      return (
                        <tr key={option.key}>
                          <td className="py-2.5 pl-4">
                            <input
                              type="checkbox"
                              checked={checked.has(option.key)}
                              onChange={(event) =>
                                setChecked((prev) => {
                                  const next = new Set(prev);
                                  if (event.target.checked) next.add(option.key);
                                  else next.delete(option.key);
                                  return next;
                                })
                              }
                              aria-label={`${label.join(" ")} 고르기`}
                              className="size-4 accent-primary"
                            />
                          </td>
                          <td className="px-2 text-center font-mono text-[10px] text-neutral-400">
                            {index + 1}
                          </td>
                          <td className="px-3 font-semibold text-neutral">
                            <span
                              className="mr-1.5 inline-block size-1.5 rounded-full bg-neutral align-middle"
                              aria-hidden="true"
                            />
                            {label[0]}
                            {label[1] ? (
                              <span className="font-normal text-neutral-500"> / {label[1]}</span>
                            ) : null}
                          </td>
                          <td className="px-3 text-right text-neutral-500">
                            <label className="sr-only" htmlFor={`reg-extra-${option.key}`}>
                              {label.join(" ")} 추가금액
                            </label>
                            <input
                              id={`reg-extra-${option.key}`}
                              inputMode="numeric"
                              value={option.extraPrice}
                              onChange={(event) =>
                                setOption(option.key, {
                                  extraPrice: digitsOnly(event.target.value),
                                })
                              }
                              className="h-8 w-20 rounded-md border border-transparent bg-transparent px-1 text-right hover:border-line-soft focus:border-secondary"
                            />
                            원
                          </td>
                          <td className="px-3 text-center">
                            <label className="sr-only" htmlFor={`reg-stock-${option.key}`}>
                              {label.join(" ")} 재고수량
                            </label>
                            <input
                              id={`reg-stock-${option.key}`}
                              inputMode="numeric"
                              value={option.stock}
                              onChange={(event) =>
                                setOption(option.key, { stock: digitsOnly(event.target.value) })
                              }
                              className="h-8 w-20 rounded-md border border-line-soft px-2 text-right font-semibold"
                            />
                          </td>
                          <td className="px-3 text-center">
                            <label className="sr-only" htmlFor={`reg-safety-${option.key}`}>
                              {label.join(" ")} 안전재고
                            </label>
                            <input
                              id={`reg-safety-${option.key}`}
                              inputMode="numeric"
                              value={option.safetyStock}
                              onChange={(event) =>
                                setOption(option.key, {
                                  safetyStock: digitsOnly(event.target.value),
                                })
                              }
                              className="h-8 w-16 rounded-md border border-line-soft px-2 text-right text-neutral-500"
                            />
                          </td>
                          <td className="px-3 text-center">
                            <span
                              className={cn(
                                "rounded px-2 py-1 text-[10px] font-semibold",
                                state === "정상" && "bg-tertiary text-secondary",
                                state === "품절임박" && "bg-amber-50 text-amber-700",
                                state === "품절" && "bg-danger/10 text-danger"
                              )}
                            >
                              {state}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {draft.options.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-neutral-500">
                          색상·사이즈 값을 넣으면 조합이 만들어져요.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line-soft bg-page/50 p-4">
              <label htmlFor="reg-single-stock" className="text-xs font-semibold text-neutral">
                단일 상품 재고수량
              </label>
              <input
                id="reg-single-stock"
                inputMode="numeric"
                value={draft.options[0]?.stock ?? "0"}
                onChange={(event) =>
                  set("options", [SINGLE_OPTION(digitsOnly(event.target.value))])
                }
                className="h-9 w-24 rounded-md border border-line-soft px-2 text-right text-xs font-semibold"
              />
              <span className="text-xs text-neutral-500">개</span>
            </div>
          )}
          <FieldError id="reg-options-error" message={errors.options} />
          <div className="mt-3 flex flex-col justify-between gap-1 text-[11px] text-neutral-400 sm:flex-row">
            <p>
              * 안전재고 이하로 떨어질 경우 라이브 방송 콘솔의 텔레프롬프터에 긴급 재고 알림이
              트리거됩니다.
            </p>
            <p className="text-neutral-700">
              합계 총 가용 재고:{" "}
              <strong className="text-sm text-neutral">
                {totalStock.toLocaleString("ko-KR")}개
              </strong>
            </p>
          </div>
        </ProductSection>
      </form>

      {/* 아래 고정 줄 */}
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-line-soft bg-white/95 backdrop-blur sm:-mx-6 lg:-mx-8">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              href={listHref}
              className="inline-flex items-center gap-1.5 font-medium text-neutral-700 hover:text-secondary"
            >
              <DashboardIcon name="arrowLeft" size={14} />
              취소 (상품 목록으로 이동)
            </Link>
            <span className="hidden items-center gap-1.5 text-secondary sm:flex">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              저장 시 쇼핑몰 메인 및 상세 페이지에 즉시 노출됩니다.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={saveLocal}
              className={cn(studioOutlineButtonClass, "h-10 text-xs")}
            >
              <DashboardIcon name="bookmark" size={14} />
              임시 저장
            </button>
            <button
              type="submit"
              form="product-register"
              disabled={saving}
              className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
            >
              <DashboardIcon name="check" size={14} />
              {saving ? "등록 중…" : "최종 상품 등록"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
