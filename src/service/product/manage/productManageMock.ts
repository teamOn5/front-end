import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { seedSellerProducts } from "./productManageData";
import {
  PRODUCT_CATEGORIES,
  SAFETY_STOCK,
  type ProductCategoryCounts,
  type ProductManagePort,
  type ProductSummary,
  type SellerProduct,
} from "./productManagePort";

/**
 * 가짜 저장소 (쇼핑몰마다 상품 148개). 개발 서버가 켜져 있는 동안 등록한 상품이 남는다.
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다.
 */
const shared = globalThis as typeof globalThis & {
  __livepickSellerProductStoreV2?: Map<string, SellerProduct[]>;
};
shared.__livepickSellerProductStoreV2 ??= new Map();
const store = shared.__livepickSellerProductStoreV2;

function productsOf(shopUuid: string) {
  let list = store.get(shopUuid);
  if (!list) {
    list = seedSellerProducts();
    store.set(shopUuid, list);
  }
  return list;
}

function fail<T>(status: number, message: string): ApiResponse<T> {
  return { status, code: `PRODUCT${status}0`, message, data: null, errors: null };
}

function summaryOf(list: SellerProduct[]): ProductSummary {
  const lowStock = list
    .filter((item) => item.totalStock > 0 && item.totalStock < SAFETY_STOCK)
    .map((item) => ({
      productId: item.productId,
      productName: item.productName,
      totalStock: item.totalStock,
      suggestedQuantity: item.category === "TOP" ? 30 : 50,
    }));
  return {
    activeCount: list.filter((item) => item.saleStatus !== "HIDDEN").length,
    activeDiff: 12,
    lowStock,
    todayNewOrders: 37,
    latestOrderMinutesAgo: 4,
    liveLinkRate: 92.4,
    nextSku: `SKU-2025-CRW${String((list.length % 90) + 9).padStart(2, "0")}`,
  };
}

export const productManageMock: ProductManagePort = {
  async getProducts({ shopUuid }, query) {
    const all = productsOf(shopUuid);
    const keyword = query.keyword.trim().toLowerCase();
    const matched = all.filter(
      (item) =>
        (query.saleStatus === "ALL" || item.saleStatus === query.saleStatus) &&
        (!keyword ||
          item.productName.toLowerCase().includes(keyword) ||
          item.sku.toLowerCase().includes(keyword))
    );
    const categoryCounts = { ALL: matched.length } as ProductCategoryCounts;
    for (const { value } of PRODUCT_CATEGORIES) {
      categoryCounts[value] = matched.filter((item) => item.category === value).length;
    }
    const filtered =
      query.category === "ALL"
        ? matched
        : matched.filter((item) => item.category === query.category);
    const totalPages = Math.max(1, Math.ceil(filtered.length / query.size));
    const page = Math.min(Math.max(query.page, 0), totalPages - 1);
    return mockOk({
      content: filtered.slice(page * query.size, (page + 1) * query.size),
      page,
      size: query.size,
      totalElements: filtered.length,
      totalPages,
      hasNext: page < totalPages - 1,
      categoryCounts,
    });
  },

  async getSummary({ shopUuid }) {
    return mockOk(summaryOf(productsOf(shopUuid)));
  },

  async createProduct({ shopUuid }, body) {
    const list = productsOf(shopUuid);
    if (list.some((item) => item.sku === body.sku)) {
      return fail(409, "이미 사용 중인 관리코드(SKU)예요.");
    }
    const totalStock = body.options.reduce((sum, option) => sum + option.stock, 0);
    const created: SellerProduct = {
      productId: `prod-${randomUUID().slice(0, 8)}`,
      productName: body.productName,
      sku: body.sku,
      category: body.category,
      thumbnailMediaId: body.thumbnailMediaId,
      // 가짜 업로드는 파일 주소가 없다 → 목록에서는 빈 자리로 보인다
      thumbnailUrl: null,
      price: body.price,
      salePrice: body.salePrice,
      totalStock,
      saleStatus: totalStock > 0 ? "ON_SALE" : "SOLD_OUT",
      createdAt: new Date().toISOString(),
    };
    list.unshift(created);
    return { ...mockOk(created), status: 201 };
  },

  async requestRestock({ shopUuid }, productId, quantity) {
    const list = productsOf(shopUuid);
    const target = list.find((item) => item.productId === productId);
    if (!target) return fail(404, "상품을 찾을 수 없어요.");
    // 가짜: 발주하면 바로 입고된 것으로 본다
    target.totalStock += quantity;
    target.saleStatus = target.saleStatus === "HIDDEN" ? "HIDDEN" : "ON_SALE";
    return mockOk(summaryOf(list));
  },
};
