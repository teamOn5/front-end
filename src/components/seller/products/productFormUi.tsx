import type { ReactNode } from "react";

import { studioCardClass, studioInputClass } from "@/components/seller/common/studioUi";
import { cn } from "@/lib/cn";
import { formatAmountInput } from "@/lib/seller/productRules";

type ProductSectionProps = {
  id: string;
  /** 등록 화면: "01" 같은 번호 칩 / 수정 화면: "SECTION 01" */
  number: string;
  variant?: "register" | "edit";
  title: string;
  /** 제목 옆 빨간 글씨 (예: *필수) */
  required?: string;
  /** 오른쪽 작은 글씨 또는 버튼 */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** 상품 등록·수정 화면의 섹션 카드 */
export function ProductSection({
  id,
  number,
  variant = "register",
  title,
  required,
  aside,
  children,
  className,
}: ProductSectionProps) {
  return (
    <section aria-labelledby={id} className={cn(studioCardClass, "p-5 sm:p-6", className)}>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="flex flex-wrap items-center gap-2 text-base font-bold text-neutral">
          {variant === "register" ? (
            <span className="rounded-md bg-surface px-2 py-1 font-mono text-[11px] text-neutral-500">
              {number}
            </span>
          ) : (
            <span className="font-mono text-xs font-bold tracking-wide text-neutral">
              {number} ·
            </span>
          )}
          {title}
          {required ? <span className="text-xs font-medium text-danger">{required}</span> : null}
        </h2>
        {aside ? <div className="text-[11px] text-neutral-400">{aside}</div> : null}
      </header>
      {children}
    </section>
  );
}

export const fieldLabelClass =
  "mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold text-neutral";

/** 라벨 줄 (오른쪽에 글자 수 같은 보조 글씨) */
export function FieldLabel({
  htmlFor,
  required,
  hint,
  children,
}: {
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const label = (
    <span>
      {children}
      {required ? <span className="ml-0.5 text-danger">*</span> : null}
    </span>
  );
  return (
    <div className={fieldLabelClass}>
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}
      {hint ? (
        <span className="font-mono text-[10px] font-normal text-neutral-400">{hint}</span>
      ) : null}
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-danger" role="alert">
      {message}
    </p>
  );
}

/** ₩ 금액 입력 (쉼표 자동) */
export function WonInput({
  id,
  value,
  onChange,
  invalid,
  describedBy,
  align = "left",
  className,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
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
        aria-describedby={describedBy}
        className={cn(studioInputClass, "pl-8", align === "right" && "text-right")}
      />
    </div>
  );
}

/** 숫자만 */
export const digitsOnly = (value: string) => value.replace(/[^\d]/g, "");
