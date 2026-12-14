import { unsplash } from "@/service/search/searchMockUtils";

import type { Cart, CartSummary } from "./cartPort";

/** 디자인의 장바구니 숫자 "2" 예시 */
export const mockCartSummary: CartSummary = {
  itemCount: 2,
};

/** 디자인 예시 장바구니 (소니 공식 스토어 / 오디오테크 스튜디오) */
export const MOCK_CART: Cart = {
  cartId: "SHOP-CART-501",
  shops: [
    {
      shopId: "shop-sony-official",
      shopName: "소니 공식 스토어",
      badge: "공식 브랜드관",
      deliveryFee: 0,
      freeDeliveryThreshold: null,
      coupons: [
        { userCouponId: "ucp-sony-live-10", name: "소니 라이브 할인 쿠폰", discountAmount: 20_000 },
        {
          userCouponId: "ucp-sony-welcome",
          name: "소니 첫 구매 5,000원 쿠폰",
          discountAmount: 5_000,
        },
      ],
      appliedCouponId: "ucp-sony-live-10",
      gift: "[라이브 특전] 고급 가죽 헤드폰 보관 파우치 & 항공기용 변환 어댑터",
      items: [
        {
          cartItemId: "cart-item-10492",
          productId: "prod-sn-8820",
          optionCombinationId: "opt-slv-01",
          productName: "노이즈캔슬링 무선 헤드폰 하이엔드 에디션",
          optionName: "실버 플래티넘",
          imageUrl: unsplash("1505740420928-5e560c06d30e", 400),
          regularUnitPrice: 209_000,
          saleUnitPrice: 189_000,
          quantity: 1,
          deliveryLabel: "내일 도착 보장 (무료배송)",
          soldOut: false,
          exclusive: true,
          purchaseChannel: "LIVE",
          contentId: "live-5001",
          contentTitle: "[소니 공식] 노이즈캔슬링 신제품 런칭 쇼",
          itemCode: "#CART-ITEM-10492",
          productCode: "PROD-SN-8820",
          optionCode: "OPT-SLV-01",
        },
      ],
    },
    {
      shopId: "shop-audiotech",
      shopName: "오디오테크 스튜디오",
      badge: null,
      deliveryFee: 3_000,
      freeDeliveryThreshold: 50_000,
      coupons: [],
      appliedCouponId: null,
      gift: null,
      items: [
        {
          cartItemId: "cart-item-10493",
          productId: "prod-at-3310",
          optionCombinationId: "opt-blk-15m",
          productName: "하이파이 프리미엄 오디오 케이블 & 젠더 킷 (1.5m)",
          optionName: "1.5m 골드 플러그",
          imageUrl: unsplash("1558089687-f282ffcbc126", 400),
          regularUnitPrice: 23_500,
          saleUnitPrice: 23_500,
          quantity: 1,
          deliveryLabel: "일반 택배 발송 (1~2일 소요)",
          soldOut: false,
          exclusive: false,
          purchaseChannel: "PRODUCT_PAGE",
          contentId: null,
          contentTitle: null,
          itemCode: "#CART-ITEM-10493",
          productCode: "PROD-AT-3310",
          optionCode: "OPT-BLK-15M",
        },
      ],
    },
  ],
};
