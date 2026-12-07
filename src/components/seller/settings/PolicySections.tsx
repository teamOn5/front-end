"use client";

import Link from "next/link";
import { type ReactNode, useState, useTransition } from "react";

import { requestBusinessVerificationAction } from "@/app/(seller)/studio/[shopUuid]/(owner)/settings/actions";
import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { SHOP_SETTINGS_LIMITS, type ShopSettingsField } from "@/lib/seller/shopSettingsRules";
import type {
  ShopBusinessInfo,
  ShopSettingsExtras,
  VerificationStatus,
} from "@/service/shop/settings/shopSettingsPort";

import { kstDateTime, won } from "./settingsFormat";
import { fieldId, type SettingsSectionProps } from "./settingsTypes";
import {
  describedBy,
  FieldTag,
  SectionChip,
  SettingsField,
  SettingsSection,
  settingsInputClass,
} from "./settingsUi";

const VERIFICATION: Record<VerificationStatus, { label: string; className: string }> = {
  VERIFIED: { label: "인증 완료", className: "text-secondary" },
  PENDING: { label: "인증 심사중", className: "text-neutral-500" },
  REJECTED: { label: "인증 반려", className: "text-danger" },
};

type BusinessSectionProps = {
  shopUuid: string;
  businessInfo: ShopBusinessInfo | null;
  account: ShopSettingsExtras["settlementAccount"];
  settlementHref: string;
  onBusinessInfoChange: (info: ShopBusinessInfo) => void;
};

