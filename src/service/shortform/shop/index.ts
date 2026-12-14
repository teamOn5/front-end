import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어의 인기 숏폼 (사용자 화면)
 * (임시) shortform-service 에 쇼핑몰별 목록 API 가 없다 → 가짜 데이터만.
 */
export type ShopShort = {
  shortId: string;
  title: string;
  thumbnailUrl: string | null;
  viewCount: number;
  product: { productId: string; name: string; price: number };
};

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=720&h=1280&q=80`;

const SHORTS: ShopShort[] = [
  {
    shortId: "mono-short-01",
    title: "180cm 모델이 제안하는 울 블레이저 3가지 레이어링",
    thumbnailUrl: photo("1584273143981-41c073dfe8f8"),
    viewCount: 28_000,
    product: { productId: "mono-001", name: "테일러드 버진 울 블레이저", price: 389_000 },
  },
  {
    shortId: "mono-short-02",
    title: "셀비지 데님 원단 디테일 리뷰",
    thumbnailUrl: photo("1628149453636-23e882b3c1fc"),
    viewCount: 19_000,
    product: { productId: "mono-002", name: "셀비지 커브드 데님", price: 198_000 },
  },
  {
    shortId: "mono-short-03",
    title: "단 한 장으로 끝내는 미니멀 출근룩",
    thumbnailUrl: photo("1779400202564-ac01487e35e7"),
    viewCount: 41_000,
    product: { productId: "mono-003", name: "100수 콤팩트 포플린 셔츠", price: 152_000 },
  },
  {
    shortId: "mono-short-04",
    title: "보부상을 위한 가죽 토트백 무게 & 수납력 테스트",
    thumbnailUrl: photo("1684283377169-e3dcfec7790c"),
    viewCount: 33_000,
    product: { productId: "mono-004", name: "카프스킨 아키텍처 토트", price: 520_000 },
  },
];

export interface ShopShortPort {
  getPopularShorts(shopUuid: string): Promise<ApiResponse<ShopShort[]>>;
}

const shopShortMock: ShopShortPort = {
  async getPopularShorts() {
    return mockOk(apiMode() === "api" ? [] : structuredClone(SHORTS));
  },
};

export function shopShortService(): ShopShortPort {
  return shopShortMock;
}
