import { mockShortformPhoto } from "@/service/shortform/shortformPhotos";
import { mockMyShops } from "@/service/shop/shopData";

import type { ShortformCategory, ShortformComment, ShortformDetail } from "./shortformViewerPort";

/**
 * (임시) 숏폼 화면 확인용 가짜 데이터.
 * - 영상: 라이브 가짜 데이터(MOCK_PLAYBACK_URL)처럼 화면 확인용 공개 샘플 영상을 쓴다.
 *   진짜 API 가 나오면 응답의 영상 URL 로 바뀐다. 썸네일은 null → 자리표시자.
 * - 카테고리 계층은 category-service 가 계층을 주면 그것으로 바꾼다.
 */

/**
 * (임시) 화면 확인용 공개 샘플 영상 — Pexels 무료 세로(9:16) 강아지·고양이 영상.
 * 진짜 API 로 바꾸면 지운다
 */
export const MOCK_SHORTFORM_VIDEO_URLS = [
  "https://videos.pexels.com/video-files/10814082/10814082-sd_540_960_25fps.mp4",
  "https://videos.pexels.com/video-files/38495358/16348259_540_960_30fps.mp4",
  "https://videos.pexels.com/video-files/34929151/14795307_540_960_25fps.mp4",
  "https://videos.pexels.com/video-files/37957105/16105931_540_960_30fps.mp4",
  "https://videos.pexels.com/video-files/13588316/13588316-sd_540_960_25fps.mp4",
  "https://videos.pexels.com/video-files/37822458/16043941_540_960_60fps.mp4",
];

export const mockShortformCategories: ShortformCategory[] = [
  {
    code: "FASHION",
    label: "패션의류·잡화",
    children: [
      { code: "FASHION_WOMEN", label: "여성의류" },
      { code: "FASHION_MEN", label: "남성의류" },
      { code: "FASHION_BAG", label: "가방·잡화" },
    ],
  },
  {
    code: "BEAUTY",
    label: "뷰티·스킨케어",
    children: [
      { code: "BEAUTY_SKIN", label: "스킨케어" },
      { code: "BEAUTY_MAKEUP", label: "메이크업" },
    ],
  },
  {
    code: "FOOD",
    label: "식품·건강식품",
    children: [
      { code: "FOOD_FRESH", label: "신선식품" },
      { code: "FOOD_HEALTH", label: "건강식품" },
    ],
  },
  {
    code: "DIGITAL",
    label: "가전·디지털",
    children: [
      { code: "DIGITAL_PC", label: "컴퓨터·노트북" },
      { code: "DIGITAL_MOBILE", label: "모바일·태블릿" },
      {
        code: "DIGITAL_AV",
        label: "영상·음향기기",
        children: [
          { code: "DIGITAL_AV_EAR", label: "이어폰·헤드폰" },
          { code: "DIGITAL_AV_SPEAKER", label: "블루투스 스피커" },
          { code: "DIGITAL_AV_STUDIO", label: "스튜디오·방송장비" },
        ],
      },
      { code: "DIGITAL_HOME", label: "주방·생활가전" },
    ],
  },
  {
    code: "LIVING",
    label: "리빙·홈데코",
    children: [
      { code: "LIVING_DECO", label: "홈데코" },
      { code: "LIVING_KITCHEN", label: "주방용품" },
    ],
  },
  {
    code: "SPORTS",
    label: "스포츠·레저",
    children: [
      { code: "SPORTS_OUTDOOR", label: "아웃도어" },
      { code: "SPORTS_FITNESS", label: "피트니스" },
    ],
  },
];

/** 가짜 숏폼 원본 + 카테고리 경로(대 → 중 → 소)와 정렬용 값 */
export type MockShortform = ShortformDetail & { categoryPath: string[]; publishedOrder: number };

type Row = [
  id: string,
  title: string,
  shop: string,
  path: string[],
  viewCount: number,
  hashtags: string[],
];

