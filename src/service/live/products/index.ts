import { apiMode } from "@/lib/apiMode";
import { gatewayClient } from "@/service/gatewayClient";
import { productManageService } from "@/service/product/manage";
import type { ProductSaleStatus, SellerProduct } from "@/service/product/manage/productManagePort";

/** product-service ProductCatalog.Page (공통 ApiResponse 로 감싸지 않는다) */
type SellerProductPage = {
  content: {
    productUuid: string;
    productName: string;
    regularPrice: number;
    salePrice: number | null;
    saleStatus: string;
    contents: {
      representativeImage: { imageUrl: string | null } | null;
      options: {
        combinationUuid: string;
        values: { name: string; value: string }[];
        additionalPrice: number;
        stockQuantity: number;
      }[];
    } | null;
  }[];
};

function saleStatusOf(status: string): ProductSaleStatus {
  if (status === "ON_SALE") return "ON_SALE";
  if (status === "SALE_ENDED") return "SOLD_OUT";
  if (status === "SCHEDULED") return "PRE_ORDER";
  return "HIDDEN";
}

function toProduct(item: SellerProductPage["content"][number]): SellerProduct {
  return {
    productId: item.productUuid,
    productName: item.productName,
    // 백엔드에 품번·화면 카테고리가 없다. 카테고리를 비우면 "전체"에서만 보인다
    sku: "",
    category: "" as SellerProduct["category"],
    thumbnailUrl: item.contents?.representativeImage?.imageUrl ?? null,
    price: item.regularPrice,
    salePrice: item.salePrice,
    saleStatus: saleStatusOf(item.saleStatus),
    options: (item.contents?.options ?? []).map((option) => ({
      optionId: option.combinationUuid,
      color: option.values[0]?.value ?? "",
      size: option.values
        .slice(1)
        .map((value) => value.value)
        .join(" / "),
      extraPrice: option.additionalPrice,
      stock: option.stockQuantity,
      safetyStock: 0,
      enabled: true,
      sku: "",
    })),
    badge: null,
    safetyStock: 0,
    restockDate: null,
    createdAt: "",
  };
}

/**
 * 라이브 생성·수정 화면에서 고를 상품.
 * 라이브는 진짜 상품·옵션 UUID 를 보내야 해서, 진짜 모드는 product-service 판매자 목록을 읽는다.
 * (상품 관리 화면은 아직 연동 전이라 productManageService 를 그대로 둔다)
 */
export async function liveSellableProducts(request: {
  shopUuid: string;
  accessToken: string | null;
}): Promise<SellerProduct[]> {
  if (apiMode() !== "api") {
    const mock = await productManageService().getProducts(request, {
      category: "ALL",
      keyword: "",
      page: 0,
      size: 100,
    });
    return mock.data?.content ?? [];
  }
  const response = await gatewayClient.get<SellerProductPage>(
    `/api/v1/seller/shops/${encodeURIComponent(request.shopUuid)}/products`,
    {
      params: { page: 0, size: 100 },
      headers: request.accessToken ? { Authorization: `Bearer ${request.accessToken}` } : undefined,
      timeout: 8000,
    }
  );
  return (response.data?.content ?? []).map(toProduct);
}
