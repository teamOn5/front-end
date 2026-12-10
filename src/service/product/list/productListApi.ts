import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { ProductListItem, ProductListPort } from "./productListPort";

/** product-service PublicProductController.ProductResponse */
type ProductResponse = {
  productUuid: string;
  shopUuid: string;
  categoryUuid: string | null;
  productName: string;
  regularPrice: number;
  salePrice: number | null;
  saleStatus: string;
  contents: { representativeImage: { imageUrl: string | null } | null } | null;
};

/** product-service ProductPageResponse (공통 응답으로 감싸지 않는다) */
type ProductPageResponse = {
  content: ProductResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

function toItem(product: ProductResponse): ProductListItem {
  const salePrice = product.salePrice ?? product.regularPrice;
  const discountRate =
    product.regularPrice > 0
      ? Math.max(0, Math.round(((product.regularPrice - salePrice) / product.regularPrice) * 100))
      : 0;
  return {
    productId: product.productUuid,
    // 응답에 쇼핑몰 이름이 없다 (백엔드가 내려 주면 바꾼다)
    brandName: "",
    name: product.productName,
    imageUrl: product.contents?.representativeImage?.imageUrl ?? null,
    originalPrice: product.regularPrice,
    discountRate,
    salePrice,
  };
}

export const productListApi: ProductListPort = {
  async getProducts({ sort, page, size }) {
    // (임시) 백엔드에 인기순이 없어서 인기순도 최신순(NEWEST)으로 받는다
    const params = new URLSearchParams({ page: String(page), size: String(size), sort: "NEWEST" });
    void sort;
    const response = await gatewayClient.get<ProductPageResponse>(`/api/v1/products?${params}`);
    const body = response.data;
    const data: PageResult<ProductListItem> | null = body
      ? {
          content: body.content.map(toItem),
          page: body.page,
          size: body.size,
          totalElements: body.totalElements,
          totalPages: body.totalPages,
          hasNext: body.page < body.totalPages - 1,
        }
      : null;
    return { ...response, data };
  },
};
