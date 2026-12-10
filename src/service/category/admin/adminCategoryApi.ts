import { gatewayClient } from "@/service/gatewayClient";

import type { AdminCategory, AdminCategoryPort } from "./adminCategoryPort";

const BASE = "/api/v1/admin/categories";

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

function one(categoryUuid: string) {
  return `${BASE}/${encodeURIComponent(categoryUuid)}`;
}

/** 진짜 category-service 관리자 API (게이트웨이 경유, MANAGER 토큰) */
export const adminCategoryApi: AdminCategoryPort = {
  getCategories(accessToken, status) {
    return gatewayClient.get<AdminCategory[]>(
      status ? `${BASE}?status=${status}` : BASE,
      auth(accessToken)
    );
  },

  getCategory(accessToken, categoryUuid) {
    return gatewayClient.get<AdminCategory>(one(categoryUuid), auth(accessToken));
  },

  createCategory(accessToken, body) {
    return gatewayClient.post<AdminCategory>(BASE, body, auth(accessToken));
  },

  updateCategory(accessToken, categoryUuid, body) {
    return gatewayClient.put<AdminCategory>(one(categoryUuid), body, auth(accessToken));
  },

  changeStatus(accessToken, categoryUuid, status) {
    return gatewayClient.patch<AdminCategory>(
      `${one(categoryUuid)}/status`,
      { status },
      auth(accessToken)
    );
  },

  async deleteCategory(accessToken, categoryUuid) {
    const response = await gatewayClient.delete<null>(one(categoryUuid), auth(accessToken));
    return { ...response, data: null };
  },
};
