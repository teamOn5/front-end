import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { InquiryManagement } from "@/components/seller/inquiries/InquiryManagement";
import { getStudioContext } from "@/lib/seller/studioContext";
import { inquiryManageService } from "@/service/inquiry/manage";
import type { InquiryListQuery } from "@/service/inquiry/manage/inquiryManagePort";

export const metadata = { title: "1:1 고객 문의 및 답변 관리 | LIVE PICK" };

/** 처음에는 전체 탭 (미답변이 먼저 보인다). 한 쪽에 4건 */
const FIRST_QUERY: InquiryListQuery = { status: "ALL", type: "ALL", page: 0, size: 4 };

/** 1:1 고객 문의 및 실시간 답변 관리 (오너·직원 공통) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/inquiries">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <InquiriesContent params={params} />
      </Suspense>
    </section>
  );
}

async function InquiriesContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/inquiries">["params"];
}) {
  const { shopUuid } = await params;
  // 로그인 확인(세션 읽기)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const service = inquiryManageService();
  const list = await service.getInquiries(request, FIRST_QUERY);
  const summary = await service.getSummary(request);
  const first = list.data?.content[0];
  const detail = first ? await service.getInquiry(request, first.inquiryId) : null;
  await connection();

  if (!list.data || !summary.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">고객 문의를 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{list.message || summary.message}</p>
      </div>
    );
  }

  return (
    <InquiryManagement
      shopUuid={shopUuid}
      sellerName={context.sellerName}
      initialList={list.data}
      initialQuery={FIRST_QUERY}
      initialSummary={summary.data}
      initialDetail={detail?.data ?? null}
      now={currentTime()}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
