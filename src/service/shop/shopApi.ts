import { gatewayClient } from "@/service/gatewayClient";

import type { MyShop, ShopPort, ShopRole, ShopStatus } from "./shopPort";

/** shop-service MyShopResponse */
type MyShopResponse = {
  shopAdminId: number | null;
  shopUuid: string;
  shopName: string;
  shopUrl: string | null;
  logoUrl: string | null;
  shopStatus: ShopStatus;
  myRole: ShopRole;
  memberCount: number;
  joinedAt: string | null;
};

/** shop-service MyShopGroupResponse (오너 / 직원 묶음) */
type MyShopGroupResponse = {
  count: number;
  max: number;
  remaining: number;
  shops: MyShopResponse[];
};

/** shop-service MyShopListResponse */
type MyShopListResponse = {
  ownedShops: MyShopGroupResponse | null;
  staffShops: MyShopGroupResponse | null;
  maxMembersPerShop: number;
};

function toMyShop(shop: MyShopResponse): MyShop {
  const staff = shop.myRole === "STAFF";
  return {
    shopUuid: shop.shopUuid,
    name: shop.shopName,
    role: shop.myRole,
    // 직원 번호는 shop_admin 의 id (헤더 "Staff ID #2048")
    staffNo: staff ? shop.shopAdminId : null,
    // (임시) 방송 중 여부는 shop-service 가 모른다 → live-service 연동 때 채운다
    onAir: false,
    shopUrl: shop.shopUrl ?? "",
    logoUrl: shop.logoUrl,
    shopStatus: shop.shopStatus,
    memberCount: shop.memberCount,
    joinedAt: staff ? shop.joinedAt : null,
  };
}

/** 진짜 shop-service: 내 쇼핑몰 목록 GET /api/v1/seller/shops (오너 최대 3 + 직원 최대 3) */
export const shopApi: ShopPort = {
  async getMyShops(_accountUuid, accessToken) {
    const response = await gatewayClient.get<MyShopListResponse>("/api/v1/seller/shops", {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    });
    if (!response.data) return { ...response, data: null };
    const owned = response.data.ownedShops?.shops ?? [];
    const staff = response.data.staffShops?.shops ?? [];
    return { ...response, data: [...owned, ...staff].map(toMyShop) };
  },
};
