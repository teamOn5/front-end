import { unsplash } from "@/service/search/searchMockUtils";

import type { SubscribedShop, SubscriptionCategory } from "./mySubscriptionPort";

const leaf = (id: string, name: string): SubscriptionCategory => ({ id, name });

/** 구독 관리 카테고리 (1 → 2 → 3단계, 디자인 예시 그대로) */
export const MOCK_SUBSCRIPTION_CATEGORIES: SubscriptionCategory[] = [
  {
    id: "fashion",
    name: "패션의류/잡화",
    icon: "hanger",
    children: [
      {
        id: "fashion-women",
        name: "여성의류",
        children: [
          leaf("fashion-women-outer", "아우터"),
          leaf("fashion-women-knit", "니트/가디건"),
        ],
      },
      {
        id: "fashion-acc",
        name: "가방/잡화",
        children: [leaf("fashion-acc-bag", "가방"), leaf("fashion-acc-jewelry", "주얼리")],
      },
    ],
  },
  {
    id: "beauty",
    name: "뷰티/스킨케어",
    icon: "sparkle",
    children: [
      {
        id: "beauty-skin",
        name: "스킨케어",
        children: [leaf("beauty-skin-ampoule", "앰플/세럼"), leaf("beauty-skin-cream", "크림")],
      },
    ],
  },
  {
    id: "food",
    name: "식품/건강식품",
    icon: "utensils",
    children: [
      {
        id: "food-fresh",
        name: "신선식품",
        children: [leaf("food-fresh-meat", "정육"), leaf("food-fresh-fruit", "과일")],
      },
    ],
  },
  {
    id: "digital",
    name: "가전/디지털",
    icon: "monitor",
    children: [
      {
        id: "digital-pc",
        name: "컴퓨터/노트북",
        children: [leaf("digital-pc-notebook", "노트북"), leaf("digital-pc-monitor", "모니터")],
      },
      {
        id: "digital-mobile",
        name: "모바일/태블릿",
        children: [
          leaf("digital-mobile-acc", "모바일 액세서리"),
          leaf("digital-mobile-charger", "충전기/케이블"),
        ],
      },
      {
        id: "digital-av",
        name: "영상/음향기기",
        children: [
          leaf("digital-av-headphone", "이어폰/헤드폰"),
          leaf("digital-av-speaker", "블루투스 스피커"),
          leaf("digital-av-projector", "빔프로젝터/스크린"),
          leaf("digital-av-studio", "스튜디오/방송장비"),
          leaf("digital-av-cable", "케이블/어댑터/부자재"),
        ],
      },
      {
        id: "digital-kitchen",
        name: "주방/생활가전",
        children: [leaf("digital-kitchen-coffee", "커피머신")],
      },
      {
        id: "digital-season",
        name: "계절/냉난방가전",
        children: [leaf("digital-season-heater", "히터")],
      },
      {
        id: "digital-iot",
        name: "스마트홈/IoT",
        children: [leaf("digital-iot-light", "스마트 조명")],
      },
    ],
  },
  {
    id: "living",
    name: "리빙/홈데코",
    icon: "sofa",
    children: [
      {
        id: "living-deco",
        name: "홈데코",
        children: [leaf("living-deco-diffuser", "디퓨저/향"), leaf("living-deco-fabric", "패브릭")],
      },
      { id: "living-kitchen", name: "주방용품", children: [leaf("living-kitchen-mug", "머그/컵")] },
    ],
  },
  { id: "sports", name: "스포츠/레저", icon: "bike", children: [] },
  { id: "pet", name: "반려동물 용품", icon: "paw", children: [] },
  { id: "car", name: "차량/자동차용품", icon: "car", children: [] },
];

