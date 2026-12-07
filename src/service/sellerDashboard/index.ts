import { couponDashboardService } from "@/service/coupon/dashboard";
import type { ActiveCoupon } from "@/service/coupon/dashboard/couponDashboardPort";
import { inquiryDashboardService } from "@/service/inquiry/dashboard";
import type { PendingInquiries } from "@/service/inquiry/dashboard/inquiryDashboardPort";
import { orderDashboardService } from "@/service/order/dashboard";
import type { OrderDashboard } from "@/service/order/dashboard/orderDashboardPort";
import { productDashboardService } from "@/service/product/dashboard";
import type { ProductDashboard } from "@/service/product/dashboard/productDashboardPort";
import { shopDashboardService } from "@/service/shop/dashboard";
import type { ShopDashboardSummary, StaffAccess } from "@/service/shop/dashboard/shopDashboardPort";

/**
 * 판매자 대시보드 데이터 묶음
 * 대시보드 한 화면이 여러 백엔드 서비스의 숫자를 모아 보여준다. 서비스마다 폴더를 나눴다.
 * - 쇼핑몰 정보·구독자·역할 → service/shop/dashboard   (shop-service 대시보드 API 있음)
 * - 매출·주문·파이프라인   → service/order/dashboard   (API 없음 → 가짜)
 * - 인기 상품·카테고리 비중 → service/product/dashboard (API 없음 → 가짜)
 * - 진행 중 쿠폰           → service/coupon/dashboard  (게이트웨이 경로 없음 → 가짜)
 * - 미답변 문의            → service/inquiry/dashboard (API 미정 → 가짜)
 *
 * summary 는 꼭 있어야 한다 (역할로 오너/직원 화면을 나누기 때문). 나머지는 실패하면 null 로 두고
 * 그 카드만 "불러오지 못했어요" 로 보여준다.
 */
export type SellerDashboard = {
  summary: ShopDashboardSummary;
  orders: OrderDashboard | null;
  products: ProductDashboard | null;
  staffAccess: StaffAccess | null;
  coupons: ActiveCoupon[] | null;
  inquiries: PendingInquiries | null;
};

export type SellerDashboardResult =
  { ok: true; dashboard: SellerDashboard } | { ok: false; status: number; message: string };

/** 다섯 서비스를 동시에 부른다 (한 곳이 느려도 나머지는 기다리지 않고 같이 받는다) */
export async function getSellerDashboard(
  shopUuid: string,
  accessToken: string | null
): Promise<SellerDashboardResult> {
  const request = { shopUuid, accessToken };
  const [summary, orders, products, staffAccess, coupons, inquiries] = await Promise.all([
    shopDashboardService().getSummary(request),
    orderDashboardService().getDashboard(request),
    productDashboardService().getDashboard(request),
    shopDashboardService().getStaffAccess(request),
    couponDashboardService().getActiveCoupons(request),
    inquiryDashboardService().getPending(request),
  ]);

  if (!summary.data) {
    return { ok: false, status: summary.status, message: summary.message };
  }

  return {
    ok: true,
    dashboard: {
      summary: summary.data,
      orders: orders.data,
      products: products.data,
      staffAccess: staffAccess.data,
      coupons: coupons.data,
      inquiries: inquiries.data,
    },
  };
}
