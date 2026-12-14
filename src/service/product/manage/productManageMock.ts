import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { seedSellerProducts } from "./productManageData";
import {
  PRODUCT_CATEGORIES,
  stockStateOf,
  totalStockOf,
  type ProductCategoryCounts,
  type ProductDetail,
  type ProductImage,
  type ProductManagePort,
  type ProductOption,
  type ProductSaveBody,
  type ProductSummary,
  type SellerProduct,
} from "./productManagePort";

/**
 * 가짜 저장소 (쇼핑몰마다 상품 148개). 개발 서버가 켜져 있는 동안 등록·수정한 상품이 남는다.
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다.
 */
const shared = globalThis as typeof globalThis & {
  __livepickSellerProductStoreV4?: Map<string, ProductDetail[]>;
};
shared.__livepickSellerProductStoreV4 ??= new Map();
const store = shared.__livepickSellerProductStoreV4;

function productsOf(shopUuid: string) {
  let list = store.get(shopUuid);
  if (!list) {
    list = seedSellerProducts();
    store.set(shopUuid, list);
  }
  return list;
}

/** 사용자 상세 페이지(가짜)가 판매자가 고친 내용을 보도록 쇼핑몰 상관없이 찾는다 */
export function findStoredProduct(productId: string) {
  for (const [shopUuid, list] of store) {
    const product = list.find((item) => item.productId === productId);
    if (product) return { shopUuid, product: structuredClone(product) };
  }
  return null;
}

function fail<T>(status: number, message: string): ApiResponse<T> {
  return { status, code: `PRODUCT${status}0`, message, data: null, errors: null };
}

function toRow(item: ProductDetail): SellerProduct {
  return {
    productId: item.productId,
    productName: item.productName,
    sku: item.sku,
    category: item.category,
    thumbnailUrl: item.thumbnailUrl,
    price: item.price,
    salePrice: item.salePrice,
    saleStatus: item.saleStatus,
    options: item.options,
    badge: item.badge,
    safetyStock: item.safetyStock,
    restockDate: item.restockDate,
    createdAt: item.createdAt,
  };
}

function summaryOf(list: ProductDetail[]): ProductSummary {
  const totalStock = list.reduce((sum, item) => sum + totalStockOf(item.options), 0);
  return {
    totalCount: list.length,
    onSaleCount: list.filter((item) => item.saleStatus === "ON_SALE").length,
    soldOutCount: list.filter((item) => item.saleStatus === "SOLD_OUT").length,
    lowStockSkuCount: list.filter((item) => stockStateOf(item) === "LOW").length,
    totalStock,
    availableRate: 96.8,
    todayOutbound: 86,
    todayInbound: 14,
    cutoffTime: "17:30",
  };
}

/** 가짜 업로드는 파일 주소가 없다 → 같은 mediaId 면 원래 주소를 그대로 쓴다 */
function keepImage(previous: ProductImage[], mediaId: string, caption = ""): ProductImage {
  const found = previous.find((image) => image.mediaId === mediaId);
  return found ?? { mediaId, url: null, caption };
}

function toOptions(sku: string, body: ProductSaveBody, previous: ProductOption[]) {
  return body.options.map((option, index) => {
    const before = option.optionId
      ? previous.find((item) => item.optionId === option.optionId)
      : undefined;
    return {
      optionId: before?.optionId ?? `${sku}-OPT-${randomUUID().slice(0, 6)}`,
      color: option.color,
      size: option.size,
      extraPrice: option.extraPrice,
      stock: option.stock,
      safetyStock: option.safetyStock,
      enabled: option.enabled,
      sku: before?.sku ?? `${sku}-${String(index + 1).padStart(2, "0")}`,
    } satisfies ProductOption;
  });
}

function nextSku(list: ProductDetail[]) {
  return `LP-${String(list.length + 1).padStart(4, "0")}`;
}