/** 04 사업자 등록 및 정산 수납 계좌 (보기 전용. 사업자 정보 수정은 인증 절차가 따로 있다) */
export function BusinessSection({
  shopUuid,
  businessInfo,
  account,
  settlementHref,
  onBusinessInfoChange,
}: BusinessSectionProps) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const verification = businessInfo ? VERIFICATION[businessInfo.verificationStatus] : null;

  const requestAgain = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await requestBusinessVerificationAction(shopUuid);
      if (result.ok) {
        onBusinessInfoChange(result.data);
        setMessage({
          tone: "ok",
          text: "인증을 다시 요청했어요. 심사 결과는 알림으로 알려 드려요.",
        });
      } else {
        setMessage({ tone: "error", text: result.message });
      }
    });
  };

  return (
    <SettingsSection
      id="settings-business"
      number="04"
      title="사업자 등록 및 정산 수납 계좌"
      description="전자상거래법 준수 규정 및 자동 정산 프로세스를 위한 공식 법인 금융 정보"
      aside={
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary">
          <DashboardIcon name="shieldCheck" size={14} />
          256-BIT 금융 암호화 보안 구역
        </span>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {/* 사업자 정보 */}
        <div className="rounded-xl border border-line-soft bg-page p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-neutral">
              <DashboardIcon name="store" size={16} className="text-secondary" />
              사업자 정보 (국세청 실시간 연동)
            </h3>
            {businessInfo ? (
              <FieldTag>
                {businessInfo.businessName.includes("주식회사") ? "법인사업자" : "개인사업자"}
              </FieldTag>
            ) : null}
          </div>
          {businessInfo && verification ? (
            <>
              <dl className="grid gap-2 text-xs">
                <InfoRow label="법인 상호명" value={businessInfo.businessName} />
                <InfoRow
                  label="대표자 성명"
                  value={businessInfo.representativeName}
                  extra={
                    <span
                      className={cn("ml-1.5 text-[10px] font-semibold", verification.className)}
                    >
                      ● {verification.label}
                    </span>
                  }
                />
                <InfoRow
                  label="사업자등록번호"
                  value={<span className="font-mono">{businessInfo.businessNumber}</span>}
                  extra={
                    businessInfo.verificationStatus === "VERIFIED" ? (
                      <span className="ml-1.5">
                        <FieldTag tone="mint">정상</FieldTag>
                      </span>
                    ) : null
                  }
                />
                <InfoRow
                  label="통신판매업 신고번호"
                  value={businessInfo.ecommerceLicenseNumber ?? "-"}
                />
                <div className="rounded-lg bg-white px-3 py-2.5">
                  <dt className="text-[10px] text-neutral-500">사업장 소재지</dt>
                  <dd className="mt-1 font-semibold text-neutral">
                    {businessInfo.businessAddress}
                  </dd>
                </div>
              </dl>
              {businessInfo.verificationStatus === "REJECTED" ? (
                <div className="mt-3 rounded-lg border border-danger/20 bg-danger/5 p-3 text-[11px] text-danger">
                  <p className="font-semibold">반려 사유</p>
                  <p className="mt-0.5 leading-relaxed">
                    {businessInfo.rejectionReason ?? "사유가 등록되지 않았어요."}
                  </p>
                  <button
                    type="button"
                    onClick={requestAgain}
                    disabled={pending}
                    className="mt-2 inline-flex h-8 items-center gap-1 rounded-lg bg-white px-2.5 text-[11px] font-semibold text-neutral-700 ring-1 ring-line hover:text-primary disabled:opacity-60"
                  >
                    <DashboardIcon name="refresh" size={13} />
                    {pending ? "요청 중…" : "사업자 인증 다시 요청"}
                  </button>
                </div>
              ) : businessInfo.verificationStatus === "VERIFIED" && businessInfo.verifiedAt ? (
                <p className="mt-3 text-[10px] text-neutral-500">
                  최종 인증 일시: {kstDateTime(businessInfo.verifiedAt)} KST
                </p>
              ) : (
                <p className="mt-3 text-[10px] text-neutral-500">
                  관리자가 사업자 정보를 확인하고 있어요.
                </p>
              )}
              {message ? (
                <p
                  role={message.tone === "error" ? "alert" : "status"}
                  className={cn(
                    "mt-2 text-[11px]",
                    message.tone === "error" ? "text-danger" : "text-secondary"
                  )}
                >
                  {message.text}
                </p>
              ) : null}
            </>
          ) : (
            <p className="rounded-lg bg-white px-3 py-6 text-center text-xs text-neutral-500">
              등록된 사업자 정보가 없어요.
            </p>
          )}
        </div>

        {/* 정산 계좌 (백엔드 없음 → 보기만) */}
        <div className="rounded-xl border border-line-soft bg-page p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <h3 className="flex items-start gap-1.5 text-sm font-semibold text-neutral">
              <DashboardIcon name="bank" size={16} className="mt-0.5 shrink-0 text-secondary" />
              정산 입금 수납 계좌 (주 1회 자동 정산)
            </h3>
            {account.nameVerified ? <FieldTag tone="mint">실명 일치 확인됨</FieldTag> : null}
          </div>
          <div className="rounded-xl bg-primary-deep p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <span className="grid size-6 place-items-center rounded-full bg-secondary text-[9px]">
                  {account.bankName.slice(0, 2)}
                </span>
                {account.bankName}
              </p>
              <span className="text-[10px] text-white/60">주계좌</span>
            </div>
            <p className="mt-4 font-mono text-base tracking-wider sm:text-lg">
              {account.maskedNumber}
            </p>
            <p className="mt-1 text-[10px] text-white/60">예금주: {account.holderName}</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled
              title="본인인증 연동은 준비 중이에요"
              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-white text-[11px] font-semibold text-neutral-500 disabled:cursor-not-allowed"
            >
              <DashboardIcon name="lock" size={13} />
              계좌 변경 본인인증
            </button>
            <Link
              href={settlementHref}
              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-white text-[11px] font-semibold text-neutral-700 transition-colors hover:border-secondary hover:text-primary"
            >
              <DashboardIcon name="fileText" size={13} />
              정산 내역서 조회
            </Link>
          </div>
          <ul className="mt-3 list-disc space-y-0.5 pl-4 text-[10px] leading-relaxed text-neutral-500">
            <li>정산 주기: 매주 화요일 (구매확정 건 기준 익영업일 입금)</li>
            <li>세금계산서: 매월 10일 국세청 홈택스 자동 역발행 연동</li>
          </ul>
        </div>
      </div>
    </SettingsSection>
  );
}

