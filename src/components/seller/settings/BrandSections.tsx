"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useRef, useState } from "react";

import { useShopMediaUpload } from "@/components/seller/apply/useShopMediaUpload";
import { SHOP_MEDIA_RULES } from "@/components/seller/apply/mediaRules";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { shopUrlLabel } from "@/components/seller/hub/shopStatusLabel";
import { cn } from "@/lib/cn";
import type { MediaRule } from "@/lib/media/mediaTypes";
import { SHOP_SETTINGS_LIMITS } from "@/lib/seller/shopSettingsRules";
import type { ShopCategoryOption } from "@/service/shop/apply/shopApplyPort";

import {
  describedBy,
  FieldTag,
  SectionChip,
  SettingsField,
  SettingsSection,
  settingsInputClass,
} from "./settingsUi";
import { fieldId, monogram, type SettingsSectionProps } from "./settingsTypes";

/** 배너 규칙 (디자인: 1920×600, 최대 15MB, PNG·JPG·WEBP) */
const BANNER_RULE: MediaRule = { accept: ["image/png", "image/jpeg", "image/webp"], maxMb: 15 };

/** 내 컴퓨터에서 고른 파일 미리보기 주소. 바뀌거나 화면을 떠나면 정리한다 */
function useObjectUrl() {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  return [url, setUrl] as const;
}

export type UrlCheckState =
  | { status: "idle" }
  | { status: "checking"; value: string }
  | { status: "available"; value: string }
  | { status: "taken"; value: string }
  | { status: "error"; value: string; message: string };

type BrandSectionProps = SettingsSectionProps & {
  shopUuid: string;
  /** 저장돼 있는 URL (바꾸지 않았으면 중복확인이 필요 없다) */
  savedShopUrl: string;
  urlCheck: UrlCheckState;
  onCheckUrl: () => void;
  /** 저장돼 있는 영업 상태 (심사 대기·운영 정지 안내) */
  lockedStatusLabel: string | null;
};

