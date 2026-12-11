import { getPublicProducts, type PublicProduct } from "@/service/product/publicProducts";

import type { ShopProduct, ShopProductGroup, ShopProductPort } from "./shopProductPort";

const PAGE_SIZE = 100;
const PAGE_MAX = 5;
const BEST_COUNT = 8;

function toShopProduct(product: PublicProduct, index: number): ShopProduct {
  return {
    productId: product.productUuid,
    productName: product.productName,
    summary: "",
    // 백엔드 카테고리와 화면 분류(아우터 · 상의 …)가 맞지 않아 "전체"에서만 보인다
    group: "" as ShopProductGroup,
    categoryLabel: "",
    price: product.salePrice ?? product.regularPrice,
    originalPrice:
      product.salePrice !== null && product.salePrice < product.regularPrice
        ? product.regularPrice
        : null,
    rating: 0,
    reviewCount: 0,
    imageUrl: product.contents?.representativeImage?.imageUrl ?? null,
    freeShipping: false,
    // (임시) 판매 순위가 없어 최신 상품부터 보여 준다
    bestRank: index < BEST_COUNT ? index + 1 : null,
    createdAt: "",
  };
}

/** (임시) 백엔드에 쇼핑몰별 조건이 없어 공개 목록을 읽은 뒤 shopUuid 로 거른다 (최대 500개) */
export const shopProductApi: ShopProductPort = {
  async getProducts(shopUuid) {
    const mine: PublicProduct[] = [];
    for (let page = 0; page < PAGE_MAX; page += 1) {
      const response = await getPublicProducts({ page, size: PAGE_SIZE });
      if (!response.data) return { ...response, data: null };
      mine.push(...response.data.content.filter((product) => product.shopUuid === shopUuid));
      if (page + 1 >= response.data.totalPages) break;
    }
    return {
      status: 200,
      code: "COMMON2000",
      message: "",
      data: mine.map(toShopProduct),
      errors: null,
    };
  },
};