function at(now: number, days: number, hour: number, minute = 0) {
  const date = new Date(now + days * 86_400_000);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

type ProductBadge = Pick<SubscribedShop["recentProducts"][number], "badge" | "badgeTone">;
const danger = (badge: string): ProductBadge => ({ badge, badgeTone: "danger" });
const muted = (badge: string): ProductBadge => ({ badge, badgeTone: "muted" });
const none: ProductBadge = { badge: null, badgeTone: null };

function product(id: string, name: string, photo: string, price: number, badge: ProductBadge) {
  return { productId: id, name, thumbnailUrl: unsplash(photo, 300), price, ...badge };
}

/** 패션 상품 4개 (디자인 예시) */
function fashionProducts(prefix: string) {
  return [
    product(
      `${prefix}-1`,
      "오버핏 울 블레이저 자켓",
      "1490481651871-ab68de25d43d",
      189000,
      danger("3000원 할인")
    ),
    product(`${prefix}-2`, "스트레이트 로우 데님 팬츠", "1441986300917-64674bd600d8", 89000, none),
    product(
      `${prefix}-3`,
      "박스 레더 미니 크로스백",
      "1584273143981-41c073dfe8f8",
      124000,
      danger("품절임박")
    ),
    product(
      `${prefix}-4`,
      "925 실버 볼드 체인 브레이슬릿",
      "1602293589930-45aad59ba3ab",
      54000,
      none
    ),
  ];
}

/** 구독 쇼핑몰 가짜 데이터 (디자인 예시) */
export function mockSubscribedShops(now: number): SubscribedShop[] {
  return [
    {
      shopUuid: "shop-2001",
      shopName: "아크네르 스튜디오",
      shopNameEn: "ACNER",
      logoUrl: null,
      initials: "AC",
      verified: true,
      description: "디자이너 패션 & 스튜디오 장비",
      categoryIds: ["digital", "digital-av", "digital-av-studio"],
      categoryPath: ["가전/디지털", "영상/음향기기", "스튜디오/방송장비"],
      categoryLabel: "영상장비 / 음향",
      subscriberCount: 18200,
      subscribedAt: "2024-01-18T10:00:00+09:00",
      nextLive: {
        liveId: "live-5001",
        title: "[금요 야간 타임세일] 프로페셔널 마이크 & 스튜디오 조명 단독전",
        status: "LIVE",
        scheduledStartAt: at(now, 0, 19),
        viewerCount: 2410,
        reserved: false,
      },
      recentProducts: fashionProducts("acner"),
    },
    {
      shopUuid: "shop-2002",
      shopName: "아크네르 라이브랩",
      shopNameEn: null,
      logoUrl: null,
      initials: "AC",
      verified: true,
      description: "스튜디오 장비 라이브 전문",
      categoryIds: ["digital", "digital-av", "digital-av-studio"],
      categoryPath: ["가전/디지털", "영상/음향기기", "스튜디오/방송장비"],
      categoryLabel: "영상장비 / 음향",
      subscriberCount: 6400,
      subscribedAt: "2024-02-01T10:00:00+09:00",
      nextLive: {
        liveId: "live-5002",
        title: "[금요 야간 타임세일] 프로페셔널 마이크 & 스튜디오 조명 단독전",
        status: "RESERVED",
        scheduledStartAt: at(now, 0, 20),
        viewerCount: null,
        reserved: false,
      },
      recentProducts: fashionProducts("acner-lab"),
    },
    {
      shopUuid: "shop-2003",
      shopName: "네오기어 테크몰",
      shopNameEn: null,
      logoUrl: null,
      initials: "NG",
      verified: false,
      description: "PC / 모바일 액세서리",
      categoryIds: ["digital", "digital-mobile", "digital-mobile-charger"],
      categoryPath: ["가전/디지털", "모바일/태블릿", "충전기/케이블"],
      categoryLabel: "PC / 모바일 액세서리",
      subscriberCount: 4700,
      subscribedAt: "2024-03-02T10:00:00+09:00",
      nextLive: {
        liveId: "live-5003",
        title: "[주말 테크 게릴라 특가] 질화갈륨 충전기 & 케이블 묶음전",
        status: "RESERVED",
        scheduledStartAt: at(now, 1, 14),
        viewerCount: null,
        reserved: true,
      },
      recentProducts: fashionProducts("neogear"),
    },
    {
      shopUuid: "shop-2004",
      shopName: "노드 리빙랩",
      shopNameEn: "NODE LIVING",
      logoUrl: null,
      initials: "NL",
      verified: true,
      description: "홈 & 리빙",
      categoryIds: ["living", "living-kitchen", "living-kitchen-mug"],
      categoryPath: ["리빙/홈데코", "주방용품", "머그/컵"],
      categoryLabel: "홈 & 리빙",
      subscriberCount: 3100,
      subscribedAt: "2024-02-04T10:00:00+09:00",
      nextLive: {
        liveId: "live-5102",
        title: "겨울 패브릭 & 홈데코 신상 공개",
        status: "RESERVED",
        scheduledStartAt: at(now, 2, 20),
        viewerCount: null,
        reserved: true,
      },
      recentProducts: [
        product("node-1", "아키텍처 세라믹 머그 3종", "1592343516109-362f7bd871aa", 32000, none),
        product("node-2", "우디 히노키 룸 디퓨저 200ml", "1602293589930-45aad59ba3ab", 48000, none),
        product(
          "node-3",
          "프렌치 린넨 멀티 소파 블랭킷",
          "1441984904996-e0b6ba687e04",
          65000,
          none
        ),
        product(
          "node-4",
          "스틸 데스크 오거나이저",
          "1603400521630-9f2de124b33b",
          29000,
          muted("재입고")
        ),
      ],
    },
    {
      shopUuid: "shop-2005",
      shopName: "LE MAÎTRE",
      shopNameEn: null,
      logoUrl: null,
      initials: "LM",
      verified: true,
      description: "디자이너 패션",
      categoryIds: ["fashion", "fashion-women", "fashion-women-outer"],
      categoryPath: ["패션의류/잡화", "여성의류", "아우터"],
      categoryLabel: "디자이너 패션",
      subscriberCount: 12800,
      subscribedAt: "2023-11-20T10:00:00+09:00",
      nextLive: null,
      recentProducts: fashionProducts("lemaitre"),
    },
  ];
}
