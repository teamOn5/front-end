import { type MockSearchMeta, unsplash } from "@/service/search/searchMockUtils";

import type { ShortformSearchItem } from "./shortformSearchPort";

/** 검색할 글자 */
export function shortformSearchText(short: ShortformSearchItem) {
  return [short.title];
}

function short(
  shortformId: string,
  title: string,
  photoId: string,
  viewCount: number,
  keywords: string[],
  popularity: number,
  createdAt: string
): ShortformSearchItem & MockSearchMeta {
  return {
    shortformId,
    title,
    thumbnailUrl: unsplash(photoId, 1200),
    viewCount,
    keywords,
    popularity,
    createdAt: `${createdAt}T10:00:00+09:00`,
  };
}

const beauty = ["뷰티", "스킨케어", "화장품", "앰플"];
const food = ["식품", "푸드", "요리", "레시피"];
const fashion = ["패션", "의류", "코디", "옷"];

/** 숏폼 검색 가짜 데이터 (뷰티·식품·패션) */
export const mockShortformSearchData: (ShortformSearchItem & MockSearchMeta)[] = [
  short(
    "short-6001",
    "끈적임 없는 수분 앰플 텍스처 실사용 테스트",
    "1599847987657-881f11b92a75",
    48200,
    beauty,
    97,
    "2026-12-06"
  ),
  short(
    "short-6002",
    "환절기 붉은기 잡는 앰플 레이어링 팁",
    "1670201203116-26644750a726",
    31500,
    beauty,
    90,
    "2026-12-05"
  ),
  short(
    "short-6003",
    "단 3일 만에 체감하는 톤업 앰플 리뷰",
    "1693004927824-f2623bbedc8b",
    19800,
    beauty,
    84,
    "2026-12-07"
  ),
  short(
    "short-6004",
    "민감성 피부를 위한 스킨케어 성분 분석 요약",
    "1660911582546-2897e25c3b26",
    27100,
    beauty,
    88,
    "2026-12-04"
  ),
  short(
    "short-6005",
    "아침 루틴을 1분으로 줄이는 앰플 활용법",
    "1702312686957-572286d28e11",
    52000,
    beauty,
    99,
    "2026-12-03"
  ),
  short(
    "short-6006",
    "피부과 전문의가 알려주는 앰플 고르는 법",
    "1643379855542-82c0c7483f3a",
    40300,
    beauty,
    93,
    "2026-12-01"
  ),
  short(
    "short-6101",
    "한우 등심 집에서 굽는 법 3분 요약",
    "1499096382193-ebb232527fee",
    61200,
    [...food, "한우", "고기"],
    96,
    "2026-12-06"
  ),
  short(
    "short-6102",
    "제철 과일로 만드는 5분 디저트",
    "1695276059690-2da7dc4adde0",
    22400,
    [...food, "과일", "디저트"],
    80,
    "2026-12-05"
  ),
  short(
    "short-6103",
    "다이어트 그래놀라 볼 아침 레시피",
    "1676874566453-06335e4ae97d",
    17300,
    [...food, "다이어트", "간식"],
    72,
    "2026-12-07"
  ),
  short(
    "short-6201",
    "캐시미어 니트 한 벌로 일주일 코디",
    "1584273143981-41c073dfe8f8",
    35800,
    [...fashion, "니트"],
    89,
    "2026-12-04"
  ),
  short(
    "short-6202",
    "가죽 가방 오래 쓰는 관리법",
    "1628149453636-23e882b3c1fc",
    14600,
    [...fashion, "가방", "잡화"],
    70,
    "2026-12-02"
  ),
];
