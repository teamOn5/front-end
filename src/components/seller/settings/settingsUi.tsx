import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** 설정 화면 입력칸 (연한 초록 바탕) */
export const settingsInputClass =
  "h-11 w-full min-w-0 rounded-lg border border-line-soft bg-page px-3.5 text-sm text-neutral placeholder:text-neutral-400 transition-colors outline-none focus:border-secondary focus:bg-white focus:ring-2 focus:ring-secondary/20 aria-[invalid=true]:border-danger disabled:cursor-not-allowed disabled:text-neutral-400";

/** 작은 회색 꼬리표 (예: VARCHAR(100), shop_logo_media_id) */
export function FieldTag({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "mint" | "danger";
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded px-1.5 py-0.5 font-mono text-[10px] font-medium",
        tone === "muted" && "bg-surface text-neutral-500",
        tone === "mint" && "bg-tertiary text-secondary",
        tone === "danger" && "bg-danger/10 text-danger"
      )}
    >
      {children}
    </span>
  );
}

/** 섹션 오른쪽 위 안내 칩 */
export function SectionChip({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-tertiary/70 px-2.5 py-1 text-[11px] font-medium text-secondary">
      {icon}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}

type SettingsSectionProps = {
  id: string;
  number: string;
  title: string;
  description: string;
  aside?: ReactNode;
  children: ReactNode;
};

/** (01) 제목 / 설명 ........ 오른쪽 칩 + 내용. 탭에서 id 로 이동한다 */
export function SettingsSection({
  id,
  number,
  title,
  description,
  aside,
  children,
}: SettingsSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-[calc(var(--header-h)+5rem)] rounded-2xl border border-line-soft bg-white p-5 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-7"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line-soft pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary-deep font-mono text-xs font-bold text-white">
            {number}
          </span>
          <div className="min-w-0">
            <h2
              id={`${id}-title`}
              className="text-lg leading-tight font-medium text-neutral sm:text-xl"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-neutral-500">{description}</p>
          </div>
        </div>
        {aside ? <div className="flex flex-wrap items-center gap-1.5">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}

type SettingsFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  /** 라벨 오른쪽 (꼬리표, 글자 수 등) */
  side?: ReactNode;
  error?: string | null;
  help?: ReactNode;
  className?: string;
  /** 라벨이 입력칸 하나가 아니라 묶음을 가리킬 때 */
  asGroup?: boolean;
  children: ReactNode;
};

/** 라벨(*) ......... 꼬리표 / 입력칸 / 에러 또는 안내 */
export function SettingsField({
  id,
  label,
  required,
  side,
  error,
  help,
  className,
  asGroup = false,
  children,
}: SettingsFieldProps) {
  const labelText = (
    <>
      {label}
      {required ? (
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      ) : null}
    </>
  );
  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-2 flex items-center justify-between gap-2">
        {asGroup ? (
          <p id={`${id}-label`} className="text-[13px] font-semibold text-neutral">
            {labelText}
          </p>
        ) : (
          <label htmlFor={id} className="text-[13px] font-semibold text-neutral">
            {labelText}
          </label>
        )}
        {side}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : help ? (
        <div id={`${id}-help`} className="mt-1.5 text-[11px] leading-relaxed text-neutral-500">
          {help}
        </div>
      ) : null}
    </div>
  );
}

/** aria-describedby 값 (에러가 있으면 에러, 없으면 안내) */
export function describedBy(id: string, error?: string | null, hasHelp = true) {
  if (error) return `${id}-error`;
  return hasHelp ? `${id}-help` : undefined;
}
