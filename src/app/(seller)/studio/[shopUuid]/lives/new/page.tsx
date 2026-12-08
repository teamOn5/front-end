import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { LiveForm } from "@/components/seller/lives/LiveForm";
import { emptyLiveDraft } from "@/lib/seller/sellerLiveRules";
import { getStudioContext } from "@/lib/seller/studioContext";

import { loadLiveFormData } from "../liveFormData";

export const metadata = { title: "라이브 생성 | LIVE PICK" };

/** 라이브 생성 (STEP 01 라이브 정보 → STEP 02 방송 준비) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/lives/new">) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <NewLiveContent params={params} />
      </Suspense>
    </section>
  );
}

async function NewLiveContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/lives/new">["params"];
}) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);
  const data = await loadLiveFormData({ shopUuid, accessToken: context.accessToken });
  await connection();
  return (
    <LiveForm
      mode="create"
      shopUuid={shopUuid}
      products={data.products}
      coupons={data.coupons}
      slots={data.slots}
      now={currentTime()}
      initialDraft={emptyLiveDraft()}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
