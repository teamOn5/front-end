import { connection } from "next/server";
import { Suspense } from "react";

import { AdminLoadError, AdminPage, AdminSkeleton } from "@/components/admin/common/adminUi";
import { ShopReviewDetail } from "@/components/admin/shops/detail/ShopReviewDetail";
import { currentTime, formatElapsed } from "@/lib/admin/adminFormat";
import { shopReviewService } from "@/service/admin/review";

export const metadata = { title: "입점 심사 상세 | LIVE PICK ADMIN" };

/** 입점 및 판매자 적격성 심사 상세 */
export default function Page({ params }: PageProps<"/admin/shops/[applicationId]">) {
  return (
    <AdminPage>
      <Suspense fallback={<AdminSkeleton />}>
        <DetailContent params={params} />
      </Suspense>
    </AdminPage>
  );
}

async function DetailContent({
  params,
}: {
  params: PageProps<"/admin/shops/[applicationId]">["params"];
}) {
  const { applicationId } = await params;
  await connection();
  const response = await shopReviewService().getApplication(decodeURIComponent(applicationId));

  if (!response.data) {
    return (
      <AdminLoadError
        title="입점 신청서를 불러오지 못했어요"
        message={response.message}
        status={response.status}
      />
    );
  }
  return (
    <ShopReviewDetail
      application={response.data}
      elapsedLabel={formatElapsed(response.data.submittedAt, currentTime())}
    />
  );
}
