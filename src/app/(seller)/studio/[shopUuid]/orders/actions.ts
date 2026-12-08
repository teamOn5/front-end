"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { sellerOrderService } from "@/service/order/seller";
import type {
  SellerOrderCounts,
  SellerOrderQuery,
  SellerOrderRow,
} from "@/service/order/seller/sellerOrderPort";
import { isValidTracking } from "@/service/order/seller/sellerOrderRules";
import type { PageResult } from "@/types/response/pageResult";

export type SellerOrderBoardData = { page: PageResult<SellerOrderRow>; counts: SellerOrderCounts };

export type TrackingEntry = { orderShopId: string; courierCompany: string; trackingNumber: string };

/** 주문 목록 + 상태별 건수 (조건 바꿀 때·처리 뒤 새로 고침) */
export async function loadSellerOrdersAction(
  shopUuid: string,
  query: SellerOrderQuery
): Promise<ActionResult<SellerOrderBoardData>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  const service = sellerOrderService();
  const [page, counts] = await Promise.all([
    service.getOrders(request, {
      ...query,
      page: Math.max(query.page, 0),
      size: Math.min(Math.max(query.size, 1), 100),
    }),
    service.getCounts(request),
  ]);
  if (!page.data || !counts.data)
    return {
      ok: false,
      message: page.message || counts.message || "주문 목록을 불러오지 못했어요.",
    };
  return { ok: true, data: { page: page.data, counts: counts.data } };
}

/** 발주 확인 (임시 경로) */
export async function confirmSellerOrdersAction(
  shopUuid: string,
  orderShopIds: string[]
): Promise<ActionResult<null>> {
  if (orderShopIds.length === 0) return { ok: false, message: "발주 확인할 주문을 선택해 주세요." };
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await sellerOrderService().confirmOrders(
    { shopUuid, accessToken: member.accessToken },
    orderShopIds
  );
  if (response.status >= 400)
    return { ok: false, message: response.message || "발주 확인에 실패했어요." };
  return { ok: true, data: null };
}

/** 송장 등록 + 배송중 처리 (PATCH …/delivery) */
export async function registerTrackingAction(
  shopUuid: string,
  entries: TrackingEntry[]
): Promise<ActionResult<{ done: number; failed: string[] }>> {
  if (entries.length === 0) return { ok: false, message: "송장 번호를 입력한 주문이 없어요." };
  if (entries.some((entry) => !entry.courierCompany || !isValidTracking(entry.trackingNumber)))
    return { ok: false, message: "택배사와 송장 번호('-' 제외 숫자 10~13자리)를 확인해 주세요." };
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  const failed: string[] = [];
  for (const entry of entries) {
    const response = await sellerOrderService().updateDelivery(request, entry.orderShopId, {
      deliveryStatus: "IN_DELIVERY",
      courierCompany: entry.courierCompany,
      trackingNumber: entry.trackingNumber.replace(/-/g, ""),
    });
    if (response.status >= 400) failed.push(entry.orderShopId);
  }
  return { ok: true, data: { done: entries.length - failed.length, failed } };
}

/** 배송 출고 (송장이 이미 있는 주문을 배송중으로) */
export async function shipSellerOrdersAction(
  shopUuid: string,
  rows: { orderShopId: string; courierCompany: string | null; trackingNumber: string | null }[]
): Promise<ActionResult<{ done: number }>> {
  const ready = rows.filter((row) => row.courierCompany && row.trackingNumber);
  if (ready.length === 0) return { ok: false, message: "송장이 등록된 주문을 선택해 주세요." };
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  let done = 0;
  for (const row of ready) {
    const response = await sellerOrderService().updateDelivery(request, row.orderShopId, {
      deliveryStatus: "IN_DELIVERY",
      courierCompany: row.courierCompany,
      trackingNumber: row.trackingNumber,
    });
    if (response.status < 400) done += 1;
  }
  return { ok: true, data: { done } };
}

/** 판매자 주문 취소 (취소/환불 접수) */
export async function cancelSellerOrdersAction(
  shopUuid: string,
  orderShopIds: string[],
  reasonDetail: string
): Promise<ActionResult<{ done: number }>> {
  if (orderShopIds.length === 0) return { ok: false, message: "취소할 주문을 선택해 주세요." };
  const reason = reasonDetail.trim();
  if (!reason) return { ok: false, message: "취소 사유를 입력해 주세요." };
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  let done = 0;
  for (const id of orderShopIds) {
    const response = await sellerOrderService().cancel(request, id, reason.slice(0, 500));
    if (response.status < 400) done += 1;
  }
  return { ok: true, data: { done } };
}
