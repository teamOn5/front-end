"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";

import { applyShopAction, checkShopUrlAction } from "@/app/(seller)/seller/apply/actions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import {
  EMAIL_PATTERN,
  formatBusinessNumber,
  isValidBusinessNumber,
  PHONE_PATTERN,
  SHOP_APPLY_LIMITS,
  shopUrlProblem,
} from "@/lib/seller/shopApplyRules";
import type { ShopApplyResult, ShopCategoryOption } from "@/service/shop/apply/shopApplyPort";

import { FileAttachField } from "./FileAttachField";
import { FormField, SectionTitle } from "./FormField";
import { inputClass, sectionCardClass } from "./formStyles";
import { MediaDropzone } from "./MediaDropzone";
import { SHOP_MEDIA_RULES } from "./mediaRules";

type FormValues = {
  shopName: string;
  shopUrl: string;
  categoryIds: number[];
  shopDescription: string;
  customerServicePhone: string;
  customerServiceEmail: string;
  shopAddress: string;
  logoMediaId: string | null;
  bannerMediaId: string | null;
  businessNumber: string;
  businessName: string;
  representativeName: string;
  businessAddress: string;
  ecommerceLicenseNumber: string;
  businessLicenseMediaId: string | null;
  ecommerceLicenseMediaId: string | null;
  agreeSellerTerms: boolean;
  agreeFinanceTerms: boolean;
};

type FieldName = keyof FormValues;
type Errors = Partial<Record<FieldName, string>>;

type UrlCheck = "idle" | "checking" | "available" | "taken" | "failed";

const INITIAL: FormValues = {
  shopName: "",
  shopUrl: "",
  categoryIds: [],
  shopDescription: "",
  customerServicePhone: "",
  customerServiceEmail: "",
  shopAddress: "",
  logoMediaId: null,
  bannerMediaId: null,
  businessNumber: "",
  businessName: "",
  representativeName: "",
  businessAddress: "",
  ecommerceLicenseNumber: "",
  businessLicenseMediaId: null,
  ecommerceLicenseMediaId: null,
  agreeSellerTerms: false,
  agreeFinanceTerms: false,
};

/** 에러가 났을 때 처음 보이는 칸으로 이동하는 순서 */
const FIELD_ORDER: FieldName[] = [
  "shopName",
  "shopUrl",
  "categoryIds",
  "customerServicePhone",
  "customerServiceEmail",
  "businessNumber",
  "businessName",
  "representativeName",
  "businessAddress",
  "businessLicenseMediaId",
  "agreeSellerTerms",
  "agreeFinanceTerms",
];

function validate(values: FormValues, urlCheck: UrlCheck): Errors {
  const errors: Errors = {};
  const required = (field: FieldName, message: string) => {
    if (!String(values[field] ?? "").trim()) errors[field] = message;
  };
  required("shopName", "쇼핑몰 이름을 입력해 주세요.");
  const urlProblem = shopUrlProblem(values.shopUrl);
  if (urlProblem) errors.shopUrl = urlProblem;
  else if (urlCheck === "taken") errors.shopUrl = "이미 사용 중인 URL이에요.";
  if (values.categoryIds.length === 0)
    errors.categoryIds = "취급 카테고리를 하나 이상 골라 주세요.";
  if (values.customerServicePhone && !PHONE_PATTERN.test(values.customerServicePhone)) {
    errors.customerServicePhone = "전화번호 형식을 확인해 주세요. (예: 02-0000-0000)";
  }
  if (values.customerServiceEmail && !EMAIL_PATTERN.test(values.customerServiceEmail)) {
    errors.customerServiceEmail = "이메일 형식을 확인해 주세요.";
  }
  if (!isValidBusinessNumber(values.businessNumber)) {
    errors.businessNumber = "사업자 등록 번호 10자리를 확인해 주세요.";
  }
  required("businessName", "사업자 상호명을 입력해 주세요.");
  required("representativeName", "대표자명을 입력해 주세요.");
  required("businessAddress", "사업자 등록 주소를 입력해 주세요.");
  if (!values.businessLicenseMediaId)
    errors.businessLicenseMediaId = "사업자 등록증 사본을 첨부해 주세요.";
  if (!values.agreeSellerTerms) errors.agreeSellerTerms = "판매자 이용약관에 동의해 주세요.";
  if (!values.agreeFinanceTerms)
    errors.agreeFinanceTerms = "전자금융거래 이용약관에 동의해 주세요.";
  return errors;
}

