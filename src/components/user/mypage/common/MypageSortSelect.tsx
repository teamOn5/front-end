"use client";

import { useRouter } from "next/navigation";

import { cn } from "@/lib/cn";

import { MypageIcon } from "./MypageIcon";

/** 정렬 · 보기 개수 같은 고르기. 고르면 그 주소로 이동한다 */
export function MypageSortSelect({
  label,
  value,
  options,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string }[];
  className?: string;
}) {
  const router = useRouter();
  return (
    <span className={cn("relative inline-flex", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          const next = options.find((option) => option.value === event.target.value);
          if (next) router.push(next.href, { scroll: false });
        }}
        className="h-10 w-full appearance-none rounded-lg bg-surface py-2 pr-9 pl-4 text-[13px] text-neutral outline-none focus:ring-2 focus:ring-secondary-300"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-700">
        <MypageIcon name="chevronDown" size={14} />
      </span>
    </span>
  );
}
