import { type MockSearchMeta, unsplash } from "@/service/search/searchMockUtils";

import type { ProductSearchItem } from "./productSearchPort";

/** 검색할 글자 */
export function productSearchText(product: ProductSearchItem) {
  return [product.name, product.brandName];
}

function product(
  productId: string,
  brandName: string,
  name: string,
  photoId: string,
  originalPrice: number,
  discountRate: number,
  keywords: string[],
  popularity: number,
  createdAt: string
): ProductSearchItem & MockSearchMeta {
  return {
    productId,
    brandName,
    name,
    imageUrl: unsplash(photoId, 1200),
    originalPrice,
    discountRate,
    salePrice: Math.round((originalPrice * (100 - discountRate)) / 100 / 10) * 10,
    keywords,
    popularity,
    createdAt: `${createdAt}T10:00:00+09:00`,
  };
}

const beauty = ["뷰티", "스킨케어", "화장품"];
const food = ["식품", "푸드", "먹거리"];
const fashion = ["패션", "의류", "잡화"];

/** 상품 검색 가짜 데이터 (뷰티·식품·패션) */
export const mockProductSearchData: (ProductSearchItem & MockSearchMeta)[] = [
  product(
    "prod-7001",
    "라비앙 보태니컬즈",
    "시카 수딩 카밍 앰플 50ml",
    "1671493235081-5842463637cd",
    48000,
    20,
    beauty,
    96,
    "2026-11-20"
  ),
  product(
    "prod-7002",
    "노이즈 랩",
    "트리플 히알루로닉 부스팅 세럼 30ml",
    "1713768704571-6aeb0d0e5105",
    35000,
    15,
    [...beauty, "앰플"],
    94,
    "2026-12-01"
  ),
  product(
    "prod-7003",
    "아틀리에 더마",
    "멀티 펩타이드 리프팅 앰플 40ml",
    "1710410815589-dd83514104d0",
    75000,
    30,
    beauty,
    92,
    "2026-12-05"
  ),
  product(
    "prod-7004",
    "그린 아틀라스",
    "퓨어 티트리 수딩 릴리프 앰플 50ml",
    "1764694187667-f28a05a52c0e",
    28000,
    10,
    beauty,
    89,
    "2026-10-12"
  ),
  product(
    "prod-7005",
    "오가닉 베이",
    "비타 콤플렉스 글로우 앰플 30ml",
    "1679394270597-e90694d70350",
    48000,
    25,
    beauty,
    85,
    "2026-12-06"
  ),
  product(
    "prod-7006",
    "노이즈 랩",
    "마이크로바이옴 배리어 리페어 앰플 50ml",
    "1627811015433-368c148f6c3c",
    45000,
    12,
    beauty,
    83,
    "2026-11-02"
  ),
  product(
    "prod-7007",
    "아틀리에 더마",
    "나이아신아마이드 10% 블레미쉬 앰플 30ml",
    "1715750968540-841103c78d47",
    38000,
    15,
    beauty,
    81,
    "2026-09-28"
  ),
  product(
    "prod-7008",
    "라비앙 보태니컬즈",
    "센텔라 아시아티카 앰플 100ml 대용량",
    "1758796545670-dee15e65784e",
    60000,
    22,
    beauty,
    78,
    "2026-12-03"
  ),
  product(
    "prod-7101",
    "청정 한우마을",
    "1++ 한우 등심 선물세트 1kg",
    "1498654896293-37aacf113fd9",
    189000,
    15,
    [...food, "한우", "고기", "선물세트"],
    95,
    "2026-11-28"
  ),
  product(
    "prod-7102",
    "오늘의 과수원",
    "새벽 수확 제철 과일 박스 3kg",
    "1718777791239-c473e9ce7376",
    39000,
    10,
    [...food, "과일"],
    87,
    "2026-12-06"
  ),
  product(
    "prod-7103",
    "그린 키친",
    "수제 그래놀라 견과 믹스 500g",
    "1709008517192-cdb3a9f14949",
    18000,
    20,
    [...food, "간식", "다이어트"],
    80,
    "2026-12-02"
  ),
  product(
    "prod-7104",
    "그린 키친",
    "저당 비빔 소스 3종 세트",
    "1653125079687-80f5f5eb038a",
    15000,
    12,
    [...food, "소스"],
    66,
    "2026-11-18"
  ),
  product(
    "prod-7105",
    "청정 한우마을",
    "한우 사골 곰탕 10팩",
    "1559755375-6ab967f7a581",
    42000,
    18,
    [...food, "한우", "간편식"],
    76,
    "2026-12-04"
  ),
  product(
    "prod-7201",
    "ARCHIVE LINE",
    "릴랙스 핏 더블 블레이저",
    "1592343516109-362f7bd871aa",
    270000,
    30,
    [...fashion, "자켓", "아우터"],
    90,
    "2026-11-25"
  ),
  product(
    "prod-7202",
    "ATELIER NOUVEAU",
    "카프스킨 미니멀 크로스백",
    "1664187284276-2f3254cdc7dc",
    290000,
    25,
    [...fashion, "가방", "백"],
    86,
    "2026-12-01"
  ),
  product(
    "prod-7203",
    "STUDIO SOLE",
    "오가닉 코튼 오버핏 셔츠",
    "1603400521630-9f2de124b33b",
    89000,
    20,
    [...fashion, "셔츠", "상의"],
    74,
    "2026-12-05"
  ),
];
