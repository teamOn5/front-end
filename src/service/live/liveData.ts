import type { BroadcastHubStatus, PopularLive } from "./livePort";

export const mockBroadcastHub: BroadcastHubStatus = {
  version: "v2.4",
  online: true,
};

/** 홈 인기 라이브 (랭킹 순). 이미지는 임시로 Unsplash 고해상도 사진 (진짜 API 가 나오면 응답 URL 로 바뀐다). */
export const mockPopularLives: PopularLive[] = [
  {
    liveId: "live-1001",
    shopName: "LE MAÎTRE",
    title: "24 S/S 시그니처 테일러드",
    description: "라이브 단독 전 상품 무료배송 & 추가 10% 쿠폰",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=max&w=2400&q=85",
    viewerCount: 12450,
    productCount: 6,
    rank: 1,
    tag: "실시간 랭킹 1위",
    benefit: "단독 추가 10% 쿠폰",
  },
  {
    liveId: "live-1002",
    shopName: "MONO ARCHIVE",
    title: "완판 앵콜 라이브: 비건 레더",
    description: "비건 레더 전 라인업 단독 드롭 & 리미티드 패키지",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1773859096339-dd1ca5158835?auto=format&fit=max&w=2400&q=85",
    viewerCount: 8910,
    productCount: 4,
    rank: 2,
    tag: "상품 4개",
    benefit: "리미티드 패키지 증정",
  },
  {
    liveId: "live-1003",
    shopName: "SLOW LIVING ROOM",
    title: "봄맞이 에센셜 니트 웨어",
    description: "봄 에센셜 니트 웨어 & 슬랙스 전 제품 단독 혜택",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=max&w=2400&q=85",
    viewerCount: 6340,
    productCount: 5,
    rank: 3,
    tag: "타임 특가 쿠폰",
    benefit: "타임 특가 15% 쿠폰",
  },
  {
    liveId: "live-1004",
    shopName: "NOUVELLE OBJECT",
    title: "실버 925 모던 주얼리",
    description: "실버 925 모던 주얼리 라인 첫 구매 추가 사은품 증정",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1546213290-e1b492ab3eee?auto=format&fit=max&w=2400&q=85",
    viewerCount: 4820,
    productCount: 5,
    rank: 4,
    tag: "신규 입점",
    benefit: "첫 구매 사은품 증정",
  },
];
