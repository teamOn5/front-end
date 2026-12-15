import type { ClientRequest } from "@/lib/fetchClients";
import { gatewayClient } from "@/service/gatewayClient";

/** product-service PublicProductController.ProductResponse */
export type PublicProduct = {
  productUuid: string;
  shopUuid: string;
  categoryUuid: string | null;
  productName: string;
  regularPrice: number;
  salePrice: number | null;
  saleStatus: string;
  contents: {
    representativeImage: { imageUrl: string | null } | null;
    [key: string]: unknown;
  } | null;
};

/** product-service ProductPageResponse (공통 응답으로 감싸지 않는다) */
export type PublicProductPage = {
  content: PublicProduct[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type PublicProductQuery = {
  page: number;
  size: number;
  keyword?: string;
  categoryUuid?: string | null;
};

/**
 * product-service 조회. (임시) 팀 게이트웨이에서 요청이 번갈아 503 · 시간 초과가 나서 한 번만 다시 부른다.
 */
export async function getProductService<T>(path: string, options?: ClientRequest) {
  const request = { timeout: 5000, ...options };
  const first = await gatewayClient.get<T>(path, request);
  return first.status === 0 || first.status === 503 ? gatewayClient.get<T>(path, request) : first;
}

/** GET /api/v1/products (로그인 없이 볼 수 있다). 백엔드에 인기순이 없어 항상 최신순 */
export function getPublicProducts({ page, size, keyword, categoryUuid }: PublicProductQuery) {
  return getProductService<PublicProductPage>("/api/v1/products", {
    params: { page, size, keyword, categoryUuid, sort: "NEWEST" },
  });
}

export function toProductCard(product: PublicProduct) {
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
