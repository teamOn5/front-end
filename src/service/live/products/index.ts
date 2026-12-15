import { apiMode } from "@/lib/apiMode";
import { productManageApi } from "@/service/product/manage/productManageApi";
import { productManageMock } from "@/service/product/manage/productManageMock";
import type { SellerProduct } from "@/service/product/manage/productManagePort";

const SIZE = 100;

/**
 * 라이브 생성·수정 화면에서 고를 상품: 이 쇼핑몰의 판매 중(ON_SALE) 상품만.
 * live-service 는 회원 화면용 데이터를 만들 때 다른 쇼핑몰 상품 · 판매 중이 아닌 상품을 말없이 빼서,
 * 그런 상품을 고르면 판매자 화면에는 보여도 회원 화면에는 상품이 하나도 안 나온다.
 * 진짜 모드에서는 가짜 상품도 쓰지 않는다: 가짜 ID 는 live-service 가 읽지 못해 생성이 실패한다.
 */
export async function liveSellableProducts(request: {
  shopUuid: string;
  accessToken: string | null;
}): Promise<SellerProduct[]> {
  const query = { category: "ALL" as const, keyword: "", page: 0, size: SIZE };
  const response =
    apiMode() === "api"
      ? await productManageApi.getProducts(request, query)
      : await productManageMock.getProducts(request, query);
  return (response.data?.content ?? []).filter((item) => item.saleStatus === "ON_SALE");
}
