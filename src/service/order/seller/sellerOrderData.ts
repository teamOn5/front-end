import type { OrderItem, PurchaseChannel } from "@/service/order/my/myOrderPort";
import { unsplash } from "@/service/search/searchMockUtils";

import type { SellerOrderRow } from "./sellerOrderPort";

type Seed = {
  no: string;
  at: string;
  channel: PurchaseChannel;
  name: string;
  option: string;
  code: string;
  photo: string;
  price: number;
  quantity?: number;
  extra?: number;
  receiver: string;
  phone: string;
  address: string;
  stage: "PAID" | "PREPARING" | "IN_DELIVERY" | "DELIVERED" | "CLAIM";
  courier?: string;
  tracking?: string;
  claim?: string;
};

const SEEDS: Seed[] = [
  {
    no: "ORD-20251031-8910",
    at: "2025-10-31T16:42:15+09:00",
    channel: "LIVE",
    name: "[F/W 신상] 울 블렌드 캐시미어 코트",
    option: "차콜 그레이 / L (100)",
    code: "LP-COAT-CM01",
    photo: "1591047139829-d91aecb6caea",
    price: 289_000,
    extra: 1,
    receiver: "정민우",
    phone: "010-4821-4211",
    address: "서울 강남구 테헤란로 152 강남파이낸스센터",
    stage: "PAID",
  },
  {
    no: "ORD-20251031-8909",
    at: "2025-10-31T16:38:02+09:00",
    channel: "PRODUCT_PAGE",
    name: "데일리 하이엔드 앰플 3종 세트",
    option: "기본 기획팩",
    code: "LP-AMP-3SET",
    photo: "1620916566398-39f1143ab7be",
    price: 59_250,
    quantity: 2,
    receiver: "김지현",
    phone: "010-2345-9812",
    address: "경기 성남시 분당구 판교역로 235",
    stage: "PREPARING",
  },
  {
    no: "ORD-20251031-8908",
    at: "2025-10-31T16:15:40+09:00",
    channel: "SHORTFORM",
    name: "알루미늄 모니터암 스탠드 Pro",
    option: "스페이스 그레이 (싱글)",
    code: "LP-ARM-PRO",
    photo: "1527443224154-c4a3942d3acf",
    price: 76_000,
    receiver: "이수민",
    phone: "010-7712-3310",
    address: "부산 해운대구 센텀중앙로 79",
    stage: "PAID",
  },
  {
    no: "ORD-20251031-8907",
    at: "2025-10-31T15:52:11+09:00",
    channel: "LIVE",
    name: "무선 노이즈캔슬링 헤드폰 Elite",
    option: "매트 블랙 / 케이스 포함",
    code: "LP-HP-ELITE",
    photo: "1505740420928-5e560c06d30e",
    price: 198_000,
    receiver: "박서준",
    phone: "010-5541-7721",
    address: "서울 마포구 양화로 45",
    stage: "PAID",
  },
  {
    no: "ORD-20250531-8921045",
    at: "2025-05-31T16:45:00+09:00",
    channel: "LIVE",
    name: "모던 린넨 오버핏 셔츠",
    option: "화이트 / L",
    code: "LP-LINEN-0912",
    photo: "1596755094514-f87e34085b2c",
    price: 84_000,
    receiver: "홍길동",
    phone: "010-9876-1234",
    address: "서울 강남구 테헤란로 152",
    stage: "PAID",
  },
  {
    no: "ORD-20250531-8919230",
    at: "2025-05-31T15:30:00+09:00",
    channel: "SHORTFORM",
    name: "베이직 쿨링 셋업 자켓",
    option: "차콜 / M",
    code: "LP-JK-5520",
    photo: "1594633312681-425c7b97ccd1",
    price: 68_000,
    receiver: "이지은",
    phone: "010-2345-6789",
    address: "경기 성남시 분당구 판교역로 235",
    stage: "PREPARING",
    courier: "CJ대한통운",
    tracking: "6520-8912-3411",
  },
  {
    no: "ORD-20250531-8910114",
    at: "2025-05-31T14:10:00+09:00",
    channel: "LIVE",
    name: "프리미엄 린넨 셔츠",
    option: "스카이블루 / XL",
    code: "LP-LINEN-1044",
    photo: "1602810318383-e386cc2a3ccf",
    price: 39_000,
    quantity: 2,
    receiver: "박성현",
    phone: "010-8812-3344",
    address: "부산 해운대구 마린시티 2로 33",
    stage: "IN_DELIVERY",
    courier: "우체국택배",
    tracking: "6891-2311-0021",
  },
  {
    no: "ORD-20250530-8821940",
    at: "2025-05-30T20:15:00+09:00",
    channel: "PRODUCT_PAGE",
    name: "슬림핏 스트레치 슬랙스",
    option: "블랙 / 30",
    code: "LP-PNT-3011",
    photo: "1624378439575-d8705ad7ae80",
    price: 45_000,
    receiver: "최유진",
    phone: "010-5541-2233",
    address: "서울 마포구 양화로 45",
    stage: "DELIVERED",
    courier: "한진택배",
    tracking: "4012-9912-8810",
  },
  {
    no: "ORD-20250530-8801290",
    at: "2025-05-30T18:00:00+09:00",
    channel: "LIVE",
    name: "모던 린넨 오버핏 셔츠",
    option: "네이비 / M",
    code: "LP-LINEN-0913",
    photo: "1596755094514-f87e34085b2c",
    price: 39_000,
    receiver: "김도훈",
    phone: "010-7712-9900",
    address: "대구 수성구 달구벌대로 2450",
    stage: "CLAIM",
    claim: "단순변심 접수",
  },
];

