"use server";

import { refresh } from "next/cache";

import { readUserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";
import type { AddedCartItem } from "@/service/cart/cartPort";
import { productDetailService } from "@/service/product/detail";

export type AddToCartResult =
  { ok: true; data: AddedCartItem } | { ok: false; message: string; loginRequired?: true };

/**
 * 상품 상세 → 장바구니 담기.
 * 비회원이면 "로그인이 필요합니다" 창을 띄우도록 loginRequired 를 돌려준다.
 * 가격 · 재고 · 이름은 브라우저 값을 믿지 않고 상품 상세를 다시 읽어 정한다.
 * (장바구니 백엔드 API 가 아직 없어 cartService 는 가짜 저장소다. 생기면 cartApi.ts 만 붙인다)
 */
export async function addToCartAction(input: {
  productId: string;
  optionId: string;
  quantity: number;
  /** 바로 구매하기: 이미 담긴 같은 옵션이 있어도 고른 수량 그대로 주문서를 연다 */
  buyNow?: boolean;
}): Promise<AddToCartResult> {
  const viewer = await readUserViewer();
  if (!viewer) {
    return { ok: false, message: "로그인한 회원만 이용할 수 있어요.", loginRequired: true };
  }

  const quantity = Math.floor(Number(input.quantity));
  if (!Number.isFinite(quantity) || quantity < 1) {
    return { ok: false, message: "수량을 다시 확인해 주세요." };
  }

  const detail = await productDetailService().getProduct(String(input.productId));
  const product = detail.data;
  if (!product) return { ok: false, message: detail.message || "상품 정보를 불러오지 못했어요." };
  if (product.saleStatus !== "ON_SALE" && product.saleStatus !== "PRE_ORDER") {
    return { ok: false, message: "지금은 구매할 수 없는 상품이에요." };
  }

  const option = product.options.find((item) => item.optionId === input.optionId);
  if (!option || !option.enabled || option.stock <= 0) {
    return { ok: false, message: "선택한 옵션은 품절이에요." };
  }
  const maxQuantity = Math.min(product.maxPerOrder, option.stock);
  if (quantity > maxQuantity) {
    return { ok: false, message: `이 옵션은 최대 ${maxQuantity}개까지 담을 수 있어요.` };
  }

  const added = await cartService().addItem(viewer, {
    shopId: product.shopUuid,
    shopName: product.shopName || "LIVE PICK",
    productId: product.productId,
    productCode: product.productCode,
    optionCombinationId: option.optionId,
    productName: product.productName,
    optionName: [option.color, option.size].filter(Boolean).join(" / ") || "기본",
    imageUrl: product.mainImageUrl,
    regularUnitPrice: product.price + option.extraPrice,
    saleUnitPrice: (product.salePrice ?? product.price) + option.extraPrice,
    quantity,
    maxQuantity,
    purchaseChannel: "PRODUCT_PAGE",
    replaceQuantity: input.buyNow === true,
  });
  if (added.status < 200 || added.status >= 300 || !added.data) {
    return { ok: false, message: added.message || "장바구니에 담지 못했어요." };
  }
  // 헤더 장바구니 숫자를 새로 그린다
  refresh();
  return { ok: true, data: added.data };
}
