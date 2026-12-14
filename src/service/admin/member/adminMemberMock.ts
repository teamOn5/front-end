import { minutesAgo } from "@/service/admin/mockTime";
import { mockOk } from "@/service/mockOk";

import type {
  AdminMember,
  AdminMemberPort,
  AdminMemberStatus,
  AdminMemberType,
} from "./adminMemberPort";

type Row = [
  type: AdminMemberType,
  name: string,
  loginId: string,
  shopName: string | null,
  status: AdminMemberStatus,
  reportCount: number,
  orderCount: number,
  joinedDaysAgo: number,
  lastLoginMinutesAgo: number,
  suspendReason: string | null,
  suspendDays: number | null,
];

/** (임시) 회원 가짜 데이터 */
const ROWS: Row[] = [
  ["USER", "이서연", "seoyeon_lee", null, "ACTIVE", 0, 42, 420, 12, null, null],
  ["SELLER", "김태훈", "urban_kim", "어반 레코드 스튜디오", "ACTIVE", 1, 1284, 380, 35, null, null],
  ["USER", "박민혁", "user_8812", null, "SUSPENDED", 7, 3, 96, 4300, "반복적인 허위 신고", 5],
  [
    "SELLER",
    "권태양",
    "gentle_tailor",
    "젠틀맨 테일러",
    "SUSPENDED",
    12,
    318,
    610,
    9800,
    "주문 미발송·환불 지연 (판매자)",
    0,
  ],
  ["USER", "정하은", "haeun_j", null, "ACTIVE", 0, 17, 210, 180, null, null],
  ["SELLER", "한예린", "lumiere_han", "루미에르 뷰티랩", "ACTIVE", 0, 902, 290, 66, null, null],
  ["USER", "최도윤", "doyun_c", null, "DORMANT", 0, 1, 900, 525600, null, null],
  ["USER", "오지민", "jimin_oh", null, "ACTIVE", 2, 58, 150, 3, null, null],
  ["SELLER", "배현우", "petnjoy", "펫앤조이", "ACTIVE", 3, 77, 120, 600, null, null],
  [
    "USER",
    "윤채원",
    "chaewon_y",
    null,
    "SUSPENDED",
    4,
    9,
    300,
    2800,
    "욕설·비방 등 채팅 운영정책 위반",
    2,
  ],
  ["USER", "강민서", "minseo_k", null, "ACTIVE", 0, 23, 75, 48, null, null],
  ["SELLER", "서지우", "onthetable", "온더테이블", "ACTIVE", 0, 2210, 720, 8, null, null],
  ["USER", "장우진", "woojin_j", null, "ACTIVE", 1, 5, 40, 1440, null, null],
  [
    "SELLER",
    "신동하",
    "outdoor_shin",
    "아웃도어 베이스캠프",
    "SUSPENDED",
    6,
    54,
    200,
    14000,
    "허위·과장 광고 (판매자)",
    21,
  ],
  ["USER", "임하늘", "haneul_lim", null, "ACTIVE", 0, 131, 510, 260, null, null],
  ["USER", "노유나", "yuna_no", null, "ACTIVE", 0, 2, 12, 30, null, null],
];

function maskEmail(loginId: string) {
  return `${loginId.slice(0, 3)}***@livepick.kr`;
}

function daysLater(days: number) {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}

export const adminMemberMock: AdminMemberPort = {
  async getMembers() {
    const members: AdminMember[] = ROWS.map(
      (
        [
          type,
          name,
          loginId,
          shopName,
          status,
          reportCount,
          orderCount,
          joined,
          lastLogin,
          reason,
          days,
        ],
        index
      ) => ({
        memberId: `M-${String(10231 + index * 37)}`,
        type,
        name,
        loginId,
        email: maskEmail(loginId),
        shopName,
        joinedAt: minutesAgo(joined * 1440),
        lastLoginAt: minutesAgo(lastLogin),
        status,
        reportCount,
        orderCount,
        suspension:
          status === "SUSPENDED" && reason
            ? { reason, until: days ? daysLater(days) : null }
            : null,
      })
    );
    return mockOk(members);
  },
};
