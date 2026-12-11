import Link from "next/link";

import { adminCardClass, adminOutlineButtonClass } from "@/components/admin/common/adminUi";
import { adminLinks } from "@/config/admin/navigation";
import { formatAdminDateTime } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import type { AdminShopPage } from "@/service/admin/shopApproval/shopApprovalApi";
import type { ShopStatus } from "@/service/shop/shopPort";

export const SHOP_STATUS_TEXT: Record<ShopStatus, string> = {
  PENDING: "승인 대기",
  ACTIVE: "영업 중",
  INACTIVE: "휴업",
  SUSPENDED: "정지",
};

export const VERIFICATION_TEXT = { PENDING: "인증 대기", VERIFIED: "인증 완료", REJECTED: "반려" };

const FILTERS: (ShopStatus | "ALL")[] = ["PENDING", "ACTIVE", "SUSPENDED", "ALL"];

type Props = { shops: AdminShopPage; filter: ShopStatus | "ALL" };

/** 서버 심사 목록 (필터 · 쪽 번호는 주소의 ?status=&page=) */
export function ApiShopReviewList({ shops, filter }: Props) {
  const { number, totalPages, totalElements } = shops.page;
  const href = (status: string, page: number) => `/admin/shops?status=${status}&page=${page}`;

  return (
    <section className={cn(adminCardClass, "overflow-hidden")} aria-label="입점 심사 목록">
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2 className="text-[15px] font-semibold text-neutral">입점 심사 목록 ({totalElements})</h2>
        <nav aria-label="상태" className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <Link
              key={item}
              href={href(item, 0)}
              aria-current={item === filter ? "page" : undefined}
              className={cn(
                adminOutlineButtonClass,
                item === filter && "border-primary text-secondary"
              )}
            >
              {item === "ALL" ? "전체" : SHOP_STATUS_TEXT[item]}
            </Link>
          ))}
        </nav>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead className="border-y border-secondary/20 bg-tertiary/50 text-xs text-neutral-700">
            <tr>
              {["신청일시", "쇼핑몰", "상태", "상호 / 대표자", "사업자등록번호", "사업자 인증"].map(
                (title) => (
                  <th key={title} scope="col" className="px-4 py-3.5 font-medium">
                    {title}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {shops.content.length === 0 && (
              <tr>
                <td colSpan={6} className="py-16 text-center text-sm text-neutral-500">
                  해당하는 쇼핑몰이 없어요.
                </td>
              </tr>
            )}
            {shops.content.map((shop) => (
              <tr key={shop.shopUuid} className="hover:bg-page/70">
                <td className="px-4 py-4 font-mono text-xs">
                  {formatAdminDateTime(shop.createdAt)}
                </td>
                <td className="px-4 py-4">
                  <Link
                    href={adminLinks.shopDetail(shop.shopUuid)}
                    className="font-medium text-neutral hover:text-secondary hover:underline"
                  >
                    {shop.shopName}
                  </Link>
                </td>
                <td className="px-4 py-4">{SHOP_STATUS_TEXT[shop.shopStatus]}</td>
                <td className="px-4 py-4">
                  {shop.businessName ?? "-"} / {shop.representativeName ?? "-"}
                </td>
                <td className="px-4 py-4 font-mono text-xs">{shop.businessNumber ?? "-"}</td>
                <td className="px-4 py-4">
                  {shop.verificationStatus ? VERIFICATION_TEXT[shop.verificationStatus] : "미등록"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <footer className="flex items-center justify-end gap-3 border-t border-line-soft px-5 py-4 text-xs">
          {number > 0 && (
            <Link href={href(filter, number - 1)} className={adminOutlineButtonClass}>
              이전
            </Link>
          )}
          <span>
            {number + 1} / {totalPages}
          </span>
          {number < totalPages - 1 && (
            <Link href={href(filter, number + 1)} className={adminOutlineButtonClass}>
              다음
            </Link>
          )}
        </footer>
      )}
    </section>
  );
}
