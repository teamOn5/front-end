"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

import { Icon } from "@/components/atoms/Icon";
import { categories } from "@/service/discovery/discoverContent";

const navItems = [
  { href: "/", label: "홈", exact: true },
  { href: "/live", label: "라이브", exact: false, signal: true },
  { href: "/schedule", label: "편성표", exact: false },
  { href: "/shorts", label: "숏폼", exact: false },
  { href: "/brands", label: "브랜드", exact: false },
];

export function SiteHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "for-you";
  const { status } = useSession();
  const signedIn = status === "authenticated";

  return (
    <header className="bg-surface pt-[15px] pb-8">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-4 px-4 md:gap-6 md:px-16">
        <Link
          href="/"
          className="font-display text-[32px] leading-[46px] font-bold tracking-[-1.7px] text-ink"
        >
          livepick
        </Link>
        <span className="size-2 rounded-full bg-brand-primary" aria-hidden />
        <nav className="hidden items-center gap-5 lg:flex">
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <span key={item.href} className="flex items-center gap-2">
                <Link
                  href={item.href}
                  className={`text-[14px] leading-5 ${active ? "font-medium text-brand-primary" : "font-medium text-ink"} ${item.href === "/brands" ? "font-bold" : ""}`}
                >
                  {item.label}
                </Link>
                {item.signal ? (
                  <span className="size-[5px] rounded-full bg-status-live" aria-hidden />
                ) : null}
              </span>
            );
          })}
        </nav>
        <form
          action="/search"
          className="ml-auto flex h-11 w-full max-w-[360px] items-center gap-2.5 rounded-full bg-surface-subtle px-4"
        >
          <Icon name="search" />
          <input
            name="q"
            aria-label="라이브 검색"
            placeholder="어떤 라이브를 찾으세요?"
            className="w-full bg-transparent text-[13px] leading-[19px] text-ink outline-none placeholder:text-muted"
          />
        </form>
        <Link href="/notifications" aria-label="알림" className="shrink-0">
          <Icon name="bell" />
        </Link>
        <Link href="/cart" aria-label="장바구니 2개" className="relative shrink-0">
          <Icon name="bag" />
          <span className="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-lg bg-brand-primary font-display text-[10px] font-bold text-on-primary">
            2
          </span>
        </Link>
        <span className="hidden items-center gap-2.5 xl:flex">
          <Icon name="globe" />
          <span className="font-display text-[12px] font-medium leading-[17px] text-ink">
            KR · KRW
          </span>
        </span>
        <Link
          href={signedIn ? "/account" : "/login"}
          className="flex h-9 w-20 shrink-0 items-center justify-center rounded-full bg-surface-inverse text-[13px] font-bold text-on-media"
        >
          {signedIn ? "계정" : "로그인"}
        </Link>
      </div>
      <div className="h-px bg-line" />
      <div className="mx-auto flex h-11 w-full max-w-[1440px] items-center gap-2 overflow-x-auto px-4 md:px-16">
        {categories.map((item) => {
          const selected = category === item.id || (item.id === "for-you" && !category);
          return (
            <Link
              key={item.id}
              href={item.id === "for-you" ? "/" : `/?category=${item.id}`}
              className={`flex h-[34px] ${item.width} shrink-0 items-center justify-center rounded-full text-[13px] font-medium ${
                selected ? "bg-surface-inverse text-on-media" : "bg-surface text-muted"
              } ${item.id === "for-you" ? "font-display" : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
        <p className="ml-auto hidden shrink-0 text-[12px] leading-[17px] text-muted xl:block">
          지금, 새로운 취향을 만나는 시간
        </p>
      </div>
      <div className="h-px bg-line" />
      <nav className="flex gap-4 overflow-x-auto px-4 py-3 lg:hidden">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className="text-[14px] font-medium text-ink">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
