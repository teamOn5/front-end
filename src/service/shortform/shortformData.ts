import type { PopularShort } from "./shortformPort";

/** 홈 인기 숏폼 (순위 순). 이미지는 임시로 Unsplash 고해상도 사진 (진짜 API 가 나오면 응답 URL 로 바뀐다). */
export const mockPopularShorts: PopularShort[] = [
  {
    shortformId: "short-2001",
    rank: 1,
    title: "올봄 출근룩 끝판왕 핀턱 셋업 핏 비교",
    creatorHandle: "hannah_closet",
    hashtag: "출근룩",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=max&w=2400&q=85",
    viewCount: 142000,
    productCount: 3,
  },
  {
    shortformId: "short-2002",
    rank: 2,
    title: "품절 대란 가방 실물 수납력 팩트 체크",
    creatorHandle: "style_minji",
    hashtag: "가방추천",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1628149453636-23e882b3c1fc?auto=format&fit=max&w=2400&q=85",
    viewCount: 98000,
    productCount: 2,
  },
  {
    shortformId: "short-2003",
    rank: 3,
    title: "실패 없는 실버 주얼리 레이어링 3가지 팁",
    creatorHandle: "studio_jun",
    hashtag: "주얼리팁",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1779400202564-ac01487e35e7?auto=format&fit=max&w=2400&q=85",
    viewCount: 81000,
    productCount: 4,
  },
  {
    shortformId: "short-2004",
    rank: 4,
    title: "지금 사서 초여름까지 입는 린넨 셔츠 스타일",
    creatorHandle: "yujin_look",
    hashtag: "린넨스타일링",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1684283377169-e3dcfec7790c?auto=format&fit=max&w=2400&q=85",
    viewCount: 65000,
    productCount: 5,
  },
];
