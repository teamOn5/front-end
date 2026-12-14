import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { liveListApi } from "@/service/live/list/liveListApi";
import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어의 진행 예정 라이브 (사용자 화면)
 * (임시) live-service 에 "쇼핑몰별 공개 라이브 목록" API 가 없다 → 가짜 모드에서만 데이터를 보여 준다.
 * 알림 신청은 기존 LIVE-27/28 (toggleReservationAction) 을 그대로 쓴다.
 */
export type ShopLive = {
  liveId: string;
  title: string;
  description: string;
  /** 위 작은 글씨 (MONO STUDIO LIVE #14 · 호스트 디렉터 성민규) */
  eyebrow: string;
  /** 사진 위 작은 태그 (2025 S/S 컬렉션) */
  tag: string;
  thumbnailUrl: string | null;
  scheduledStartAt: string;
  reservationCount: number | null;
  heroProduct: null | {
    productId: string;
    label: string;
    name: string;
    price: number;
    originalPrice: number | null;
    imageUrl: string | null;
  };
  benefits: { title: string; description: string }[];
};

const photo = (id: string, width = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=${width}&q=85`;

/** 오늘 저녁 8시 (지났으면 내일 8시) */
function tonightAt(now: number, hour: number, plusDays = 0) {
  const date = new Date(now);
  date.setHours(hour, 0, 0, 0);
  if (date.getTime() <= now) date.setDate(date.getDate() + 1);
  date.setDate(date.getDate() + plusDays);
  return date.toISOString();
}

function seedShopLives(now: number): ShopLive[] {
  return [
    {
      liveId: "mono-live-014",
      title: "2025 S/S 테일러드 아카이브 공식 런칭 프리뷰",
      description:
        "모노 아카이브의 정수를 담은 버진 울 블레이저와 건축적 실루엣의 데님 라인업을 라이브 단독 핏 가이드와 함께 가장 먼저 공개합니다.",
      eyebrow: "MONO STUDIO LIVE #14 · 호스트 디렉터 성민규",
      tag: "2025 S/S 컬렉션",
      thumbnailUrl: photo("1441986300917-64674bd600d8"),
      scheduledStartAt: tonightAt(now, 20),
      reservationCount: 2_491,
      heroProduct: {
        productId: "mono-001",
        label: "LIVE EXCLUSIVE HERO",
        name: "아키텍처 울 테일러드 블레이저",
        price: 389_000,
        originalPrice: 460_000,
        imageUrl: photo("1593030761757-71fae45fa0e7", 400),
      },
      benefits: [
        {
          title: "라이브 단독 ₩10,000 추가 할인 바우처",
          description: "방송 중 채팅창 참여자 전원 즉시 다운로드 제공",
        },
        {
          title: "리미티드 에디션 80피스 선공개",
          description: "정식 출시 전 라이브 단독 한정 수량 선착순 구매",
        },
      ],
    },
    {
      liveId: "mono-live-015",
      title: "데님 핏 클리닉: 셀비지 로우 데님 길들이기",
      description:
        "13.5oz 셀비지 데님의 사이즈 선택부터 첫 세탁까지, 아틀리에 패턴실에서 직접 알려드립니다.",
      eyebrow: "MONO STUDIO LIVE #15 · 패턴 디렉터",
      tag: "DENIM CLINIC",
      thumbnailUrl: photo("1441984904996-e0b6ba687e04"),
      scheduledStartAt: tonightAt(now, 19, 3),
      reservationCount: 864,
      heroProduct: {
        productId: "mono-002",
        label: "LIVE EXCLUSIVE HERO",
        name: "스트레이트 셀비지 로우 데님 팬츠",
        price: 169_000,
        originalPrice: 189_000,
        imageUrl: photo("1602293589930-45aad59ba3ab", 400),
      },
      benefits: [{ title: "라이브 시청자 무료 기장 수선", description: "방송 중 주문 건 한정" }],
    },
  ];
}

export interface ShopLivePort {
  getUpcomingLives(shopUuid: string): Promise<ApiResponse<ShopLive[]>>;
}

const shopLiveMock: ShopLivePort = {
  async getUpcomingLives() {
    return mockOk(seedShopLives(Date.now()));
  },
};

/** (임시) 라이브 목록에 쇼핑몰 조건이 없어 예정 라이브를 읽은 뒤 shopId 로 거른다 */
const shopLiveApi: ShopLivePort = {
  async getUpcomingLives(shopUuid) {
    const mine: ShopLive[] = [];
    for (let page = 0; page < 4; page += 1) {
      const response = await liveListApi.getLives(null, {
        scope: "ALL",
        status: "WAITING",
        category: null,
        keyword: "",
        sort: "LATEST",
        page,
        size: 50,
      });
      if (!response.data) return { ...response, data: null };
      for (const live of response.data.page.content) {
        if (live.shopId !== shopUuid || !live.scheduledStartAt) continue;
        mine.push({
          liveId: live.liveId,
          title: live.title,
          description: live.hashtags.map((tag) => `#${tag}`).join(" "),
          eyebrow: "UPCOMING LIVE",
          tag: live.category ?? "LIVE",
          thumbnailUrl: live.thumbnailUrl,
          scheduledStartAt: live.scheduledStartAt,
          reservationCount: null,
          heroProduct: null,
          benefits: live.maxCouponDiscount
            ? [
                {
                  title: `최대 ${live.maxCouponDiscount.toLocaleString("ko-KR")}원 쿠폰`,
                  description: "라이브에서 받을 수 있어요",
                },
              ]
            : [],
        });
      }
      if (page + 1 >= response.data.page.totalPages) break;
    }
    mine.sort((a, b) => Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt));
    return mockOk(mine);
  },
};

export function shopLiveService(): ShopLivePort {
  return apiMode() === "api" ? readsFallback(shopLiveApi, shopLiveMock) : shopLiveMock;
}
