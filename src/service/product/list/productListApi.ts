import { getPublicProducts, toProductCard } from "@/service/product/publicProducts";

import type { ProductListPort } from "./productListPort";

export const productListApi: ProductListPort = {
  async getProducts({ page, size, categoryUuid }) {
    const response = await getPublicProducts({ page, size, categoryUuid });
    const body = response.data;
    return {
      ...response,
      data: body
        ? {
            content: body.content.map(toProductCard),
            page: body.page,
            size: body.size,
            totalElements: body.totalElements,
            totalPages: body.totalPages,
            hasNext: body.page < body.totalPages - 1,
          }
        : null,
    };
  },
};
