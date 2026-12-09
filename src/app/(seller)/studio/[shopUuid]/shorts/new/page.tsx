import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SellerShortformUploadForm } from "@/components/seller/shorts/SellerShortformUploadForm";
import { getStudioContext } from "@/lib/seller/studioContext";

import { loadShortformFormData } from "../shortformFormData";

export const metadata = { title: "숏폼 업로드 | LIVE PICK" };

/** 숏폼 직접 업로드 */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/shorts/new">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <NewContent params={params} />
      </Suspense>
    </section>
  );
}

async function NewContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/shorts/new">["params"];
}) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);
  const data = await loadShortformFormData({ shopUuid, accessToken: context.accessToken });
  await connection();
  return <SellerShortformUploadForm shopUuid={shopUuid} {...data} />;
}
