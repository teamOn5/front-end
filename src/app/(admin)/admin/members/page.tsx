import { connection } from "next/server";
import { Suspense } from "react";

import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import {
  AdminLoadError,
  AdminPage,
  AdminPageTitle,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { MemberManagement } from "@/components/admin/members/MemberManagement";
import { adminMemberService } from "@/service/admin/member";

/** 회원 및 권한 관리 (디자인 없음: 팀 화면 톤). 헤더 통합 검색(?q=)도 여기로 온다. */
export default function Page({ searchParams }: PageProps<"/admin/members">) {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="회원 및 권한 관리"
          description="문제가 있는 구매자·판매자의 이용을 정지하거나 해제합니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <MembersContent searchParams={searchParams} />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function MembersContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/members">["searchParams"];
}) {
  const { q } = await searchParams;
  await connection();
  const response = await adminMemberService().getMembers();

  if (!response.data) {
    return (
      <AdminLoadError
        title="회원 목록을 불러오지 못했어요"
        message={response.message}
        status={response.status}
      />
    );
  }
  const keyword = typeof q === "string" ? q : "";
  // 검색어가 바뀌면 목록 상태를 새로 시작한다
  return (
    <div className="flex flex-col gap-5">
      {apiMode() === "api" && (
        <AdminApiNotice>
          {API_FALLBACK
            ? "회원 API 가 아직 없어 임시 데이터예요. 조치는 이 브라우저에만 저장돼요."
            : "회원 목록 · 이용 정지 API 가 아직 없어 0 명으로 보여요."}
        </AdminApiNotice>
      )}
      <MemberManagement key={keyword} initial={response.data} initialKeyword={keyword} />
    </div>
  );
}
