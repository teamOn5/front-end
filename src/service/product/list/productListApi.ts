import { getPublicProducts, toProductCard } from "@/service/product/publicProducts";

import { DUMMY_CATEGORY_UUID } from "./categoryAlias";
import type { ProductListPort } from "./productListPort";

export const productListApi: ProductListPort = {
  async getProducts({ page, size, categoryUuid }) {
    let response = await getPublicProducts({ page, size, categoryUuid });
    const alias = categoryUuid ? DUMMY_CATEGORY_UUID[categoryUuid] : undefined;
    if (alias && response.data?.totalElements === 0) {
      response = await getPublicProducts({ page, size, categoryUuid: alias });
    }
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
