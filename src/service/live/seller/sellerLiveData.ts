import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";
import type {
  LiveCategory,
  LiveEndReason,
  LiveHost,
  LiveStatus,
} from "@/service/live/detail/liveDetailPort";
import type { SellerProduct } from "@/service/product/manage/productManagePort";

/**
 * live-service 라이브 생성 규칙 (백엔드 값 그대로).
 * Live.java · LiveSchedule.java · LiveCommandServiceImpl.java · Media.java
 */
export const SELLER_LIVE_RULES = {
  titleMax: 20,
  descriptionMax: 100,
  hashtagMax: 5,
  hashtagLengthMax: 10,
  hostMax: 5,
  hostNameMax: 10,
  productMax: 5,
  couponMax: 5,
  noticeMax: 50,
  /** 방송 최소 길이 */
  minDurationMinutes: 10,
  /** 예정(생성·준비) 라이브 최대 개수 */
  maxScheduledLives: 3,
  /** 같은 날짜 라이브 최대 개수 */
  maxDailyLives: 2,
  /** 예정 시각 + 이 시간 안에 시작하지 않으면 자동 취소 */
  autoCancelMinutes: 10,
  /** (화면 안내) 방송 시작 이 시간 전부터는 수정 불가 */
  editLockMinutes: 10,
  /** 썸네일·호스트 사진: image/* 10MB 까지 */
  imageMaxMb: 10,
} as const;