function InfoRow({ label, value, extra }: { label: string; value: ReactNode; extra?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2.5">
      <dt className="shrink-0 text-[10px] text-neutral-500">{label}</dt>
      <dd className="flex min-w-0 items-center justify-end text-right font-semibold text-neutral">
        <span className="min-w-0 break-keep">{value}</span>
        {extra}
      </dd>
    </div>
  );
}

/** 숫자만 받는 금액 입력 (보여 줄 때는 쉼표) */
function FeeInput({
  field,
  label,
  tag,
  unit,
  help,
  value,
  error,
  onChange,
}: {
  field: ShopSettingsField;
  label: string;
  tag: string;
  unit: string;
  help: string;
  value: number;
  error?: string;
  onChange: (value: number) => void;
}) {
  const id = fieldId(field);
  return (
    <SettingsField
      id={id}
      label={label}
      required
      side={<FieldTag>{tag}</FieldTag>}
      error={error}
      help={help}
    >
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          value={won(value)}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "").slice(0, 7);
            onChange(digits ? Number(digits) : 0);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error)}
          className={cn(settingsInputClass, "pr-16 font-mono")}
        />
        <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-neutral-500">
          {unit}
        </span>
      </div>
    </SettingsField>
  );
}

/** 05 배송비 정책 및 교환/반품 기준 (백엔드 없음 → 임시 저장) */
export function ShippingSection({ draft, errors, setExtras }: SettingsSectionProps) {
  const { shipping } = draft.extras;
  const setShipping = (patch: Partial<ShopSettingsExtras["shipping"]>) =>
    setExtras((extras) => ({ ...extras, shipping: { ...extras.shipping, ...patch } }));

  return (
    <SettingsSection
      id="settings-shipping"
      number="05"
      title="배송비 정책 및 교환/반품 기준"
      description="소비자 결제창 및 라이브 실시간 주문서에 기본 계산되는 운임 공식"
      aside={<SectionChip>기본 계약 택배사: {shipping.courier}</SectionChip>}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <FeeInput
          field="baseFee"
          label="기본 판매 배송비"
          tag="delivery_fee"
          unit="원"
          help="묶음 배송 상품 기본 적용 금액"
          value={shipping.baseFee}
          error={errors.baseFee}
          onChange={(baseFee) => setShipping({ baseFee })}
        />
        <FeeInput
          field="freeThreshold"
          label="무료배송 조건 금액"
          tag="free_condition"
          unit="원 이상"
          help="장바구니 총 결제 기준 무료 전환"
          value={shipping.freeThreshold}
          error={errors.freeThreshold}
          onChange={(freeThreshold) => setShipping({ freeThreshold })}
        />
        <FeeInput
          field="remoteExtraFee"
          label="제주/도서산간 추가운임"
          tag="extra_fee"
          unit="원 추가"
          help="특수지역 자동 계산 부과 요금"
          value={shipping.remoteExtraFee}
          error={errors.remoteExtraFee}
          onChange={(remoteExtraFee) => setShipping({ remoteExtraFee })}
        />
      </div>

      <fieldset className="mt-5 rounded-xl border border-line-soft bg-page p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <legend className="contents">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-neutral">
              <DashboardIcon name="truck" size={16} className="text-secondary" />
              기본 반품/회수지 물류센터 주소
            </span>
          </legend>
          <button
            type="button"
            disabled
            title="주소 검색은 준비 중이에요. 직접 입력해 주세요."
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold text-neutral-500 disabled:cursor-not-allowed"
          >
            <DashboardIcon name="search" size={13} />
            우편번호 검색
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)]">
          <AddressInput
            field="returnZipCode"
            label="우편번호"
            value={shipping.returnZipCode}
            error={errors.returnZipCode}
            inputMode="numeric"
            onChange={(returnZipCode) =>
              setShipping({ returnZipCode: returnZipCode.replace(/\D/g, "").slice(0, 5) })
            }
          />
          <AddressInput
            field="returnAddress"
            label="기본 주소"
            value={shipping.returnAddress}
            error={errors.returnAddress}
            onChange={(returnAddress) => setShipping({ returnAddress })}
          />
          <AddressInput
            field="returnAddressDetail"
            label="상세 주소"
            value={shipping.returnAddressDetail}
            onChange={(returnAddressDetail) => setShipping({ returnAddressDetail })}
          />
        </div>
        {errors.returnZipCode || errors.returnAddress ? (
          <p role="alert" className="mt-1.5 text-xs text-danger">
            {errors.returnZipCode ?? errors.returnAddress}
          </p>
        ) : (
          <p className="mt-2 text-[10px] leading-relaxed text-neutral-500">
            소비자의 단순변심에 의한 반품 시 자동 안내되는 기본 회수지 주소이며, 왕복 배송비는 기본
            배송비의 2배로 자동 산정됩니다.
          </p>
        )}
      </fieldset>
    </SettingsSection>
  );
}

