import { productManageService } from "@/service/product/manage";
import type { SellerProduct } from "@/service/product/manage/productManagePort";

/**
 * 라이브 생성·수정 화면에서 고를 상품.
 * 진짜 모드는 product-service 판매자 목록이라 진짜 상품·옵션 UUID 가 온다.
 */
export async function liveSellableProducts(request: {
  shopUuid: string;
  accessToken: string | null;
}): Promise<SellerProduct[]> {
  const response = await productManageService().getProducts(request, {
    category: "ALL",
    keyword: "",
    page: 0,
    size: 100,
  });
  return response.data?.content ?? [];
}
