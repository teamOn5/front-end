"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";

import { checkShopUrlAction } from "@/app/(seller)/seller/apply/actions";
import { saveShopSettingsAction } from "@/app/(seller)/studio/[shopUuid]/(owner)/settings/actions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { SHOP_STATUS_BADGE } from "@/components/seller/hub/shopStatusLabel";
import { cn } from "@/lib/cn";
import {
  SHOP_SETTINGS_FIELD_ORDER,
  type ShopSettingsDraft,
  type ShopSettingsErrors,
  validateShopSettings,
} from "@/lib/seller/shopSettingsRules";
import type { ShopCategoryOption } from "@/service/shop/apply/shopApplyPort";
import type { ShopSettings } from "@/service/shop/settings/shopSettingsPort";

import { BannerSection, BrandSection, CategorySection, type UrlCheckState } from "./BrandSections";
import { BusinessSection, CustomerServiceSection, ShippingSection } from "./PolicySections";
import { kstClock, kstDateTime, timeAgo } from "./settingsFormat";
import { fieldId, toDraft, type SettingsSectionProps } from "./settingsTypes";

const FORM_ID = "shop-settings-form";

const TABS = [
  { id: "settings-brand", label: "01 브랜드 기본 & 로고 (SHOP)" },
  { id: "settings-category", label: "02 취급 카테고리 매핑 (SHOP_CATEGORY)" },
  { id: "settings-banner", label: "03 와이드 채널아트 (SHOP_MEDIA)" },
  { id: "settings-business", label: "04 사업자 & 정산 수납계좌" },
  { id: "settings-shipping", label: "05 배송 및 교환/반품" },
  { id: "settings-cs", label: "06 고객센터(CS)" },
];

type ShopSettingsFormProps = {
  shopUuid: string;
  initial: ShopSettings;
  categories: ShopCategoryOption[];
  storefrontHref: string;
  settlementHref: string;
  /** 서버에서 그린 시각 ("n분 전" 계산용) */
  now: number;
};

type Notice = { tone: "success" | "error"; text: string } | null;

/**
 * 스토어 정보 수정 & 환경설정 (오너 전용)
 * 한 화면에서 고치고, [저장] 한 번에 바뀐 묶음만 shop-service 로 보낸다 (saveShopSettingsAction).
 */