const STUDIO = ["DIGITAL", "DIGITAL_AV", "DIGITAL_AV_STUDIO"];

const ROWS: Row[] = [
  // 홈 "실시간 인기 숏폼" 과 같은 ID (홈에서 눌러도 열린다)
  [
    "short-2001",
    "올봄 출근룩 끝판왕 핀턱 셋업 핏 비교",
    "한나 클로젯",
    ["FASHION", "FASHION_WOMEN"],
    142000,
    ["출근룩", "셋업"],
  ],
  [
    "short-2002",
    "품절 대란 가방 실물 수납력 팩트 체크",
    "스타일민지",
    ["FASHION", "FASHION_BAG"],
    98000,
    ["가방추천", "수납력"],
  ],
  [
    "short-2003",
    "실패 없는 실버 주얼리 레이어링 3가지 팁",
    "스튜디오 준",
    ["FASHION", "FASHION_BAG"],
    81000,
    ["주얼리팁", "레이어링"],
  ],
  [
    "short-2004",
    "지금 사서 초여름까지 입는 린넨 셔츠 스타일",
    "유진룩",
    ["FASHION", "FASHION_MEN"],
    65000,
    ["린넨스타일링"],
  ],
  // 디자인 화면 (가전·디지털 > 영상·음향기기 > 스튜디오·방송장비)
  [
    "short-3001",
    "홈 스튜디오 조명 3분 세팅",
    "아크네르 스튜디오",
    STUDIO,
    142000,
    ["방송장비", "조명", "홈스튜디오"],
  ],
  [
    "short-3002",
    "무선 마이크 노이즈 비교",
    "아크네르 스튜디오",
    STUDIO,
    132000,
    ["방송장비", "마이크"],
  ],
  [
    "short-3003",
    "모니터 암 설치 후기",
    "아크네르 스튜디오",
    ["DIGITAL", "DIGITAL_PC"],
    122000,
    ["데스크셋업"],
  ],
  ["short-3004", "캠코더 짐벌 언박싱", "아크네르 스튜디오", STUDIO, 112000, ["짐벌", "언박싱"]],
  ["short-3005", "방송용 오디오 믹서 소개", "아크네르 스튜디오", STUDIO, 102000, ["오디오믹서"]],
  ["short-3006", "4K 웹캠 화질 테스트", "아크네르 스튜디오", STUDIO, 92000, ["웹캠", "4K"]],
  ["short-3007", "스튜디오 배경지 연출법", "아크네르 스튜디오", STUDIO, 82000, ["배경지"]],
  ["short-3008", "핀 마이크 착용 꿀팁", "아크네르 스튜디오", STUDIO, 72000, ["핀마이크"]],
  ["short-3009", "링라이트 색온도 비교", "아크네르 스튜디오", STUDIO, 62000, ["링라이트", "조명"]],
  ["short-3010", "콘덴서 마이크 입문", "아크네르 스튜디오", STUDIO, 52000, ["콘덴서마이크"]],
  [
    "short-3011",
    "노이즈캔슬링 이어폰 3종 착용감",
    "사운드랩",
    ["DIGITAL", "DIGITAL_AV", "DIGITAL_AV_EAR"],
    88000,
    ["이어폰", "노캔"],
  ],
  [
    "short-3012",
    "캠핑용 블루투스 스피커 음량 테스트",
    "사운드랩",
    ["DIGITAL", "DIGITAL_AV", "DIGITAL_AV_SPEAKER"],
    47000,
    ["스피커", "캠핑"],
  ],
  [
    "short-3013",
    "태블릿 필기감 비교 리뷰",
    "모바일하우스",
    ["DIGITAL", "DIGITAL_MOBILE"],
    56000,
    ["태블릿", "필기"],
  ],
  [
    "short-3014",
    "에어프라이어 냄새 없는 세척법",
    "키친앤홈",
    ["DIGITAL", "DIGITAL_HOME"],
    39000,
    ["에어프라이어"],
  ],
  // 검색 결과 가짜 데이터와 같은 ID
  [
    "short-6001",
    "끈적임 없는 수분 앰플 텍스처 실사용 테스트",
    "글로우랩",
    ["BEAUTY", "BEAUTY_SKIN"],
    48200,
    ["앰플", "수분"],
  ],
  [
    "short-6002",
    "환절기 붉은기 잡는 앰플 레이어링 팁",
    "글로우랩",
    ["BEAUTY", "BEAUTY_SKIN"],
    31500,
    ["진정", "레이어링"],
  ],
  [
    "short-6003",
    "단 3일 만에 체감하는 톤업 앰플 리뷰",
    "글로우랩",
    ["BEAUTY", "BEAUTY_SKIN"],
    19800,
    ["톤업"],
  ],
  [
    "short-6005",
    "아침 루틴을 1분으로 줄이는 앰플 활용법",
    "데일리뷰티",
    ["BEAUTY", "BEAUTY_MAKEUP"],
    52000,
    ["아침루틴"],
  ],
  [
    "short-6101",
    "한우 등심 집에서 굽는 법 3분 요약",
    "팜투테이블",
    ["FOOD", "FOOD_FRESH"],
    61200,
    ["한우", "레시피"],
  ],
  [
    "short-6102",
    "제철 과일로 만드는 5분 디저트",
    "팜투테이블",
    ["FOOD", "FOOD_FRESH"],
    22400,
    ["디저트"],
  ],
  [
    "short-6103",
    "다이어트 그래놀라 볼 아침 레시피",
    "헬시데이",
    ["FOOD", "FOOD_HEALTH"],
    17300,
    ["다이어트"],
  ],
  [
    "short-6201",
    "캐시미어 니트 한 벌로 일주일 코디",
    "한나 클로젯",
    ["FASHION", "FASHION_WOMEN"],
    35800,
    ["니트", "코디"],
  ],
  [
    "short-6202",
    "가죽 가방 오래 쓰는 관리법",
    "스타일민지",
    ["FASHION", "FASHION_BAG"],
    14600,
    ["가방관리"],
  ],
  [
    "short-4001",
    "원룸 무드등 배치 전후 비교",
    "무드하우스",
    ["LIVING", "LIVING_DECO"],
    44000,
    ["무드등", "원룸"],
  ],
  [
    "short-4002",
    "주방 수납 정리 한 번에 끝내기",
    "무드하우스",
    ["LIVING", "LIVING_KITCHEN"],
    37000,
    ["주방정리"],
  ],
  [
    "short-4003",
    "러그 하나로 거실 분위기 바꾸기",
    "무드하우스",
    ["LIVING", "LIVING_DECO"],
    29000,
    ["러그"],
  ],
  [
    "short-5001",
    "초보 캠퍼 텐트 10분 설치",
    "아웃도어랩",
    ["SPORTS", "SPORTS_OUTDOOR"],
    58000,
    ["캠핑", "텐트"],
  ],
  ["short-5002", "홈트 밴드 루틴 5분", "핏데이", ["SPORTS", "SPORTS_FITNESS"], 41000, ["홈트"]],
  [
    "short-5003",
    "등산화 사이즈 고르는 법",
    "아웃도어랩",
    ["SPORTS", "SPORTS_OUTDOOR"],
    26000,
    ["등산"],
  ],
];

