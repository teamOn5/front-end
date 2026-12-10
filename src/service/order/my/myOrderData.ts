import { unsplash } from "@/service/search/searchMockUtils";

import {
  RETURN_FEE,
  RETURN_REASONS,
  type CreateReturnRequest,
  type DeliveryStatus,
  type MyDeliveryTracking,
  type MyOrderDetail,
  type MyReturnClaim,
  type OrderItem,
  type OrderShop,
  type OrderStatus,
  type PurchaseChannel,
} from "./myOrderPort";

const IMG = {
  hoodie: unsplash("1556821840-3a63f95609a7", 400),
  jacket: unsplash("1591047139829-d91aecb6caea", 400),
  viewfinder: unsplash("1516035069371-29a1b244cc32", 400),
  mount: unsplash("1495707902641-75cac588d2e9", 400),
  cable: unsplash("1558089687-f282ffcbc126", 400),
  linen: unsplash("1594633312681-425c7b97ccd1", 400),
};

type ItemSeed = {
  id: string;
  name: string;
  option: string;
  image: string;
  regular: number;
  sale: number;
  quantity: number;
  sku: string;
  channel?: PurchaseChannel;
  coupon?: number;
};

function item(seed: ItemSeed, status: OrderItem["status"]): OrderItem {
  return {
    orderItemId: `oi-${seed.id}`,
    productId: `prod-${seed.id}`,
    optionCombinationId: `opt-${seed.id}`,
    productName: seed.name,
    optionName: seed.option,
    imageUrl: seed.image,
    purchaseChannel: seed.channel ?? "PRODUCT_PAGE",
    contentId: seed.channel === "LIVE" ? "live-5001" : null,
    contentTitle: seed.channel === "LIVE" ? "라이브 방송 기념 특가" : null,
    regularUnitPrice: seed.regular,
    saleUnitPrice: seed.sale,
    quantity: seed.quantity,
    lineAmount: seed.sale * seed.quantity,
    couponDiscountAmount: seed.coupon ?? 0,
    status,
    sku: seed.sku,
  };
}

function shop(
  id: string,
  name: string,
  deliveryStatus: DeliveryStatus,
  items: OrderItem[],
  deliveryFee = 0
): OrderShop {
  const productAmount = items.reduce((sum, entry) => sum + entry.lineAmount, 0);
  const discountAmount = items.reduce((sum, entry) => sum + entry.couponDiscountAmount, 0);
  return {
    orderShopId: `os-${id}`,
    shopId: `shop-${id}`,
    shopName: name,
    shopImageUrl: null,
    productAmount,
    discountAmount,
    deliveryFee,
    paymentAmount: productAmount - discountAmount + deliveryFee,
    deliveryRequest: "부재 시 경비실에 맡겨주세요.",
    deliveryStatus,
    items,
  };
}

function order(
  orderId: string,
  orderNumber: string,
  status: OrderStatus,
  orderedAt: string,
  shops: OrderShop[],
  paymentLabel: string
): MyOrderDetail {
  const all = shops.flatMap((entry) => entry.items);
  const totalRegularAmount = all.reduce(
    (sum, entry) => sum + entry.regularUnitPrice * entry.quantity,
    0
  );
  const totalProductAmount = shops.reduce((sum, entry) => sum + entry.productAmount, 0);
  const totalDiscountAmount = shops.reduce((sum, entry) => sum + entry.discountAmount, 0);
  const totalDeliveryFee = shops.reduce((sum, entry) => sum + entry.deliveryFee, 0);
  const finalPaymentAmount = totalProductAmount - totalDiscountAmount + totalDeliveryFee;
  const canceled = status === "CANCELED";
  return {
    orderId,
    orderNumber,
    status,
    orderSource: "CART",
    totalRegularAmount,
    totalProductAmount,
    totalDiscountAmount,
    totalDeliveryFee,
    finalPaymentAmount,
    totalRefundedAmount: canceled ? finalPaymentAmount : 0,
    ordererName: "이은호",
    receiver: {
      name: "김서연",
      phone: "010-8832-7210",
      zipCode: "04123",
      address: "서울특별시 마포구 백범로 31길 21",
      addressDetail: "서울창업허브 본관 803호",
    },
    orderedAt,
    paidAt: orderedAt,
    canceledAt: canceled ? orderedAt : null,
    shops,
    coupons: shops
      .filter((entry) => entry.discountAmount > 0)
      .map((entry) => ({
        orderShopId: entry.orderShopId,
        couponName: "라이브 방송 기념 15% 깜짝할인 쿠폰",
        issuerType: "SELLER",
        discountType: "PERCENT",
        fixedDiscountAmount: null,
        discountRate: 15,
        maxDiscountAmount: 25_000,
        minimumOrderAmount: 50_000,
        discountAmount: entry.discountAmount,
      })),
    payment: {
      paymentId: `pay-${orderId}`,
      status: canceled ? "CANCELED" : "APPROVED",
      amount: finalPaymentAmount,
      canceledAmount: canceled ? finalPaymentAmount : 0,
      method: paymentLabel,
      cardLabel: paymentLabel.includes("현대") ? "현대카드(앱카드 9410-****) 일시불" : null,
      approvedAt: orderedAt,
      receiptUrl: null,
      failCode: null,
      failMessage: null,
    },
  };
}