export function ShopSettingsForm({
  shopUuid,
  initial,
  categories,
  storefrontHref,
  settlementHref,
  now,
}: ShopSettingsFormProps) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState<ShopSettingsDraft>(() => toDraft(initial));
  const [errors, setErrors] = useState<ShopSettingsErrors>({});
  const [urlCheck, setUrlCheck] = useState<UrlCheckState>({ status: "idle" });
  const [notice, setNotice] = useState<Notice>(null);
  const [clock, setClock] = useState(now);
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [saving, startSaving] = useTransition();

  const savedDraft = useMemo(() => toDraft(saved), [saved]);
  const dirty = JSON.stringify(savedDraft) !== JSON.stringify(draft);
  const savedShopUrl = saved.profile.shopUrl ?? "";
  const lockedStatus = SHOP_STATUS_BADGE[saved.profile.shopStatus].label;

  // "n분 전" 이 멈춰 있지 않게 30초마다 다시 계산
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // 화면에 보이는 섹션에 맞춰 탭 표시
  useEffect(() => {
    const sections = TABS.map((tab) => document.getElementById(tab.id)).filter(
      (element): element is HTMLElement => element !== null
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible[0]) setActiveTab(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // 저장 안 한 채로 창을 닫으면 브라우저가 한 번 묻는다
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const clearError = (field: string) =>
    setErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field as keyof ShopSettingsErrors];
      return next;
    });

  const setField: SettingsSectionProps["setField"] = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
    clearError(key);
    setNotice(null);
  };

  const setExtras: SettingsSectionProps["setExtras"] = (update) => {
    setDraft((current) => {
      const extras = update(current.extras);
      // 바뀐 칸의 에러만 지운다
      setErrors((currentErrors) => {
        const next = { ...currentErrors };
        if (extras.categoryId !== current.extras.categoryId) delete next.categoryId;
        if (extras.shipping.baseFee !== current.extras.shipping.baseFee) delete next.baseFee;
        if (extras.shipping.freeThreshold !== current.extras.shipping.freeThreshold)
          delete next.freeThreshold;
        if (extras.shipping.remoteExtraFee !== current.extras.shipping.remoteExtraFee)
          delete next.remoteExtraFee;
        if (extras.shipping.returnZipCode !== current.extras.shipping.returnZipCode)
          delete next.returnZipCode;
        if (extras.shipping.returnAddress !== current.extras.shipping.returnAddress)
          delete next.returnAddress;
        if (extras.customerServiceHours !== current.extras.customerServiceHours)
          delete next.customerServiceHours;
        return next;
      });
      return { ...current, extras };
    });
    setNotice(null);
  };

  const checkUrl = async () => {
    const value = draft.shopUrl;
    setUrlCheck({ status: "checking", value });
    // "중복확인을 먼저 해 주세요" 에러는 지우고 확인 결과를 보여 준다
    clearError("shopUrl");
    const result = await checkShopUrlAction(value);
    setUrlCheck(
      result.ok
        ? { status: result.data ? "available" : "taken", value }
        : { status: "error", value, message: result.message }
    );
  };

  const focusFirstError = (found: ShopSettingsErrors) => {
    const first = SHOP_SETTINGS_FIELD_ORDER.find((field) => found[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  const submit = () => {
    const found = validateShopSettings(draft, {
      shopUrl: saved.profile.shopUrl,
      extras: saved.extras,
    });
    const urlChanged = draft.shopUrl !== savedShopUrl;
    const urlChecked = urlCheck.status === "available" && urlCheck.value === draft.shopUrl;
    if (!found.shopUrl && urlChanged && !urlChecked) {
      found.shopUrl = "URL을 바꿨다면 중복확인을 먼저 해 주세요.";
    }
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ tone: "error", text: "입력 내용을 확인해 주세요." });
      focusFirstError(found);
      return;
    }
    if (!dirty) {
      setNotice({ tone: "success", text: "바뀐 내용이 없어요." });
      return;
    }

    startSaving(async () => {
      const result = await saveShopSettingsAction(shopUuid, draft);
      if (result.ok) {
        setSaved(result.data);
        setDraft(toDraft(result.data));
        setUrlCheck({ status: "idle" });
        setClock(Date.now());
        setNotice({
          tone: "success",
          text: "스토어 정보를 저장했어요. 소비자 화면에 바로 반영돼요.",
        });
        return;
      }
      if (result.fieldErrors) {
        setErrors(result.fieldErrors);
        focusFirstError(result.fieldErrors);
      }
      // 일부만 저장된 경우 저장된 값은 기준으로 삼되, 고치던 내용은 그대로 둔다
      if (result.data) setSaved(result.data);
      setNotice({ tone: "error", text: result.message });
    });
  };

  const revert = () => {
    setDraft(savedDraft);
    setErrors({});
    setUrlCheck({ status: "idle" });
    setNotice(null);
  };

  const sectionProps: SettingsSectionProps = { draft, errors, setField, setExtras };
  const { businessInfo } = saved;
  const verified = businessInfo?.verificationStatus === "VERIFIED" && businessInfo.verifiedAt;

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex flex-col gap-6"
    >
      {/* 머리말 */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <nav aria-label="현재 위치" className="text-[11px] text-neutral-500">
            <ol className="flex flex-wrap items-center gap-1">
              <li>스토어 설정</li>
              <li aria-hidden="true">›</li>
              <li>스토어 기본정보</li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="font-medium text-secondary">
                스토어 정보 수정 & 환경설정
              </li>
            </ol>
          </nav>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-medium text-neutral sm:text-[28px]">
            스토어 정보 수정 & 환경설정
            <span className="rounded-md bg-primary-deep px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
              오너 전용 (OWNER ONLY)
            </span>
          </h1>
          {verified ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-tertiary px-2.5 py-1 text-[11px] font-medium text-secondary">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              쇼핑몰 인증 완료 (최종 인증 일시: {kstDateTime(businessInfo.verifiedAt!)} KST)
            </p>
          ) : null}
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-500 sm:text-[13px]">
            공식 브랜드 식별자, 라이브 편성 카테고리, 와이드 채널아트 및 정산·물류 정책을 한 곳에서
            통합 관리합니다.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href={storefrontHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-xs font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary"
          >
            스토어 미리보기
            <DashboardIcon name="eye" size={14} />
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary-deep px-4 text-xs font-semibold text-white transition-colors hover:bg-primary disabled:opacity-60"
          >
            <DashboardIcon name="checkCircle" size={15} />
            {saving ? "저장 중…" : "저장 및 실시간 반영"}
          </button>
        </div>
      </header>

      {/* 섹션 탭 */}
      <nav
        aria-label="설정 항목"
        className="sticky top-(--header-h) z-20 -mx-4 overflow-x-auto bg-page/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        <ul className="flex w-max gap-1 rounded-full border border-line-soft bg-white p-1">
          {TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <li key={tab.id}>
                <a
                  href={`#${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold whitespace-nowrap transition-colors",
                    active ? "bg-primary-deep text-white" : "text-neutral-500 hover:text-primary"
                  )}
                >
                  {active ? (
                    <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  ) : null}
                  {tab.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <BrandSection
        {...sectionProps}
        shopUuid={shopUuid}
        savedShopUrl={savedShopUrl}
        urlCheck={urlCheck}
        onCheckUrl={() => void checkUrl()}
        lockedStatusLabel={lockedStatus}
      />
      <CategorySection {...sectionProps} categories={categories} />
      <BannerSection {...sectionProps} />
      <BusinessSection
        shopUuid={shopUuid}
        businessInfo={businessInfo}
        account={draft.extras.settlementAccount}
        settlementHref={settlementHref}
        onBusinessInfoChange={(info) => setSaved((current) => ({ ...current, businessInfo: info }))}
      />
      <ShippingSection {...sectionProps} />
      <CustomerServiceSection {...sectionProps} />

      {/* 아래 고정 저장 막대 */}
      <div className="sticky bottom-3 z-20 mt-2 flex flex-col gap-3 rounded-2xl border border-line-soft bg-white/95 p-3 shadow-[0_12px_32px_-16px_rgba(19,56,38,0.4)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0 text-xs" aria-live="polite">
          {notice ? (
            <p
              role={notice.tone === "error" ? "alert" : "status"}
              className={cn(
                "font-semibold",
                notice.tone === "error" ? "text-danger" : "text-secondary"
              )}
            >
              {notice.text}
            </p>
          ) : (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-neutral">
                <span
                  className={cn("size-2 rounded-full", dirty ? "bg-amber-500" : "bg-accent")}
                  aria-hidden="true"
                />
                {dirty ? "스토어 정보 수정 대기 상태" : "저장된 최신 상태"}
              </span>
              <span className="text-neutral-500">
                마지막 저장: {timeAgo(saved.profile.updatedAt, clock)} (
                {kstClock(saved.profile.updatedAt)} KST)
              </span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={revert}
            disabled={!dirty || saving}
            className="h-10 flex-1 rounded-lg border border-line bg-white px-4 text-xs font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            취소 및 되돌리기
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-deep px-4 text-xs font-semibold text-white transition-colors hover:bg-primary disabled:opacity-60 sm:flex-none"
          >
            <DashboardIcon name="checkCircle" size={15} />
            {saving ? "저장 중…" : "스토어 수정사항 저장 및 즉시 반영"}
          </button>
        </div>
      </div>
    </form>
  );
}
