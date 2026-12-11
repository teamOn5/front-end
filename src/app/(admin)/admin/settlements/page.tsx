import { connection } from "next/server";
import { Suspense } from "react";

import { apiMode } from "@/lib/apiMode";
import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import {
  AdminLoadError,
  AdminPage,
  AdminPageTitle,
  AdminSkeleton,
} from "@/components/admin/common/adminUi";
import { SettlementAudit } from "@/components/admin/settlements/SettlementAudit";
import { adminSettlementService } from "@/service/admin/settlement";

export const metadata = { title: "주문 및 정산 감사 | LIVE PICK ADMIN" };

/** 주문 및 정산 감사 (디자인 없음: 팀 화면 톤. 정산은 화면만 만든다) */
export default function Page() {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="주문 및 정산 감사"
          description="쇼핑몰별 정산 금액과 이상 거래를 확인하고 지급을 보류하거나 해제합니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <SettlementsContent />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function SettlementsContent() {
  await connection();
  const response = await adminSettlementService().getSettlements();
  if (!response.data) {
    return (
      <AdminLoadError
        title="정산 목록을 불러오지 못했어요"
        message={response.message}
        status={response.status}
      />
    );
  }
  return (
    <div className="flex flex-col gap-5">
      {apiMode() === "api" && (
        <AdminApiNotice>정산 API 가 아직 없어 금액과 건수가 0 으로 보여요.</AdminApiNotice>
      )}
      <SettlementAudit initial={response.data} />
    </div>
  );
}
