import { Badge } from "@/components/shared/atoms/Badge";

/** "이은호 님 [USER]" 표시만 한다 (링크 아님). 회원 등급이 없어서 배지는 USER 고정 */
export function UserChip({ name }: { name: string }) {
  return (
    <div className="flex h-9 items-center gap-2 rounded-full border border-line-soft bg-page pr-1.5 pl-3.5 text-sm font-semibold text-primary">
      <span>{name} 님</span>
      <Badge tone="primary">USER</Badge>
    </div>
  );
}
