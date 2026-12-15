import { apiMode } from "@/lib/apiMode";
import type { LiveSlot } from "@/lib/seller/sellerLiveRules";
import { couponManageService } from "@/service/coupon/manage";
import { couponManageApi } from "@/service/coupon/manage/couponManageApi";
import { liveSellableProducts } from "@/service/live/products";
import { sellerLiveService } from "@/service/live/seller";
import type { SellerLiveRequest } from "@/service/live/seller/sellerLivePort";

/** 라이브 생성·수정 화면 공통: 고를 상품 · 라이브 쿠폰 · 이미 잡힌 일정 */
export async function loadLiveFormData(request: SellerLiveRequest) {
  const [products, coupons, taken] = await Promise.all([
    liveSellableProducts(request),
    // 진짜 모드에서는 가짜 쿠폰을 섞지 않는다 (가짜 ID 로는 라이브가 만들어지지 않는다)
    (apiMode() === "api" ? couponManageApi : couponManageService()).getCoupons(request, 0, 100),
    takenSlots(request),
  ]);
  return {
    products: products.products,
    productsEmptyReason: products.emptyReason,
    // 라이브 쿠폰 중 아직 쓸 수 있는 것만 (종료·비활성 제외)
    coupons: (coupons.data?.content ?? []).filter(
      (item) => item.couponType === "LIVE" && item.status !== "ENDED" && item.status !== "INACTIVE"
    ),
    slots: taken,
  };
}

/**
 * 이미 잡힌 일정 (취소 제외). 백엔드 생성 검사와 같은 기준으로 쓴다.
 * - 겹침: 대기·방송 중 · 예정 개수: 대기 · 같은 날 개수: 취소 빼고 전부 (끝난 방송 포함)
 */
export async function takenSlots(request: SellerLiveRequest): Promise<LiveSlot[]> {
  const response = await sellerLiveService().getLives(request, {
    status: ["CREATED", "READY", "RUNNING", "PAUSED", "TERMINATED"],
    category: null,
    keyword: "",
    sort: "SCHEDULED",
    page: 0,
    size: 50,
  });
  return (response.data?.content ?? []).map((item) => ({
    liveId: item.liveId,
    start: Date.parse(item.scheduledStartAt),
    end: Date.parse(item.scheduledEndAt),
    waiting: item.status === "CREATED" || item.status === "READY",
    active: item.status !== "TERMINATED",
  }));
}
