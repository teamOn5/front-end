"use client";

import Link from "next/link";
import { useState } from "react";

import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import { cn } from "@/lib/cn";
import type { SubscriptionCategory } from "@/service/shop/mySubscription/mySubscriptionPort";

const ICONS: Record<string, MypageIconName> = {
  hanger: "hanger",
  sparkle: "sparkle",
  utensils: "utensils",
  monitor: "monitor",
  sofa: "sofa",
  bike: "bike",
  paw: "paw",
  car: "car",
};

function Column({
  step,
  title,
  placeholder,
  items,
  selectedId,
  hrefFor,
  tone,
}: {
  step: number;
  title: string;
  placeholder: string;
  items: SubscriptionCategory[];
  selectedId: string | null;
  hrefFor: (id: string) => string;
  tone: "white" | "muted";
}) {
  const [query, setQuery] = useState("");
  const visible = items.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <div className={cn("flex flex-col px-4 py-5", tone === "muted" ? "bg-page/80" : "bg-white")}>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[17px] text-neutral">
          <span className="flex size-5 items-center justify-center rounded-full bg-primary font-mono text-[11px] text-white">
            {step}
          </span>
          {title}
        </p>
        <span className="font-mono text-xs text-neutral-700">{items.length}개</span>
      </div>
      <label className="relative mt-3 block">
        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-neutral-700">
          <MypageIcon name="search" size={14} />
        </span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-8 w-full rounded-md bg-surface pr-2 pl-8 text-xs outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-secondary-300"
        />
      </label>
      <ul className="mt-3 flex flex-col gap-1">
        {visible.length === 0 && (
          <li className="px-2 py-3 text-xs text-neutral-500">항목이 없어요.</li>
        )}
        {visible.map((item) => {
          const active = item.id === selectedId;
          const icon = item.icon ? ICONS[item.icon] : undefined;
          return (
            <li key={item.id}>
              <Link
                href={hrefFor(item.id)}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                  active ? "bg-primary text-white" : "text-neutral-700 hover:bg-surface"
                )}
              >
                {icon && <MypageIcon name={icon} size={16} />}
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <MypageIcon name="chevronRight" size={14} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 대분류 → 중분류 → 소분류 고르기 (주소 ?d1=&d2=&d3=) */
export function CategoryExplorer({
  categories,
  selected,
  hrefs,
  selectedLiveCount,
}: {
  categories: SubscriptionCategory[];
  selected: [string | null, string | null, string | null];
  /** [d1 링크들, d2 링크들, d3 링크들] — 서버에서 만든 주소 */
  hrefs: [Record<string, string>, Record<string, string>, Record<string, string>];
  selectedLiveCount: number;
}) {
  const depth1 = categories.find((item) => item.id === selected[0]) ?? null;
  const depth2 = depth1?.children?.find((item) => item.id === selected[1]) ?? null;
  const depth3 = depth2?.children?.find((item) => item.id === selected[2]) ?? null;
  const path = [
    depth1 && `${depth1.name} (D1)`,
    depth2 && `${depth2.name} (D2)`,
    depth3 && `${depth3.name} (D3)`,
  ].filter(Boolean);

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)]">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-surface px-5 py-3.5 text-xs">
        <p className="flex flex-wrap items-center gap-2 text-neutral-700">
          선택된 경로:
          <span className="flex flex-wrap items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-neutral">
            {path.length === 0
              ? "전체 카테고리"
              : path.map((name, index) => (
                  <span key={name} className="flex items-center gap-1.5">
                    {index > 0 && <MypageIcon name="chevronRight" size={11} />}
                    <span
                      className={
                        index === path.length - 1 && index === 2 ? "text-secondary" : undefined
                      }
                    >
                      {name}
                    </span>
                  </span>
                ))}
          </span>
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-secondary">
          <span className="size-1.5 rounded-full bg-secondary" />
          선택 라이브 : {selectedLiveCount}개
        </span>
      </div>
      <div className="grid md:grid-cols-3">
        <Column
          step={1}
          title="대분류 (Depth 1)"
          placeholder="대분류 검색..."
          items={categories}
          selectedId={selected[0]}
          hrefFor={(id) => hrefs[0][id]}
          tone="white"
        />
        <Column
          step={2}
          title="중분류 (Depth 2)"
          placeholder="중분류 검색..."
          items={depth1?.children ?? []}
          selectedId={selected[1]}
          hrefFor={(id) => hrefs[1][id]}
          tone="muted"
        />
        <Column
          step={3}
          title="소분류 (Depth 3)"
          placeholder="소분류 검색..."
          items={depth2?.children ?? []}
          selectedId={selected[2]}
          hrefFor={(id) => hrefs[2][id]}
          tone="white"
        />
      </div>
    </section>
  );
}
