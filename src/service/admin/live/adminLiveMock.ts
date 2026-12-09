import { minutesAgo } from "@/service/admin/mockTime";
import { mockOk } from "@/service/mockOk";

import type { AdminLivePort, AdminLiveStream } from "./adminLivePort";

type Row = [
  liveId: string,
  title: string,
  shopName: string,
  photoId: string | null,
  category: string,
  status: AdminLiveStream["status"],
  startedMinutesAgo: number,
  viewers: number,
  bitrate: number,
  health: AdminLiveStream["health"],
  reports: number,
];

/** (임시) 방송 중인 라이브 가짜 데이터 */
const ROWS: Row[] = [
  [
    "L-20931",
    "겨울 아우터 70% 타임딜 🔥",
    "스튜디오 플로우",
    "1469334031218-e382a71b716b",
    "패션",
    "RUNNING",
    34,
    12840,
    6.2,
    "GOOD",
    3,
  ],
  [
    "L-20928",
    "홈카페 원두 라이브 시음회",
    "온더테이블",
    "1495707902641-75cac588d2e9",
    "식품",
    "RUNNING",
    51,
    4320,
    5.8,
    "GOOD",
    0,
  ],
  [
    "L-20925",
    "무선 이어폰 비교 리뷰",
    "더 블루 오디오",
    "1505740420928-5e560c06d30e",
    "디지털",
    "PAUSED",
    72,
    2110,
    0.4,
    "UNSTABLE",
    1,
  ],
  [
    "L-20920",
    "비건 스킨케어 루틴",
    "루미에르 뷰티랩",
    "1596755094514-f87e34085b2c",
    "뷰티",
    "RUNNING",
    18,
    8870,
    6.0,
    "GOOD",
    0,
  ],
  [
    "L-20917",
    "캠핑 장비 언박싱 특가",
    "아웃도어 베이스캠프",
    "1483985988355-763728e1935b",
    "스포츠",
    "RUNNING",
    95,
    1530,
    4.1,
    "UNSTABLE",
    4,
  ],
  [
    "L-20911",
    "원목 수납장 조립 라이브",
    "브릭앤우드 가구",
    "1499096382193-ebb232527fee",
    "리빙",
    "RUNNING",
    22,
    960,
    5.5,
    "GOOD",
    0,
  ],
];

export const adminLiveMock: AdminLivePort = {
  async getMonitor() {
    const streams: AdminLiveStream[] = ROWS.map(
      ([
        liveId,
        title,
        shopName,
        photoId,
        category,
        status,
        started,
        viewers,
        bitrate,
        health,
        reports,
      ]) => ({
        liveId,
        title,
        shopName,
        thumbnailUrl: photoId
          ? `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=640&h=360&q=80`
          : null,
        category,
        status,
        startedAt: minutesAgo(started),
        viewerCount: viewers,
        bitrateMbps: bitrate,
        health,
        reportCount: reports,
      })
    );
    return mockOk({
      streams,
      reports: [
        {
          reportId: "R-8812",
          liveId: "L-20917",
          liveTitle: "캠핑 장비 언박싱 특가",
          reason: "허위·과장 광고",
          reportedAt: minutesAgo(4),
          count: 4,
        },
        {
          reportId: "R-8809",
          liveId: "L-20931",
          liveTitle: "겨울 아우터 70% 타임딜 🔥",
          reason: "할인율 표기 오류 의심",
          reportedAt: minutesAgo(11),
          count: 3,
        },
        {
          reportId: "R-8803",
          liveId: "L-20925",
          liveTitle: "무선 이어폰 비교 리뷰",
          reason: "송출 끊김 (장애)",
          reportedAt: minutesAgo(26),
          count: 1,
        },
      ],
      bandwidthGbps: 184.2,
      serverAvailability: 99.98,
    });
  },
};
