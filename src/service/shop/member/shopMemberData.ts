import { MOCK_SELLER_ACCOUNT_UUID } from "@/service/profile/profileData";
import { mockMyShops } from "@/service/shop/shopData";

import type { ShopInvitationCode, ShopMember } from "./shopMemberPort";

/** 가짜 직원 이름 (쇼핑몰 구성원 수만큼 앞에서부터 쓴다) */
const staffPool: Omit<ShopMember, "userUuid" | "adminRole">[] = [
  {
    adminName: "이민지",
    adminEmail: "minji.lee@monoarchive.kr",
    adminStatus: "ACTIVE",
    approvedAt: "2025-03-02T10:00:00",
  },
  {
    adminName: "박준호",
    adminEmail: "junho.park@gmail.com",
    adminStatus: "ACTIVE",
    approvedAt: "2025-07-21T14:30:00",
  },
  {
    adminName: "최서연",
    adminEmail: "seoyeon.choi@gmail.com",
    adminStatus: "ACTIVE",
    approvedAt: "2025-09-11T09:00:00",
  },
  {
    adminName: "정우성",
    adminEmail: "woosung.jung@naver.com",
    adminStatus: "PENDING",
    approvedAt: null,
  },
];

/** 쇼핑몰 URL 앞 4글자로 코드 가운데를 만든다: mono-archive → MONO */
export function invitationPrefix(shopUrl: string) {
  return (shopUrl.replace(/[^a-z0-9]/gi, "").slice(0, 4) || "SHOP").toUpperCase();
}

/** 가짜 저장소 처음 값 (오너인 쇼핑몰만) */
export function seedShopMembers() {
  const members = new Map<string, ShopMember[]>();
  const codes = new Map<string, ShopInvitationCode>();
  for (const shop of mockMyShops.filter((item) => item.role === "OWNER")) {
    const owner: ShopMember = {
      userUuid: MOCK_SELLER_ACCOUNT_UUID,
      adminName: "김민서",
      adminEmail: `ceo@${shop.shopUrl.replace(/-/g, "")}.kr`,
      adminRole: "OWNER",
      adminStatus: "ACTIVE",
      approvedAt: "2024-09-01T09:00:00",
    };
    const staff = staffPool.slice(0, Math.max(shop.memberCount - 1, 0)).map((member, index) => ({
      ...member,
      userUuid: `${shop.shopUuid}-staff-${index + 1}`,
      adminRole: "STAFF" as const,
    }));
    members.set(shop.shopUuid, [owner, ...staff]);
    codes.set(shop.shopUuid, {
      // 모노 아카이브는 대시보드·초대코드 참여 가짜 데이터와 같은 코드
      invitationCode:
        shop.shopUuid === "mono-archive"
          ? "LIVE-MONO-8829"
          : `LIVE-${invitationPrefix(shop.shopUrl)}-1024`,
      defaultRole: "STAFF",
      updatedAt: "2026-11-30T10:00:00",
    });
  }
  return { members, codes };
}
