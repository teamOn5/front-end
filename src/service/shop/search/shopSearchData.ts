import type { MockSearchMeta } from "@/service/search/searchMockUtils";

import type { ShopSearchItem } from "./shopSearchPort";

/** 검색할 글자 */
export function shopSearchText(shop: ShopSearchItem) {
  return [shop.name, shop.englishName ?? "", shop.categories, shop.description];
}

type ShopSeed = Omit<ShopSearchItem, "logoUrl" | "subscribed"> &
  Partial<Pick<ShopSearchItem, "subscribed">> &
  MockSearchMeta;

function shop(seed: ShopSeed): ShopSearchItem & MockSearchMeta {
  return { logoUrl: null, subscribed: false, ...seed };
}

/** 쇼핑몰 검색 가짜 데이터 (뷰티·식품·패션) */
export const mockShopSearchData: (ShopSearchItem & MockSearchMeta)[] = [
  shop({
    shopUuid: "shop-8002",
    initials: "AD",
    name: "아틀리에 더마",
    englishName: "ATELIER DERMA",
    categories: "더마 코스메틱 전문",
    description: "고농축 활성 펩타이드와 진정 솔루션으로 완성하는 전문 클리닉 스킨케어",
    productCount: 68,
    liveCount: 14,
    subscribed: true,
    keywords: ["뷰티", "스킨케어", "앰플", "화장품"],
    popularity: 96,
    createdAt: "2026-03-15T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8003",
    initials: "NL",
    name: "노이즈 랩",
    englishName: "NOISE LAB",
    categories: "클린 뷰티 & 비건",
    description: "자극 성분을 최소화하고 피부 장벽 본연의 힘을 기르는 비건 고보습 앰플",
    productCount: 31,
    liveCount: 5,
    keywords: ["뷰티", "스킨케어", "화장품"],
    popularity: 84,
    createdAt: "2026-09-10T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8004",
    initials: "LV",
    name: "라비앙 보태니컬즈",
    englishName: "LAVIEN BOTANICALS",
    categories: "식물 유래 스킨케어",
    description: "센텔라와 병풀 추출물로 예민해진 피부를 편안하게 진정시키는 보태니컬 앰플 라인",
    productCount: 27,
    liveCount: 6,
    keywords: ["뷰티", "화장품"],
    popularity: 80,
    createdAt: "2026-10-05T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8101",
    initials: "청정",
    name: "청정 한우마을",
    englishName: null,
    categories: "축산 · 산지 직송",
    description: "1++ 한우만 고집하는 산지 직송 정육 전문, 명절 선물세트 라이브 진행",
    productCount: 22,
    liveCount: 9,
    keywords: ["식품", "푸드", "고기"],
    popularity: 93,
    createdAt: "2026-05-20T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8102",
    initials: "과수",
    name: "오늘의 과수원",
    englishName: "TODAY ORCHARD",
    categories: "농산물 · 제철 과일",
    description: "새벽에 수확한 제철 과일을 당일 발송하는 농가 직영 스토어",
    productCount: 15,
    liveCount: 4,
    keywords: ["식품", "푸드", "과일"],
    popularity: 77,
    createdAt: "2026-08-11T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8103",
    initials: "GK",
    name: "그린 키친",
    englishName: "GREEN KITCHEN",
    categories: "건강 간식 · 간편식",
    description: "설탕을 줄인 수제 그래놀라와 건강 소스를 만드는 작은 주방",
    productCount: 18,
    liveCount: 3,
    keywords: ["식품", "푸드", "간식", "다이어트"],
    popularity: 69,
    createdAt: "2026-11-02T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8201",
    initials: "LM",
    name: "르메트르",
    englishName: "LE MAÎTRE",
    categories: "여성 의류 · 니트",
    description: "좋은 원단으로 오래 입는 니트와 아우터를 만드는 디자이너 브랜드",
    productCount: 54,
    liveCount: 11,
    keywords: ["패션", "의류", "니트"],
    popularity: 88,
    createdAt: "2026-04-01T10:00:00+09:00",
  }),
  shop({
    shopUuid: "shop-8202",
    initials: "MA",
    name: "모노 아카이브",
    englishName: "MONO ARCHIVE",
    categories: "가방 · 잡화",
    description: "이탈리아 가죽으로 만든 미니멀 데일리 가방 셀렉트숍",
    productCount: 39,
    liveCount: 7,
    keywords: ["패션", "잡화", "가방", "백"],
    popularity: 75,
    createdAt: "2026-07-07T10:00:00+09:00",
  }),
];
