import { readSession } from "@/lib/session";
import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { storefrontService } from "@/service/shop/storefront";
import type { ApiResponse } from "@/types/response/apiResponse";

import { usableShopCoupons } from "./cartCoupons";
import { readLineMeta, writeLineMeta } from "./cartLineMeta";
import type { CartPort, CartShop } from "./cartPort";

/** product-service CartResponse (공통 ApiResponse 로 감싸지 않는다) */
type ItemBody = {
  cartItemId: string;
  productId: string;
  optionCombinationId: string;
  productName: string | null;
  optionLabel: string | null;
  quantity: number;
  imageUrl: string | null;
  availability: string;
  regularUnitPrice: number | null;
  saleUnitPrice: number | null;
};

type ShopBody = {
  cartShopId: string;
  shopId: string;
  shopName: string | null;
  items: ItemBody[];
  shippingPolicy: { baseFee: number | null; freeShippingThreshold: number | null };
  coupon: { appliedUserCouponId: string | null };
};

type CartBody = { itemCount: number; shops: ShopBody[] };

const auth = (accessToken: string | null) => ({
  headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  timeout: 8000,
});

function read(viewer: UserViewer) {
  return gatewayClient.get<CartBody>("/api/v1/cart", auth(viewer.accessToken));
}

const failed = <T>(response: ApiResponse<unknown>): ApiResponse<T> => ({ ...response, data: null });

/** 성공 응답(204 포함)을 내용 없는 성공으로 */
const done = (response: ApiResponse<unknown>): ApiResponse<null> => ({ ...response, data: null });

const ok = (response: ApiResponse<unknown>) => response.status >= 200 && response.status < 300;

/** 진짜 product-service 장바구니 (게이트웨이 /api/v1/cart) */
export const cartApi: CartPort = {
  async getSummary() {
    const session = await readSession();
    const response = await gatewayClient.get<CartBody>(
      "/api/v1/cart",
      auth(session?.accessToken ?? null)
    );
    if (!response.data) return failed(response);
    return { ...response, data: { itemCount: response.data.itemCount } };
  },

  async getCart(viewer) {
    const response = await read(viewer);
    if (!response.data) return failed(response);
    const meta = await readLineMeta();
    const shops = await Promise.all(
      response.data.shops.map(async (body) => {
        const shop: CartShop = {
          shopId: body.shopId,
          shopName:
            body.shopName ||
            (await storefrontService().getShop(body.shopId)).data?.shopName ||
            "LIVE PICK",
          badge: null,
          // 배송 정책이 없는 쇼핑몰은 0원. 실제 금액은 주문 때 서버가 정한다
          deliveryFee: body.shippingPolicy.baseFee ?? 0,
          freeDeliveryThreshold: body.shippingPolicy.freeShippingThreshold,
          coupons: [],
          appliedCouponId: null,
          gift: null,
          items: body.items.map((item) => ({
            cartItemId: item.cartItemId,
            productId: item.productId,
            optionCombinationId: item.optionCombinationId,
            productName: item.productName ?? "판매가 끝난 상품",
            optionName: item.optionLabel ?? "",
            imageUrl: item.imageUrl,
            regularUnitPrice: item.regularUnitPrice ?? 0,
            saleUnitPrice: item.saleUnitPrice ?? 0,
            quantity: item.quantity,
            deliveryLabel: "일반 택배 발송 (1~2일 소요)",
            soldOut: item.availability !== "AVAILABLE",
            exclusive: false,
            purchaseChannel: meta[item.cartItemId]?.purchaseChannel ?? "PRODUCT_PAGE",
            contentId: meta[item.cartItemId]?.contentId ?? null,
            contentTitle: meta[item.cartItemId]?.contentTitle ?? null,
            itemCode: `#${item.cartItemId.toUpperCase()}`,
            productCode: "",
            optionCode: item.optionCombinationId.slice(0, 12).toUpperCase(),
          })),
        };
        const coupons = await usableShopCoupons(viewer, shop);
        const applied = body.coupon.appliedUserCouponId;
        return {
          ...shop,
          coupons,
          appliedCouponId: coupons.some((c) => c.userCouponId === applied) ? applied : null,
        };
      })
    );
    // 화면은 쇼핑몰 묶음마다 cartId 를 쓰지 않는다. 계정당 장바구니 하나라 계정 ID 를 넣는다
    return { ...response, data: { cartId: viewer.accountUuid, shops } };
  },

  async addItem(viewer, input) {
    const before = await read(viewer);
    if (!before.data) return failed(before);
    const same = before.data.shops
      .flatMap((shop) => shop.items)
      .find((item) => item.optionCombinationId === input.optionCombinationId);
    // 바로 구매하기는 담긴 수량에 더하지 않고 고른 수량으로 맞춘다
    const response =
      same && input.replaceQuantity
        ? await gatewayClient.patch<ItemBody>(
            `/api/v1/cart/items/${same.cartItemId}`,
            { quantity: input.quantity },
            auth(viewer.accessToken)
          )
        : await gatewayClient.post<ItemBody>(
            "/api/v1/cart/items",
            { optionCombinationId: input.optionCombinationId, quantity: input.quantity },
            auth(viewer.accessToken)
          );
    if (!response.data) return failed(response);
    const { cartItemId } = response.data;
    await writeLineMeta(
      cartItemId,
      input.purchaseChannel === "PRODUCT_PAGE"
        ? null
        : {
            purchaseChannel: input.purchaseChannel,
            contentId: input.contentId ?? null,
            contentTitle: input.contentTitle ?? null,
          }
    );
    const count = before.data.itemCount + (same ? 0 : 1);
    return { ...response, data: { cartItemId, itemCount: count } };
  },

  async updateQuantity(viewer, cartItemId, quantity) {
    return done(
      await gatewayClient.patch(
        `/api/v1/cart/items/${encodeURIComponent(cartItemId)}`,
        { quantity },
        auth(viewer.accessToken)
      )
    );
  },

  async removeItems(viewer, cartItemIds) {
    return done(
      await gatewayClient.post(
        "/api/v1/cart/items/bulk-delete",
        { itemIds: cartItemIds },
        auth(viewer.accessToken)
      )
    );
  },

  async removeSoldOut(viewer) {
    return done(
      await gatewayClient.delete("/api/v1/cart/items/sold-out", auth(viewer.accessToken))
    );
  },

  async applyCoupon(viewer, shopId, userCouponId) {
    const cart = await read(viewer);
    const shop = cart.data?.shops.find((entry) => entry.shopId === shopId);
    if (!shop) return ok(cart) ? { ...cart, status: 404, data: null } : failed(cart);
    return done(
      await gatewayClient.put(
        `/api/v1/cart/shops/${shop.cartShopId}/coupon`,
        { mode: userCouponId ? "MANUAL" : "NONE", userCouponId },
        auth(viewer.accessToken)
      )
    );
  },
};
