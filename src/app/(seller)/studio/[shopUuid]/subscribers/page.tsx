import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SubscriberList } from "@/components/seller/subscribers/SubscriberList";
import { studioHref } from "@/config/seller/navigation";
import { getStudioContext } from "@/lib/seller/studioContext";
import { shopSubscriberService } from "@/service/shop/subscriber";

export const metadata = { title: "구독자 관리 | LIVE PICK" };

const PAGE_SIZE = 20;

/** 쇼핑몰 구독자 목록 (오너·직원 공통) */
export default function Page({
  params,
  searchParams,
}: PageProps<"/studio/[shopUuid]/subscribers">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <SubscribersContent params={params} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SubscribersContent({
  params,
  searchParams,
}: Pick<PageProps<"/studio/[shopUuid]/subscribers">, "params" | "searchParams">) {
  const { shopUuid } = await params;
  const { page: pageParam } = await searchParams;
  const pageNumber = Number.parseInt(typeof pageParam === "string" ? pageParam : "1", 10);
  const page = Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber - 1 : 0;

  const context = await getStudioContext(shopUuid);
  await connection();
  const response = await shopSubscriberService().getSubscribers(
    { shopUuid, accessToken: context.accessToken },
    page,
    PAGE_SIZE
  );

  return (
    <SubscriberList
      basePath={studioHref(shopUuid, "/subscribers")}
      result={response.data}
      errorMessage={response.data ? null : response.message || "구독자 목록을 불러오지 못했어요."}
    />
  );
}
