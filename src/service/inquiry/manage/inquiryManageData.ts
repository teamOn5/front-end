import type {
  InquiryCustomer,
  InquiryDetail,
  InquiryMemo,
  InquiryProduct,
  InquiryType,
} from "./inquiryManagePort";

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=200&h=200&q=80`;

const PRODUCTS: Record<string, InquiryProduct> = {
  linen: {
    productId: "prod-8801",
    productName: "린넨 와이드 팬츠",
    optionLabel: "차콜 / L",
    sku: "LNN-WDP-CHARCOAL-L",
    thumbnailUrl: photo("1603400521630-9f2de124b33b"),
    price: 89000,
    availableStock: 22,
  },
  jacket: {
    productId: "prod-9000",
    productName: "비건 레더 오버핏 자켓",
    optionLabel: "블랙 / M",
    sku: "VGN-JKT-BLK-OS",
    thumbnailUrl: photo("1592343516109-362f7bd871aa"),
    price: 125800,
    availableStock: 42,
  },
  knit: {
    productId: "prod-8998",
    productName: "캐시미어 블렌드 하프집업 니트",
    optionLabel: "오트밀 / FREE",
    sku: "CSH-HZP-OAT",
    thumbnailUrl: null,
    price: 112000,
    availableStock: 26,
  },
};

type Seed = {
  name: string;
  tag: string | null;
  purchases: number;
  type: InquiryType;
  minutesAgo: number;
  content: string;
  product: keyof typeof PRODUCTS | null;
  answeredAfter: number | null;
  reply?: string;
};

const SEEDS: Seed[] = [
  {
    name: "김*서",
    tag: "단골 VIP",
    purchases: 3,
    type: "SIZE",
    minutesAgo: 14,
    content:
      "안녕하세요! 평소 31-32 사이즈 착용하는 남성입니다. 상세페이지 실측표 봤는데 허리 밴딩 신축성이 좋은 편인지, L 사이즈 기준 평면 허리 단면 실측이 정확히 몇 cm인지 궁금합니다. 주말 약속에 착용하려고 해서 빠른 답변 부탁드립니다!",
    product: "linen",
    answeredAfter: null,
  },
  {
    name: "박*훈",
    tag: null,
    purchases: 0,
    type: "DELIVERY",
    minutesAgo: 32,
    content:
      "오늘 바로 결제 완료하면 내일 오전 중으로 출고 처리가 가능한가요? 이번 주말에 꼭 입어야 해서 문의남깁니다.",
    product: "jacket",
    answeredAfter: null,
  },
  {
    name: "이*진",
    tag: null,
    purchases: 1,
    type: "EXCHANGE",
    minutesAgo: 120,
    content:
      "오트밀 색상에서 네이비 색상으로 단순 변심 교환 접수 원합니다. 맞교환 택배 수거 일정 확인 부탁드립니다.",
    product: "knit",
    answeredAfter: 25,
    reply:
      "안녕하세요, 이*진 고객님. 교환 접수 완료되었습니다. 내일 중 택배 기사님이 방문 수거 예정이며, 수거 확인 후 네이비 색상으로 바로 출고해 드리겠습니다.",
  },
  {
    name: "정*우",
    tag: null,
    purchases: 2,
    type: "COUPON",
    minutesAgo: 60 * 20,
    content:
      "라이브 전용 5,000원 쿠폰 발급받았는데 결제 단계에서 자꾸 적용 불가라고 뜹니다. 방송 중 쿠폰 적용 상품 조건 안내 부탁드립니다.",
    product: null,
    answeredAfter: 40,
    reply:
      "안녕하세요, 정*우 고객님. 라이브 전용 쿠폰은 3만원 이상 단일 주문 건에만 적용됩니다. 장바구니 금액을 확인하신 뒤 다시 시도해 주세요.",
  },
];

const FILLER_TYPES: InquiryType[] = ["DELIVERY", "SIZE", "EXCHANGE", "COUPON"];
const FILLER_NAMES = ["최*윤", "한*민", "오*라", "윤*호", "서*아", "강*준", "임*희"];
const FILLER_CONTENT: Record<InquiryType, string> = {
  DELIVERY: "주문한 상품 출고 예정일이 언제인지 궁금합니다.",
  SIZE: "평소 M 사이즈 입는데 이 상품은 어떤 사이즈가 맞을까요?",
  EXCHANGE: "사이즈가 맞지 않아 한 치수 큰 것으로 교환하고 싶어요.",
  COUPON: "스토어 첫 방문 쿠폰은 어디서 받을 수 있나요?",
  ETC: "문의드릴 것이 있어요.",
};

function iso(now: number, minutesAgo: number) {
  return new Date(now - minutesAgo * 60_000).toISOString();
}

function customerOf(index: number, purchases: number): InquiryCustomer {
  return {
    phoneMasked: `010-${index % 2 ? "4" : "8"}***-${String(3921 + index * 117).slice(-4)}`,
    membershipLabel: purchases >= 3 ? "VIP 골드" : null,
    recentPurchaseCount: purchases,
    totalPaidAmount: Math.round((purchases * 109_333) / 1000) * 1000,
    returnCount: index % 5 === 0 && index > 0 ? 1 : 0,
  };
}

function memosOf(index: number, now: number): InquiryMemo[] {
  if (index !== 0) return [];
  return [
    {
      memoId: "memo-1",
      author: "스튜디오 CS 팀장 (이마스터)",
      content:
        "린넨 팬츠 L 사이즈 재고 소진 속도가 빠르니, 출고 가능 여부 재고실 더블체크 후 답변 안내 요망.",
      createdAt: iso(now, 60 * 20),
    },
  ];
}

/** 쇼핑몰 하나의 가짜 문의 18건 (미답변 2 + 답변 완료 16). 요청 시각 기준 */
export function seedInquiries(now: number): InquiryDetail[] {
  const list: InquiryDetail[] = SEEDS.map((seed, index) => ({
    inquiryId: `inq-${String(901 + index)}`,
    inquiryNo: `INQ-${new Date(now).toISOString().slice(0, 10).replace(/-/g, "")}-${String(89 - index).padStart(3, "0")}`,
    status: seed.answeredAfter === null ? "WAITING" : "ANSWERED",
    type: seed.type,
    customerName: seed.name,
    customerTag: seed.tag,
    purchaseCount: seed.purchases,
    content: seed.content,
    product: seed.product ? PRODUCTS[seed.product] : null,
    createdAt: iso(now, seed.minutesAgo),
    reply:
      seed.answeredAfter === null || !seed.reply
        ? null
        : {
            content: seed.reply,
            attachments: [],
            answeredBy: "CS 마스터",
            answeredAt: iso(now, seed.minutesAgo - seed.answeredAfter),
          },
    customer: customerOf(index, seed.purchases),
    memos: memosOf(index, now),
    previousReply: null,
  }));

  for (let index = SEEDS.length; index < 18; index += 1) {
    const type = FILLER_TYPES[index % FILLER_TYPES.length];
    const minutesAgo = 60 * 21 + index * 40;
    const name = FILLER_NAMES[index % FILLER_NAMES.length];
    list.push({
      inquiryId: `inq-${String(901 + index)}`,
      inquiryNo: `INQ-${new Date(now - minutesAgo * 60_000).toISOString().slice(0, 10).replace(/-/g, "")}-${String(89 - index).padStart(3, "0")}`,
      status: "ANSWERED",
      type,
      customerName: name,
      customerTag: null,
      purchaseCount: index % 3,
      content: FILLER_CONTENT[type],
      product: type === "COUPON" ? null : PRODUCTS[index % 2 ? "jacket" : "knit"],
      createdAt: iso(now, minutesAgo),
      reply: {
        content: `안녕하세요, ${name} 고객님. 문의 주신 내용 확인했습니다. 자세한 내용은 주문 상세에서도 확인하실 수 있습니다.`,
        attachments: [],
        answeredBy: "CS 마스터",
        answeredAt: iso(now, minutesAgo - 30),
      },
      customer: customerOf(index, index % 3),
      memos: [],
      previousReply: null,
    });
  }
  return list;
}
