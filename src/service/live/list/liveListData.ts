import { mockLiveSearchData } from "@/service/live/search/liveSearchData";
import { unsplash } from "@/service/search/searchMockUtils";

import type { LiveCategoryCode, LiveListItem } from "./liveListPort";

export type MockLiveListItem = LiveListItem & { createdAt: string; recent: boolean };

const PHOTOS = [
  "1758273238952-9f9521504c7d",
  "1753162660995-52218587ce71",
  "1758272421492-1efdb36a441f",
  "1592343516109-362f7bd871aa",
  "1546213290-e1b492ab3eee",
  "1603400521630-9f2de124b33b",
  "1628149453636-23e882b3c1fc",
  "1490481651871-ab68de25d43d",
  "1441986300917-64674bd600d8",
  "1602293589930-45aad59ba3ab",
];

function categoryOf(keywords: string[]): LiveCategoryCode {
  if (keywords.includes("뷰티")) return "BEAUTY";
  if (keywords.includes("식품")) return "FOOD";
  return "FASHION";
}

function thumbs(seed: number, count: number) {
  return Array.from({ length: Math.min(count, 3) }, (_, index) =>
    unsplash(PHOTOS[(seed + index) % PHOTOS.length], 200)
  );
}

/** 라이브 목록 가짜 데이터. 검색 가짜 데이터를 그대로 쓰고, 방송 종료·다른 카테고리를 몇 개 더한다 */
export function mockLiveList(now: number): MockLiveListItem[] {
  const fromSearch: MockLiveListItem[] = mockLiveSearchData().map((live, index) => ({
    liveId: live.liveId,
    title: live.title,
    thumbnailUrl: live.thumbnailUrl,
    category: categoryOf(live.keywords),
    status: live.status === "RESERVED" ? "WAITING" : live.status,
    scheduledStartAt: live.scheduledStartAt,
    startedAt:
      live.status === "LIVE" ? new Date(now - (25 + index * 7) * 60_000).toISOString() : null,
    viewerCount: live.viewerCount,
    shopId: `shop-${live.liveId}`,
    shopName: live.shopName,
    shopLogoUrl: null,
    hashtags: live.hashtags,
    productCount: live.productCount ?? 0,
    productThumbnails: thumbs(index, live.productCount ?? 0),
    maxCouponDiscount: live.maxCouponDiscount,
    reserved: live.reserved,
    createdAt: live.createdAt,
    recent: index % 3 === 0,
  }));

  const ended = (
    liveId: string,
    title: string,
    shopName: string,
    category: LiveCategoryCode,
    photo: number,
    daysAgo: number,
    hashtags: string[]
  ): MockLiveListItem => ({
    liveId,
    title,
    thumbnailUrl: unsplash(PHOTOS[photo], 1600),
    category,
    status: "ENDED",
    scheduledStartAt: new Date(now - daysAgo * 86_400_000).toISOString(),
    startedAt: new Date(now - daysAgo * 86_400_000).toISOString(),
    viewerCount: null,
    shopId: `shop-${liveId}`,
    shopName,
    shopLogoUrl: null,
    hashtags,
    productCount: 4,
    productThumbnails: thumbs(photo, 4),
    maxCouponDiscount: null,
    reserved: false,
    createdAt: new Date(now - daysAgo * 86_400_000).toISOString(),
    recent: true,
  });

  return [
    ...fromSearch,
    ended("live-4901", "수분 크림 1+1 앵콜 라이브", "노이즈 랩", "BEAUTY", 3, 2, ["앵콜", "1+1"]),
    ended("live-4902", "제철 귤 산지 직송 라이브", "오늘의 과수원", "FOOD", 6, 4, [
      "제철",
      "산지직송",
    ]),
    ended("live-4903", "겨울 코트 시즌오프 라이브", "LE MAÎTRE", "FASHION", 7, 6, ["시즌오프"]),
    ended("live-4904", "주방 수납 정리템 라이브", "하우스 노트", "LIVING", 5, 8, ["수납", "정리"]),
  ];
}
