import type { ReactNode } from "react";

/** 작은 알약 모양 배지. 색 조합은 완성된 클래스 이름으로만 둔다. */
const tones = {
  // USER 배지: 진초록 바탕 + 흰 글자
  primary: "bg-primary text-white",
  // LIVE 배지: 연한 초록 바탕 + 초록 점
  live: "bg-accent-soft text-primary",
} as const;

type BadgeProps = {
  tone: keyof typeof tones;
  dot?: boolean;
  children: ReactNode;
};

export function Badge({ tone, dot = false, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-4 font-bold tracking-wide ${tones[tone]}`}
    >
      {dot && <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
      {children}
    </span>
  );
}