export const productManageMock: ProductManagePort = {
  async getProducts({ shopUuid }, query) {
    const all = productsOf(shopUuid);
    const keyword = query.keyword.trim().toLowerCase();
    const matched = all.filter(
      (item) =>
        !keyword ||
        item.productName.toLowerCase().includes(keyword) ||
        item.sku.toLowerCase().includes(keyword) ||
        item.options.some((option) =>
          `${option.color} ${option.size} ${option.sku}`.toLowerCase().includes(keyword)
        )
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
      content: structuredClone(
        filtered.slice(page * query.size, (page + 1) * query.size).map(toRow)
      ),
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
    const sku = nextSku(list);
    const now = new Date().toISOString();
    const created: ProductDetail = {
      productId: `prod-${randomUUID().slice(0, 8)}`,
      productCode: sku,
      productName: body.productName,
      englishName: "",
      sku,
      category: body.category,
      subCategory: body.subCategory,
      summary: body.summary,
      thumbnailUrl: null,
      thumbnail: { mediaId: body.thumbnailMediaId, url: null, caption: "" },
      detailImages: body.detailImageMediaIds.map((mediaId) => keepImage([], mediaId)),
      detailHtml: body.detailHtml,
      price: body.price,
      salePrice: body.salePrice,
      maxPerOrder: body.maxPerOrder,
      saleStatus: body.saleStatus,
      options: toOptions(sku, body, []),
      badge: null,
      safetyStock: body.safetyStock,
      restockDate: null,
      material: "상세 설명 참고",
      materialNote: "",
      origin: "대한민국",
      originNote: "",
      care: "세탁 라벨 참고",
      careNote: "",
      soldCount: 0,
      conversionRate: 0,
      createdAt: now,
      updatedAt: now,
      updatedBy: "판매자",
    };
    list.unshift(created);
    return { ...mockOk(structuredClone(created)), status: 201 };
  },

  async getProduct({ shopUuid }, productId) {
    const found = productsOf(shopUuid).find((item) => item.productId === productId);
    return found ? mockOk(structuredClone(found)) : fail(404, "상품을 찾을 수 없어요.");
  },

  async updateProduct({ shopUuid }, productId, body) {
    const list = productsOf(shopUuid);
    const index = list.findIndex((item) => item.productId === productId);
    if (index < 0) return fail(404, "상품을 찾을 수 없어요.");
    const prev = list[index];
    const allImages = [prev.thumbnail, ...prev.detailImages];
    const thumbnail = keepImage(allImages, body.thumbnailMediaId);
    const next: ProductDetail = {
      ...prev,
      productName: body.productName,
      category: body.category,
      subCategory: body.subCategory,
      summary: body.summary,
      saleStatus: body.saleStatus,
      price: body.price,
      salePrice: body.salePrice,
      maxPerOrder: body.maxPerOrder,
      safetyStock: body.safetyStock,
      thumbnail,
      thumbnailUrl: thumbnail.url,
      detailImages: body.detailImageMediaIds.map((mediaId) => keepImage(allImages, mediaId)),
      detailHtml: body.detailHtml,
      options: toOptions(prev.sku, body, prev.options),
      updatedAt: new Date().toISOString(),
      updatedBy: "판매자",
    };
    list[index] = next;
    return mockOk(structuredClone(next));
  },

  async deleteProduct({ shopUuid }, productId) {
    const list = productsOf(shopUuid);
    const index = list.findIndex((item) => item.productId === productId);
    if (index < 0) return fail(404, "상품을 찾을 수 없어요.");
    list.splice(index, 1);
    return mockOk(null);
  },

  async updateOptionStock({ shopUuid }, productId, optionId, stock) {
    const product = productsOf(shopUuid).find((item) => item.productId === productId);
    const option = product?.options.find((item) => item.optionId === optionId);
    if (!product || !option) return fail(404, "옵션을 찾을 수 없어요.");
    option.stock = stock;
    product.updatedAt = new Date().toISOString();
    return mockOk(structuredClone(product));
  },

  async stockIn({ shopUuid }, productId, quantity) {
    const product = productsOf(shopUuid).find((item) => item.productId === productId);
    if (!product) return fail(404, "상품을 찾을 수 없어요.");
    // 가짜: 입고하면 바로 판매 중인 첫 옵션(없으면 첫 옵션)에 더한다
    const target = product.options.find((option) => option.enabled) ?? product.options[0];
    if (!target) return fail(400, "입고할 옵션이 없어요.");
    target.enabled = true;
    target.stock += quantity;
    if (product.saleStatus === "SOLD_OUT") product.saleStatus = "ON_SALE";
    product.restockDate = null;
    if (product.badge === "RESTOCK_WAITING") product.badge = null;
    return mockOk(structuredClone(toRow(product)));
  },

  async updateSaleStatus({ shopUuid }, productIds, saleStatus) {
    for (const product of productsOf(shopUuid)) {
      if (productIds.includes(product.productId)) product.saleStatus = saleStatus;
    }
    return mockOk(null);
  },

  async updateSafetyStock({ shopUuid }, productIds, safetyStock) {
    for (const product of productsOf(shopUuid)) {
      if (!productIds.includes(product.productId)) continue;
      product.safetyStock = safetyStock;
      for (const option of product.options) option.safetyStock = safetyStock;
    }
    return mockOk(null);
  },
};
