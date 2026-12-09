import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SellerShortformUploadForm } from "@/components/seller/shorts/SellerShortformUploadForm";
import { getStudioContext } from "@/lib/seller/studioContext";
import { sellerShortformService } from "@/service/shortform/seller";

import { loadShortformFormData } from "../../shortformFormData";

export const metadata = { title: "숏폼 수정 | LIVE PICK" };

type Params = PageProps<"/studio/[shopUuid]/shorts/[shortformId]/edit">["params"];

/** 숏폼 수정 (제목·설명만 실제 API) */
export default function Page({ params }: { params: Params }) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <EditContent params={params} />
      </Suspense>
    </section>
  );
}

async function EditContent({ params }: { params: Params }) {
  const { shopUuid, shortformId } = await params;
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const [detail, data] = await Promise.all([
    sellerShortformService().getShortform(request, shortformId),
    loadShortformFormData(request),
  ]);
  await connection();
  if (detail.status === 404 || detail.status === 400) notFound();
  if (!detail.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">숏폼을 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{detail.message}</p>
      </div>
    );
  }
  return <SellerShortformUploadForm shopUuid={shopUuid} editing={detail.data} {...data} />;
}