const hoodie = (id: string): ItemSeed => ({
  id,
  name: "헤비웨이트 프렌치테리 오버사이즈 후디",
  option: "헤더그레이 / Free",
  image: IMG.hoodie,
  regular: 37_000,
  sale: 37_000,
  quantity: 2,
  sku: "SL-HEAVY-HD-GRY",
});

/** 결제 실패 예시 주문 (결제 대기, 목록에는 안 보인다) */
function failedSample(): MyOrderDetail {
  const sample = order(
    "order-fail-984210",
    "ORD-20250520-984210",
    "CREATED",
    "2025-05-20T18:35:12+09:00",
    [
      shop("sony", "소니 공식 스토어", "BEFORE_PAYMENT", [
        item(
          {
            id: "sn8820",
            name: "노이즈캔슬링 무선 헤드폰 하이엔드 에디션",
            option: "실버 플래티넘",
            image: unsplash("1505740420928-5e560c06d30e", 400),
            regular: 209_000,
            sale: 189_000,
            quantity: 1,
            sku: "PROD-SN-8820",
            channel: "LIVE",
            coupon: 20_000,
          },
          "ORDERED"
        ),
      ]),
      shop(
        "audiotech",
        "오디오테크 스튜디오",
        "BEFORE_PAYMENT",
        [
          item(
            {
              id: "at3310",
              name: "[정품부속] 하이파이 프리미엄 오디오 케이블 & 젠더 킷",
              option: "1.5m 골드 플러그",
              image: IMG.cable,
              regular: 23_500,
              sale: 23_500,
              quantity: 1,
              sku: "PROD-AT-3310",
            },
            "ORDERED"
          ),
        ],
        3_000
      ),
    ],
    "토스페이먼츠"
  );
  sample.ordererName = "홍길동";
  sample.paidAt = null;
  sample.payment = null;
  return sample;
}

