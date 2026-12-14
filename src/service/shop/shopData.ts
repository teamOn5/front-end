import type { MyShop } from "./shopPort";

const logo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=160&q=80`;

/** 판매자 가짜 쇼핑몰. 오너 화면과 직원 화면을 둘 다 볼 수 있게 섞어 둔다. */
export const mockMyShops: MyShop[] = [
  {
    shopUuid: "mono-archive",
    name: "모노 아카이브",
    role: "OWNER",
    staffNo: null,
    onAir: true,
    shopUrl: "mono-archive",
    logoUrl: logo("1441986300917-64674bd600d8"),
    shopStatus: "ACTIVE",
    memberCount: 3,
    joinedAt: null,
  },
  {
    shopUuid: "slow-living-room",
    name: "슬로우 리빙 룸",
    role: "OWNER",
    staffNo: null,
    onAir: false,
    shopUrl: "slow-living-room",
    logoUrl: logo("1441984904996-e0b6ba687e04"),
    shopStatus: "PENDING",
    memberCount: 1,
    joinedAt: null,
  },
  {
    shopUuid: "nouvelle-object",
    name: "누벨 오브제",
    role: "STAFF",
    staffNo: 2048,
    onAir: false,
    shopUrl: "nouvelle-object",
    logoUrl: logo("1758272421492-1efdb36a441f"),
    shopStatus: "ACTIVE",
    memberCount: 4,
    joinedAt: "2025-02-10",
  },
  // 휴업(INACTIVE): 오너가 잠시 쉬는 중. 스튜디오에는 들어갈 수 있다
  {
    shopUuid: "ongi-ceramic",
    name: "온기 세라믹",
    role: "OWNER",
    staffNo: null,
    onAir: false,
    shopUrl: "ongi-ceramic",
    logoUrl: logo("1709008517192-cdb3a9f14949"),
    shopStatus: "INACTIVE",
    memberCount: 2,
    joinedAt: null,
  },
  // 운영 정지(SUSPENDED): 관리자가 정지. 목록에는 보이지만 스튜디오로 이동은 막는다
  {
    shopUuid: "breeze-market",
    name: "브리즈 마켓",
    role: "STAFF",
    staffNo: 3107,
    onAir: false,
    shopUrl: "breeze-market",
    logoUrl: logo("1758273238952-9f9521504c7d"),
    shopStatus: "SUSPENDED",
    memberCount: 5,
    joinedAt: "2025-06-03",
  },
];