/** 무한 스크롤 확인용으로 같은 카테고리의 숏폼을 더 만든다 */
const EXTRA_TOPICS = [
  ["룩북", "FASHION", "FASHION_WOMEN", "한나 클로젯"],
  ["스킨케어 루틴", "BEAUTY", "BEAUTY_SKIN", "글로우랩"],
  ["방송장비 팁", "DIGITAL", "DIGITAL_AV", "아크네르 스튜디오"],
  ["홈데코 아이디어", "LIVING", "LIVING_DECO", "무드하우스"],
] as const;

function extraRows(): Row[] {
  const rows: Row[] = [];
  for (let index = 0; index < 24; index += 1) {
    const [topic, top, mid, shop] = EXTRA_TOPICS[index % EXTRA_TOPICS.length];
    const path: string[] = mid === "DIGITAL_AV" ? [top, mid, "DIGITAL_AV_STUDIO"] : [top, mid];
    rows.push([
      `short-9${String(index + 1).padStart(3, "0")}`,
      `${topic} 모음 ${Math.floor(index / EXTRA_TOPICS.length) + 1}편`,
      shop,
      path,
      30000 - index * 900,
      [topic.replace(/\s/g, "")],
    ]);
  }
  return rows;
}

/**
 * (임시) 숏폼을 올린 쇼핑몰 = 판매자 센터 가짜 쇼핑몰 중 스토어 정보가 있는 곳.
 * 이름을 누르면 그 쇼핑몰 스토어(/shops/{shopUuid})로 가고, 연관 상품도 그 쇼핑몰 상품이다.
 */