/** 디자인 예시 주문 (주문 내역 · 상세 · 취소 · 반품 · 배송 조회) */
export function mockMyOrders(): MyOrderDetail[] {
  return [
    failedSample(),
    order(
      "order-8492048",
      "ORD-8492048-2502",
      "PAID",
      "2025-02-24T14:32:10+09:00",
      [
        shop("acneir", "아크네르 스튜디오 공식몰", "READY_FOR_SHIPPING", [
          item(
            {
              id: "vf4k",
              name: "[V-Live 단독] 4K 스튜디오 뷰파인더 Pro 에디션",
              option: "Matte Black / 케이블 풀패키지 (+HDMI 2.1)",
              image: IMG.viewfinder,
              regular: 148_000,
              sale: 135_000,
              quantity: 1,
              sku: "SKU-VF4K-PRO-01",
              channel: "LIVE",
              coupon: 13_000,
            },
            "PAID"
          ),
          item(
            {
              id: "brk",
              name: "[보조 액세서리] 스튜디오 멀티 마운트 브라켓",
              option: "Standard Dual Clamp (32mm)",
              image: IMG.mount,
              regular: 25_000,
              sale: 25_000,
              quantity: 1,
              sku: "SKU-BRK-MNT-ST",
            },
            "PAID"
          ),
        ]),
        shop(
          "neogear",
          "네오기어 테크 공식스토어",
          "READY_FOR_SHIPPING",
          [
            item(
              {
                id: "hdmi",
                name: "[초고속 전송] 네오기어 Ultra 8K 광 HDMI 2.1 케이블",
                option: "48Gbps 초고속 인증 / Braided Gray",
                image: IMG.cable,
                regular: 45_000,
                sale: 41_800,
                quantity: 1,
                sku: "SKU-NG-CB48-2M",
                channel: "LIVE",
                coupon: 3_800,
              },
              "PAID"
            ),
          ],
          3_000
        ),
      ],
      "현대카드(앱카드 9410-****) 일시불"
    ),
    order(
      "order-7391024",
      "ORD-7391024",
      "CANCELED",
      "2025-02-20T19:11:42+09:00",
      [
        shop("streetlab", "스트릿랩 (StreetLab Studio)", "CANCELED", [
          item(hoodie("hd1"), "CANCELED"),
          item(
            {
              id: "jk1",
              name: "테일러드 오버핏 투버튼 울 싱글 자켓",
              option: "헤더그레이 / Free",
              image: IMG.jacket,
              regular: 37_000,
              sale: 37_000,
              quantity: 2,
              sku: "SL-TAILOR-JK-GRY",
            },
            "CANCELED"
          ),
        ]),
      ],
      "신용카드 (현대 7741)"
    ),
    order(
      "order-8492049",
      "ORD-8492049",
      "PAID",
      "2025-02-24T14:32:08+09:00",
      [
        shop("modern", "모던어패럴 (Modern Apparel)", "IN_DELIVERY", [
          item(
            {
              id: "jk2",
              name: "테일러드 오버핏 투버튼 울 싱글 자켓",
              option: "블랙 / L (100-105)",
              image: IMG.jacket,
              regular: 45_000,
              sale: 38_000,
              quantity: 1,
              sku: "MA-24FW-BLZ-09",
            },
            "PAID"
          ),
        ]),
      ],
      "네이버페이 간편결제"
    ),
    order(
      "order-7391025",
      "ORD-7391025",
      "PAID",
      "2025-02-20T19:11:42+09:00",
      [
        shop("streetlab2", "스트릿랩 (StreetLab Studio)", "DELIVERED", [
          item(hoodie("hd2"), "PAID"),
        ]),
      ],
      "신용카드 (현대 7741)"
    ),
    order(
      "order-7391026",
      "ORD-7391026",
      "PAID",
      "2025-02-18T19:11:42+09:00",
      [
        shop("streetlab3", "스트릿랩 (StreetLab Studio)", "READY_FOR_SHIPPING", [
          item(hoodie("hd3"), "PAID"),
        ]),
      ],
      "신용카드 (현대 7741)"
    ),
    order(
      "order-7391027",
      "ORD-7391027",
      "COMPLETED",
      "2025-02-10T11:02:12+09:00",
      [
        shop("linen", "무신사 스탠다드", "DELIVERED", [
          item(
            {
              id: "ln1",
              name: "2025 S/S 퓨어 린넨 오버사이즈 셋업 자켓",
              option: "오트밀 / M / 기본단품",
              image: IMG.linen,
              regular: 69_000,
              sale: 69_000,
              quantity: 1,
              sku: "MS-LINEN-SU-OT",
            },
            "PAID"
          ),
        ]),
      ],
      "카카오페이 머니 / 일시불"
    ),
  ];
}

/** 디자인 예시 배송 조회 */
export function mockDelivery(detail: MyOrderDetail): MyDeliveryTracking {
  const target = detail.shops[0];
  return {
    orderId: detail.orderId,
    orderNumber: detail.orderNumber,
    orderShopId: target.orderShopId,
    shopName: target.shopName,
    deliveryStatus: "IN_DELIVERY",
    courierCompany: "CJ대한통운",
    trackingNumber: "6839-2910-4412",
    progressPercent: 80,
    currentLocation: "마포구 Sub 배송출발",
    syncedAt: new Date(Date.now() - 2 * 60_000).toISOString(),
    steps: [
      {
        label: "STEP 1. 결제완료",
        title: "주문 접수",
        at: "2025-02-24T14:32:00+09:00",
        state: "DONE",
      },
      {
        label: "STEP 2. 상품준비",
        title: "출고 패킹",
        at: "2025-02-24T16:00:00+09:00",
        state: "DONE",
      },
      {
        label: "STEP 3. 집화/허브",
        title: "옥천HUB 입고",
        at: "2025-02-25T09:15:00+09:00",
        state: "DONE",
      },
      {
        label: "현재 단계",
        title: "배송 출발",
        at: "2025-02-25T18:40:00+09:00",
        place: "마포Sub",
        state: "CURRENT",
      },
      {
        label: "STEP 5. 배송완료",
        title: "도착 예정",
        at: null,
        place: "02.26 14:00~16:00 경",
        state: "TODO",
      },
    ],
    driver: {
      name: "최진우",
      hub: "마포Sub 전담",
      phone: "0505-4821-9920",
      message: "현재 마포구 동교동/상수동 일대 배달 중이며, 고객님은 약 3번째 후 배달 예정입니다.",
    },
    events: [
      {
        at: "2025-02-25T18:40:00+09:00",
        location: "서울 마포Sub 터미널",
        status: "배달출발",
        description: "고객님의 상품을 싣고 배송기사(최진우)가 마포구 거점으로 출발하였습니다.",
      },
      {
        at: "2025-02-25T15:20:00+09:00",
        location: "서울 마포Sub 터미널",
        status: "배송지 도착 (간선하차)",
        description: "마포구 지역 터미널 도착 후 분류 및 구역별 배차 작업 완료",
      },
      {
        at: "2025-02-25T09:15:00+09:00",
        location: "충북 옥천HUB",
        status: "허브 간선상차",
        description: "중앙 메가허브 분류 자동화 라인 통과 후 수도권 북부 Sub로 이동",
      },
      {
        at: "2025-02-24T18:30:00+09:00",
        location: "경기 광주 집화센터",
        status: "집화처리",
        description: `판매자(${target.shopName}) 출고 물량 인수 및 바코드 리딩 완료`,
      },
    ],
    receiver: detail.receiver,
    deliveryRequest: "문 앞 부재 시 경비실 위탁 (공동현관 비밀번호: 종1234*)",
    isDefaultAddress: true,
  };
}

