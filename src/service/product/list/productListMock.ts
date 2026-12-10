import { mockOk } from "@/service/mockOk";
import { mockProductSearchData } from "@/service/product/search/productSearchData";

import type { ProductListPort } from "./productListPort";

/** 가짜 목록: 검색 가짜 상품 16개를 3번 돌려 48개로 (페이지 넘김 확인용) */
const mockProducts = [0, 1, 2].flatMap((round) =>
  mockProductSearchData.map((product, index) => ({
    ...product,
    productId: round === 0 ? product.productId : `${product.productId}-${round + 1}`,
    popularity: product.popularity - round * 7 - (index % 3),
    createdAt: new Date(Date.parse(product.createdAt) - round * 15 * 86_400_000).toISOString(),
  }))
);

export const productListMock: ProductListPort = {
  async getProducts({ sort, page, size }) {
    const all = [...mockProducts].sort((a, b) =>
      sort === "POPULAR" ? b.popularity - a.popularity : b.createdAt.localeCompare(a.createdAt)
    );
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    const content = all.slice(page * size, (page + 1) * size).map((product) => ({
      productId: product.productId,
      brandName: product.brandName,
      name: product.name,
      imageUrl: product.imageUrl,
      originalPrice: product.originalPrice,
      discountRate: product.discountRate,
      salePrice: product.salePrice,
    }));
    return mockOk({
      content,
      page,
      size,
      totalElements: all.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },
};
