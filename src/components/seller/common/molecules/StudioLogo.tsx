import { Logo } from "@/components/shared/atoms/Logo";

/** LIVE PICK • + STUDIO 배지 (로고 이미지는 마지막에 Logo 에서 바뀐다) */
export function StudioLogo({ href }: { href: string }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Logo href={href} />
      <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] leading-none font-bold tracking-[0.08em] text-white sm:text-[11px]">
        STUDIO
      </span>
    </div>
  );
}