function AddressInput({
  field,
  label,
  value,
  error,
  inputMode,
  onChange,
}: {
  field: ShopSettingsField | "returnAddressDetail";
  label: string;
  value: string;
  error?: string;
  inputMode?: "numeric";
  onChange: (value: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={fieldId(field)} className="sr-only">
        {label}
      </label>
      <input
        id={fieldId(field)}
        value={value}
        inputMode={inputMode}
        placeholder={label}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        className={cn(settingsInputClass, "bg-white", field === "returnZipCode" && "font-mono")}
      />
    </div>
  );
}

/** 06 고객센터(CS) 운영 정보 (전화·이메일은 shop-service, 운영 시간은 임시 저장) */
export function CustomerServiceSection({
  draft,
  errors,
  setField,
  setExtras,
}: SettingsSectionProps) {
  return (
    <SettingsSection
      id="settings-cs"
      number="06"
      title="고객센터(CS) 운영 정보 및 공지 설정"
      description="소비자 상품 문의, 라이브 챗봇 및 스토어 하단 푸터에 고정 노출되는 공식 지원 채널"
    >
      <div className="grid gap-4 md:grid-cols-3">
        <IconInput
          field="customerServicePhone"
          label="대표 고객 상담 전화 (CS Phone)"
          icon="phone"
          type="tel"
          value={draft.customerServicePhone}
          maxLength={SHOP_SETTINGS_LIMITS.customerServicePhone}
          error={errors.customerServicePhone}
          onChange={(value) => setField("customerServicePhone", value)}
        />
        <IconInput
          field="customerServiceEmail"
          label="공식 고객 문의 이메일 (CS Email)"
          icon="mail"
          type="email"
          value={draft.customerServiceEmail}
          maxLength={SHOP_SETTINGS_LIMITS.customerServiceEmail}
          error={errors.customerServiceEmail}
          onChange={(value) => setField("customerServiceEmail", value)}
        />
        <IconInput
          field="customerServiceHours"
          label="운영 시간 및 점심시간 안내"
          icon="clock"
          type="text"
          value={draft.extras.customerServiceHours}
          maxLength={SHOP_SETTINGS_LIMITS.customerServiceHours}
          error={errors.customerServiceHours}
          onChange={(customerServiceHours) =>
            setExtras((extras) => ({ ...extras, customerServiceHours }))
          }
        />
      </div>
    </SettingsSection>
  );
}

function IconInput({
  field,
  label,
  icon,
  type,
  value,
  maxLength,
  error,
  onChange,
}: {
  field: ShopSettingsField;
  label: string;
  icon: DashboardIconName;
  type: "tel" | "email" | "text";
  value: string;
  maxLength: number;
  error?: string;
  onChange: (value: string) => void;
}) {
  const id = fieldId(field);
  return (
    <SettingsField id={id} label={label} required error={error}>
      <div className="relative">
        <DashboardIcon
          name={icon}
          size={15}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500"
        />
        <input
          id={id}
          type={type}
          value={value}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, false)}
          className={cn(settingsInputClass, "pl-10", type !== "text" && "font-mono")}
        />
      </div>
    </SettingsField>
  );
}
