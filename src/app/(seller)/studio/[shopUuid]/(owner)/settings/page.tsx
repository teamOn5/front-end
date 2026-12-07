import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { ShopSettingsForm } from "@/components/seller/settings/ShopSettingsForm";
import { sellerLinks, studioHref } from "@/config/seller/navigation";
import { getStudioContext } from "@/lib/seller/studioContext";
import { shopApplyService } from "@/service/shop/apply";
import { shopSettingsService } from "@/service/shop/settings";

export const metadata = { title: "스토어 정보 수정 & 환경설정 | LIVE PICK" };

/** 스토어 정보 수정 & 환경설정 (오너 전용. 직원은 (owner)/layout 에서 대시보드로 보낸다) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/settings">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <SettingsContent params={params} />
      </Suspense>
    </section>
  );
}

async function SettingsContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/settings">["params"];
}) {
  const { shopUuid } = await params;
  // 로그인 확인(connection)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const settings = await shopSettingsService().getSettings(request);
  const categories = await shopApplyService().getCategoryOptions();
  await connection();

  if (!settings.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">스토어 정보를 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{settings.message}</p>
      </div>
    );
  }

  return (
    <ShopSettingsForm
      shopUuid={shopUuid}
      initial={settings.data}
      categories={categories.data ?? []}
      storefrontHref={sellerLinks.storefront(shopUuid)}
      settlementHref={studioHref(shopUuid, "/settlement")}
      now={currentTime()}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
