import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { StaffManagement } from "@/components/seller/staff/StaffManagement";
import { getStudioContext } from "@/lib/seller/studioContext";
import { shopMemberService } from "@/service/shop/member";

export const metadata = { title: "직원 초대 & 권한 관리 | LIVE PICK" };

/** 직원 초대코드 & 권한 관리 (오너 전용. 직원은 (owner)/layout 에서 대시보드로 보낸다) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/staff">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <StaffContent params={params} />
      </Suspense>
    </section>
  );
}

async function StaffContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/staff">["params"];
}) {
  const { shopUuid } = await params;
  // 로그인 확인(connection)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const [members, code] = await Promise.all([
    shopMemberService().getMembers(request),
    shopMemberService().getInvitationCode(request),
  ]);

  if (!members.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">직원 목록을 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{members.message}</p>
      </div>
    );
  }

  return (
    <StaffManagement shopUuid={shopUuid} initialMembers={members.data} initialCode={code.data} />
  );
}
