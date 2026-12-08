import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { Icon } from "@/components/shared/ui/Icon";
import { ShopSectionHeading } from "@/components/user/shop/common/ShopSectionHeading";
import { ShopTabSkeleton } from "@/components/user/shop/common/ShopTabSkeleton";
import { ShopShortsRow } from "@/components/user/shop/home/ShopShortsRow";
import { shopShortService } from "@/service/shortform/shop";

export const metadata: Metadata = { title: "숏폼 | LIVE PICK" };

/** 스토어 숏폼 (/shops/{shopUuid}/shorts) — (임시) 가짜 숏폼 목록 */
export default function ShopShortsPage({ params }: PageProps<"/shops/[shopUuid]/shorts">) {
  return (
    <Suspense fallback={<ShopTabSkeleton />}>
      <ShopShortsContent params={params} />
    </Suspense>
  );
}

async function ShopShortsContent({
  params,
}: Pick<PageProps<"/shops/[shopUuid]/shorts">, "params">) {
  const { shopUuid } = await params;
  // 구독 여부·가짜 데이터의 지금 시각이 요청마다 달라서 요청 때 그린다
  await connection();
  const shorts = await shopShortService().getPopularShorts(shopUuid);

  return (
    <section aria-labelledby="shop-shorts-all-title">
      <ShopSectionHeading
        icon={<Icon name="playCircle" size={12} />}
        eyebrow="STYLING CLIPS"
        title="스토어 숏폼"
        titleId="shop-shorts-all-title"
      />
      <ShopShortsRow shorts={shorts.data ?? []} />
    </section>
  );
}