const MOCK_SHORTFORM_SHOPS = ["mono-archive", "slow-living-room", "ongi-ceramic"].flatMap(
  (shopUuid) => {
    const shop = mockMyShops.find((item) => item.shopUuid === shopUuid);
    return shop ? [{ shopUuid, name: shop.name }] : [];
  }
);
export const mockShortforms: MockShortform[] = [...ROWS, ...extraRows()].map(
  ([shortformId, title, , categoryPath, viewCount, hashtags], index) => {
    const shop = MOCK_SHORTFORM_SHOPS[index % MOCK_SHORTFORM_SHOPS.length];
    return {
      shortformId,
      title,
      shopName: shop.name,
      thumbnailUrl: mockShortformPhoto(index),
      videoUrl: MOCK_SHORTFORM_VIDEO_URLS[index % MOCK_SHORTFORM_VIDEO_URLS.length],
      durationSeconds: 40 + (index % 20),
      viewCount,
      description: `${title}. 영상 속 제품은 연관 상품 탭에서 바로 확인할 수 있어요. 자세한 사용 팁은 댓글로 물어봐 주세요.`,
      hashtags,
      shop: { shopUuid: shop.shopUuid, name: shop.name },
      likeCount: Math.round(viewCount / 12),
      commentCount: 18 + (index % 9) * 37,
      productCount: (index % 3) + 1,
      liked: false,
      categoryPath,
      publishedOrder: index,
    };
  }
);

const COMMENTS: [nickname: string, body: string][] = [
  ["민트초코러버", "키 라이트 위치 알려주셔서 감사해요!"],
  ["네온블루웨이브", "스탠드 높이는 몇 cm로 하셨나요?"],
  ["스튜디오곰", "조명 색온도는 5600K 맞나요?"],
  ["방송새내기", "소프트박스 꼭 같이 사야 하나요?"],
  ["오늘도출근", "영상 길이가 딱 좋아요"],
  ["리뷰요정", "실물이 더 예쁜가요?"],
  ["살까말까", "할인 언제까지인가요?"],
  ["데일리로그", "저장해두고 따라 해볼게요"],
];

/** 댓글 가짜 목록. 두 번째 댓글은 "내 댓글"(로그인했을 때만)로 보여 준다 */
export function mockShortformComments(
  shortform: MockShortform,
  isMember: boolean,
  now: number
): ShortformComment[] {
  const total = Math.min(shortform.commentCount, 36);
  return Array.from({ length: total }, (_, index) => {
    const [nickname, body] = COMMENTS[index % COMMENTS.length];
    return {
      commentId: `${shortform.shortformId}-c${index + 1}`,
      nickname,
      body,
      createdAt: new Date(now - (index * 47 + 5) * 60_000).toISOString(),
      mine: isMember && index === 1,
    };
  });
}
