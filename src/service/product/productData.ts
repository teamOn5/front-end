import type { BestsellerProduct } from "./productPort";

/** 홈 인기 상품 (순위 순). 이미지는 임시로 Unsplash 고해상도 사진 (진짜 API 가 나오면 응답 URL 로 바뀐다). */
export const mockBestsellers: BestsellerProduct[] = [
  {
    productId: "prod-3001",
    rank: 1,
    brandName: "ARCHIVE LINE",
    name: "릴랙스 핏 더블 블레이저",
    summary: "라이브 방송 실시간 누적 주문 1위",
    imageUrl:
      "https://images.unsplash.com/photo-1592343516109-362f7bd871aa?auto=format&fit=max&w=2400&q=85",
    highlight: "누적 주문 1위",
    originalPrice: 270000,
    discountRate: 30,
    salePrice: 189000,
  },
  {
    productId: "prod-3002",
    rank: 2,
    brandName: "ATELIER NOUVEAU",
    name: "카프스킨 미니멀 크로스백",
    summary: "이탈리아 프리미엄 가죽 소재로 만든 데일리 백",
    imageUrl:
      "https://images.unsplash.com/photo-1664187284276-2f3254cdc7dc?auto=format&fit=max&w=2400&q=85",
    highlight: "라이브 완판 앵콜",
    originalPrice: 290000,
    discountRate: 25,
    salePrice: 217500,
  },
  {
    productId: "prod-3003",
    rank: 3,
    brandName: "RAW DENIM CO.",
    name: "와이드 스트레이트 워싱 데님",
    summary: "자연스러운 페이딩과 편안한 와이드 핏",
    imageUrl:
      "https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?auto=format&fit=max&w=2400&q=85",
    highlight: "재구매율 1위",
    originalPrice: 140000,
    discountRate: 18,
    salePrice: 114800,
  },
  {
    productId: "prod-3004",
    rank: 4,
    brandName: "STUDIO SOLE",
    name: "오가닉 코튼 오버핏 셔츠",
    summary: "가볍고 구김이 적은 사계절 데일리 셔츠",
    imageUrl:
      "https://images.unsplash.com/photo-1603400521630-9f2de124b33b?auto=format&fit=max&w=2400&q=85",
    highlight: "신상품",
    originalPrice: 210000,
    discountRate: 20,
    salePrice: 168000,
  },
];
