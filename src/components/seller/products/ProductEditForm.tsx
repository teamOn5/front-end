"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  bulkSaleStatusAction,
  deleteProductAction,
  getProductAction,
  updateProductAction,
} from "@/app/(seller)/studio/[shopUuid]/products/actions";
import {
  StudioNoticeBar,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { cn } from "@/lib/cn";
import {
  draftFromProduct,
  PRODUCT_LIMITS,
  priceGap,
  validateProductDraft,
  type ProductDraft,
  type ProductDraftErrors,
} from "@/lib/seller/productRules";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SUB_CATEGORIES,
  type ProductDetail,
  type ProductSaleStatus,
} from "@/service/product/manage/productManagePort";
import type { ShopRole } from "@/service/shop/shopPort";

import { FieldError, FieldLabel, ProductSection, WonInput } from "./productFormUi";
import { ProductEditSidebar, type ProductShippingInfo } from "./ProductEditSidebar";
import { ProductHtmlEditor } from "./ProductHtmlEditor";
import { productMediaOptions, won } from "./productMedia";
import { ProductOptionStockSection } from "./ProductOptionStockSection";

type ProductEditFormProps = {
  shopUuid: string;
  role: ShopRole;
  product: ProductDetail;
  shipping: ProductShippingInfo;
  /** 등록 화면에서 막 넘어왔는지 */
  created: boolean;
};

const STATUS_CHOICES: { value: ProductSaleStatus; label: string }[] = [
  { value: "ON_SALE", label: "판매중 (ON)" },
  { value: "SOLD_OUT", label: "일시품절" },
  { value: "HIDDEN", label: "비노출" },
];

/** 바뀐 항목 이름 (아래 고정 줄 "미저장 변경사항 N건") */
const FIELD_NAMES: Partial<Record<keyof ProductDraft, string>> = {
  productName: "상품명",
  category: "카테고리",
  subCategory: "세부 카테고리",
  summary: "간략 설명",
  saleStatus: "판매 상태",
  price: "정가",
  salePrice: "판매가",
  thumbnail: "대표 썸네일",
  detailImages: "상세 컷",
  detailHtml: "상세 설명",
  options: "옵션",
};

function changedFields(draft: ProductDraft, base: ProductDraft) {
  return (Object.keys(FIELD_NAMES) as (keyof ProductDraft)[]).filter(
    (key) => JSON.stringify(draft[key]) !== JSON.stringify(base[key])
  );
}

function formatDate(value: string) {
  return kstDateTime(value);
}

