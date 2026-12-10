import { gatewayClient } from "@/service/gatewayClient";
import { liveDetailApi } from "@/service/live/detail/liveDetailApi";
import { isCanceled, type LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import { unsupported } from "@/service/live/unsupported";
import type { ApiResponse } from "@/types/response/apiResponse";

import { SELLER_LIVE_RULES } from "./sellerLiveData";
import type { SellerLiveRequest, SellerLiveUpdateBody } from "./sellerLivePort";

/** 백엔드 SellerLiveUpdateRequest. 보내지 않은 항목은 그대로 둔다 (일정은 바꿀 수 없다) */
type UpdateRequest = {
  title?: string;
  description?: string;
  category?: SellerLiveUpdateBody["category"];
  thumbnailMediaId?: string;
  hosts?: SellerLiveUpdateBody["hosts"];
  hashtags?: string[];
};

/** 바뀐 항목만 고른다 */
function changedFields(current: LiveDetailBody, body: SellerLiveUpdateBody): UpdateRequest {
  const changed: UpdateRequest = {};
  if (body.title !== current.title) changed.title = body.title;
  if ((body.description ?? "") !== (current.description ?? ""))
    changed.description = body.description ?? "";
  if (body.category !== current.category) changed.category = body.category;
  if (body.thumbnailMediaId) changed.thumbnailMediaId = body.thumbnailMediaId;
  if (JSON.stringify(body.hashtags) !== JSON.stringify(current.hashtags))
    changed.hashtags = body.hashtags;
  const sameHosts =
    body.hosts.length === current.hosts.length &&
    body.hosts.every(
      (host, index) => !host.profileMediaId && host.nickname === current.hosts[index].nickname
    );
  if (!sameHosts) changed.hosts = body.hosts;
  return changed;
}

const ok: ApiResponse<null> = {
  status: 200,
  code: "COMMON2000",
  message: "",
  data: null,
  errors: null,
};

const failed = (response: ApiResponse<unknown>) => response.status < 200 || response.status >= 300;

/**
 * LIVE-02 라이브 수정. 백엔드는 기본 정보 · 상품 · 쿠폰 API 가 따로라 바뀐 것만 나눠 부른다.
 * - PATCH  /api/v1/seller/shops/{shopId}/lives/{liveId}
 * - POST   .../products   · DELETE .../products/{productOptionId}
 * - POST   .../coupons    · DELETE .../coupons/{couponId}
 */
export async function updateSellerLive(
  request: SellerLiveRequest,
  liveId: string,
  body: SellerLiveUpdateBody
): Promise<ApiResponse<null>> {
  const detail = await liveDetailApi.getDetail(request, liveId);
  const current = detail.data;
  if (!current) return { ...detail, data: null };
  if (isCanceled(current)) return unsupported("취소된 라이브는 수정할 수 없어요.");

  if (
    Date.parse(body.scheduledStartAt) !== Date.parse(current.scheduledStartAt) ||
    Date.parse(body.scheduledEndAt) !== Date.parse(current.scheduledEndAt)
  )
    return unsupported("방송 일정은 아직 바꿀 수 없어요. 일정을 원래대로 두고 저장해 주세요.");

  const changed = changedFields(current, body);
  const hasChanges = Object.keys(changed).length > 0;
  // 일부만 저장되지 않도록, 아무것도 부르기 전에 확인한다
  if (hasChanges && current.version === undefined)
    return unsupported(
      "서버가 수정에 필요한 버전 정보를 아직 주지 않아 방송 정보를 바꿀 수 없어요."
    );

  const base = `/api/v1/seller/shops/${encodeURIComponent(request.shopUuid)}/lives/${encodeURIComponent(liveId)}`;
  const options = {
    headers: request.accessToken ? { Authorization: `Bearer ${request.accessToken}` } : undefined,
  };

  if (hasChanges) {
    const updated = await gatewayClient.patch<unknown>(
      base,
      { version: current.version, ...changed },
      options
    );
    if (failed(updated)) return { ...updated, data: null };
  }

  const linked = new Set(current.products.map((item) => item.productOptionId));
  const wanted = new Set(body.products.map((item) => item.productOptionId));
  const adding = body.products.filter((item) => !linked.has(item.productOptionId));
  const removing = current.products.filter((item) => !wanted.has(item.productOptionId));
  let count = current.products.length;
  // 상품은 항상 1개 이상 · 5개 이하여야 해서 빼기와 넣기를 번갈아 맞춘다
  while (adding.length > 0 || removing.length > 0) {
    if (removing.length > 0 && count > 1) {
      const [target] = removing.splice(0, 1);
      const removed = await gatewayClient.delete<unknown>(
        `${base}/products/${encodeURIComponent(target.productOptionId)}`,
        options
      );
      if (failed(removed)) return { ...removed, data: null };
      count -= 1;
      continue;
    }
    const batch = adding.splice(0, SELLER_LIVE_RULES.productMax - count);
    if (batch.length === 0) break;
    const added = await gatewayClient.post<unknown>(
      `${base}/products`,
      { products: batch },
      options
    );
    if (failed(added)) return { ...added, data: null };
    count += batch.length;
  }

  const coupons = current.coupons.map((item) => item.couponId);
  for (const couponId of coupons.filter((id) => !body.couponIds.includes(id))) {
    const removed = await gatewayClient.delete<unknown>(
      `${base}/coupons/${encodeURIComponent(couponId)}`,
      options
    );
    if (failed(removed)) return { ...removed, data: null };
  }
  const newCoupons = body.couponIds.filter((id) => !coupons.includes(id));
  if (newCoupons.length > 0) {
    const added = await gatewayClient.post<unknown>(
      `${base}/coupons`,
      { shopCouponUuids: newCoupons },
      options
    );
    if (failed(added)) return { ...added, data: null };
  }
  return ok;
}
