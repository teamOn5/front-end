import { apiMode } from "@/lib/apiMode";
import { productManageApi } from "@/service/product/manage/productManageApi";
import { productManageMock } from "@/service/product/manage/productManageMock";
import type { SellerProduct } from "@/service/product/manage/productManagePort";

const SIZE = 100;

export type LiveSellableProducts = {
  products: SellerProduct[];
  /** 고를 상품이 없을 때 판매자에게 보여 줄 이유 (있으면 null) */
  emptyReason: string | null;
};

/**
 * 라이브 생성·수정 화면에서 고를 상품: 이 쇼핑몰의 판매 중(ON_SALE) 상품만.
 * live-service 는 회원 화면용 데이터를 만들 때 다른 쇼핑몰 상품 · 판매 중이 아닌 상품을 말없이 빼서,
 * 그런 상품을 고르면 판매자 화면에는 보여도 회원 화면에는 상품이 하나도 안 나온다.
 * 진짜 모드에서는 가짜 상품도 쓰지 않는다: 가짜 ID 는 live-service 가 읽지 못해 생성이 실패한다.
 * 비어 있으면 이유(불러오기 실패 · 판매 중 상품 없음 · 상품 없음)를 함께 돌려준다.
 */
export async function liveSellableProducts(request: {
  shopUuid: string;
  accessToken: string | null;
}): Promise<LiveSellableProducts> {
  const query = { category: "ALL" as const, keyword: "", page: 0, size: SIZE };
  const response =
    apiMode() === "api"
      ? await productManageApi.getProducts(request, query)
      : await productManageMock.getProducts(request, query);

  if (!response.data) {
    return {
      products: [],
      emptyReason: `상품 목록을 불러오지 못했어요. (${response.status || "연결 실패"}${
        response.message ? ` · ${response.message}` : ""
      }) 잠시 뒤 다시 열어 주세요.`,
    };
  }

  const all = response.data.content;
  const products = all.filter((item) => item.saleStatus === "ON_SALE");

  if (products.length > 0) {
    return { products, emptyReason: null };
  }

  return {
    products,
    emptyReason:
      all.length > 0
        ? `우리 쇼핑몰 상품 ${all.length}개가 모두 판매 중이 아니에요. 상품 및 재고 관리에서 판매 중으로 바꿔야 라이브에 연결할 수 있어요.`
        : "우리 쇼핑몰에 등록된 상품이 없어요. 라이브에는 우리 쇼핑몰의 판매 중 상품만 연결할 수 있어요.",
  };
}