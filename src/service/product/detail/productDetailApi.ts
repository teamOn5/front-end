import { readSession } from "@/lib/session";
import type { ProductSaleStatus } from "@/service/product/manage/productManagePort";
import { getProductService } from "@/service/product/publicProducts";
import { storefrontService } from "@/service/shop/storefront";

import {
  GUEST_PRODUCT_FAILED,
  GUEST_PRODUCT_MISSING,
  PRODUCT_DETAIL_IMAGE_MAX,
  type ProductDetailPort,
  type StoreProductDetail,
  type StoreProductOption,
} from "./productDetailPort";
import { findPublicProduct } from "./guestProduct";

/** product-service ProductContents.Image */
type ProductImage = {
  imageUuid: string | null;
  imageUrl: string;
  contentType: string;
  sizeBytes: number;
};

/** product-service ProductContents.Option */
type ProductOptionBody = {
  combinationUuid: string;
  values: { name: string; value: string }[];
  additionalPrice: number;
  stockQuantity: number;
};

/** product-service PublicProductController.ProductDetailResponse (공통 ApiResponse 로 감싸지 않음) */
type ProductDetailResponse = {
  product: {
    productUuid: string;
    shopUuid: string;
    categoryUuid: string | null;
    productName: string;
    regularPrice: number;
    salePrice: number | null;
    /** ON_SALE · SALE_ENDED · SCHEDULED */
    saleStatus: string;
    contents: {
      representativeImage: ProductImage | null;
      images: ProductImage[];
      detailImages: ProductImage[];
      options: ProductOptionBody[];
    } | null;
  };
  productDescription: string | null;
  detailContent: string | null;
};

/** 백엔드 판매 상태 → 화면 상태 (판매종료는 구매 버튼을 막는 품절로 보여 준다) */
function saleStatusOf(status: string): ProductSaleStatus {
  if (status === "SALE_ENDED") return "SOLD_OUT";
  if (status === "SCHEDULED") return "PRE_ORDER";
  return "ON_SALE";
}

/** 옵션 값 이름으로 색상 · 사이즈를 고른다 (이름이 다르면 1번째 · 2번째 값) */
function pickValue(values: ProductOptionBody["values"], names: string[], index: number) {
  const named = values.find((item) => names.some((name) => item.name.toLowerCase().includes(name)));
  return (named ?? values[index])?.value ?? "";
}

function toOption(option: ProductOptionBody): StoreProductOption {
  return {
    optionId: option.combinationUuid,
    color: pickValue(option.values, ["색상", "컬러", "color"], 0),
    size: pickValue(option.values, ["사이즈", "크기", "size"], 1),
    extraPrice: option.additionalPrice,
    stock: option.stockQuantity,
    enabled: true,
  };
}

async function shopNameOf(shopUuid: string) {
  const shop = await storefrontService().getShop(shopUuid);
  return shop.data?.shopName ?? "";
}

/** 진짜 product-service 공개 상품 상세 */
export const productDetailApi: ProductDetailPort = {
  async getProduct(productId) {
    // 게이트웨이는 상세 조회에 로그인 토큰을 요구한다 (없으면 401 → 아래에서 공개 목록으로 대신)
    const accessToken = (await readSession())?.accessToken;
    const response = await getProductService<ProductDetailResponse>(
      `/api/v1/products/${encodeURIComponent(productId)}`,
      { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined }
    );
    let body = response.data;
    // 상품 상세는 비회원도 본다. 게이트웨이가 401 을 주면(비회원 · 만료된 토큰) 공개 목록에서 찾아 보여 준다 (설명은 없다).
    // 못 찾으면 401 그대로 두고(가짜 데이터로 바꾸지 않게) code 로 이유를 알린다 → 화면은 안내 문구 (로그인 창 X)
    const guest = response.status === 401;
    if (guest) {
      const found = await findPublicProduct(productId);
      if (found.state !== "found")
        return {
          ...response,
          code: found.state === "missing" ? GUEST_PRODUCT_MISSING : GUEST_PRODUCT_FAILED,
          data: null,
        };
      body = {
        product: found.product as ProductDetailResponse["product"],
        productDescription: null,
        detailContent: null,
      };
    }
    if (!body?.product) return { ...response, data: null };

    const { product } = body;
    const contents = product.contents;
    const data: StoreProductDetail = {
      productId: product.productUuid,
      // 백엔드에 사용자용 품번이 없다. 내부 UUID 는 화면에 보이지 않게 비워 둔다
      productCode: "",
      shopUuid: product.shopUuid,
      shopName: await shopNameOf(product.shopUuid),
      seasonLabel: "",
      productName: product.productName,
      englishName: "",
      category: null,
      subCategory: "",
      saleStatus: saleStatusOf(product.saleStatus),
      price: product.regularPrice,
      salePrice: product.salePrice,
      summary: body.productDescription ?? "",
      mainImageUrl: contents?.representativeImage?.imageUrl ?? null,
      detailImageUrls: (contents?.detailImages ?? [])
        .map((image) => image.imageUrl)
        .filter(Boolean)
        .slice(0, PRODUCT_DETAIL_IMAGE_MAX),
      detailHtml: body.detailContent ?? "",
      options: (contents?.options ?? []).map(toOption),
      // 백엔드에 1회 최대 구매 수 · 품절 임박 기준이 없어 화면 기본값을 쓴다
      maxPerOrder: 99,
      lowStockThreshold: 5,
      coupon: null,
      liveHighlight: null,
      shippingNote: "",
    };
    return guest ? { ...response, status: 200, message: "", data } : { ...response, data };
  },
};