/** 01 브랜드 기본 정보 및 공식 식별자 */
export function BrandSection({
  draft,
  errors,
  setField,
  shopUuid,
  savedShopUrl,
  urlCheck,
  onCheckUrl,
  lockedStatusLabel,
}: BrandSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useObjectUrl();
  const logo = useShopMediaUpload("SHOP_LOGO", SHOP_MEDIA_RULES.logo);
  const logoSrc = preview ?? draft.logo.url;

  const pickLogo = async (file: File | undefined) => {
    if (!file) return;
    const result = await logo.upload(file);
    if (result.status === "done") {
      setPreview(URL.createObjectURL(file));
      // mediaId 를 저장 때 PATCH 로 보낸다. 미리보기는 내 컴퓨터 파일로 보여 준다
      setField("logo", { mediaId: result.media.mediaId, url: result.media.fileUrl });
    }
  };

  const urlChanged = draft.shopUrl !== savedShopUrl;
  const urlVerified =
    !urlChanged || (urlCheck.status === "available" && urlCheck.value === draft.shopUrl);
  const urlMessage =
    urlCheck.status !== "idle" && urlCheck.value === draft.shopUrl
      ? urlCheck.status === "available"
        ? { tone: "ok", text: "사용할 수 있는 URL이에요." }
        : urlCheck.status === "taken"
          ? { tone: "error", text: "이미 사용 중인 URL이에요." }
          : urlCheck.status === "error"
            ? { tone: "error", text: urlCheck.message }
            : null
      : null;
  const active = draft.operatingStatus === "ACTIVE";

  return (
    <SettingsSection
      id="settings-brand"
      number="01"
      title="브랜드 기본 정보 및 공식 식별자"
      description="모바일 웹 및 라이브 방송 송출 화면에 공통 적용되는 브랜드 메인 아이덴티티"
      aside={<FieldTag>SHOP_ID: {shopUuid}</FieldTag>}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-8">
        {/* 로고 */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[13px] font-semibold text-neutral">스토어 공식 로고</p>
            <FieldTag>shop_logo_media_id</FieldTag>
          </div>
          <div className="flex flex-col items-center rounded-xl border border-line-soft bg-page p-4">
            <div className="relative grid aspect-square w-full max-w-36 place-items-center overflow-hidden rounded-xl border border-line-soft bg-white">
              {logoSrc ? (
                <Image
                  src={logoSrc}
                  alt={`${draft.shopName} 로고`}
                  fill
                  sizes="144px"
                  className="object-contain p-2"
                  unoptimized={logoSrc.startsWith("blob:")}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-2 text-center">
                  <span className="grid size-14 place-items-center rounded-lg bg-primary-deep text-lg font-bold text-white">
                    {monogram(draft.shopUrl, draft.shopName)}
                  </span>
                  <span className="text-[9px] font-semibold tracking-[0.18em] text-neutral-500">
                    {shopUrlLabel(draft.shopUrl || "shop")}
                  </span>
                </div>
              )}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={SHOP_MEDIA_RULES.logo.accept.join(",")}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                void pickLogo(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={logo.state.status === "uploading"}
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-white text-xs font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary disabled:opacity-60"
            >
              <DashboardIcon name="upload" size={14} />
              {logo.state.status === "uploading" ? "올리는 중…" : "새 로고 업로드"}
            </button>
            <p
              className={cn(
                "mt-2 text-center text-[10px] leading-relaxed",
                logo.state.status === "error" ? "text-danger" : "text-neutral-500"
              )}
              role={logo.state.status === "error" ? "alert" : undefined}
            >
              {logo.state.status === "error"
                ? logo.state.message
                : logo.state.status === "done"
                  ? `${logo.state.fileName} 업로드 완료 · 저장하면 반영돼요`
                  : "권장 규격: 400 x 400px 이상 (1:1 정방형) / 투명 PNG, SVG, JPG (최대 5MB)"}
            </p>
          </div>
        </div>

        {/* 이름 · URL · 소개 · 상태 */}
        <div className="grid min-w-0 gap-5 sm:grid-cols-2">
          <SettingsField
            id={fieldId("shopName")}
            label="스토어 명칭"
            required
            side={<FieldTag>VARCHAR(100)</FieldTag>}
            error={errors.shopName}
            help="소비자 화면 및 라이브 방송 송출 최상단에 고정 표시되는 공식 스토어명입니다."
          >
            <input
              id={fieldId("shopName")}
              value={draft.shopName}
              maxLength={SHOP_SETTINGS_LIMITS.shopName}
              onChange={(event) => setField("shopName", event.target.value)}
              aria-invalid={errors.shopName ? true : undefined}
              aria-describedby={describedBy(fieldId("shopName"), errors.shopName)}
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField
            id={fieldId("shopUrl")}
            label="스토어 지정 쇼핑몰 URL"
            required
            side={
              urlVerified ? (
                <FieldTag tone="mint">검증완료</FieldTag>
              ) : (
                <FieldTag tone="danger">중복확인 필요</FieldTag>
              )
            }
            error={errors.shopUrl ?? (urlMessage?.tone === "error" ? urlMessage.text : null)}
            help={
              urlMessage?.tone === "ok" ? (
                <span className="text-secondary">{urlMessage.text}</span>
              ) : (
                "영문 소문자, 숫자, 하이픈(-)만 가능하며 변경 시 이전 링크는 즉시 만료됩니다."
              )
            }
          >
            <div className="flex gap-2">
              <div className="flex min-w-0 flex-1 items-center rounded-lg border border-line-soft bg-page focus-within:border-secondary focus-within:bg-white focus-within:ring-2 focus-within:ring-secondary/20">
                <span className="shrink-0 pl-3 font-mono text-[11px] text-neutral-500">
                  livepick.kr/shops/@
                </span>
                <input
                  id={fieldId("shopUrl")}
                  value={draft.shopUrl}
                  onChange={(event) => setField("shopUrl", event.target.value.toLowerCase().trim())}
                  aria-invalid={errors.shopUrl || urlMessage?.tone === "error" ? true : undefined}
                  aria-describedby={describedBy(
                    fieldId("shopUrl"),
                    errors.shopUrl ?? urlMessage?.text
                  )}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-11 w-full min-w-0 bg-transparent pr-3 pl-0.5 font-mono text-sm text-neutral outline-none"
                />
              </div>
              <button
                type="button"
                onClick={onCheckUrl}
                disabled={!urlChanged || urlCheck.status === "checking"}
                className="h-11 shrink-0 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {urlCheck.status === "checking" ? "확인 중…" : "중복확인"}
              </button>
            </div>
          </SettingsField>

          <SettingsField
            id={fieldId("shopDescription")}
            label="스토어 한 줄 소개 (shop_bio)"
            className="sm:col-span-2"
            side={
              <span className="font-mono text-[11px] text-secondary">
                {draft.shopDescription.length} / {SHOP_SETTINGS_LIMITS.shopDescription}자
              </span>
            }
            error={errors.shopDescription}
            help="스토어 홈 헤더 및 라이브 채널 프로필 탐색에 노출됩니다."
          >
            <textarea
              id={fieldId("shopDescription")}
              value={draft.shopDescription}
              maxLength={SHOP_SETTINGS_LIMITS.shopDescription}
              rows={2}
              onChange={(event) => setField("shopDescription", event.target.value)}
              aria-invalid={errors.shopDescription ? true : undefined}
              aria-describedby={describedBy(fieldId("shopDescription"), errors.shopDescription)}
              className={cn(settingsInputClass, "h-auto min-h-16 resize-y py-2.5 leading-relaxed")}
            />
          </SettingsField>

          <div className="sm:col-span-2">
            <p id="settings-status-label" className="mb-2 text-[13px] font-semibold text-neutral">
              스토어 운영 상태 플래그 (shop_status)
            </p>
            {draft.operatingStatus ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  aria-labelledby="settings-status-label"
                  onClick={() => setField("operatingStatus", active ? "INACTIVE" : "ACTIVE")}
                  className={cn(
                    "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                    active ? "bg-secondary" : "bg-neutral-300"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform",
                      active && "translate-x-5"
                    )}
                  />
                </button>
                <span className="text-sm font-semibold text-neutral">
                  {active ? "영업중 (ACTIVE)" : "휴업 (INACTIVE)"}
                </span>
                <span className="text-[11px] text-neutral-500">
                  {active
                    ? "소비자에게 스토어와 상품이 정상 노출됩니다."
                    : "휴업 중에도 스토어는 보이지만 새 주문은 받지 않아요."}
                </span>
              </div>
            ) : (
              <p className="rounded-lg bg-surface px-3 py-2.5 text-xs text-neutral-500">
                {lockedStatusLabel} 상태에서는 영업/휴업을 바꿀 수 없어요.
              </p>
            )}
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}

/** 02 취급 카테고리 설정 */
export function CategorySection({
  draft,
  errors,
  setExtras,
  categories,
}: SettingsSectionProps & { categories: ShopCategoryOption[] }) {
  const current = categories.find((item) => item.categoryId === draft.extras.categoryId);
  return (
    <SettingsSection
      id="settings-category"
      number="02"
      title="취급 카테고리 설정"
      description="메인 라이브 큐레이션 및 추천 알고리즘 분류 기준"
      aside={
        current ? <SectionChip>현재 적용: {current.name} 카테고리 피드 반영 중</SectionChip> : null
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <SettingsField
          id={fieldId("categoryId")}
          label="스토어 대표 카테고리"
          required
          side={<FieldTag tone="mint">단일 필수</FieldTag>}
          error={errors.categoryId}
          help="스토어 대표 카테고리를 지정합니다. 상품 일괄 등록 및 라이브 메인 피드 추천 알고리즘의 1순위 분류 기준입니다."
        >
          <div className="relative">
            <DashboardIcon
              name="hanger"
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500"
            />
            <select
              id={fieldId("categoryId")}
              value={draft.extras.categoryId ?? ""}
              onChange={(event) =>
                setExtras((extras) => ({
                  ...extras,
                  categoryId: event.target.value ? Number(event.target.value) : null,
                }))
              }
              aria-invalid={errors.categoryId ? true : undefined}
              aria-describedby={describedBy(fieldId("categoryId"), errors.categoryId)}
              className={cn(settingsInputClass, "appearance-none pr-10 pl-10")}
            >
              <option value="">카테고리를 골라 주세요</option>
              {categories.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>
                  {category.name}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 fill-none stroke-neutral-500 stroke-2"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </SettingsField>

        <div className="rounded-xl border border-line-soft bg-page p-4 text-[11px] leading-relaxed text-neutral-500">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-neutral">
            <DashboardIcon name="info" size={14} className="text-secondary" />
            카테고리 노출 안내
          </p>
          지정된 메인 카테고리는 LIVE PICK 홈 상단 탐색 바 및 실시간 쇼핑 랭킹 집계 카테고리에 우선
          반영됩니다. 하위 세부 카테고리는 상품 개별 등록 시 설정할 수 있습니다.
        </div>
      </div>
    </SettingsSection>
  );
}

/** 03 와이드 채널아트 & 미디어 관리 */
export function BannerSection({ draft, setField, setExtras }: SettingsSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useObjectUrl();
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const banner = useShopMediaUpload("SHOP_BANNER", BANNER_RULE);
  const saved = draft.extras.banner;
  const src = preview ?? draft.banner.url;
  const uploading = banner.state.status === "uploading";

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const result = await banner.upload(file);
    if (result.status === "done") {
      setSize(null);
      setPreview(URL.createObjectURL(file));
      setField("banner", { mediaId: result.media.mediaId, url: result.media.fileUrl });
      setExtras((extras) => ({ ...extras, banner: { ...extras.banner, fileName: file.name } }));
    }
  };

  const remove = () => {
    setPreview(null);
    setSize(null);
    banner.reset();
    // 저장하면 PATCH bannerMediaId: "" (지우기)
    setField("banner", { mediaId: null, url: null });
    setExtras((extras) => ({ ...extras, banner: { ...extras.banner, fileName: null } }));
  };

  const actionClass =
    "inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <SettingsSection
      id="settings-banner"
      number="03"
      title="와이드 채널아트 & 미디어 관리"
      description="스토어 상단 와이드 배너 미리보기 (권장 해상도: 1920 x 600px, 16:5 와이드 포맷)"
      aside={
        <>
          <button
            type="button"
            className={actionClass}
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            배너 변경
          </button>
          <button
            type="button"
            className={actionClass}
            disabled
            title="이미지 자르기는 준비 중이에요"
          >
            영역 자르기 / 비율 조정
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={!src}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-danger hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            배너 삭제
          </button>
        </>
      }
    >
      <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-primary-deep sm:aspect-[16/5]">
        {src ? (
          <>
            <Image
              src={src}
              alt={`${draft.shopName} 와이드 배너`}
              fill
              sizes="(min-width: 1280px) 960px, 100vw"
              className="object-cover"
              unoptimized={src.startsWith("blob:")}
              onLoad={(event) =>
                setSize({
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                })
              }
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary-deep/90 via-primary-deep/55 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center gap-2 p-5 text-white sm:p-10">
              {saved.caption ? (
                <span className="w-fit rounded bg-white/15 px-2 py-0.5 text-[9px] tracking-[0.14em] sm:text-[10px]">
                  {saved.caption}
                </span>
              ) : null}
              <p className="text-xl font-bold tracking-tight sm:text-4xl">
                {shopUrlLabel(draft.shopUrl || "shop")} STUDIO
              </p>
              {draft.shopDescription ? (
                <p className="line-clamp-2 max-w-xl text-[11px] text-white/80 sm:text-sm">
                  {draft.shopDescription}
                </p>
              ) : null}
              <p className="mt-1 hidden flex-wrap gap-x-6 font-mono text-[10px] text-white/70 sm:flex">
                {saved.fileName ? <span>FILE: {saved.fileName}</span> : null}
                {size ? (
                  <span>
                    SIZE: {size.width} x {size.height}px
                  </span>
                ) : null}
              </p>
            </div>
          </>
        ) : (
          <div className="grid h-full place-items-center bg-surface text-center text-xs text-neutral-500">
            <span>
              <DashboardIcon name="image" size={28} className="mx-auto mb-2 text-neutral-400" />
              등록된 와이드 배너가 없어요
            </span>
          </div>
        )}
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void pick(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "mt-4 flex flex-col gap-3 rounded-xl border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between",
          dragging ? "border-secondary bg-tertiary/50" : "border-line bg-page"
        )}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-secondary">
            <DashboardIcon name="upload" size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-neutral">
              새 와이드 배너 드래그 앤 드롭 또는 파일 선택
            </p>
            <p
              className={cn(
                "mt-0.5 text-[11px]",
                banner.state.status === "error" ? "text-danger" : "text-neutral-500"
              )}
              role={banner.state.status === "error" ? "alert" : undefined}
            >
              {banner.state.status === "error"
                ? banner.state.message
                : uploading
                  ? "올리는 중…"
                  : banner.state.status === "done"
                    ? `${banner.state.fileName} 업로드 완료 · 저장하면 반영돼요`
                    : "권장 규격: 1920 x 600px, 최대 15MB (PNG, JPG, WEBP 지원)"}
            </p>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={BANNER_RULE.accept.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void pick(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="h-9 shrink-0 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary disabled:opacity-60"
        >
          내 PC에서 찾아보기
        </button>
      </div>
    </SettingsSection>
  );
}
