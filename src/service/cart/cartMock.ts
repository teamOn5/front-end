import { mockOk } from "@/service/mockOk";
import { MOCK_USER_ACCOUNT_UUID } from "@/service/profile/profileData";

import { MOCK_CART } from "./cartData";
import type { Cart, CartPort } from "./cartPort";

/** 계정별 장바구니 (개발 서버가 켜져 있는 동안 남는다) */
const shared = globalThis as typeof globalThis & { __livepickCartStoreV2?: Map<string, Cart> };

/**
 * 디자인 예시 장바구니(2개)는 가짜 사용자(MOCK_LOGIN)에게만 미리 담아 둔다.
 * 진짜로 로그인한 회원은 빈 장바구니에서 시작한다 (장바구니 백엔드 API 가 아직 없다).
 */
function initialCart(accountUuid: string): Cart {
  if (accountUuid === MOCK_USER_ACCOUNT_UUID) return structuredClone(MOCK_CART);
  return { ...structuredClone(MOCK_CART), shops: [] };
}

export function mockCartOf(accountUuid: string): Cart {
  shared.__livepickCartStoreV2 ??= new Map();
  const store = shared.__livepickCartStoreV2;
  let cart = store.get(accountUuid);
  if (!cart) {
    cart = initialCart(accountUuid);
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
  async addItem(viewer, input) {
    const cart = mockCartOf(viewer.accountUuid);
    let shop = cart.shops.find((entry) => entry.shopId === input.shopId);
    if (!shop) {
      shop = {
        shopId: input.shopId,
        shopName: input.shopName,
        badge: null,
        deliveryFee: 3_000,
        freeDeliveryThreshold: 50_000,
        coupons: [],
        appliedCouponId: null,
        gift: null,
        items: [],
      };
      cart.shops.unshift(shop);
    }
    const same = shop.items.find(
      (item) =>
        item.productId === input.productId && item.optionCombinationId === input.optionCombinationId
    );
    if (same) {
      const wanted = input.replaceQuantity ? input.quantity : same.quantity + input.quantity;
      same.quantity = Math.min(input.maxQuantity, 99, wanted);
      same.regularUnitPrice = input.regularUnitPrice;
      same.saleUnitPrice = input.saleUnitPrice;
      // 마지막으로 담은 경로를 따른다 (채널과 콘텐츠 ID 는 늘 짝이 맞아야 한다)
      same.purchaseChannel = input.purchaseChannel;
      same.contentId = input.contentId ?? null;
      same.contentTitle = input.contentTitle ?? null;
    } else {
      // 주문 API 가 cartItemId 를 UUID 로만 받는다
      const cartItemId = crypto.randomUUID();
      shop.items.unshift({
        cartItemId,
        productId: input.productId,
        optionCombinationId: input.optionCombinationId,
        productName: input.productName,
        optionName: input.optionName,
        imageUrl: input.imageUrl,
        regularUnitPrice: input.regularUnitPrice,
        saleUnitPrice: input.saleUnitPrice,
        quantity: Math.min(input.maxQuantity, 99, input.quantity),
        deliveryLabel: "일반 택배 발송 (1~2일 소요)",
        soldOut: false,
        exclusive: false,
        purchaseChannel: input.purchaseChannel,
        contentId: input.contentId ?? null,
        contentTitle: input.contentTitle ?? null,
        itemCode: `#${cartItemId.toUpperCase()}`,
        productCode: input.productCode,
        optionCode: input.optionCombinationId.slice(0, 12).toUpperCase(),
      });
    }
    const added = same ?? shop.items[0];
    return mockOk({
      cartItemId: added.cartItemId,
      itemCount: cart.shops.reduce((sum, entry) => sum + entry.items.length, 0),
    });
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