/** 디자인 예시 반품 접수. request 가 있으면 고른 상품·사유로 만든다 */
export function mockReturnClaim(
  detail: MyOrderDetail,
  claimId: string,
  request?: CreateReturnRequest
): MyReturnClaim {
  const shopOf =
    detail.shops.find((entry) => entry.orderShopId === request?.orderShopId) ?? detail.shops[0];
  const picked = shopOf.items.filter(
    (entry) => !request || request.orderItemIds.includes(entry.orderItemId)
  );
  const items = picked.length > 0 ? picked : shopOf.items;
  const first = items[0];
  const reason =
    RETURN_REASONS.find((entry) => entry.code === request?.reasonCode) ?? RETURN_REASONS[3];
  const productAmount = items.reduce((sum, entry) => sum + entry.lineAmount, 0);
  const couponReclaim = items.reduce((sum, entry) => sum + entry.couponDiscountAmount, 0);
  const pointReclaim = Math.floor(productAmount * 0.01);
  const returnFee = reason.sellerFault ? 0 : RETURN_FEE;
  const visit = (days: number) =>
    new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  return {
    claimId,
    claimNumber: `CLM-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${claimId.slice(-5)}`,
    orderId: detail.orderId,
    orderNumber: detail.orderNumber,
    requestedAt: new Date().toISOString(),
    typeLabel: reason.sellerFault ? "반품 (판매자 귀책)" : "반품 (단순변심/사이즈)",
    shopName: shopOf.shopName,
    courierBundle: `${shopOf.shopName} (CJ대한통운 묶음배송)`,
    item: {
      productName: first.productName + (items.length > 1 ? ` 외 ${items.length - 1}건` : ""),
      brand: shopOf.shopName,
      optionName: first.optionName ?? "-",
      imageUrl: first.imageUrl,
      quantity: items.reduce((sum, entry) => sum + entry.quantity, 0),
      paidAmount: productAmount,
      sizeLabel: null,
    },
    reasonLabel: reason.label.split(" (")[0],
    buyerFault: !reason.sellerFault,
    reasonDetail: request?.reasonDetail ?? "",
    returnFee,
    pickup: {
      courier: "CJ대한통운 전담 회수 기사",
      trackingNumber: "6891-3049-2810",
      visitFrom: visit(1),
      visitTo: visit(2),
      receiverName: detail.receiver?.name ?? "-",
      receiverPhone: detail.receiver?.phone ?? "-",
      address: [detail.receiver?.address, detail.receiver?.addressDetail].filter(Boolean).join(" "),
      message: request?.driverMessage || "문 앞에 놓아둘 예정이니 비대면 수거 부탁드립니다.",
    },
    refund: {
      productAmount,
      couponReclaim,
      pointReclaim,
      returnFee,
      finalAmount: productAmount - couponReclaim - pointReclaim - returnFee,
      method: `${detail.payment?.method ?? "원 결제수단"} 전액 취소`,
      methodDetail: detail.payment?.cardLabel ?? detail.payment?.method ?? "-",
      timing: "판매자 입고 검품 승인 후 즉시",
    },
  };
}
