import { readSession } from "@/lib/session";
import { gatewayClient } from "@/service/gatewayClient";
import type { ShopStatus } from "@/service/shop/shopPort";

/**
 * 관리자 입점 심사 — shop-service AdminShopController (MANAGER 전용)
 * - GET   /api/v1/admin/shops?shopStatus=&page=&size=      신청한 순서(오래된 것부터)
 * - GET   /api/v1/admin/shops/{shopUuid}
 * - PATCH /api/v1/admin/shops/{shopUuid}/status                      { shopStatus: ACTIVE | SUSPENDED }
 * - PATCH /api/v1/admin/shops/{shopUuid}/business-info/verification  { verificationStatus, rejectionReason }
 */
export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export type AdminShopSummary = {
  shopUuid: string;
  shopName: string;
  shopUrl: string | null;
  shopStatus: ShopStatus;
  businessName: string | null;
  representativeName: string | null;
  businessNumber: string | null;
  verificationStatus: VerificationStatus | null;
  createdAt: string;
};

export type AdminShopBusinessInfo = {
  businessNumber: string;
  businessName: string;
  representativeName: string;
  businessAddress: string | null;
  ecommerceLicenseNumber: string | null;
  businessCertificateUrl: string | null;
  salesLicenseUrl: string | null;
  verificationStatus: VerificationStatus;
  rejectionReason: string | null;
};

export type AdminShopDetail = {
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  shopUrl: string | null;
  shopStatus: ShopStatus;
  shopAddress: string | null;
  customerServicePhone: string | null;
  customerServiceEmail: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  createdAt: string;
  businessInfo: AdminShopBusinessInfo | null;
};

/** Spring PagedModel */
export type AdminShopPage = {
  content: AdminShopSummary[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};

const BASE = "/api/v1/admin/shops";

const one = (shopUuid: string) => `${BASE}/${encodeURIComponent(shopUuid)}`;

async function auth() {
  const accessToken = (await readSession())?.accessToken;
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

export const shopApprovalApi = {
  async getShops({
    shopStatus,
    page,
    size,
  }: {
    shopStatus?: ShopStatus;
    page: number;
    size: number;
  }) {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (shopStatus) query.set("shopStatus", shopStatus);
    return gatewayClient.get<AdminShopPage>(`${BASE}?${query}`, await auth());
  },

  async getShop(shopUuid: string) {
    return gatewayClient.get<AdminShopDetail>(one(shopUuid), await auth());
  },

  async changeStatus(shopUuid: string, shopStatus: "ACTIVE" | "SUSPENDED") {
    return gatewayClient.patch<unknown>(`${one(shopUuid)}/status`, { shopStatus }, await auth());
  },

  async verify(
    shopUuid: string,
    verificationStatus: "VERIFIED" | "REJECTED",
    rejectionReason: string | null
  ) {
    return gatewayClient.patch<unknown>(
      `${one(shopUuid)}/business-info/verification`,
      { verificationStatus, rejectionReason },
      await auth()
    );
  },
};