/** 상품 정보 수정 (오너·직원 공통) */
export function ProductEditForm({
  shopUuid,
  role,
  product: initialProduct,
  shipping,
  created,
}: ProductEditFormProps) {
  const router = useRouter();
  const listHref = `/studio/${encodeURIComponent(shopUuid)}/products`;
  const [product, setProduct] = useState(initialProduct);
  const [base, setBase] = useState(() => draftFromProduct(initialProduct));
  const [draft, setDraft] = useState(() => draftFromProduct(initialProduct));
  const [editorKey, setEditorKey] = useState(0);
  const [errors, setErrors] = useState<ProductDraftErrors>({});
  const [notice, setNotice] = useState<StudioNotice>(
    created
      ? {
          tone: "success",
          text: "상품을 등록했어요. 상세 설명(HTML)과 이미지를 이어서 다듬어 보세요.",
        }
      : null
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, startSaving] = useTransition();
  const [refreshing, startRefreshing] = useTransition();
  const [working, startWorking] = useTransition();

  const message = (tone: "success" | "error" | "info", text: string) => setNotice({ tone, text });
  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const changed = changedFields(draft, base);
  const gap = priceGap(draft);

  const applyServer = (next: ProductDetail, keepHtml: string | null) => {
    setProduct(next);
    const fresh = draftFromProduct(next);
    // 편집기는 화면 HTML 을 그대로 두고(내 컴퓨터 미리보기 이미지 포함), 기준값만 맞춘다
    if (keepHtml !== null) fresh.detailHtml = keepHtml;
    setBase(fresh);
    setDraft(fresh);
  };

  const save = () => {
    const found = validateProductDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      message("error", Object.values(found)[0] ?? "입력값을 확인해 주세요.");
      return;
    }
    startSaving(async () => {
      const result = await updateProductAction(shopUuid, product.productId, draft);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      applyServer(result.data, draft.detailHtml);
      message("success", "수정 내용을 저장했어요. 쇼핑몰 상세 페이지에 바로 반영돼요.");
    });
  };

  const cancel = () => {
    setDraft(base);
    setErrors({});
    setEditorKey((key) => key + 1);
    message("info", "저장하지 않은 변경 사항을 되돌렸어요.");
  };

  const refresh = () => {
    startRefreshing(async () => {
      const result = await getProductAction(shopUuid, product.productId);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      // 재고만 최신으로 (다른 입력 중인 값은 그대로)
      const fresh = draftFromProduct(result.data);
      setProduct(result.data);
      setBase((prev) => ({ ...prev, options: fresh.options }));
      setDraft((prev) => ({ ...prev, options: fresh.options }));
      message("success", "옵션 재고를 최신 값으로 불러왔어요.");
    });
  };

  const hide = () => {
    startWorking(async () => {
      const result = await bulkSaleStatusAction(shopUuid, [product.productId], "HIDDEN");
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setBase((prev) => ({ ...prev, saleStatus: "HIDDEN" }));
      setDraft((prev) => ({ ...prev, saleStatus: "HIDDEN" }));
      message("success", "상품을 비공개 보관으로 바꿨어요. 스토어와 검색에서 바로 숨겨져요.");
    });
  };

  const remove = () => {
    startWorking(async () => {
      const result = await deleteProductAction(shopUuid, product.productId);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      router.push(listHref);
    });
  };

  const categoryValue = draft.category ? `${draft.category}|${draft.subCategory}` : "";
  const previewHref = `/products/${encodeURIComponent(product.productId)}`;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <header className="flex flex-col gap-4 border-b border-line-soft pb-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <nav aria-label="현재 위치" className="text-[11px] text-neutral-500 sm:text-xs">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href={listHref} className="hover:text-secondary">
                    상품 관리
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li>상품 상세 및 수정</li>
                <li aria-hidden="true">›</li>
                <li aria-current="page" className="font-mono font-semibold text-neutral">
                  #{product.productCode}
                </li>
              </ol>
            </nav>
            <h1 className="mt-2 flex flex-wrap items-center gap-3 text-2xl font-bold text-neutral sm:text-[28px]">
              상품 정보 수정
              <span className="rounded-md bg-surface px-2 py-1 font-mono text-[10px] font-semibold tracking-wide text-neutral-500">
                STANDARD EDITION
              </span>
            </h1>
          </div>
          <p className="text-[11px] text-neutral-500">
            상품 고유 코드:{" "}
            <strong className="font-mono text-neutral">{product.productCode}</strong> • 등록일:{" "}
            {formatDate(product.createdAt).slice(0, 10)} • 최근 수정:{" "}
            {formatDate(product.updatedAt)} ({product.updatedBy})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={previewHref}
            target="_blank"
            rel="noreferrer"
            className={cn(studioOutlineButtonClass, "h-10 text-xs")}
          >
            상품 페이지 미리보기
            <DashboardIcon name="externalLink" size={13} />
          </a>
          <a
            href="#edit-danger"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-danger/30 bg-white px-3.5 text-xs font-medium text-danger hover:bg-danger/5"
          >
            <DashboardIcon name="trash" size={13} />
            삭제
          </a>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
          >
            <DashboardIcon name="upload" size={14} />
            {saving ? "저장 중…" : "수정사항 저장"}
          </button>
        </div>
      </header>

      <StudioNoticeBar notice={notice} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] sm:gap-6">
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          {/* SECTION 01 */}
          <ProductSection
            id="edit-basic"
            number="SECTION 01"
            variant="edit"
            title="기본 정보"
            aside={<span className="text-danger">* 필수 입력 항목</span>}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <FieldLabel htmlFor="edit-category" required>
                  상품 카테고리
                </FieldLabel>
                <div className="relative">
                  <select
                    id="edit-category"
                    value={categoryValue}
                    onChange={(event) => {
                      const [category, sub] = event.target.value.split("|");
                      setDraft((prev) => ({
                        ...prev,
                        category: category ?? "",
                        subCategory: sub ?? "",
                      }));
                    }}
                    aria-invalid={Boolean(errors.category) || undefined}
                    className={cn(studioInputClass, "appearance-none pr-9 text-xs")}
                  >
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
              </div>
              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold text-neutral">
                  판매 전시 상태<span className="ml-0.5 text-danger">*</span>
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {STATUS_CHOICES.map((choice) => {
                    const active = draft.saleStatus === choice.value;
                    return (
                      <label
                        key={choice.value}
                        className={cn(
                          "flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[11px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-secondary/40",
                          active
                            ? "border-secondary bg-tertiary/50 text-primary"
                            : "border-line-soft text-neutral-700 hover:border-secondary"
                        )}
                      >
                        <input
                          type="radio"
                          name="edit-status"
                          value={choice.value}
                          checked={active}
                          onChange={() => set("saleStatus", choice.value)}
                          className="size-4 accent-primary"
                        />
                        {choice.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
            <div className="mt-5">
              <FieldLabel
                htmlFor="edit-name"
                required
                hint={`${draft.productName.length} / ${PRODUCT_LIMITS.nameMax}자`}
              >
                상품명 (국문)
              </FieldLabel>
              <input
                id="edit-name"
                value={draft.productName}
                onChange={(event) => set("productName", event.target.value)}
                maxLength={PRODUCT_LIMITS.nameMax}
                aria-invalid={Boolean(errors.productName) || undefined}
                className={studioInputClass}
              />
              <FieldError id="edit-name-error" message={errors.productName} />
            </div>
            <div className="mt-5">
              <FieldLabel
                htmlFor="edit-summary"
                hint={`${draft.summary.length} / ${PRODUCT_LIMITS.summaryMax}자`}
              >
                간략 설명{" "}
                <span className="font-normal text-neutral-400">
                  (모바일 프리뷰 및 라이브 팝업용 요약)
                </span>
              </FieldLabel>
              <textarea
                id="edit-summary"
                value={draft.summary}
                onChange={(event) => set("summary", event.target.value)}
                maxLength={PRODUCT_LIMITS.summaryMax}
                rows={3}
                aria-invalid={Boolean(errors.summary) || undefined}
                className={cn(studioInputClass, "h-auto resize-y py-3 text-xs leading-relaxed")}
              />
            </div>
          </ProductSection>

          {/* SECTION 02 */}
          <ProductSection
            id="edit-price"
            number="SECTION 02"
            variant="edit"
            title="판매가 및 프로모션 구성"
            aside={
              <span className="inline-flex items-center gap-1 rounded-md border border-secondary/30 bg-tertiary/40 px-2 py-1 font-semibold text-secondary">
                <DashboardIcon name="trendUp" size={12} />
                최근 7일 판매 전환율 {product.conversionRate}%
              </span>
            }
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-line-soft bg-page/50 p-3">
                <FieldLabel htmlFor="edit-price-input">소비자 정가 (KRW)</FieldLabel>
                <WonInput
                  id="edit-price-input"
                  value={draft.price}
                  onChange={(value) => set("price", value)}
                  invalid={Boolean(errors.price)}
                  className="[&_input]:border-transparent [&_input]:bg-transparent [&_input]:text-lg [&_input]:font-bold [&_input]:text-neutral-400 [&_input]:line-through"
                />
              </div>
              <div className="rounded-xl border border-secondary/40 bg-tertiary/30 p-3">
                <FieldLabel htmlFor="edit-sale-input">
                  <span className="text-secondary">실제 판매가 (할인 적용가)</span>
                </FieldLabel>
                <WonInput
                  id="edit-sale-input"
                  value={draft.salePrice}
                  onChange={(value) => set("salePrice", value)}
                  invalid={Boolean(errors.salePrice)}
                  className="[&_input]:border-transparent [&_input]:bg-transparent [&_input]:text-lg [&_input]:font-bold"
                />
              </div>
              <div
                className="flex items-center gap-3 rounded-xl border border-line-soft p-3"
                aria-live="polite"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tertiary text-xs font-bold text-secondary">
                  {gap.rate}%
                </span>
                <span className="text-xs">
                  <strong className="block text-secondary">{gap.rate}% 할인 적용 중</strong>
                  <span className="text-[11px] text-neutral-400">차액 -{won(gap.diff)}</span>
                </span>
              </div>
            </div>
            <FieldError id="edit-price-error" message={errors.price ?? errors.salePrice} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-soft px-4 py-3">
              <p className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg border border-line-soft text-neutral-500">
                  <DashboardIcon name="bag" size={16} />
                </span>
                <span>
                  <span className="block text-[10px] text-neutral-400">누적 완료 판매량</span>
                  <strong className="text-sm text-neutral">
                    {product.soldCount.toLocaleString("ko-KR")}개 판매 완료
                  </strong>
                </span>
              </p>
              {role === "OWNER" ? (
                <Link
                  href={`/studio/${encodeURIComponent(shopUuid)}/settlement`}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-medium text-neutral hover:border-secondary"
                >
                  상세 정산표 보기
                </Link>
              ) : null}
            </div>
          </ProductSection>

          {/* SECTION 03 */}
          <ProductOptionStockSection
            shopUuid={shopUuid}
            productId={product.productId}
            options={draft.options}
            onChange={(options) => set("options", options)}
            onStockSaved={(next, optionId) => {
              const fresh = draftFromProduct(next).options.find(
                (option) => option.optionId === optionId
              );
              if (!fresh) return;
              const patch = (options: ProductDraft["options"]) =>
                options.map((option) =>
                  option.optionId === optionId ? { ...option, stock: fresh.stock } : option
                );
              setBase((prev) => ({ ...prev, options: patch(prev.options) }));
              setDraft((prev) => ({ ...prev, options: patch(prev.options) }));
            }}
            onRefresh={refresh}
            refreshing={refreshing}
            onMessage={message}
            error={errors.options}
          />

          {/* SECTION 04 (상세 설명 HTML) */}
          <ProductSection
            id="edit-html"
            number="SECTION 04"
            variant="edit"
            title="상세 페이지 설명 (HTML)"
            aside="사용자 상품 상세 PRODUCT DETAIL 영역"
          >
            <p id="edit-html-help" className="mb-3 text-[11px] leading-relaxed text-neutral-500">
              비워 두면 사용자 상세 화면에 오른쪽의 상세 이미지(최대 10장)가 문구 없이 순서대로
              보여요. 여기에 HTML 을 쓰면 상세 이미지 대신 이 HTML 이 보여요. &quot;HTML 코드&quot;
              탭에서 &lt;img src=&quot;https://…&quot;&gt; 로 상세 이미지를 직접 넣을 수 있고, 저장
              시 위험한 코드(스크립트·스타일·이벤트 속성)는 자동으로 걸러져요.
            </p>
            <ProductHtmlEditor
              key={editorKey}
              id="edit-html-body"
              initialHtml={draft.detailHtml}
              onChange={(html) => set("detailHtml", html)}
              media={productMediaOptions(shopUuid, "PRODUCT_CONTENT")}
              invalid={Boolean(errors.detailHtml)}
              describedBy="edit-html-help"
            />
          </ProductSection>

          {/* 위험 구역 */}
          <section
            id="edit-danger"
            aria-labelledby="edit-danger-title"
            className="scroll-mt-24 rounded-2xl border border-danger/30 bg-danger/[0.03] p-5 sm:p-6"
          >
            <h2
              id="edit-danger-title"
              className="mb-4 flex items-center gap-2 text-sm font-bold text-danger"
            >
              <DashboardIcon name="alert" size={16} />
              상품 관리 위험 구역
            </h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 rounded-xl border border-line-soft bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xs font-bold text-neutral">상품 비공개 보관 전환</h3>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    스토어와 검색 결과에서 즉시 가려지며, 기존 주문 고객의 주문내역에서는 정상
                    보존됩니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={hide}
                  disabled={working || draft.saleStatus === "HIDDEN"}
                  className="shrink-0 rounded-lg bg-surface px-3.5 py-2 text-[11px] font-semibold text-neutral-700 hover:bg-tertiary disabled:opacity-50"
                >
                  {draft.saleStatus === "HIDDEN" ? "비공개 보관 중" : "상품 비공개 전환"}
                </button>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-danger/30 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xs font-bold text-danger">상품 영구 삭제</h3>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    이 작업은 취소할 수 없습니다. 모든 옵션 데이터와 연계 통계가 스토어에서
                    영구적으로 소멸됩니다.
                  </p>
                </div>
                {confirmDelete ? (
                  <div
                    className="flex shrink-0 items-center gap-2"
                    role="group"
                    aria-label="삭제 확인"
                  >
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg bg-surface px-3 py-2 text-[11px] font-medium text-neutral-700"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={remove}
                      disabled={working}
                      className="rounded-lg bg-danger px-3.5 py-2 text-[11px] font-semibold text-white disabled:opacity-60"
                    >
                      {working ? "삭제 중…" : "정말 영구 삭제"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="shrink-0 rounded-lg bg-danger px-3.5 py-2 text-[11px] font-semibold text-white hover:bg-danger/90"
                  >
                    상품 영구 삭제
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        <ProductEditSidebar
          shopUuid={shopUuid}
          role={role}
          thumbnail={draft.thumbnail}
          thumbnailCaption={
            draft.thumbnail?.mediaId === product.thumbnail.mediaId ? product.thumbnail.caption : ""
          }
          onThumbnail={(value) => set("thumbnail", value)}
          detailImages={draft.detailImages}
          detailCaptions={draft.detailImages.map(
            (image) =>
              product.detailImages.find((item) => item.mediaId === image.mediaId)?.caption ?? ""
          )}
          onDetailImages={(images) => set("detailImages", images)}
          shipping={shipping}
          onMessage={message}
          thumbnailError={errors.thumbnail}
        />
      </div>

      {/* 아래 고정 줄 */}
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-line-soft bg-white/95 backdrop-blur sm:-mx-6 lg:-mx-8">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <p className="flex min-w-0 items-center gap-2 text-xs" aria-live="polite">
            <span
              className={cn(
                "size-2 shrink-0 rounded-full",
                changed.length > 0 ? "bg-amber-500" : "bg-accent"
              )}
              aria-hidden="true"
            />
            <strong className="shrink-0 text-neutral">미저장 변경사항 {changed.length}건</strong>
            <span className="hidden truncate text-neutral-500 sm:inline">
              {changed.length > 0
                ? changed.map((key) => FIELD_NAMES[key]).join(", ")
                : "모든 변경 사항이 저장되었어요"}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancel}
              disabled={changed.length === 0}
              className={cn(studioOutlineButtonClass, "h-10 text-xs")}
            >
              변경 취소
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
            >
              <DashboardIcon name="check" size={14} />
              {saving ? "저장 중…" : "수정 내용 저장하기"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
