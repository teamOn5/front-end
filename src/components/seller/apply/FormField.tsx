import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  /** 라벨 옆 작은 안내 (예: 복수 선택 가능) */
  hint?: string;
  error?: string | null;
  /** 입력칸 아래 안내 (에러가 없을 때) */
  help?: ReactNode;
  className?: string;
  /** 라벨이 입력칸 하나가 아니라 묶음(칩 등)을 가리킬 때 */
  asGroup?: boolean;
  children: ReactNode;
};

/** 라벨(* 필수) + 입력칸 + 에러/안내 */
export function FormField({
  id,
  label,
  required,
  hint,
  error,
  help,
  className,
  asGroup = false,
  children,
}: FormFieldProps) {
  const labelContent = (
    <>
      {label}
      {required ? (
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      ) : null}
      {hint ? (
        <span className="ml-2 text-[11px] font-normal text-neutral-500">({hint})</span>
      ) : null}
    </>
  );

  return (
    <div className={cn("min-w-0", className)}>
      {asGroup ? (
        <p id={`${id}-label`} className="mb-2 text-[13px] font-semibold text-neutral">
          {labelContent}
        </p>
      ) : (
        <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-neutral">
          {labelContent}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : help ? (
        <div id={`${id}-help`} className="mt-1.5 text-xs text-neutral-500">
          {help}
        </div>
      ) : null}
    </div>
  );
}

/** 섹션 제목: (01) 쇼핑몰 기본 정보 ............ 오른쪽 안내 */
export function SectionTitle({
  number,
  title,
  id,
  aside,
}: {
  number: string;
  title: string;
  id: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-5 sm:mb-7">
      <h2 id={id} className="flex items-center gap-2.5 text-xl text-neutral">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-deep font-mono text-[10px] font-bold text-white">
          {number}
        </span>
        {title}
      </h2>
      {aside ? <p className="text-[11px] text-neutral-500">{aside}</p> : null}
    </div>
  );
}