function rowOf(seed: Seed, index: number): SellerOrderRow {
  const quantity = seed.quantity ?? 1;
  const item: OrderItem = {
    orderItemId: `soi-${index}`,
    productId: `sprod-${index}`,
    optionCombinationId: null,
    productName: seed.name,
    optionName: seed.option,
    imageUrl: unsplash(seed.photo, 200),
    purchaseChannel: seed.channel,
    contentId: null,
    contentTitle: null,
    regularUnitPrice: seed.price,
    saleUnitPrice: seed.price,
    quantity,
    lineAmount: seed.price * quantity,
    couponDiscountAmount: 0,
    status: seed.stage === "CLAIM" ? "CANCEL_REQUESTED" : "PAID",
    sku: seed.code,
  };
  const deliveryStatus =
    seed.stage === "IN_DELIVERY"
      ? "IN_DELIVERY"
      : seed.stage === "DELIVERED"
        ? "DELIVERED"
        : "READY_FOR_SHIPPING";
  const amount = seed.price * quantity;
  return {
    orderShopId: `sos-${index}`,
    orderId: `sorder-${index}`,
    orderNumber: seed.no,
    orderStatus: seed.stage === "CLAIM" ? "CANCEL_REQUESTED" : "PAID",
    deliveryStatus,
    orderedAt: seed.at,
    paidAt: seed.at,
    receiverName: seed.receiver,
    productAmount: amount,
    discountAmount: 0,
    deliveryFee: 0,
    paymentAmount: amount,
    items: seed.extra
      ? [
          item,
          { ...item, orderItemId: `soi-${index}-x`, productName: "캐시미어 머플러", quantity: 1 },
        ]
      : [item],
    ordererName: seed.receiver,
    receiverPhone: seed.phone,
    receiverAddress: seed.address,
    courierCompany: seed.courier ?? (seed.stage === "PAID" ? "CJ대한통운" : null),
    trackingNumber: seed.tracking ?? null,
    confirmed: seed.stage !== "PAID",
    claimReason: seed.claim ?? null,
  };
}

/** 디자인 예시 판매자 주문 */
export function mockSellerOrders(): SellerOrderRow[] {
  return SEEDS.map(rowOf);
}
