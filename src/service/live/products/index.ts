import { apiMode } from "@/lib/apiMode";
import { productManageApi, toProduct } from "@/service/product/manage/productManageApi";
import { productManageMock } from "@/service/product/manage/productManageMock";
import type { SellerProduct } from "@/service/product/manage/productManagePort";
import { getPublicProducts } from "@/service/product/publicProducts";

const SIZE = 100;
/** 내 상품이 아니라는 표시 (고르기 목록의 품번 자리에 보인다) */
const BORROWED_LABEL = "임시 · 다른 쇼핑몰 상품";

/**
 * 라이브 생성·수정 화면에서 고를 상품.
 * 진짜 모드에서는 가짜 상품을 쓰지 않는다: 가짜 ID 는 live-service 가 읽지 못해 생성이 실패한다.
 * (임시) 내 상품을 불러올 수 없거나 하나도 없으면, 방송 테스트를 할 수 있게 공개된 진짜 상품을 보여 준다.
 * 판매자 상품 API 가 정상이고 상품을 등록하면 내 상품만 보인다.
 */
export async function liveSellableProducts(request: {
  shopUuid: string;
  accessToken: string | null;
}): Promise<SellerProduct[]> {
  const query = { category: "ALL" as const, keyword: "", page: 0, size: SIZE };
  if (apiMode() !== "api") {
    const mock = await productManageMock.getProducts(request, query);
    return mock.data?.content ?? [];
  }
  const mine = (await productManageApi.getProducts(request, query)).data?.content ?? [];
  if (mine.length > 0) return mine;
  const shared = await getPublicProducts({ page: 0, size: SIZE });
  return (shared.data?.content ?? []).map((item) => ({
    ...toProduct(item as Parameters<typeof toProduct>[0]),
    sku: BORROWED_LABEL,
  }));
}
