import { mockPopularLives } from "@/service/live/liveData";
import { mockLiveSearchData } from "@/service/live/search/liveSearchData";

import type {
  LiveCoupon,
  LiveDetail,
  LiveDetailBody,
  LiveHost,
  LiveProduct,
  UpcomingLive,
} from "./liveDetailPort";

const photo = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=${width}&q=85`;

/**
 * (임시) 가짜 재생 주소. 공개 HLS 테스트 영상이다.
 * 진짜 모드에서는 live-service 가 주는 playbackUrl(nginx-rtmp HLS)을 쓴다.
 */
export const MOCK_PLAYBACK_URL = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

/** 서버가 켜진 시각. 데모 "대기" 라이브가 이 시각 + 15분에 시작한다 */
const BOOTED_AT = Date.now();
const MINUTE = 60_000;

/**
 * 상태별 화면을 볼 수 있는 데모 주소
 * /lives/live-demo-waiting · live-demo-paused · live-demo-ended · live-demo-canceled
 * 홈·검색 카드의 라이브 ID(live-1001, live-5001 …)도 그 카드 상태에 맞춰 열린다.
 */
export const MOCK_DEMO_LIVE_IDS = {
  waiting: "live-demo-waiting",
  paused: "live-demo-paused",
  ended: "live-demo-ended",
  canceled: "live-demo-canceled",
} as const;

const products: LiveProduct[] = [
  {
    productId: "prod-3001",
    productOptionId: "opt-3001-1",
    productName: "스트레이트 와이드 슬랙스",
    optionName: "오프화이트 / M",
    imageUrl: photo("1592343516109-362f7bd871aa", 600),
    price: 178000,
    discountRate: 20,
    salePrice: 142400,
    stockStatus: "IN_STOCK",
    displayOrder: 0,
  },
  {
    productId: "prod-3002",
    productOptionId: "opt-3002-1",
    productName: "에센셜 팝클린 오버 셔츠",
    optionName: "세이지 그린 / FREE",
    imageUrl: photo("1602293589930-45aad59ba3ab", 600),
    price: 178000,
    discountRate: 20,
    salePrice: 142400,
    stockStatus: "IN_STOCK",
    displayOrder: 1,
  },
  {
    productId: "prod-3003",
    productOptionId: "opt-3003-1",
    productName: "소프트 레더 데일리 숄더백",
    optionName: "버터 크림 / 카프스킨 100%",
    imageUrl: photo("1584273143981-41c073dfe8f8", 600),
    price: 178000,
    discountRate: 20,
    salePrice: 142400,
    stockStatus: "IN_STOCK",
    displayOrder: 2,
  },
  {
    productId: "prod-3004",
    productOptionId: "opt-3004-1",
    productName: "실크 블렌드 오버핏 블레이저",
    optionName: "차콜 / L",
    imageUrl: photo("1603400521630-9f2de124b33b", 600),
    price: 290000,
    discountRate: 35,
    salePrice: 188500,
    stockStatus: "SOLD_OUT",
    displayOrder: 3,
  },
];

const hosts: LiveHost[] = [
  { nickname: "홍길동", profileImageUrl: photo("1628149453636-23e882b3c1fc", 240) },
  { nickname: "김민지", profileImageUrl: photo("1664187284276-2f3254cdc7dc", 240) },
  { nickname: "박서준", profileImageUrl: photo("1684283377169-e3dcfec7790c", 240) },
  { nickname: "이지은", profileImageUrl: photo("1773859096339-dd1ca5158835", 240) },
  { nickname: "정우성", profileImageUrl: photo("1779400202564-ac01487e35e7", 240) },
];

function coupons(now: number): LiveCoupon[] {
  const until = new Date(now + 14 * 60 * MINUTE + 22 * MINUTE).toISOString();
  return [
    {
      couponId: "lc-1",
      name: "라이브 방송 기념 15% 깜짝할인 쿠폰",
      discountType: "PERCENT",
      discountValue: 15,
      maxDiscountAmount: 5000,
      minOrderAmount: 50000,
      validUntil: until,
      unlockViewerCount: 0,
      unlocked: true,
      unlockedAt: new Date(now - 30 * MINUTE).toISOString(),
    },
    {
      couponId: "lc-2",
      name: "봄맞이 셋업 전용 20,000원 바우처",
      discountType: "AMOUNT",
      discountValue: 20000,
      maxDiscountAmount: null,
      minOrderAmount: 100000,
      validUntil: until,
      unlockViewerCount: 0,
      unlocked: true,
      unlockedAt: new Date(now - 20 * MINUTE).toISOString(),
    },
    {
      couponId: "lc-3",
      name: "접속자 5,000명 돌파 추가 할인 쿠폰",
      discountType: "AMOUNT",
      discountValue: 7000,
      maxDiscountAmount: null,
      minOrderAmount: 50000,
      validUntil: until,
      unlockViewerCount: 5000,
      unlocked: false,
      unlockedAt: null,
    },
  ];
}

type Seed = { title: string; thumbnailUrl: string | null; shopName: string; hashtags: string[] };

const defaultSeed: Seed = {
  title: "2025 봄맞이 디자이너 컬렉션 단독 선공개 라이브",
  thumbnailUrl: photo("1441986300917-64674bd600d8", 1600),
  shopName: "르블랑 LE BLANC",
  hashtags: ["디자이너컬렉션1위", "봄신상셋업", "실크블렌드", "자체제작부티크", "오피스코어"],
};

function base(liveId: string, seed: Seed, now: number): LiveDetailBody {
  const start = new Date(now - 40 * MINUTE);
  return {
    liveId,
    status: "RUNNING",
    title: seed.title,
    description:
      "올봄 트렌드를 이끄는 실크 블렌드 셋업과 에센셜 셔츠 단독 혜택 소개. 과장 없는 테일러링과 은은한 텍스처를 스튜디오 모델 피팅을 통해 여유로운 핏감 그대로 전해드립니다. 방송 중 구매 고객 한정 실크 트윌리 스카프 선착순 증정!",
    thumbnailUrl: seed.thumbnailUrl,
    category: "FASHION",
    hashtags: seed.hashtags,
    scheduledStartAt: start.toISOString(),
    scheduledEndAt: new Date(start.getTime() + 60 * MINUTE).toISOString(),
    startedAt: start.toISOString(),
    endedAt: null,
    endReason: null,
    viewerCount: 2410 + Math.floor((now / 10_000) % 40),
    shop: { shopId: "shop-leblanc", name: seed.shopName, logoUrl: null },
    hosts,
    products,
    coupons: coupons(now),
    notice: {
      content: "2025 봄 시즌 실크 블렌드 셋업 원단 디테일 시연 중입니다.",
      updatedAt: new Date(now - 5 * MINUTE).toISOString(),
    },
    playbackUrl: MOCK_PLAYBACK_URL,
    replay: null,
    isReserved: false,
  };
}

function waiting(detail: LiveDetailBody, startAt: number): LiveDetailBody {
  return {
    ...detail,
    status: "CREATED",
    scheduledStartAt: new Date(startAt).toISOString(),
    scheduledEndAt: new Date(startAt + 60 * MINUTE).toISOString(),
    startedAt: null,
    viewerCount: null,
    playbackUrl: null,
    notice: null,
  };
}

/** 가짜 상세. 없는 ID 면 null (= 404) */
export function mockLiveDetail(liveId: string, now: number): LiveDetail | null {
  if (liveId === MOCK_DEMO_LIVE_IDS.canceled) return { liveId, status: "CANCELED" };

  const popular = mockPopularLives.find((live) => live.liveId === liveId);
  const searched = mockLiveSearchData().find((live) => live.liveId === liveId);
  const isDemo = (Object.values(MOCK_DEMO_LIVE_IDS) as string[]).includes(liveId);
  if (!popular && !searched && !isDemo) return null;

  const seed: Seed = popular
    ? {
        ...defaultSeed,
        title: popular.title,
        thumbnailUrl: popular.thumbnailUrl,
        shopName: popular.shopName,
      }
    : searched
      ? {
          title: searched.title,
          thumbnailUrl: searched.thumbnailUrl,
          shopName: searched.shopName,
          hashtags: searched.hashtags,
        }
      : defaultSeed;
  const detail = base(liveId, seed, now);

  if (liveId === MOCK_DEMO_LIVE_IDS.waiting) {
    // 15분 뒤 시작 → 시각이 지나면 방송 중으로 바뀐다 (대기 → 방송 흐름 확인용)
    const startAt = BOOTED_AT + 15 * MINUTE;
    return now < startAt ? waiting(detail, startAt) : detail;
  }
  if (searched?.status === "RESERVED" && searched.scheduledStartAt) {
    return {
      ...waiting(detail, Date.parse(searched.scheduledStartAt)),
      isReserved: searched.reserved,
    };
  }
  if (liveId === MOCK_DEMO_LIVE_IDS.paused) return { ...detail, status: "PAUSED" };
  if (liveId === MOCK_DEMO_LIVE_IDS.ended || searched?.status === "ENDED") {
    const endedAt = new Date(now - 30 * MINUTE).toISOString();
    return {
      ...detail,
      status: "TERMINATED",
      endedAt,
      endReason: "SELLER_ENDED",
      viewerCount: null,
      playbackUrl: null,
      products: products.slice(0, 3),
      replay: { status: "READY", videoUrl: MOCK_PLAYBACK_URL, durationSec: 3720 },
    };
  }
  return detail;
}

export function mockUpcomingLives(now: number): UpcomingLive[] {
  const at = (hours: number) => new Date(now + hours * 60 * MINUTE).toISOString();
  return [
    {
      liveId: "live-5002",
      title: "히알루로닉 부스팅 세럼 첫 공개 예약 라이브",
      thumbnailUrl: photo("1753162660995-52218587ce71", 900),
      scheduledStartAt: at(3),
      shopName: "노이즈 랩",
      maxCouponDiscount: 5000,
      isReserved: false,
    },
    {
      liveId: "live-5102",
      title: "제철 과일 박스 새벽 수확 그대로 예약 라이브",
      thumbnailUrl: photo("1788869519818-55b35a8fcc20", 900),
      scheduledStartAt: at(15),
      shopName: "오늘의 과수원",
      maxCouponDiscount: null,
      isReserved: false,
    },
    {
      liveId: "live-5202",
      title: "데일리 가죽 가방 브랜드 데이 예약 라이브",
      thumbnailUrl: photo("1441984904996-e0b6ba687e04", 900),
      scheduledStartAt: at(23.5),
      shopName: "MONO ARCHIVE",
      maxCouponDiscount: 10000,
      isReserved: true,
    },
  ];
}
