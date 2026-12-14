import { type MockSearchMeta, unsplash } from "@/service/search/searchMockUtils";

import type { LiveSearchItem } from "./liveSearchPort";

/** 지금부터 days 일 뒤 저녁 8시 (방송 예정 시각 흉내) */
function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(20, 0, 0, 0);
  return date.toISOString();
}

/**
 * 라이브 검색 가짜 데이터 (뷰티·식품·패션이 섞여 있다)
 * 예시 검색어: 앰플, 스킨케어, 뷰티, 한우, 식품, 과일, 패션, 니트 …
 * 함수로 만든 이유: 방송 예정 시각을 "지금부터 며칠 뒤"로 맞추려고.
 */
export function mockLiveSearchData(): (LiveSearchItem & MockSearchMeta)[] {
  return [
    {
      liveId: "live-5001",
      title: "멀티 펩타이드 앰플 런칭 기념 특가 & 현장 추첨 이벤트",
      thumbnailUrl: unsplash("1758273238952-9f9521504c7d", 1600),
      status: "LIVE",
      scheduledStartAt: null,
      viewerCount: 2410,
      shopName: "아틀리에 더마",
      hashtags: ["앰플 1위", "건성 피부 필수템"],
      productCount: 6,
      maxCouponDiscount: 10000,
      reserved: false,
      keywords: ["뷰티", "스킨케어", "화장품"],
      popularity: 98,
      createdAt: "2026-12-07T10:00:00+09:00",
    },
    {
      liveId: "live-5002",
      title: "히알루로닉 부스팅 세럼 첫 공개 예약 라이브",
      thumbnailUrl: unsplash("1753162660995-52218587ce71", 1600),
      status: "RESERVED",
      scheduledStartAt: daysFromNow(3),
      viewerCount: null,
      shopName: "노이즈 랩",
      hashtags: ["수분 앰플", "신제품"],
      productCount: 6,
      maxCouponDiscount: 5000,
      reserved: false,
      keywords: ["뷰티", "스킨케어", "화장품", "세럼"],
      popularity: 91,
      createdAt: "2026-12-06T18:00:00+09:00",
    },
    {
      liveId: "live-5003",
      title: "시카 진정 앰플 라인 전 제품 단독 혜택 예약 라이브",
      thumbnailUrl: unsplash("1758272421492-1efdb36a441f", 1600),
      status: "RESERVED",
      scheduledStartAt: daysFromNow(5),
      viewerCount: null,
      shopName: "라비앙 보태니컬즈",
      hashtags: ["진정 케어", "민감 피부"],
      productCount: 5,
      maxCouponDiscount: 10000,
      reserved: true,
      keywords: ["뷰티", "스킨케어", "화장품"],
      popularity: 87,
      createdAt: "2026-12-05T12:00:00+09:00",
    },
    {
      liveId: "live-5101",
      title: "1++ 한우 선물세트 산지 직송 라이브 특가",
      thumbnailUrl: unsplash("1709008517203-b35d09c67abe", 1600),
      status: "LIVE",
      scheduledStartAt: null,
      viewerCount: 3820,
      shopName: "청정 한우마을",
      hashtags: ["한우 1위", "명절 선물"],
      productCount: 4,
      maxCouponDiscount: 20000,
      reserved: false,
      keywords: ["식품", "푸드", "고기", "선물세트"],
      popularity: 95,
      createdAt: "2026-12-07T11:00:00+09:00",
    },
    {
      liveId: "live-5102",
      title: "제철 과일 박스 새벽 수확 그대로 예약 라이브",
      thumbnailUrl: unsplash("1788869519818-55b35a8fcc20", 1600),
      status: "RESERVED",
      scheduledStartAt: daysFromNow(2),
      viewerCount: null,
      shopName: "오늘의 과수원",
      hashtags: ["제철 과일", "산지 직송"],
      productCount: 3,
      maxCouponDiscount: null,
      reserved: false,
      keywords: ["식품", "푸드", "과일"],
      popularity: 78,
      createdAt: "2026-12-06T09:00:00+09:00",
    },
    {
      liveId: "live-5103",
      title: "수제 그래놀라 & 견과류 건강 간식 라이브",
      thumbnailUrl: unsplash("1709008517192-cdb3a9f14949", 1600),
      status: "RESERVED",
      scheduledStartAt: daysFromNow(6),
      viewerCount: null,
      shopName: "그린 키친",
      hashtags: ["건강 간식"],
      productCount: 5,
      maxCouponDiscount: 3000,
      reserved: false,
      keywords: ["식품", "푸드", "간식", "다이어트"],
      popularity: 70,
      createdAt: "2026-12-04T15:00:00+09:00",
    },
    {
      liveId: "live-5201",
      title: "겨울 캐시미어 니트 신상 단독 공개 라이브",
      thumbnailUrl: unsplash("1441986300917-64674bd600d8", 1600),
      status: "LIVE",
      scheduledStartAt: null,
      viewerCount: 1960,
      shopName: "LE MAÎTRE",
      hashtags: ["니트 1위", "겨울 신상"],
      productCount: 7,
      maxCouponDiscount: 15000,
      reserved: false,
      keywords: ["패션", "의류", "옷", "상의"],
      popularity: 88,
      createdAt: "2026-12-07T09:30:00+09:00",
    },
    {
      liveId: "live-5202",
      title: "데일리 가죽 가방 브랜드 데이 예약 라이브",
      thumbnailUrl: unsplash("1441984904996-e0b6ba687e04", 1600),
      status: "RESERVED",
      scheduledStartAt: daysFromNow(4),
      viewerCount: null,
      shopName: "MONO ARCHIVE",
      hashtags: ["가방", "브랜드 데이"],
      productCount: 6,
      maxCouponDiscount: 10000,
      reserved: false,
      keywords: ["패션", "잡화", "가방", "백"],
      popularity: 74,
      createdAt: "2026-12-03T11:00:00+09:00",
    },
  ];
}
