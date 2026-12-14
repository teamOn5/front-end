import type { SellerDashboard } from "@/service/sellerDashboard";

import { ActiveCouponsCard } from "./ActiveCouponsCard";
import { CategoryShareCard } from "./CategoryShareCard";
import { KpiCards } from "./KpiCards";
import { OrderPipelineCard } from "./OrderPipelineCard";
import { PendingInquiriesCard } from "./PendingInquiriesCard";
import { HourlyOrdersCard, WeeklySalesCard } from "./SalesCharts";
import { ShopOverviewCard } from "./ShopOverviewCard";
import { StaffAccessCard } from "./StaffAccessCard";
import { TopProductsCard } from "./TopProductsCard";

type ViewProps = {
  dashboard: SellerDashboard;
  /** 지금 시각 (몇 분 전 · 쿠폰 마감 계산) */
  now: number;
};

/**
 * 판매자 대시보드. API 는 하나, 화면은 역할(sellerRole)로 나눈다.
 * - OWNER: 오너 화면 (매출 분석 · 직원 권한 관리 · 재주문 제안)
 * - STAFF: 직원 화면 (쿠폰 현황 · 근무 직원 목록)
 */
export function SellerDashboardView({ dashboard, now }: ViewProps) {
  return dashboard.summary.sellerRole === "OWNER" ? (
    <OwnerDashboard dashboard={dashboard} now={now} />
  ) : (
    <StaffDashboard dashboard={dashboard} now={now} />
  );
}

/** 위쪽은 오너·직원 같은 순서: 쇼핑몰 카드 → 숫자 카드 → 그래프 2개 → 주문 처리 단계 */
function DashboardTop({ dashboard, isOwner }: { dashboard: SellerDashboard; isOwner: boolean }) {
  const { summary, orders } = dashboard;
  return (
    <>
      <ShopOverviewCard summary={summary} />
      <KpiCards dashboard={dashboard} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        <WeeklySalesCard orders={orders} isOwner={isOwner} />
        <HourlyOrdersCard orders={orders} />
      </div>
      <OrderPipelineCard orders={orders} shopUuid={summary.shopUuid} isOwner={isOwner} />
    </>
  );
}

/** 오너: 아래 왼쪽 인기 상품, 오른쪽 직원 권한 + (카테고리 비중 | 미답변 문의) */
function OwnerDashboard({ dashboard, now }: ViewProps) {
  const { summary, products, staffAccess, inquiries } = dashboard;
  return (
    <div className="space-y-4 sm:space-y-5">
      <DashboardTop dashboard={dashboard} isOwner />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1.15fr]">
        <TopProductsCard products={products} shopUuid={summary.shopUuid} isOwner />
        <div className="flex flex-col gap-4">
          <StaffAccessCard staff={staffAccess} shopUuid={summary.shopUuid} isOwner />
          <div className="grid flex-1 gap-4 md:grid-cols-2">
            <CategoryShareCard products={products} layout="narrow" />
            <PendingInquiriesCard
              inquiries={inquiries}
              shopUuid={summary.shopUuid}
              isOwner
              now={now}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** 직원: 아래 왼쪽 인기 상품 + 카테고리 비중(넓게), 오른쪽 근무 직원 · 쿠폰 · 미답변 문의 */
function StaffDashboard({ dashboard, now }: ViewProps) {
  const { summary, products, staffAccess, coupons, inquiries } = dashboard;
  return (
    <div className="space-y-4 sm:space-y-5">
      <DashboardTop dashboard={dashboard} isOwner={false} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col gap-4">
          <TopProductsCard products={products} shopUuid={summary.shopUuid} isOwner={false} />
          <CategoryShareCard products={products} layout="wide" />
        </div>
        <div className="flex flex-col gap-4">
          <StaffAccessCard staff={staffAccess} shopUuid={summary.shopUuid} isOwner={false} />
          <ActiveCouponsCard coupons={coupons} shopUuid={summary.shopUuid} now={now} />
          <PendingInquiriesCard
            inquiries={inquiries}
            shopUuid={summary.shopUuid}
            isOwner={false}
            now={now}
          />
        </div>
      </div>
    </div>
  );
}
