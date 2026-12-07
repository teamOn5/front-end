import { gatewayClient } from "@/service/gatewayClient";

import type {
  ProductList,
  ProductManagePort,
  ProductSummary,
  SellerProduct,
} from "./productManagePort";

function base(shopUuid: string) {
  return `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/products`;
}

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** (임시 경로) product-service 판매자 상품 API. 명세가 나오면 경로·필드 이름만 맞춘다 */
export const productManageApi: ProductManagePort = {
  getProducts({ shopUuid, accessToken }, query) {
    const params = new URLSearchParams({ page: String(query.page), size: String(query.size) });
    if (query.category !== "ALL") params.set("category", query.category);
    if (query.saleStatus !== "ALL") params.set("saleStatus", query.saleStatus);
    if (query.keyword.trim()) params.set("keyword", query.keyword.trim());
    return gatewayClient.get<ProductList>(`${base(shopUuid)}?${params}`, auth(accessToken));
  },

  getSummary({ shopUuid, accessToken }) {
    return gatewayClient.get<ProductSummary>(`${base(shopUuid)}/summary`, auth(accessToken));
  },

  createProduct({ shopUuid, accessToken }, body) {
    return gatewayClient.post<SellerProduct>(base(shopUuid), body, auth(accessToken));
  },

  requestRestock({ shopUuid, accessToken }, productId, quantity) {
    return gatewayClient.post<ProductSummary>(
      `${base(shopUuid)}/${encodeURIComponent(productId)}/restock-requests`,
      { quantity },
      auth(accessToken)
    );
  },
};
