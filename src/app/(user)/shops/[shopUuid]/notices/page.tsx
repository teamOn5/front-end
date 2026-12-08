import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ShopTabSkeleton } from "@/components/user/shop/common/ShopTabSkeleton";
import { ShopCareFooter } from "@/components/user/shop/layout/ShopCareFooter";
import { NoticeBoard } from "@/components/user/shop/notices/NoticeBoard";
import { SupportCard } from "@/components/user/shop/notices/SupportCard";
import { loadStorefrontShop } from "@/lib/shop/storefrontLoader";
import { storefrontService } from "@/service/shop/storefront";

export const metadata: Metadata = { title: "공지사항 | LIVE PICK" };

/** 한 번에 가져올 공지 수 (분류·검색·페이지는 화면에서) */
const NOTICE_FETCH_SIZE = 100;

/** 스토어 공지사항 (/shops/{shopUuid}/notices) — SHOP-12 */
export default function ShopNoticesPage({ params }: PageProps<"/shops/[shopUuid]/notices">) {
  return (
    <Suspense fallback={<ShopTabSkeleton />}>
      <ShopNoticesContent params={params} />
    </Suspense>
  );
}

async function ShopNoticesContent({
  params,
}: Pick<PageProps<"/shops/[shopUuid]/notices">, "params">) {
  const { shopUuid } = await params;
  // 구독 여부·가짜 데이터의 지금 시각이 요청마다 달라서 요청 때 그린다
  await connection();
  const [shop, notices, info] = await Promise.all([
    loadStorefrontShop(shopUuid),
    storefrontService().getNotices(shopUuid, 0, NOTICE_FETCH_SIZE),
    storefrontService().getInfo(shopUuid),
  ]);
  if (!shop.data || !info.data) return null;

  return (
    <>
      <section aria-label="공지사항">
        {notices.data ? (
          <NoticeBoard
            notices={notices.data.content}
            aside={<SupportCard shop={shop.data} info={info.data} />}
          />
        ) : (
          <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-sm text-neutral-500">
            {notices.message || "공지사항을 불러오지 못했어요."}
          </p>
        )}
      </section>
      <ShopCareFooter shop={shop.data} info={info.data} />
    </>
  );
}
