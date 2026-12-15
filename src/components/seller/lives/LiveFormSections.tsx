"use client";

import Image from "@/components/shared/media/AppImage";
import { useState, type ReactNode } from "react";

import { ImageUploadBox } from "@/components/seller/common/ImageUploadBox";
import { studioInputClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { FieldError, FieldLabel, ProductSection } from "@/components/seller/products/productFormUi";
import { Modal } from "@/components/shared/ui/Modal";
import { cn } from "@/lib/cn";
import {
  LIVE_CATEGORIES,
  SELLER_LIVE_RULES,
  TIME_OPTIONS,
  cleanHashtag,
  draftSchedule,
  endOptionBlock,
  kstDate,
  livesOnDate,
  minutesLabel,
  newHostKey,
  startOptionBlock,
  type LiveDraft,
  type LiveDraftErrors,
  type LiveSlot,
} from "@/lib/seller/sellerLiveRules";
import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";
import type { SellerProduct } from "@/service/product/manage/productManagePort";

import { HostAvatarUpload } from "./HostAvatarUpload";
import { LiveProductPicker } from "./LiveProductPicker";
import { liveMediaOptions } from "./liveMedia";

type SetField = <K extends keyof LiveDraft>(key: K, value: LiveDraft[K]) => void;
type Message = (tone: "success" | "error" | "info", text: string) => void;

const rules = SELLER_LIVE_RULES;
const won = (value: number) => `₩${value.toLocaleString("ko-KR")}`;

/** 방송 길이 (예: 1시간 30분). 시작·종료가 다 있을 때만 */
function durationLabel(draft: LiveDraft) {
  const { start, end } = draftSchedule(draft);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return `${minutesLabel(end - start)} 방송`;
}

const chipClass =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs transition-colors";

/** 01 기본 정보: 제목 · 설명 · 일정 · 썸네일 · 카테고리 · 해시태그 · 호스트 */
export function LiveBasicSection({
  shopUuid,
  draft,
  errors,
  now,
  slots,
  exceptLiveId,
  onChange,
  onMessage,
}: {
  shopUuid: string;
  draft: LiveDraft;
  errors: LiveDraftErrors;
  /** 지금 시각 (화면에서 계속 갱신된다) */
  now: number;
  /** 이 쇼핑몰의 다른 일정 (겹치는 시각은 고를 수 없다) */
  slots: LiveSlot[];
  exceptLiveId: string | null;
  onChange: SetField;
  onMessage: Message;
}) {
  const [tag, setTag] = useState("");
  const media = liveMediaOptions(shopUuid);
  const hostMedia = liveMediaOptions(shopUuid, "HOST_PHOTO");

  const addTag = () => {
    const value = cleanHashtag(tag);
    if (!value) return;
    if (draft.hashtags.length >= rules.hashtagMax) {
      onMessage("info", `해시태그는 ${rules.hashtagMax}개까지 넣을 수 있어요.`);
      return;
    }
    if (!draft.hashtags.includes(value)) onChange("hashtags", [...draft.hashtags, value]);
    setTag("");
  };

  const setHost = (key: string, patch: Partial<LiveDraft["hosts"][number]>) =>
    onChange(
      "hosts",
      draft.hosts.map((host) => (host.key === key ? { ...host, ...patch } : host))
    );

  return (
    <ProductSection id="live-basic" number="01" title="기본 정보" required="*필수">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <FieldLabel
              htmlFor="live-title"
              required
              hint={`${draft.title.trim().length}/${rules.titleMax}`}
            >
              방송 제목
            </FieldLabel>
            <input
              id="live-title"
              value={draft.title}
              onChange={(event) => onChange("title", event.target.value)}
              maxLength={rules.titleMax}
              placeholder="예) 봄 신상 라이브"
              aria-invalid={Boolean(errors.title) || undefined}
              aria-describedby="live-title-error"
              className={studioInputClass}
            />
            <FieldError id="live-title-error" message={errors.title} />
          </div>

          <div>
            <FieldLabel
              htmlFor="live-description"
              hint={`${draft.description.trim().length}/${rules.descriptionMax}`}
            >
              방송 설명
            </FieldLabel>
            <textarea
              id="live-description"
              value={draft.description}
              onChange={(event) => onChange("description", event.target.value)}
              maxLength={rules.descriptionMax}
              rows={3}
              placeholder="시청자에게 보여 줄 방송 소개를 적어 주세요."
              aria-invalid={Boolean(errors.description) || undefined}
              aria-describedby="live-description-error"
              className={cn(studioInputClass, "h-auto resize-none py-3 leading-relaxed")}
            />
            <FieldError id="live-description-error" message={errors.description} />
          </div>

          <ScheduleField
            draft={draft}
            error={errors.schedule}
            now={now}
            slots={slots}
            exceptLiveId={exceptLiveId}
            onChange={onChange}
          />
        </div>

        <div>
          <FieldLabel htmlFor="live-thumbnail" required hint={`${rules.imageMaxMb}MB`}>
            방송 썸네일
          </FieldLabel>
          <ImageUploadBox
            {...media}
            id="live-thumbnail"
            value={draft.thumbnail}
            onChange={(value) => onChange("thumbnail", value)}
            title={
              <>
                이미지를 드래그하거나{" "}
                <span className="font-semibold text-secondary underline">파일 찾기</span>
              </>
            }
            guide={`JPG · PNG · WEBP · ${rules.imageMaxMb}MB 이하 (세로 9:16 권장)`}
            invalid={Boolean(errors.thumbnail)}
            describedBy="live-thumbnail-error"
            className="[&>label]:aspect-[3/4] [&>label]:max-h-80"
          />
          <FieldError id="live-thumbnail-error" message={errors.thumbnail} />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-5 border-t border-line-soft pt-5">
        <fieldset id="live-category" className="scroll-mt-32">
          <legend className="mb-1.5 flex w-full items-center justify-between text-xs font-semibold text-neutral">
            <span>
              카테고리<span className="ml-0.5 text-danger">*</span>
            </span>
            <span className="font-mono text-[10px] font-normal text-neutral-400">1개 선택</span>
          </legend>
          <div
            className="flex flex-wrap gap-1.5"
            role="radiogroup"
            aria-describedby="live-category-error"
          >
            {LIVE_CATEGORIES.map((item) => {
              const active = draft.category === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange("category", item.value)}
                  className={cn(
                    chipClass,
                    active
                      ? "border-primary bg-primary font-semibold text-white"
                      : "border-line-soft bg-white text-neutral-700 hover:border-secondary"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <FieldError id="live-category-error" message={errors.category} />
        </fieldset>

        <div>
          <FieldLabel
            htmlFor="live-hashtag"
            hint={`${draft.hashtags.length}/${rules.hashtagMax} · 각 ${rules.hashtagLengthMax}자`}
          >
            해시태그
          </FieldLabel>
          <div
            className={cn(
              "flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-line-soft bg-white px-2 py-1.5 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20",
              errors.hashtags && "border-danger"
            )}
          >
            {draft.hashtags.map((item) => (
              <span
                key={item}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-tertiary px-2 text-xs font-medium text-secondary"
              >
                #{item}
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      "hashtags",
                      draft.hashtags.filter((value) => value !== item)
                    )
                  }
                  aria-label={`${item} 해시태그 지우기`}
                  className="text-secondary/70 hover:text-danger"
                >
                  <DashboardIcon name="x" size={11} />
                </button>
              </span>
            ))}
            {draft.hashtags.length < rules.hashtagMax ? (
              <input
                id="live-hashtag"
                value={tag}
                onChange={(event) => setTag(event.target.value)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addTag();
                  }
                  if (event.key === "Backspace" && !tag && draft.hashtags.length > 0)
                    onChange("hashtags", draft.hashtags.slice(0, -1));
                }}
                onBlur={addTag}
                maxLength={rules.hashtagLengthMax + 1}
                placeholder={draft.hashtags.length === 0 ? "입력 후 Enter (예: 봄코디)" : "추가"}
                aria-describedby="live-hashtag-error"
                className="h-7 min-w-28 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-neutral-400"
              />
            ) : null}
          </div>
          <FieldError id="live-hashtag-error" message={errors.hashtags} />
        </div>

        <fieldset id="live-hosts" className="scroll-mt-32">
          <legend className="mb-1.5 flex w-full items-center justify-between text-xs font-semibold text-neutral">
            <span>
              호스트<span className="ml-0.5 text-danger">*</span>
            </span>
            <span className="font-mono text-[10px] font-normal text-neutral-400">
              {draft.hosts.length}/{rules.hostMax}명 · 이름 필수 · 사진 선택
            </span>
          </legend>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-2">
            {draft.hosts.map((host, index) => (
              <li
                key={host.key}
                className="flex items-center gap-3 rounded-xl border border-line-soft bg-page/50 p-2.5"
              >
                <HostAvatarUpload
                  {...hostMedia}
                  id={`live-host-photo-${host.key}`}
                  label={`호스트 ${index + 1} 사진`}
                  value={host.image}
                  onChange={(image) => setHost(host.key, { image })}
                  onError={(text) => onMessage("error", text)}
                />
                <label className="min-w-0 flex-1">
                  <span className="sr-only">호스트 {index + 1} 이름</span>
                  <input
                    value={host.nickname}
                    onChange={(event) => setHost(host.key, { nickname: event.target.value })}
                    maxLength={rules.hostNameMax}
                    placeholder={`호스트 ${index + 1} 이름`}
                    aria-invalid={(Boolean(errors.hosts) && !host.nickname.trim()) || undefined}
                    className={cn(studioInputClass, "h-10")}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      "hosts",
                      draft.hosts.filter((item) => item.key !== host.key)
                    )
                  }
                  disabled={draft.hosts.length <= 1}
                  aria-label={`호스트 ${index + 1} 빼기`}
                  className="grid size-8 shrink-0 place-items-center rounded-md text-neutral-400 hover:bg-white hover:text-danger disabled:invisible"
                >
                  <DashboardIcon name="trash" size={15} />
                </button>
              </li>
            ))}
            {draft.hosts.length < rules.hostMax ? (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onChange("hosts", [
                      ...draft.hosts,
                      { key: newHostKey(), nickname: "", image: null },
                    ])
                  }
                  className="flex h-full min-h-[68px] w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line text-xs font-medium text-neutral-500 transition-colors hover:border-secondary hover:text-secondary"
                >
                  <DashboardIcon name="userPlus" size={15} />
                  호스트 추가
                </button>
              </li>
            ) : null}
          </ul>
          <FieldError id="live-host-error" message={errors.hosts} />
        </fieldset>
      </div>
    </ProductSection>
  );
}

