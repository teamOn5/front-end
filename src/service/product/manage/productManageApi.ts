import { gatewayClient } from "@/service/gatewayClient";

import type {
  ProductDetail,
  ProductList,
  ProductManagePort,
  ProductSummary,
  SellerProduct,
} from "./productManagePort";

function base(shopUuid: string) {
  return `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/products`;
}

function one(shopUuid: string, productId: string) {
  return `${base(shopUuid)}/${encodeURIComponent(productId)}`;
}

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** (임시 경로) product-service 판매자 상품 API. 명세가 나오면 경로·필드 이름만 맞춘다 */
export const productManageApi: ProductManagePort = {
  getProducts({ shopUuid, accessToken }, query) {
    const params = new URLSearchParams({ page: String(query.page), size: String(query.size) });
    if (query.category !== "ALL") params.set("category", query.category);
    if (query.keyword.trim()) params.set("keyword", query.keyword.trim());
    return gatewayClient.get<ProductList>(`${base(shopUuid)}?${params}`, auth(accessToken));
  },

  getSummary({ shopUuid, accessToken }) {
    return gatewayClient.get<ProductSummary>(`${base(shopUuid)}/summary`, auth(accessToken));
  },

  createProduct({ shopUuid, accessToken }, body) {
    return gatewayClient.post<ProductDetail>(base(shopUuid), body, auth(accessToken));
  },

  getProduct({ shopUuid, accessToken }, productId) {
    return gatewayClient.get<ProductDetail>(one(shopUuid, productId), auth(accessToken));
  },

  updateProduct({ shopUuid, accessToken }, productId, body) {
    return gatewayClient.patch<ProductDetail>(one(shopUuid, productId), body, auth(accessToken));
  },

  async deleteProduct({ shopUuid, accessToken }, productId) {
    const response = await gatewayClient.delete<unknown>(
      one(shopUuid, productId),
      auth(accessToken)
    );
    return { ...response, data: null };
  },

  updateOptionStock({ shopUuid, accessToken }, productId, optionId, stock) {
    return gatewayClient.patch<ProductDetail>(
      `${one(shopUuid, productId)}/options/${encodeURIComponent(optionId)}/stock`,
      { stock },
      auth(accessToken)
    );
  },

  stockIn({ shopUuid, accessToken }, productId, quantity) {
    return gatewayClient.post<SellerProduct>(
      `${one(shopUuid, productId)}/stock-ins`,
      { quantity },
      auth(accessToken)
    );
  },

  async updateSaleStatus({ shopUuid, accessToken }, productIds, saleStatus) {
    const response = await gatewayClient.patch<unknown>(
      `${base(shopUuid)}/sale-status`,
      { productIds, saleStatus },
      auth(accessToken)
    );
    return { ...response, data: null };
  },

  async updateSafetyStock({ shopUuid, accessToken }, productIds, safetyStock) {
    const response = await gatewayClient.patch<unknown>(
      `${base(shopUuid)}/safety-stock`,
      { productIds, safetyStock },
      auth(accessToken)
    );
    return { ...response, data: null };
  },
};
