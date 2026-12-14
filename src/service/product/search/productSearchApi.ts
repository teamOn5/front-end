import { getPublicProducts, toProductCard } from "@/service/product/publicProducts";

import type { ProductSearchPort } from "./productSearchPort";

/** 진짜 product-service 검색: GET /api/v1/products?keyword= */
export const productSearchApi: ProductSearchPort = {
  async search({ keyword, page, size }) {
    const response = await getPublicProducts({ keyword, page, size });
    const body = response.data;
    return {
      ...response,
      data: body
        ? {
            items: body.content.map(toProductCard),
            totalCount: body.totalElements,
            hasNext: body.page < body.totalPages - 1,
          }
        : null,
    };
  },
};
