import type { ReactNode } from "react";

/** 작은 알약 모양 배지. 색 조합은 완성된 클래스 이름으로만 둔다. */
const tones = {
  // USER 배지, STUDIO 배지: 진초록 바탕 + 흰 글자
  primary: "bg-primary text-white",
  // 유저 사이드바 LIVE: 연한 초록 바탕 + 초록 점
  live: "bg-accent-soft text-primary",
  // 판매자 사이드바 LIVE: 빨간 바탕
  danger: "bg-danger text-white",
  // OWNER ONLY, 헤더 "오너"
  owner: "bg-owner text-primary-deep",
  // 메뉴 옆 OWNER
  ownerTag: "bg-owner-tag text-owner-tag-text",
  // 헤더 "직원 권한"
  staff: "bg-neutral-100 text-neutral-700",
} as const;

export type BadgeTone = keyof typeof tones;

type BadgeProps = {
  tone: BadgeTone;
  dot?: boolean;
  children: ReactNode;
};

export function Badge({ tone, dot = false, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-4 font-bold tracking-wide whitespace-nowrap ${tones[tone]}`}
    >
      {dot && <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
      {children}
    </span>
  );
}
