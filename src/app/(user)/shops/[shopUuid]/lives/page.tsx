import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ShopSectionHeading } from "@/components/user/shop/common/ShopSectionHeading";
import { ShopTabSkeleton } from "@/components/user/shop/common/ShopTabSkeleton";
import { UpcomingLiveCard } from "@/components/user/shop/home/UpcomingLiveCard";
import { loadStorefrontViewer } from "@/lib/shop/storefrontLoader";
import { shopLiveService } from "@/service/live/shop";

export const metadata: Metadata = { title: "라이브 | LIVE PICK" };

/** 스토어 라이브 일정 (/shops/{shopUuid}/lives) — (임시) 가짜 라이브 목록 */
export default function ShopLivesPage({ params }: PageProps<"/shops/[shopUuid]/lives">) {
  return (
    <Suspense fallback={<ShopTabSkeleton />}>
      <ShopLivesContent params={params} />
    </Suspense>
  );
}

async function ShopLivesContent({ params }: Pick<PageProps<"/shops/[shopUuid]/lives">, "params">) {
  const { shopUuid } = await params;
  // 구독 여부·가짜 데이터의 지금 시각이 요청마다 달라서 요청 때 그린다
  await connection();
  const [state, lives] = await Promise.all([
    loadStorefrontViewer(shopUuid),
    shopLiveService().getUpcomingLives(shopUuid),
  ]);
  const list = lives.data ?? [];

  return (
    <section aria-labelledby="shop-lives-title">
      <ShopSectionHeading
        icon={<span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
        eyebrow="BROADCAST SCHEDULE"
        title="라이브 전체 일정"
        titleId="shop-lives-title"
      />
      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-xs text-neutral-500">
          예정된 라이브가 없어요.
        </p>
      ) : (
        <ul className="flex flex-col gap-5">
          {list.map((live) => (
            <li key={live.liveId}>
              <UpcomingLiveCard
                live={live}
                loggedIn={state.viewer !== null}
                subscribed={state.subscribed}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
