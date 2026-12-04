import { Icon } from "@/components/shared/atoms/Icon";

/** 내 쇼핑몰 바로가기 — 유저 쪽 스토어 홈을 새 탭으로 연다. 좁은 화면에서는 아이콘만 */
export function StoreShortcutButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="내 쇼핑몰 바로가기 (새 탭)"
      className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-surface px-3 text-[13px] font-medium text-neutral-700 transition-colors hover:bg-tertiary hover:text-primary"
    >
      <Icon name="externalLink" size={17} />
      <span className="hidden xl:inline">내 쇼핑몰 바로가기</span>
    </a>
  );
}
