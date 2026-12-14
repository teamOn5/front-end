"use client";

import { useState } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { PRODUCT_LIMITS } from "@/lib/seller/productRules";

type OptionTagInputProps = {
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  /** 칩 앞 작은 점 (등록 화면 색상) */
  dot?: boolean;
  /** "추가" 버튼 보이기 (등록 화면) */
  addButton?: boolean;
  max?: number;
  className?: string;
  /** 칩 줄과 입력칸을 위아래로 (등록 화면) */
  stacked?: boolean;
};

/** 옵션 값 칩 + 입력 (엔터·쉼표·추가 버튼으로 넣는다) */
export function OptionTagInput({
  id,
  values,
  onChange,
  placeholder,
  dot,
  addButton,
  max = 10,
  className,
  stacked,
}: OptionTagInputProps) {
  const [text, setText] = useState("");

  const add = () => {
    const next = text
      .split(",")
      .map((value) => value.trim().slice(0, PRODUCT_LIMITS.optionValueMax))
      .filter(Boolean);
    if (next.length === 0) return;
    const merged = [...values];
    for (const value of next)
      if (!merged.includes(value) && merged.length < max) merged.push(value);
    onChange(merged);
    setText("");
  };

  const chips = values.map((value) => (
    <li
      key={value}
      className="inline-flex items-center gap-1.5 rounded-md border border-line-soft bg-white px-2.5 py-1.5 text-xs font-medium text-neutral"
    >
      {dot ? <span className="size-1.5 rounded-full bg-neutral" aria-hidden="true" /> : null}
      {value}
      <button
        type="button"
        onClick={() => onChange(values.filter((item) => item !== value))}
        aria-label={`${value} 빼기`}
        className="text-neutral-400 hover:text-danger"
      >
        <DashboardIcon name="x" size={12} />
      </button>
    </li>
  ));

  const input = (
    <div className={cn("flex min-w-0 flex-1 gap-2", stacked && "w-full")}>
      <input
        id={id}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add();
          } else if (event.key === "Backspace" && !text && values.length > 0) {
            onChange(values.slice(0, -1));
          }
        }}
        placeholder={values.length >= max ? `${max}개까지 넣을 수 있어요` : placeholder}
        disabled={values.length >= max}
        className={cn(
          "h-9 min-w-28 flex-1 bg-transparent text-xs text-neutral outline-none placeholder:text-neutral-400",
          stacked && "rounded-md border border-line-soft bg-white px-3 focus:border-secondary"
        )}
      />
      {addButton ? (
        <button
          type="button"
          onClick={add}
          className="h-9 shrink-0 rounded-md bg-surface px-3 text-xs font-semibold text-neutral-700 hover:bg-tertiary"
        >
          추가
        </button>
      ) : null}
    </div>
  );

  return (
    <div
      className={cn(
        stacked ? "flex flex-col gap-2.5" : "flex flex-wrap items-center gap-2",
        className
      )}
    >
      {values.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="넣은 옵션 값">
          {chips}
        </ul>
      ) : null}
      {input}
    </div>
  );
}
