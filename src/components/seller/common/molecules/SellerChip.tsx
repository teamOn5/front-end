import { Badge } from "@/components/shared/atoms/Badge";
import type { ShopRole } from "@/service/shop/shopPort";

type SellerChipProps = {
  name: string;
  role: ShopRole;
  staffNo: number | null;
};

/**
 * 표시만 한다 (링크 아님). 쇼핑몰 안 역할에 따라 다르게 보인다.
 * 오너: "김민서 대표 [오너] / 대표 관리자 계정"
 * 직원: "김민서 님 [직원 권한] / Staff ID #2048"
 */
export function SellerChip({ name, role, staffNo }: SellerChipProps) {
  const owner = role === "OWNER";
  return (
    <div className="flex flex-col items-end gap-0.5 border-l border-line pl-4 leading-tight">
      <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
        <span>
          {name} {owner ? "대표" : "님"}
        </span>
        <Badge tone={owner ? "owner" : "staff"}>{owner ? "오너" : "직원 권한"}</Badge>
      </div>
      {owner ? (
        <p className="text-[11px] text-neutral-500">대표 관리자 계정</p>
      ) : (
        <p className="font-mono text-[11px] text-neutral-500">Staff ID #{staffNo ?? "-"}</p>
      )}
    </div>
  );
}