export type SeedLive = {
  liveId: string;
  status: LiveStatus;
  title: string;
  description: string | null;
  category: LiveCategory;
  hashtags: string[];
  thumbnailUrl: string | null;
  scheduledStartAt: number;
  scheduledEndAt: number;
  createdAt: number;
  startedAt: number | null;
  endedAt: number | null;
  canceledAt: number | null;
  endReason: LiveEndReason | null;
  hosts: LiveHost[];
  productRefs: { productId: string; productOptionId: string }[];
  couponIds: string[];
  chatEnabled: boolean;
  notice: { content: string; updatedAt: number } | null;
  /** 장비 테스트(송출 점검)를 이미 통과했는지 (방송 중·끝난 라이브는 통과로 본다) */
  tested?: boolean;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const photo = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=${width}&q=85`;

const HOSTS: LiveHost[] = [
  { nickname: "홍길동", profileImageUrl: photo("1628149453636-23e882b3c1fc", 240) },
  { nickname: "김민지", profileImageUrl: photo("1664187284276-2f3254cdc7dc", 240) },
  { nickname: "박서준", profileImageUrl: photo("1684283377169-e3dcfec7790c", 240) },
  { nickname: "이지은", profileImageUrl: photo("1773859096339-dd1ca5158835", 240) },
  { nickname: "정우성", profileImageUrl: photo("1779400202564-ac01487e35e7", 240) },
];

/** 정각 단위로 맞춘 KST 시각 (가짜 일정이 보기 좋게) */
function atHour(now: number, dayOffset: number, hour: number, minute = 0) {
  const kst = new Date(now + 9 * HOUR);
  kst.setUTCHours(hour, minute, 0, 0);
  return kst.getTime() - 9 * HOUR + dayOffset * DAY;
}

/**
 * 가짜 판매자 라이브 (쇼핑몰마다 처음 한 번 만든다).
 * 방송 중 1 · 장비 테스트 통과(곧 시작, 서버 켠 뒤 2분) 1 · 장비 테스트 필요 1 · 종료 2 · 취소 1
 */
export function mockSeedLives(
  now: number,
  products: SellerProduct[],
  coupons: ShopCoupon[]
): SeedLive[] {
  const refs = products
    .flatMap((product) =>
      product.options
        .filter((option) => option.enabled)
        .slice(0, 1)
        .map((option) => ({ productId: product.productId, productOptionId: option.optionId }))
    )
    .slice(0, 5);
  const liveCoupons = coupons
    .filter((coupon) => coupon.couponType === "LIVE")
    .map((coupon) => coupon.shopCouponId);
  const base = {
    description:
      "올봄 신상품을 소개합니다. 실크 블렌드 셋업과 에센셜 셔츠를 스튜디오 모델 피팅으로 보여 드리고, 방송에서 쿠폰도 받아 보세요.",
    category: "FASHION" as LiveCategory,
    hashtags: ["봄코디", "연예인추천템", "인기상품10위"],
    hosts: HOSTS,
    chatEnabled: true,
    endReason: null,
    startedAt: null,
    endedAt: null,
    canceledAt: null,
    notice: null,
  };
  const soonStart = Math.ceil((now + 2 * MINUTE) / MINUTE) * MINUTE;
  return [
    {
      ...base,
      liveId: "seller-live-running",
      status: "RUNNING",
      title: "봄 신상 라이브",
      thumbnailUrl: photo("1441986300917-64674bd600d8", 1600),
      scheduledStartAt: now - 25 * MINUTE,
      // 다음 라이브와 일정이 겹치지 않게 그 라이브 시작 시각에 끝나는 일정
      scheduledEndAt: soonStart,
      createdAt: now - 3 * DAY,
      startedAt: now - 24 * MINUTE,
      productRefs: refs,
      couponIds: liveCoupons.slice(0, 2),
      notice: {
        content: "2025 봄 시즌 실크 블렌드 셋업 원단 디테일 시연 중입니다.",
        updatedAt: now - 5 * MINUTE,
      },
    },
    {
      ...base,
      liveId: "seller-live-ready",
      // 장비 테스트를 통과한 예약. 예정 시각(2분 뒤)이 지나면 백엔드처럼 READY 가 된다
      status: "CREATED",
      tested: true,
      title: "2025 봄맞이 디자이너 컬렉션",
      thumbnailUrl: photo("1490481651871-ab68de25d43d", 1600),
      scheduledStartAt: soonStart,
      scheduledEndAt: soonStart + 60 * MINUTE,
      createdAt: now - 2 * DAY,
      productRefs: refs.slice(0, 4),
      couponIds: liveCoupons.slice(0, 2),
    },
    {
      ...base,
      liveId: "seller-live-scheduled",
      status: "CREATED",
      title: "봄 신상 라이브 2부",
      thumbnailUrl: photo("1445205170230-053b83016050", 1600),
      scheduledStartAt: atHour(now, 2, 19, 30),
      scheduledEndAt: atHour(now, 2, 20, 30),
      createdAt: now - DAY,
      hosts: HOSTS.slice(0, 3),
      productRefs: refs.slice(0, 3),
      couponIds: liveCoupons.slice(0, 1),
    },
    {
      ...base,
      liveId: "seller-live-ended",
      status: "TERMINATED",
      title: "겨울 아우터 마감 라이브",
      thumbnailUrl: photo("1483985988355-763728e1935b", 1600),
      scheduledStartAt: atHour(now, -2, 19, 0),
      scheduledEndAt: atHour(now, -2, 20, 0),
      createdAt: now - 6 * DAY,
      startedAt: atHour(now, -2, 19, 2),
      endedAt: atHour(now, -2, 20, 0),
      endReason: "SELLER_ENDED",
      productRefs: refs.slice(0, 5),
      couponIds: liveCoupons.slice(0, 2),
    },
    {
      ...base,
      liveId: "seller-live-ended-2",
      status: "TERMINATED",
      title: "니트 컬렉션 단독 라이브",
      category: "FASHION",
      thumbnailUrl: photo("1469334031218-e382a71b716b", 1600),
      scheduledStartAt: atHour(now, -6, 20, 0),
      scheduledEndAt: atHour(now, -6, 21, 0),
      createdAt: now - 9 * DAY,
      startedAt: atHour(now, -6, 20, 0),
      endedAt: atHour(now, -6, 21, 0),
      endReason: "TIME_LIMIT",
      productRefs: refs.slice(1, 4),
      couponIds: [],
    },
    {
      ...base,
      liveId: "seller-live-canceled",
      status: "CANCELED",
      title: "주말 특가 라이브",
      thumbnailUrl: photo("1441984904996-e0b6ba687e04", 1600),
      scheduledStartAt: atHour(now, -1, 19, 30),
      scheduledEndAt: atHour(now, -1, 20, 30),
      createdAt: now - 4 * DAY,
      canceledAt: atHour(now, -1, 19, 40),
      productRefs: refs.slice(0, 2),
      couponIds: liveCoupons.slice(0, 1),
    },
  ];
}
