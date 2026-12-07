import { Badge } from "@/components/shared/ui/Badge";
import type { ShopRole } from "@/service/shop/shopPort";

type SellerChipProps = {
  name: string;
  role: ShopRole;
  staffNo: number | null;
};

/**
 * 헤더 이름 칩. 쇼핑몰 안 역할에 따라 다르게 보인다.
 * 오너: "김민서 님 [오너] / 대표 관리자 계정"
 * 직원: "김민서 님 [직원 권한] / Staff ID #2048"
 * 프로필 메뉴의 펼치기 버튼 안에 들어가므로 span 만 쓴다.
 */
export function SellerChip({ name, role, staffNo }: SellerChipProps) {
  const owner = role === "OWNER";
  return (
    <span className="flex flex-col items-end gap-0.5 border-l border-line pl-4 leading-tight">
      <span className="flex items-center gap-1.5 text-sm font-semibold text-primary">
        <span>{name} 님</span>
        <Badge tone={owner ? "owner" : "staff"}>{owner ? "오너" : "직원 권한"}</Badge>
      </span>
      {owner ? (
        <span className="text-[11px] text-neutral-500">대표 관리자 계정</span>
      ) : (
        <span className="font-mono text-[11px] text-neutral-500">Staff ID #{staffNo ?? "-"}</span>
      )}
    </span>
  );
}
