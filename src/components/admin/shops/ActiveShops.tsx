import Link from "next/link";

import { adminCardClass } from "@/components/admin/common/adminUi";
import { API_FALLBACK } from "@/lib/apiFallback";
import { cn } from "@/lib/cn";
import { readSession } from "@/lib/session";
import { shopListApi } from "@/service/shop/list/shopListApi";
import { shopListMock } from "@/service/shop/list/shopListMock";

/** 운영 중인 쇼핑몰 (shop-service 목록). 관리자 전용 API 가 아니라 조회만 한다 */
export async function ActiveShops() {
  const accessToken = (await readSession())?.accessToken || null;
  const query = { page: 0, size: 20, accessToken };
  const real = await shopListApi.getShops(query);
  const standIn = !real.data && API_FALLBACK;
  const response = standIn ? await shopListMock.getShops(query) : real;
  const rows = response.data?.content ?? [];

  return (
    <section className={cn(adminCardClass, "overflow-x-auto")}>
      <h2 className="px-5 pt-5 text-[15px] font-semibold text-neutral">
        운영 중 쇼핑몰 {(response.data?.totalElements ?? 0).toLocaleString("ko-KR")}개
        {standIn && <span className="ml-2 text-xs text-danger">서버 오류 · 임시 데이터</span>}
        {rows.length > 0 && (
          <span className="ml-2 text-xs text-neutral-500">앞 {rows.length}개</span>
        )}
      </h2>
      <table className="mt-3 w-full min-w-[640px] text-left text-xs">
        <thead className="border-b border-line-soft text-neutral-500">
          <tr>
            {["쇼핑몰", "카테고리", "상품 수", "구독자"].map((label) => (
              <th key={label} className="px-5 py-3 font-medium">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft text-neutral-700">
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="py-12 text-center text-neutral-500">
                {response.data ? "운영 중인 쇼핑몰이 없어요." : response.message}
              </td>
            </tr>
          )}
          {rows.map((shop) => (
            <tr key={shop.shopUuid}>
              <td className="px-5 py-3 font-semibold text-neutral">
                <Link href={`/shops/${shop.shopUuid}`} className="hover:text-secondary">
                  {shop.shopName}
                </Link>
              </td>
              <td className="px-5 py-3">{shop.categoryList.join(" · ") || "-"}</td>
              <td className="px-5 py-3">{shop.productCount}</td>
              <td className="px-5 py-3">{shop.subscriberCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