/**
 * 새 쇼핑몰 개설 신청 폼 (01 기본 정보 / 02 사업자 정보 / 03 오너 권한 안내 + 약관)
 * 신청하면 신청자가 오너(OWNER)가 되고, 승인되면 직원 초대코드가 함께 발급된다.
 */
export function ShopApplyForm({
  categories,
  ownerSlots,
}: {
  categories: ShopCategoryOption[];
  ownerSlots: number;
}) {
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [urlCheck, setUrlCheck] = useState<UrlCheck>("idle");
  const [bizChecked, setBizChecked] = useState<"idle" | "valid" | "invalid">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [done, setDone] = useState<ShopApplyResult | null>(null);
  const [pending, startTransition] = useTransition();
  const urlTimer = useRef<number | undefined>(undefined);
  const latestUrl = useRef("");
  const full = ownerSlots <= 0;

  const set = <K extends FieldName>(field: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const changeUrl = (raw: string) => {
    const shopUrl = raw
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, SHOP_APPLY_LIMITS.shopUrl);
    set("shopUrl", shopUrl);
    latestUrl.current = shopUrl;
    window.clearTimeout(urlTimer.current);
    if (shopUrlProblem(shopUrl)) {
      setUrlCheck("idle");
      return;
    }
    setUrlCheck("checking");
    urlTimer.current = window.setTimeout(async () => {
      const result = await checkShopUrlAction(shopUrl);
      if (latestUrl.current !== shopUrl) return; // 그 사이 다시 입력했으면 버린다
      setUrlCheck(result.ok ? (result.data ? "available" : "taken") : "failed");
    }, 400);
  };

  const toggleCategory = (categoryId: number) => {
    set(
      "categoryIds",
      values.categoryIds.includes(categoryId)
        ? values.categoryIds.filter((id) => id !== categoryId)
        : [...values.categoryIds, categoryId]
    );
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const nextErrors = validate(values, urlCheck);
    setErrors(nextErrors);
    const first = FIELD_ORDER.find((field) => nextErrors[field]);
    if (first) {
      document.getElementById(`apply-${first}`)?.focus();
      return;
    }
    startTransition(async () => {
      const result = await applyShopAction({
        ...values,
        shopName: values.shopName.trim(),
        businessLicenseMediaId: values.businessLicenseMediaId as string,
      });
      if (result.ok) {
        setDone(result.data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setSubmitError(result.message);
      }
    });
  };

  const describedBy = (field: FieldName) => (errors[field] ? `apply-${field}-error` : undefined);
  const textInput = (field: FieldName, extra?: React.InputHTMLAttributes<HTMLInputElement>) => ({
    id: `apply-${field}`,
    value: values[field] as string,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      set(field, event.target.value as never),
    "aria-invalid": Boolean(errors[field]) || undefined,
    "aria-describedby": describedBy(field),
    className: inputClass,
    ...extra,
  });

  if (done) {
    return (
      <section
        className={cn(sectionCardClass, "flex flex-col items-center gap-3 py-14 text-center")}
      >
        <span className="grid size-12 place-items-center rounded-full bg-owner text-primary">
          <Icon name="check" size={24} />
        </span>
        <h2 className="text-xl font-medium text-neutral sm:text-2xl">개설 신청이 접수됐어요</h2>
        <p className="max-w-md text-sm leading-relaxed text-neutral-500">
          <strong className="font-semibold text-neutral">{done.shopName}</strong> 심사가 끝나면
          알림으로 알려 드려요. 승인되면 오너 권한과 직원 초대코드가 함께 발급됩니다.
        </p>
        <Link
          href={sellerLinks.studioHome}
          className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-primary-deep px-5 text-sm font-medium text-white hover:bg-primary"
        >
          내 쇼핑몰 관리로 이동
          <Icon name="arrowRight" size={16} />
        </Link>
      </section>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6 sm:space-y-8">
      {full ? (
        <p
          className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
          role="alert"
        >
          오너로 운영할 수 있는 쇼핑몰(최대 3개)이 모두 찼어요. 새 쇼핑몰은 기존 쇼핑몰을 정리한 뒤
          신청할 수 있어요.
        </p>
      ) : null}

      <fieldset disabled={full || pending} className="space-y-6 disabled:opacity-70 sm:space-y-8">
        {/* 01 쇼핑몰 기본 정보 */}
        <section aria-labelledby="apply-basic" className={sectionCardClass}>
          <SectionTitle
            number="01"
            title="쇼핑몰 기본 정보"
            id="apply-basic"
            aside="* 표시는 필수 입력 항목입니다"
          />
          <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
            <FormField id="apply-shopName" label="쇼핑몰 이름" required error={errors.shopName}>
              <input
                {...textInput("shopName", {
                  placeholder: "예: 아틀리에 보타니카 (Atelier Botanica)",
                  maxLength: SHOP_APPLY_LIMITS.shopName,
                  autoComplete: "organization",
                })}
              />
            </FormField>

            <FormField
              id="apply-shopUrl"
              label="쇼핑몰 URL"
              required
              error={errors.shopUrl}
              help={<UrlCheckMessage state={urlCheck} />}
            >
              <div
                className={cn(
                  "flex h-11 overflow-hidden rounded-md border bg-white focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20",
                  errors.shopUrl || urlCheck === "taken" ? "border-danger" : "border-line"
                )}
              >
                <span className="flex shrink-0 items-center border-r border-line bg-surface px-3 font-mono text-[11px] text-neutral-700 sm:text-xs">
                  <span className="hidden xl:inline">https://</span>livepick.kr/shop/
                </span>
                <input
                  id="apply-shopUrl"
                  value={values.shopUrl}
                  onChange={(event) => changeUrl(event.target.value)}
                  placeholder="atelier-botanica"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.shopUrl) || urlCheck === "taken" || undefined}
                  aria-describedby={errors.shopUrl ? "apply-shopUrl-error" : "apply-shopUrl-help"}
                  className="min-w-0 flex-1 bg-transparent px-3 font-mono text-xs text-neutral outline-none placeholder:text-neutral-400"
                />
              </div>
            </FormField>

            <FormField
              id="apply-categoryIds"
              label="취급 카테고리"
              required
              hint="복수 선택 가능"
              error={errors.categoryIds}
              asGroup
              className="md:col-span-2"
            >
              <div
                role="group"
                aria-labelledby="apply-categoryIds-label"
                aria-describedby={describedBy("categoryIds")}
                className="flex flex-wrap gap-2"
              >
                {categories.map((category, index) => {
                  const selected = values.categoryIds.includes(category.categoryId);
                  return (
                    <button
                      key={category.categoryId}
                      id={index === 0 ? "apply-categoryIds" : undefined}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCategory(category.categoryId)}
                      className={cn(
                        "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors",
                        selected
                          ? "border-primary-deep bg-primary-deep text-white"
                          : "border-line bg-white text-neutral-700 hover:border-secondary"
                      )}
                    >
                      {selected ? <Icon name="check" size={14} /> : null}
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </FormField>

            <FormField id="apply-shopDescription" label="쇼핑몰 소개" className="md:col-span-2">
              <textarea
                id="apply-shopDescription"
                value={values.shopDescription}
                onChange={(event) => set("shopDescription", event.target.value)}
                rows={3}
                maxLength={SHOP_APPLY_LIMITS.shopDescription}
                placeholder="브랜드 철학, 주요 취급 상품, 라이브 방송 스타일 등 고객에게 보여질 소개글을 작성해 주세요."
                className={cn(inputClass, "h-auto min-h-20 resize-y py-3 leading-relaxed")}
              />
            </FormField>

            <FormField
              id="apply-customerServicePhone"
              label="고객센터 전화번호"
              error={errors.customerServicePhone}
            >
              <input
                {...textInput("customerServicePhone", {
                  type: "tel",
                  inputMode: "tel",
                  placeholder: "02-0000-0000",
                  autoComplete: "tel",
                  className: cn(inputClass, "font-mono text-xs"),
                })}
              />
            </FormField>

            <FormField
              id="apply-customerServiceEmail"
              label="고객센터 이메일"
              error={errors.customerServiceEmail}
            >
              <input
                {...textInput("customerServiceEmail", {
                  type: "email",
                  inputMode: "email",
                  placeholder: "concierge@atelierbotanica.kr",
                  autoComplete: "email",
                })}
              />
            </FormField>

            <FormField id="apply-shopAddress" label="쇼핑몰 주소" className="md:col-span-2">
              <input
                {...textInput("shopAddress", {
                  placeholder: "서울특별시 성동구 연무장길 00, 3층 쇼룸",
                  maxLength: SHOP_APPLY_LIMITS.shopAddress,
                  autoComplete: "street-address",
                })}
              />
            </FormField>

            <FormField id="apply-logo" label="쇼핑몰 로고 (logo_media_id)" asGroup>
              <MediaDropzone
                id="apply-logo"
                icon="imagePlus"
                title="로고 이미지 업로드"
                guide="권장 512×512px · PNG, JPG, SVG (최대 5MB)"
                purpose="SHOP_LOGO"
                rule={SHOP_MEDIA_RULES.logo}
                onChange={(mediaId) => set("logoMediaId", mediaId)}
              />
            </FormField>

            <FormField id="apply-banner" label="배너 이미지 (banner_media_id)" asGroup>
              <MediaDropzone
                id="apply-banner"
                icon="image"
                title="대표 배너 이미지 업로드"
                guide="권장 1920×480px · PNG, JPG (최대 10MB)"
                purpose="SHOP_BANNER"
                rule={SHOP_MEDIA_RULES.banner}
                onChange={(mediaId) => set("bannerMediaId", mediaId)}
              />
            </FormField>
          </div>
        </section>

        {/* 02 사업자 정보 */}
        <section aria-labelledby="apply-business" className={sectionCardClass}>
          <SectionTitle
            number="02"
            title="사업자 정보"
            id="apply-business"
            aside="국세청 연동 실시간 진위확인 지원"
          />
          <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
            <FormField
              id="apply-businessNumber"
              label="사업자 등록 번호"
              required
              error={errors.businessNumber}
              className="md:col-span-2"
              help={
                bizChecked === "valid" ? (
                  <span className="text-secondary">
                    번호 형식이 올바릅니다. 국세청 진위확인은 신청 후 심사 단계에서 진행돼요.
                  </span>
                ) : bizChecked === "invalid" ? (
                  <span className="text-danger">사업자 등록 번호를 다시 확인해 주세요.</span>
                ) : null
              }
            >
              <div className="flex gap-2">
                <input
                  {...textInput("businessNumber", {
                    inputMode: "numeric",
                    placeholder: "000-00-00000",
                    autoComplete: "off",
                    className: cn(inputClass, "font-mono text-xs"),
                  })}
                  onChange={(event) => {
                    set("businessNumber", formatBusinessNumber(event.target.value));
                    setBizChecked("idle");
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setBizChecked(
                      isValidBusinessNumber(values.businessNumber) ? "valid" : "invalid"
                    )
                  }
                  className="h-11 shrink-0 rounded-md border border-secondary-300 bg-page px-4 text-[13px] font-medium text-neutral transition-colors hover:border-secondary hover:bg-tertiary sm:px-5"
                >
                  진위확인
                </button>
              </div>
            </FormField>

            <FormField
              id="apply-businessName"
              label="사업자 상호명"
              required
              error={errors.businessName}
            >
              <input
                {...textInput("businessName", {
                  placeholder: "주식회사 아틀리에보타니카",
                  maxLength: SHOP_APPLY_LIMITS.businessName,
                })}
              />
            </FormField>

            <FormField
              id="apply-representativeName"
              label="대표자명"
              required
              error={errors.representativeName}
            >
              <input
                {...textInput("representativeName", {
                  placeholder: "김민서",
                  maxLength: SHOP_APPLY_LIMITS.representativeName,
                  autoComplete: "name",
                })}
              />
            </FormField>

            <FormField
              id="apply-businessAddress"
              label="사업자 등록 주소"
              required
              error={errors.businessAddress}
              className="md:col-span-2"
            >
              <input
                {...textInput("businessAddress", {
                  placeholder: "사업자등록증 상의 사업장 소재지를 입력해 주세요",
                  maxLength: SHOP_APPLY_LIMITS.businessAddress,
                })}
              />
            </FormField>

            <FormField
              id="apply-ecommerceLicenseNumber"
              label="통신판매업 신고 번호"
              className="md:col-span-2"
            >
              <input
                {...textInput("ecommerceLicenseNumber", {
                  placeholder: "제 2025-서울성동-0000 호",
                  maxLength: SHOP_APPLY_LIMITS.ecommerceLicenseNumber,
                  className: cn(inputClass, "font-mono text-xs"),
                })}
              />
            </FormField>

            <FormField
              id="apply-businessLicenseMediaId"
              label="사업자 등록증 사본"
              required
              error={errors.businessLicenseMediaId}
            >
              <FileAttachField
                id="apply-businessLicenseMediaId"
                icon="fileText"
                purpose="BUSINESS_LICENSE"
                rule={SHOP_MEDIA_RULES.document}
                invalid={Boolean(errors.businessLicenseMediaId)}
                describedBy={describedBy("businessLicenseMediaId")}
                onChange={(mediaId) => set("businessLicenseMediaId", mediaId)}
              />
            </FormField>

            <FormField id="apply-ecommerceLicenseMediaId" label="통신판매업 신고증 사본">
              <FileAttachField
                id="apply-ecommerceLicenseMediaId"
                icon="clipboard"
                purpose="ECOMMERCE_LICENSE"
                rule={SHOP_MEDIA_RULES.document}
                onChange={(mediaId) => set("ecommerceLicenseMediaId", mediaId)}
              />
            </FormField>
          </div>
        </section>

        {/* 03 오너 권한 및 초대코드 안내 + 약관 */}
        <section aria-labelledby="apply-owner" className={sectionCardClass}>
          <SectionTitle number="03" title="오너 권한 및 초대코드 안내" id="apply-owner" />
          <p className="flex items-start gap-2.5 rounded-md border border-secondary-300 bg-surface px-4 py-3.5 text-[13px] leading-relaxed text-neutral-700">
            <DashboardIcon name="shield" size={18} className="mt-0.5 shrink-0 text-secondary" />
            개설 신청 시 최초 생성자는 오너(OWNER)로 등록되며, 직원 초대용 초대코드가 함께
            발급됩니다.
          </p>

          <div className="mt-6 space-y-3">
            <Agreement
              id="apply-agreeSellerTerms"
              checked={values.agreeSellerTerms}
              error={errors.agreeSellerTerms}
              onChange={(checked) => set("agreeSellerTerms", checked)}
            >
              LivePick 판매자 이용약관에 동의합니다.
            </Agreement>
            <Agreement
              id="apply-agreeFinanceTerms"
              checked={values.agreeFinanceTerms}
              error={errors.agreeFinanceTerms}
              onChange={(checked) => set("agreeFinanceTerms", checked)}
            >
              전자금융거래 이용약관에 동의합니다.
            </Agreement>
          </div>

          {submitError ? (
            <p className="mt-5 rounded-md bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
              {submitError}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line-soft pt-6 sm:flex-row sm:justify-end">
            <Link
              href={sellerLinks.studioHome}
              className="inline-flex h-12 items-center justify-center rounded-md border border-line bg-white px-6 text-sm text-neutral-700 transition-colors hover:border-secondary"
            >
              취소
            </Link>
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center rounded-md bg-primary-deep px-7 text-sm font-medium text-white transition-colors hover:bg-primary disabled:opacity-60"
            >
              {pending ? "신청하는 중…" : "새 쇼핑몰 개설 신청하기"}
            </button>
          </div>
        </section>
      </fieldset>
    </form>
  );
}

function UrlCheckMessage({ state }: { state: UrlCheck }) {
  if (state === "checking") return <span>사용할 수 있는지 확인하는 중…</span>;
  if (state === "available")
    return <span className="text-secondary">사용할 수 있는 URL이에요.</span>;
  if (state === "taken") return <span className="text-danger">이미 사용 중인 URL이에요.</span>;
  if (state === "failed")
    return <span className="text-danger">URL 확인에 실패했어요. 잠시 후 다시 시도해 주세요.</span>;
  return <span>영문 소문자, 숫자, 하이픈(-) 3~30자</span>;
}

function Agreement({
  id,
  checked,
  error,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-2.5 text-[13px] text-neutral-700"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="size-4 shrink-0 rounded border-line accent-primary-deep"
        />
        <span>
          <span className="font-medium text-secondary">[필수]</span> {children}
        </span>
      </label>
      {error ? (
        <p id={`${id}-error`} className="mt-1 pl-6.5 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
