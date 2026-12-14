import type { ShopRole, ShopStatus, MyShop } from "@/service/shop/shopPort";

import type { ShopReviewStatus } from "./shopReviewPort";

/**
 * 입점 신청 → 관리자 심사 임시 저장소.
 * 백엔드에 관리자 심사 API 가 없어, 프론트가 신청서를 받아 관리자 화면에 넘기고 결정을 기억한다.
 * 개발 서버가 켜져 있는 동안만 남고, 승인해도 백엔드의 쇼핑몰 상태는 바뀌지 않는다.
 */
export type SubmittedShop = {
  applicationId: string;
  ownerAccountUuid: string;
  shopUuid: string;
  submittedAt: string;
  shopName: string;
  shopUrl: string;
  businessNumber: string;
  representative: string;
  contact: string;
  address: string;
  postalCode: string;
  category: string;
};

type Store = { submitted: SubmittedShop[]; decisions: Map<string, ShopReviewStatus> };

const shared = globalThis as typeof globalThis & { __livepickShopApplicationV1?: Store };
export const applicationStore: Store = (shared.__livepickShopApplicationV1 ??= {
  submitted: [],
  decisions: new Map(),
});

export function addApplication(entry: Omit<SubmittedShop, "applicationId" | "submittedAt">) {
  const now = new Date();
  const serial = String(applicationStore.submitted.length + 1).padStart(4, "0");
  applicationStore.submitted.unshift({
    ...entry,
    applicationId: `APP-${now.getFullYear()}-NEW-${serial}`,
    submittedAt: now.toISOString(),
  });
}

export function decideApplication(applicationId: string, status: ShopReviewStatus) {
  applicationStore.decisions.set(applicationId, status);
}

/** 심사 결과를 쇼핑몰 상태로 (반려는 스튜디오에 못 들어가게 정지로 보인다) */
function shopStatusOf(applicationId: string): ShopStatus {
  const decision = applicationStore.decisions.get(applicationId);
  if (decision === "APPROVED") return "ACTIVE";
  return decision === "REJECTED" ? "SUSPENDED" : "PENDING";
}

/** 내 쇼핑몰 목록에 신청한 쇼핑몰과 심사 결과를 반영한다 */
export function withApplications(accountUuid: string, shops: MyShop[]): MyShop[] {
  const mine = applicationStore.submitted.filter((item) => item.ownerAccountUuid === accountUuid);
  const listed = shops.map((shop) => {
    const found = mine.find(
      (item) => item.shopUuid === shop.shopUuid || item.shopUrl === shop.shopUrl
    );
    return found ? { ...shop, shopStatus: shopStatusOf(found.applicationId) } : shop;
  });
  const added = mine
    .filter(
      (item) =>
        !shops.some((shop) => shop.shopUuid === item.shopUuid || shop.shopUrl === item.shopUrl)
    )
    .map((item) => ({
      shopUuid: item.shopUuid,
      name: item.shopName,
      role: "OWNER" as ShopRole,
      staffNo: null,
      onAir: false,
      shopUrl: item.shopUrl,
      logoUrl: null,
      shopStatus: shopStatusOf(item.applicationId),
      memberCount: 1,
      joinedAt: null,
    }));
  return [...listed, ...added];
}
