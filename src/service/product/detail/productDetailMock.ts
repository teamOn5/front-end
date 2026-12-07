import { mockOk } from "@/service/mockOk";
import { fallbackProductDetail } from "@/service/product/manage/productManageData";
import { findStoredProduct } from "@/service/product/manage/productManageMock";
import type { ProductDetail } from "@/service/product/manage/productManagePort";
import { mockMyShops } from "@/service/shop/shopData";

import type { ProductDetailPort, StoreProductDetail } from "./productDetailPort";

function shopNameOf(shopUuid: string) {
  return mockMyShops.find((shop) => shop.shopUuid === shopUuid)?.name ?? "MONO ARCHIVE";
}

function toStore(shopUuid: string, product: ProductDetail): StoreProductDetail {
  return {
    productId: product.productId,
    productCode: product.productCode,
    shopUuid,
    shopName: shopNameOf(shopUuid),
    seasonLabel: "SEASON 2025 HIGH ARCHIVE",
    productName: product.productName,
    englishName: product.englishName,
    category: product.category,
    subCategory: product.subCategory,
    saleStatus: product.saleStatus,
    price: product.price,
    salePrice: product.salePrice,
    summary: product.summary,
    images: [product.thumbnail, ...product.detailImages].map((image) => ({
      url: image.url,
      caption: image.caption,
    })),
    detailHtml: product.detailHtml,
    options: product.options.map((option) => ({
      optionId: option.optionId,
      color: option.color,
      size: option.size,
      extraPrice: option.extraPrice,
      stock: option.stock,
      enabled: option.enabled,
    })),
    maxPerOrder: product.maxPerOrder,
    lowStockThreshold: product.safetyStock,
    material: product.material,
    materialNote: product.materialNote,
    origin: product.origin,
    originNote: product.originNote,
    care: product.care,
    careNote: product.careNote,
    coupon: {
      couponId: "coupon-first-5000",
      title: "스토어 첫 구매 ₩5,000 할인 쿠폰",
      description: "주문서 작성 시 즉시 적용 가능",
    },
    liveHighlight: {
      text: `현재 '${shopNameOf(shopUuid)} 런칭 라이브'에서 호스트가 직접 착장 중인 아이템입니다.`,
      href: "/search?tab=lives&q=" + encodeURIComponent(shopNameOf(shopUuid)),
    },
    shippingNote: "서울 아카이브 센터 당일 출고 가능 수량 보유",
  };
}

/**
 * 가짜 상세: 판매자 가짜 저장소(상품 관리)에서 찾아 판매자가 고친 내용을 그대로 보여 준다.
 * 홈·검색 가짜 상품처럼 저장소에 없는 ID 는 디자인 상품(아키텍처 울 싱글 블레이저)으로 보여 준다.
 */
export const productDetailMock: ProductDetailPort = {
  async getProduct(productId) {
    const stored = findStoredProduct(productId);
    const shopUuid = stored?.shopUuid ?? "mono-archive";
    const product = stored?.product ?? fallbackProductDetail(productId);
    if (product.saleStatus === "HIDDEN") {
      return {
        status: 404,
        code: "PRODUCT4040",
        message: "판매가 끝났거나 비공개된 상품이에요.",
        data: null,
        errors: null,
      };
    }
    return mockOk(toStore(shopUuid, product));
  },
};