/** 02 방송 설정: 채팅 활성화 · 비활성화 */
export function LiveSettingSection({ draft, onChange }: { draft: LiveDraft; onChange: SetField }) {
  const options = [
    {
      value: true,
      title: "채팅 활성화",
      text: "시청자가 방송 중 채팅을 보낼 수 있어요. 판매자·진행자 메시지는 상단에 고정돼요.",
    },
    {
      value: false,
      title: "채팅 비활성화",
      text: "시청자 채팅을 막고 방송만 송출해요. 방송 중에도 다시 켤 수 있어요.",
    },
  ];
  return (
    <ProductSection id="live-setting" number="02" title="방송 설정">
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="채팅 설정">
        {options.map((option) => {
          const active = draft.chatEnabled === option.value;
          return (
            <button
              key={option.title}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange("chatEnabled", option.value)}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                active
                  ? "border-secondary bg-tertiary/40 ring-1 ring-secondary"
                  : "border-line-soft bg-white hover:border-secondary"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                  active ? "border-secondary" : "border-line"
                )}
                aria-hidden="true"
              >
                {active ? <span className="size-2 rounded-full bg-secondary" /> : null}
              </span>
              <span>
                <span className="block text-sm font-semibold text-neutral">{option.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-neutral-500">
                  {option.text}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </ProductSection>
  );
}

/** 03 라이브 상품 연결 (상품 + 옵션, 1~5개) */
export function LiveProductSection({
  draft,
  errors,
  products,
  emptyReason,
  onChange,
  onMessage,
}: {
  draft: LiveDraft;
  errors: LiveDraftErrors;
  products: SellerProduct[];
  emptyReason: string | null;
  onChange: SetField;
  onMessage: Message;
}) {
  const full = draft.products.length >= rules.productMax;

  /** 옵션을 누르면 바로 연결 */
  const add = (productId: string, optionId: string) => {
    if (full) {
      onMessage("info", `상품은 최대 ${rules.productMax}개까지 연결할 수 있어요.`);
      return;
    }
    if (
      draft.products.some(
        (item) => item.productId === productId && item.productOptionId === optionId
      )
    ) {
      onMessage("info", "이미 연결한 상품 옵션이에요.");
      return;
    }
    onChange("products", [...draft.products, { productId, productOptionId: optionId }]);
  };

  const move = (index: number, step: -1 | 1) => {
    const next = [...draft.products];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(index + step, 0, item);
    onChange("products", next);
  };

  return (
    <ProductSection
      id="live-products"
      number="03"
      title="라이브 상품 연결"
      required="*필수"
      aside={`최소 1개 · 최대 ${rules.productMax}개 (${draft.products.length}/${rules.productMax})`}
    >
      <LiveProductPicker
        products={products}
        emptyReason={emptyReason}
        picked={draft.products}
        full={full}
        onPick={add}
      />

      {draft.products.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-line py-8 text-center text-xs text-neutral-500">
          방송에서 판매할 상품 옵션을 1개 이상 연결해 주세요.
        </p>
      ) : (
        <ol className="mt-3 flex flex-col gap-2">
          {draft.products.map((item, index) => {
            const found = products.find((entry) => entry.productId === item.productId);
            const option = found?.options.find((entry) => entry.optionId === item.productOptionId);
            const price = found ? (found.salePrice ?? found.price) + (option?.extraPrice ?? 0) : 0;
            return (
              <li
                key={`${item.productId}-${item.productOptionId}`}
                className="flex items-center gap-3 rounded-xl border border-line-soft bg-white p-2.5"
              >
                <span className="w-5 text-center font-mono text-[11px] font-bold text-neutral-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-page">
                  <Image
                    src={found?.thumbnailUrl}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-neutral">
                    {found?.productName ?? "찾을 수 없는 상품"}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-neutral-500">
                    {option ? [option.color, option.size].filter(Boolean).join(" / ") : "옵션 없음"}
                    {found ? ` · ${won(price)}` : ""}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`${index + 1}번 상품 위로`}
                    className="grid size-7 place-items-center rounded-md text-neutral-400 hover:bg-page hover:text-neutral disabled:opacity-30"
                  >
                    <DashboardIcon name="chevronLeft" size={13} className="rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === draft.products.length - 1}
                    aria-label={`${index + 1}번 상품 아래로`}
                    className="grid size-7 place-items-center rounded-md text-neutral-400 hover:bg-page hover:text-neutral disabled:opacity-30"
                  >
                    <DashboardIcon name="chevronRight" size={13} className="rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        "products",
                        draft.products.filter((_, position) => position !== index)
                      )
                    }
                    aria-label={`${index + 1}번 상품 빼기`}
                    className="grid size-7 place-items-center rounded-md text-neutral-400 hover:bg-page hover:text-danger"
                  >
                    <DashboardIcon name="trash" size={14} />
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <FieldError id="live-products-error" message={errors.products} />
    </ProductSection>
  );
}

/** 04 쿠폰 연결 (라이브 쿠폰만, 5개까지) */
export function LiveCouponSection({
  draft,
  errors,
  coupons,
  onChange,
  children,
}: {
  draft: LiveDraft;
  errors: LiveDraftErrors;
  coupons: ShopCoupon[];
  onChange: SetField;
  /** 새 라이브 쿠폰 만들기 */
  children?: ReactNode;
}) {
  const full = draft.couponIds.length >= rules.couponMax;
  const toggle = (couponId: string) =>
    onChange(
      "couponIds",
      draft.couponIds.includes(couponId)
        ? draft.couponIds.filter((id) => id !== couponId)
        : [...draft.couponIds, couponId]
    );

  return (
    <ProductSection
      id="live-coupons"
      number="04"
      title="쿠폰 연결"
      aside={`선택 · 최대 ${rules.couponMax}개 (${draft.couponIds.length}/${rules.couponMax})`}
    >
      <p className="mb-3 flex items-start gap-1.5 rounded-lg bg-page px-3 py-2 text-[11px] leading-relaxed text-neutral-500">
        <DashboardIcon name="info" size={13} className="mt-0.5 shrink-0 text-secondary" />
        라이브 쿠폰만 등록 가능합니다. 쿠폰 관리 또는 아래 [새 라이브 쿠폰 만들기] 로 바로 만들 수
        있고, 시청자 수 조건이 있는 쿠폰은 조건을 넘으면 방송 화면에 자동으로 공개돼요.
      </p>
      {coupons.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line py-8 text-center text-xs text-neutral-500">
          연결할 수 있는 라이브 쿠폰이 없어요.
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-2">
          {coupons.map((coupon) => {
            const checked = draft.couponIds.includes(coupon.shopCouponId);
            const amount =
              coupon.discountType === "PERCENT"
                ? `${coupon.discountRate ?? 0}%`
                : won(coupon.discountAmount ?? 0);
            return (
              <li key={coupon.shopCouponId}>
                <label
                  className={cn(
                    "flex h-full cursor-pointer items-stretch overflow-hidden rounded-xl border transition-colors",
                    checked
                      ? "border-secondary ring-1 ring-secondary"
                      : "border-line-soft hover:border-secondary",
                    !checked && full && "cursor-not-allowed opacity-50"
                  )}
                >
                  <span className="flex w-24 shrink-0 flex-col items-center justify-center bg-primary px-2 text-center text-white">
                    <span className="text-[9px] font-bold tracking-wider text-accent">LIVE</span>
                    <span className="mt-0.5 text-sm font-bold tabular-nums">{amount}</span>
                  </span>
                  <span className="min-w-0 flex-1 border-l border-dashed border-line-soft bg-white px-3 py-2.5">
                    <span className="block truncate text-xs font-semibold text-neutral">
                      {coupon.couponName}
                    </span>
                    <span className="mt-1 block text-[11px] text-neutral-500">
                      {(coupon.minimumOrderAmount ?? 0).toLocaleString("ko-KR")}원 이상 ·{" "}
                      {coupon.unlockViewerCount
                        ? `시청자 ${coupon.unlockViewerCount.toLocaleString("ko-KR")}명 돌파 시 공개`
                        : "방송 시작 시 공개"}
                    </span>
                  </span>
                  <span className="grid w-10 shrink-0 place-items-center bg-white">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && full}
                      onChange={() => toggle(coupon.shopCouponId)}
                      aria-label={`${coupon.couponName} 연결`}
                      className="size-4 accent-primary"
                    />
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {children ? <div className="mt-3">{children}</div> : null}
      <FieldError id="live-coupons-error" message={errors.coupons} />
    </ProductSection>
  );
}

/**
 * 방송 일정: 날짜 + 시작·종료 시각 (10분 간격).
 * 지난 시각 · 다른 라이브와 겹치는 시각 · 최소 10분이 안 되는 종료 시각은 고를 수 없다.
 */
function ScheduleField({
  draft,
  error,
  now,
  slots,
  exceptLiveId,
  onChange,
}: {
  draft: LiveDraft;
  error?: string;
  now: number;
  slots: LiveSlot[];
  exceptLiveId: string | null;
  onChange: SetField;
}) {
  const today = kstDate(now);
  const dayCount = draft.date ? livesOnDate(draft.date, slots, exceptLiveId) : 0;
  const dayFull = dayCount >= rules.maxDailyLives;

  // 수정 화면처럼 10분 간격이 아닌 시각이 이미 있으면 목록에 넣어 둔다
  const withCurrent = (value: string) =>
    value && !TIME_OPTIONS.includes(value) ? [...TIME_OPTIONS, value].sort() : TIME_OPTIONS;

  // 날짜를 안 골랐거나 그 날짜가 꽉 찼으면 시각을 고를 수 없다
  const timeLocked = !draft.date || dayFull;
  // 고를 수 없는 시각을 누르면 이유를 팝업으로 알려 주고 값은 그대로 둔다
  const [invalid, setInvalid] = useState<string | null>(null);
  const startBlock = (clock: string) =>
    timeLocked ? null : startOptionBlock(draft.date, clock, now, slots, exceptLiveId);
  const endBlock = (clock: string) =>
    timeLocked ? null : endOptionBlock(draft.date, draft.startTime, clock, slots, exceptLiveId);

  /** 날짜·시작이 바뀌어 지금 고른 값이 안 되면 비운다 */
  const pickDate = (date: string) => {
    onChange("date", date);
    if (date && livesOnDate(date, slots, exceptLiveId) >= rules.maxDailyLives) {
      onChange("startTime", "");
      onChange("endTime", "");
    } else if (
      date &&
      draft.startTime &&
      startOptionBlock(date, draft.startTime, now, slots, exceptLiveId)
    ) {
      onChange("startTime", "");
      onChange("endTime", "");
    } else if (
      date &&
      draft.startTime &&
      draft.endTime &&
      endOptionBlock(date, draft.startTime, draft.endTime, slots, exceptLiveId)
    )
      onChange("endTime", "");
  };
  const pickStart = (clock: string) => {
    const block = clock ? startOptionBlock(draft.date, clock, now, slots, exceptLiveId) : null;
    if (block) {
      setInvalid(
        block === "지난 시각"
          ? `올바르지 않은 시간이에요. ${clock} 은(는) 이미 지난 시각이에요.`
          : `${clock} 에 시작하면 다른 라이브 일정과 겹쳐요. 비어 있는 시각을 골라 주세요.`
      );
      return;
    }
    onChange("startTime", clock);
    if (!clock) return;
    const end = draft.endTime;
    if (!end || endOptionBlock(draft.date, clock, end, slots, exceptLiveId)) {
      // 종료는 기본 1시간 뒤 (안 되면 고를 수 있는 가장 가까운 시각)
      const next = TIME_OPTIONS.filter((value) => value > clock);
      const hourLater = next.find(
        (value) =>
          Date.parse(`${draft.date}T${value}:00+09:00`) -
            Date.parse(`${draft.date}T${clock}:00+09:00`) >=
          60 * 60_000
      );
      const candidates = hourLater ? [hourLater, ...next] : next;
      onChange(
        "endTime",
        candidates.find(
          (value) => !endOptionBlock(draft.date, clock, value, slots, exceptLiveId)
        ) ?? ""
      );
    }
  };

  const pickEnd = (clock: string) => {
    const block = clock
      ? endOptionBlock(draft.date, draft.startTime, clock, slots, exceptLiveId)
      : null;
    if (block) {
      setInvalid(
        clock <= draft.startTime
          ? `올바르지 않은 시간이에요. 종료 시각(${clock})은 시작 시각(${draft.startTime})보다 늦어야 해요.`
          : block === "다른 라이브와 겹침"
            ? `${draft.startTime} ~ ${clock} 은(는) 다른 라이브 일정과 겹쳐요. 다른 시각을 골라 주세요.`
            : `올바르지 않은 시간이에요. 방송은 최소 ${rules.minDurationMinutes}분 이상이어야 해요.`
      );
      return;
    }
    onChange("endTime", clock);
  };

  const selectClass = cn(studioInputClass, "appearance-auto pr-2 tabular-nums");

  return (
    <fieldset id="live-schedule" className="scroll-mt-32">
      <Modal
        open={invalid !== null}
        onClose={() => setInvalid(null)}
        title="방송 일정을 확인해 주세요"
      >
        <p>{invalid}</p>
      </Modal>
      <legend className="mb-1.5 text-xs font-semibold text-neutral">
        방송 일정<span className="ml-0.5 text-danger">*</span>
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        <label className="w-full sm:w-44">
          <span className="sr-only">방송 날짜</span>
          <input
            type="date"
            value={draft.date}
            min={today}
            onChange={(event) => {
              const value = event.target.value;
              // 지난 날짜는 직접 입력해도 받지 않는다
              if (value && value < today) {
                setInvalid("올바르지 않은 날짜예요. 지난 날짜는 고를 수 없어요.");
                return;
              }
              pickDate(value);
            }}
            aria-invalid={Boolean(error) || dayFull || undefined}
            aria-describedby="live-schedule-error live-schedule-info"
            className={studioInputClass}
          />
        </label>
        <div className="flex flex-1 items-center gap-2 sm:flex-none">
          <label className="min-w-0 flex-1 sm:w-32 sm:flex-none">
            <span className="sr-only">시작 시각</span>
            <select
              value={draft.startTime}
              onChange={(event) => pickStart(event.target.value)}
              disabled={timeLocked}
              aria-invalid={Boolean(error) || undefined}
              className={selectClass}
            >
              <option value="">시작</option>
              {withCurrent(draft.startTime).map((clock) => {
                const block = startBlock(clock);
                return (
                  <option key={clock} value={clock}>
                    {block ? `${clock} · ${block}` : clock}
                  </option>
                );
              })}
            </select>
          </label>
          <span className="text-xs text-neutral-400" aria-hidden="true">
            ~
          </span>
          <label className="min-w-0 flex-1 sm:w-32 sm:flex-none">
            <span className="sr-only">종료 시각</span>
            <select
              value={draft.endTime}
              onChange={(event) => pickEnd(event.target.value)}
              disabled={timeLocked || !draft.startTime}
              aria-invalid={Boolean(error) || undefined}
              className={selectClass}
            >
              <option value="">종료</option>
              {withCurrent(draft.endTime).map((clock) => {
                const block = endBlock(clock);
                return (
                  <option key={clock} value={clock}>
                    {block ? `${clock} · ${block}` : clock}
                  </option>
                );
              })}
            </select>
          </label>
        </div>
        {durationLabel(draft) ? (
          <span className="rounded-md bg-tertiary px-2 py-1 text-[11px] font-semibold text-secondary">
            {durationLabel(draft)}
          </span>
        ) : null}
      </div>
      {draft.date ? (
        <p
          className={cn(
            "mt-2 text-[11px]",
            dayFull ? "font-semibold text-danger" : "text-neutral-500"
          )}
        >
          {dayFull
            ? `이 날짜에는 이미 라이브가 ${dayCount}개 있어 더 만들 수 없어요. 다른 날짜를 골라 주세요.`
            : `이 날짜에 잡힌 라이브 ${dayCount}/${rules.maxDailyLives}개`}
        </p>
      ) : null}
      <p
        id="live-schedule-info"
        className="mt-2 flex items-start gap-1.5 rounded-lg bg-page px-3 py-2 text-[11px] leading-relaxed text-neutral-500"
      >
        <DashboardIcon name="info" size={13} className="mt-0.5 shrink-0 text-secondary" />
        최소 {rules.minDurationMinutes}분 · 일정 중복 불가 · 예정 라이브 전체{" "}
        {rules.maxScheduledLives}개 / 같은 날짜 {rules.maxDailyLives}개까지 · 예정 시각부터 방송을
        시작할 수 있고, {rules.autoCancelMinutes}분 뒤까지 시작하지 않으면 자동 취소
      </p>
      <FieldError id="live-schedule-error" message={error} />
    </fieldset>
  );
}
