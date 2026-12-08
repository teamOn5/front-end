import { mockOk } from "@/service/mockOk";

import { MOCK_CART } from "./cartData";
import type { Cart, CartPort } from "./cartPort";

/** 계정별 장바구니 (개발 서버가 켜져 있는 동안 남는다) */
const shared = globalThis as typeof globalThis & { __livepickCartStoreV1?: Map<string, Cart> };

export function mockCartOf(accountUuid: string): Cart {
  shared.__livepickCartStoreV1 ??= new Map();
  const store = shared.__livepickCartStoreV1;
  let cart = store.get(accountUuid);
  if (!cart) {
    cart = structuredClone(MOCK_CART);
    store.set(accountUuid, cart);
  }
  return cart;
}

function prune(cart: Cart) {
  cart.shops = cart.shops.filter((shop) => shop.items.length > 0);
}

export const cartMock: CartPort = {
  async getSummary(accountUuid) {
    const cart = mockCartOf(accountUuid);
    return mockOk({ itemCount: cart.shops.reduce((sum, shop) => sum + shop.items.length, 0) });
  },
  async getCart(viewer) {
    return mockOk(structuredClone(mockCartOf(viewer.accountUuid)));
  },
  async updateQuantity(viewer, cartItemId, quantity) {
    for (const shop of mockCartOf(viewer.accountUuid).shops) {
      const item = shop.items.find((entry) => entry.cartItemId === cartItemId);
      if (item) item.quantity = Math.min(99, Math.max(1, Math.floor(quantity)));
    }
    return mockOk(null);
  },
  async removeItems(viewer, cartItemIds) {
    const cart = mockCartOf(viewer.accountUuid);
    for (const shop of cart.shops) {
      shop.items = shop.items.filter((item) => !cartItemIds.includes(item.cartItemId));
    }
    prune(cart);
    return mockOk(null);
  },
  async removeSoldOut(viewer) {
    const cart = mockCartOf(viewer.accountUuid);
    for (const shop of cart.shops) shop.items = shop.items.filter((item) => !item.soldOut);
    prune(cart);
    return mockOk(null);
  },
  async applyCoupon(viewer, shopId, userCouponId) {
    const shop = mockCartOf(viewer.accountUuid).shops.find((entry) => entry.shopId === shopId);
    if (
      shop &&
      (userCouponId === null || shop.coupons.some((coupon) => coupon.userCouponId === userCouponId))
    ) {
      shop.appliedCouponId = userCouponId;
    }
    return mockOk(null);
  },
};
