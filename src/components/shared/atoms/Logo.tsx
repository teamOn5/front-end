import Link from "next/link";

import { cn } from "@/lib/cn";

type LogoProps = {
  href?: string;
  className?: string;
};

/**
 * 로고 자리. 새 로고 이미지는 마지막에 이 파일만 바꿔서 넣는다.
 * 지금은 디자인의 "LIVE PICK •" 글자 로고.
 */
export function Logo({ href = "/", className }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="LIVE PICK 홈"
      className={cn(
        "inline-flex items-center gap-1.5 font-display text-[19px] leading-none sm:text-[22px] font-extrabold tracking-[-0.04em] text-primary",
        className
      )}
    >
      LIVE PICK
      <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
    </Link>
  );
}
