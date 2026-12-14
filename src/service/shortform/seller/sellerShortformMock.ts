import { mockOk } from "@/service/mockOk";
import { mockShortformPhoto } from "@/service/shortform/shortformPhotos";
import { MOCK_SHORTFORM_VIDEO_URLS } from "@/service/shortform/viewer/shortformViewerData";
import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  SellerShortform,
  SellerShortformDetail,
  SellerShortformPort,
  SellerShortformStatus,
} from "./sellerShortformPort";

type Row = [string, SellerShortformStatus, number, number, number, string];

/** (임시) 내 숏폼 목록 가짜 데이터 (디자인: 전체 24 · 공개 20 · 숨김 3 · 업로드됨 1) */
const ROWS: Row[] = [
  ["홈 스튜디오 조명 3분 세팅", "published", 42, 142000, 12000, "2026-11-12"],
  ["무선 마이크 노이즈 비교", "published", 118, 89000, 4210, "2026-11-08"],
  ["모니터 암 설치 후기", "hidden", 151, 2104, 88, "2026-10-30"],
  ["캠코더 짐벌 언박싱", "uploaded", 57, 0, 0, "2026-11-15"],
  ["방송용 오디오 믹서 소개", "published", 72, 31000, 960, "2026-10-21"],
];

const EXTRA = ["웹캠 화질", "배경지 연출", "핀 마이크", "링라이트", "콘덴서 마이크"];

function rows(): SellerShortform[] {
  const list: SellerShortform[] = ROWS.map(([title, status, duration, views, likes, date], i) => ({
    shortformId: `seller-short-${i + 1}`,
    title,
    thumbnailUrl: mockShortformPhoto(i),
    status,
    durationSeconds: duration,
    viewCount: views,
    likeCount: likes,
    createdAt: `${date}T10:00:00+09:00`,
  }));
  for (let index = list.length; index < 24; index += 1) {
    list.push({
      shortformId: `seller-short-${index + 1}`,
      title: `${EXTRA[index % EXTRA.length]} 꿀팁 ${Math.floor(index / EXTRA.length)}편`,
      thumbnailUrl: mockShortformPhoto(index),
      // 숨김 3개 (위 1개 + 2개), 나머지 공개
      status: index === 9 || index === 17 ? "hidden" : "published",
      durationSeconds: 35 + ((index * 13) % 140),
      viewCount: 20000 - index * 600,
      likeCount: 900 - index * 20,
      createdAt: `2026-10-${String(28 - (index % 27)).padStart(2, "0")}T10:00:00+09:00`,
    });
  }
  return list;
}

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "SHORTFORM4040",
    message: "숏폼을 찾을 수 없어요.",
    data: null,
    errors: null,
  };
}

/**
 * (임시) 판매자 숏폼 가짜 구현. 저장하지 않는다.
 * 공개·숨김·수정은 성공 응답만 돌려주고, 화면이 "화면에서만 바뀌었어요" 로 안내한다.
 */
export const sellerShortformMock: SellerShortformPort = {
  async getShortforms() {
    return mockOk(rows());
  },

  async getShortform(_request, shortformId) {
    const index = rows().findIndex((item) => item.shortformId === shortformId);
    if (index < 0) return notFound();
    const item = rows()[index];
    const detail: SellerShortformDetail = {
      shortformId,
      status: item.status,
      durationSeconds: item.durationSeconds,
      title: item.title,
      description: "조명 두 개로 완성하는 방송 세팅. 키 라이트와 필 라이트 배치 팁.",
      hashtags: ["방송장비", "조명", "홈스튜디오"],
      categoryPath: ["DIGITAL", "DIGITAL_AV", "DIGITAL_AV_STUDIO"],
      products: [],
      videoUrl: MOCK_SHORTFORM_VIDEO_URLS[index % MOCK_SHORTFORM_VIDEO_URLS.length],
      thumbnailUrl: null,
    };
    return mockOk(detail);
  },

  async update() {
    return mockOk(null);
  },
  async publish() {
    return mockOk(null);
  },
  async hide() {
    return mockOk(null);
  },
};
