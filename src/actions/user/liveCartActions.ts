"use server";

import { refresh } from "next/cache";

import { readUserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";
import { liveDetailService } from "@/service/live/detail";

export type AddLiveCartResult =
  { ok: true; cartItemIds: string[] } | { ok: false; message: string; loginRequired?: true };

/**
 * 라이브 상품 탭 → 장바구니 담기 · 바로 구매하기.
 * 가격 · 이름 · 품절은 브라우저 값을 믿지 않고 라이브 상세를 다시 읽어 정한다.
 * 라이브 특가라서 방송 중일 때만 담는다.
 */
export async function addLiveToCartAction(input: {
  liveId: string;
  lines: { productOptionId: string; quantity: number }[];
  /** 바로 구매하기: 이미 담긴 같은 옵션이 있어도 고른 수량 그대로 주문서를 연다 */
  buyNow?: boolean;
}): Promise<AddLiveCartResult> {
  const viewer = await readUserViewer();
  if (!viewer) {
    return { ok: false, message: "로그인한 회원만 이용할 수 있어요.", loginRequired: true };
  }

  const detail = await liveDetailService().getDetail(viewer, String(input.liveId));
  const live = detail.data;
  if (!live || live.status === "CANCELED" || !live.shop) {
    return { ok: false, message: detail.message || "라이브 정보를 불러오지 못했어요." };
  }
  if (live.status !== "RUNNING" && live.status !== "PAUSED") {
    return { ok: false, message: "방송 중일 때만 라이브 특가로 담을 수 있어요." };
  }

  // 하나라도 담을 수 없으면 아무것도 담지 않는다
  const lines = [];
  for (const line of input.lines.slice(0, 50)) {
    const product = live.products.find((item) => item.productOptionId === line.productOptionId);
    const quantity = Math.floor(Number(line.quantity));
    if (!product || product.stockStatus === "SOLD_OUT") {
      return { ok: false, message: "품절되었거나 판매가 끝난 상품이 있어요." };
    }
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
      return { ok: false, message: "수량을 다시 확인해 주세요." };
    }
    lines.push({ product, quantity });
  }
  if (lines.length === 0) return { ok: false, message: "담을 상품을 골라 주세요." };

  const shop = live.shop;
  const cartItemIds: string[] = [];
  for (const { product, quantity } of lines) {
    const added = await cartService().addItem(viewer, {
      shopId: shop.shopId,
      shopName: shop.name || "LIVE PICK",
      productId: product.productId,
      productCode: product.productId,
      optionCombinationId: product.productOptionId,
      productName: product.productName,
      optionName: product.optionName || "기본",
      imageUrl: product.imageUrl,
      regularUnitPrice: product.price,
      saleUnitPrice: product.salePrice,
      quantity,
      maxQuantity: 99,
      purchaseChannel: "LIVE",
      contentId: live.liveId,
      contentTitle: live.title,
      replaceQuantity: input.buyNow === true,
    });
    if (!added.data) {
      return { ok: false, message: added.message || "장바구니에 담지 못했어요." };
    }
    cartItemIds.push(added.data.cartItemId);
  }
  // 헤더 장바구니 숫자를 새로 그린다
  refresh();
  return { ok: true, cartItemIds };
}
