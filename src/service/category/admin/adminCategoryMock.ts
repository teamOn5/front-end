import { randomUUID } from "node:crypto";

import { mockCategories } from "@/service/category/categoryData";
import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import type { AdminCategory, AdminCategoryPort } from "./adminCategoryPort";

const shared = globalThis as typeof globalThis & {
  __livepickAdminCategoryStoreV1?: AdminCategory[];
};

/** 개발 서버가 켜져 있는 동안만 유지되는 가짜 저장소 */
shared.__livepickAdminCategoryStoreV1 ??= mockCategories.map((category, index) => ({
  categoryId: category.categoryId,
  categoryUuid: `00000000-0000-4000-9000-${String(category.categoryId).padStart(12, "0")}`,
  parentCategoryId: null,
  categoryName: category.name,
  depth: 0,
  displayOrder: index + 1,
  status: "ACTIVE",
  version: 0,
  createdAt: "2026-12-01T09:00:00",
  updatedAt: "2026-12-01T09:00:00",
}));
const store = shared.__livepickAdminCategoryStoreV1;

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "CATEGORY4040",
    message: "카테고리를 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

function sorted(list: AdminCategory[]) {
  return [...list].sort((a, b) => a.displayOrder - b.displayOrder || a.categoryId - b.categoryId);
}

function now() {
  return new Date().toISOString().slice(0, 19);
}

export const adminCategoryMock: AdminCategoryPort = {
  async getCategories(_accessToken, status) {
    return mockOk(sorted(store.filter((item) => !status || item.status === status)));
  },

  async getCategory(_accessToken, categoryUuid) {
    const found = store.find((item) => item.categoryUuid === categoryUuid);
    return found ? mockOk({ ...found }) : notFound();
  },

  async createCategory(_accessToken, body) {
    if (store.some((item) => item.categoryName === body.categoryName)) {
      return {
        status: 409,
        code: "CATEGORY4090",
        message: "이미 있는 카테고리 이름입니다.",
        data: null,
        errors: null,
      };
    }
    const created: AdminCategory = {
      categoryId: Math.max(0, ...store.map((item) => item.categoryId)) + 1,
      categoryUuid: randomUUID(),
      parentCategoryId: null,
      categoryName: body.categoryName,
      depth: 0,
      displayOrder: body.displayOrder,
      status: "ACTIVE",
      version: 0,
      createdAt: now(),
      updatedAt: now(),
    };
    store.push(created);
    return { ...mockOk({ ...created }), status: 201 };
  },

  async updateCategory(_accessToken, categoryUuid, body) {
    const found = store.find((item) => item.categoryUuid === categoryUuid);
    if (!found) return notFound();
    Object.assign(found, body, { updatedAt: now(), version: (found.version ?? 0) + 1 });
    return mockOk({ ...found });
  },

  async changeStatus(_accessToken, categoryUuid, status) {
    const found = store.find((item) => item.categoryUuid === categoryUuid);
    if (!found) return notFound();
    Object.assign(found, { status, updatedAt: now() });
    return mockOk({ ...found });
  },

  async deleteCategory(_accessToken, categoryUuid) {
    const index = store.findIndex((item) => item.categoryUuid === categoryUuid);
    if (index < 0) return notFound();
    store.splice(index, 1);
    return mockOk(null);
  },
};
