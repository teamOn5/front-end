import { Logo } from "@/components/shared/logo/Logo";

/** LIVE PICK • + STUDIO 배지 (로고 이미지는 마지막에 Logo 에서 바뀐다) */
export function StudioLogo({ href }: { href: string }) {
  return (
    // 375px 에서 헤더가 넘치지 않게 sm 미만은 로고를 조금 줄인다
    <div className="flex shrink-0 items-center gap-2 [&_.site-logo]:h-9! sm:[&_.site-logo]:h-[60px]!">
      <Logo href={href} />
      <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] leading-none font-bold tracking-[0.08em] text-white sm:text-[11px]">
        STUDIO
      </span>
    </div>
  );
}
