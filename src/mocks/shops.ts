import type { MyShop } from "@/service/shop/shopPort";

/** 판매자 가짜 쇼핑몰. 오너 화면과 직원 화면을 둘 다 볼 수 있게 섞어 둔다. */
export const mockMyShops: MyShop[] = [
  { shopUuid: "mono-archive", name: "모노 아카이브", role: "OWNER", staffNo: null, onAir: true },
  {
    shopUuid: "slow-living-room",
    name: "슬로우 리빙 룸",
    role: "OWNER",
    staffNo: null,
    onAir: false,
  },
  { shopUuid: "nouvelle-object", name: "누벨 오브제", role: "STAFF", staffNo: 2048, onAir: false },
];
