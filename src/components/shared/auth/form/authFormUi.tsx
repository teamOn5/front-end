"use client";

import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import { AuthIcon } from "../AuthIcon";

/** 입력칸 기본 모양 (높이 44~46px = 손가락 터치 크기) */
export const inputClass =
  "h-11 w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral placeholder:text-neutral-400 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:bg-neutral-100 disabled:text-neutral-500 aria-[invalid=true]:border-danger sm:h-[46px]";

/** 입력칸 옆 작은 버튼 (이메일 인증 · 중복 확인 등) */
export const sideButtonClass =
  "h-11 shrink-0 rounded-xl border border-neutral-200 bg-neutral-100 px-3.5 text-[13px] font-medium whitespace-nowrap text-neutral-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 sm:h-[46px] sm:px-4";

export const primaryButtonClass =
  "flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60";

export function FieldLabel({
  htmlFor,
  required,
  children,
  aside,
}: {
  htmlFor?: string;
  required?: boolean;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-neutral-700">
        {children}
        {required && <span className="ml-0.5 text-danger">*</span>}
      </label>
      {aside}
    </div>
  );
}

export function FieldMessage({
  id,
  tone = "hint",
  children,
}: {
  id?: string;
  tone?: "hint" | "error" | "success";
  children: ReactNode;
}) {
  if (!children) return null;
  return (
    <p
      id={id}
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "mt-1.5 text-[11.5px] leading-5 break-keep",
        tone === "error" && "text-danger",
        tone === "success" && "text-secondary",
        tone === "hint" && "text-neutral-500"
      )}
    >
      {children}
    </p>
  );
}

/** 비밀번호 칸 + 👁 보기 토글 */
export function PasswordInput(
  props: InputHTMLAttributes<HTMLInputElement> & { trailing?: ReactNode }
) {
  const { className, trailing, ...rest } = props;
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        {...rest}
        type={visible ? "text" : "password"}
        className={cn(inputClass, trailing ? "pr-28" : "pr-12", className)}
      />
      <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
        {trailing}
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "비밀번호 숨기기" : "비밀번호 보기"}
          aria-pressed={visible}
          className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:text-primary"
        >
          <AuthIcon name={visible ? "eye" : "eyeOff"} size={19} />
        </button>
      </div>
    </div>
  );
}

/** 네모 체크박스 (진초록 체크) */
export function CheckBox({
  checked,
  onChange,
  children,
  className,
  size = "md",
  disabled = false,
}: {
  checked: boolean;
  /** 바꿀 수 없는 안내용 체크 (예: 백엔드가 항상 적용하는 정책) */
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <label
      className={cn(
        "flex min-h-9 items-center gap-2 select-none",
        disabled ? "cursor-default" : "cursor-pointer",
        className
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded border border-neutral-300 bg-white text-white transition peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/30",
          size === "sm" ? "size-4" : "size-[18px]"
        )}
      >
        {checked && <AuthIcon name="check" size={size === "sm" ? 11 : 13} strokeWidth={3} />}
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  );
}

/** 남은 초 (인증번호 재요청 대기 · 유효시간) */
export function useCountdown() {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const left = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000));
  return {
    left,
    start: (seconds: number) => {
      setNow(Date.now());
      setEndsAt(Date.now() + seconds * 1000);
    },
    stop: () => setEndsAt(null),
  };
}

export function formatSeconds(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

/** 폼 위쪽 실패 안내 */
export function FormAlert({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] leading-5 break-keep text-danger"
    >
      {children}
    </p>
  );
}
