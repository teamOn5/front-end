import { gatewayClient } from "@/service/gatewayClient";
import { getProductService } from "@/service/product/publicProducts";
import { unsupported } from "@/service/unsupported";
import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  ProductCategoryCounts,
  ProductDetail,
  ProductImage,
  ProductManagePort,
  ProductRequest,
  ProductSaleStatus,
  ProductSaveBody,
  SellerProduct,
} from "./productManagePort";

/** product-service ProductContents.Image */
type ImageBody = { imageUuid: string | null; imageUrl: string };

/** product-service ProductCatalog.Summary (공통 ApiResponse 로 감싸지 않는다) */
type SummaryBody = {
  productUuid: string;
  productName: string;
  regularPrice: number;
  salePrice: number | null;
  saleStatus: string;
  contents: {
    representativeImage: ImageBody | null;
    detailImages: ImageBody[] | null;
    options: {
      combinationUuid: string;
      values: { name: string; value: string }[];
      additionalPrice: number;
      stockQuantity: number;
    }[];
  } | null;
};

type PageBody = { content: SummaryBody[]; page: number; size: number; totalElements: number };

type DetailBody = {
  product: SummaryBody;
  productDescription: string | null;
  detailContent: string | null;
};

/** 한 번에 받는 최대 개수(백엔드 상한)와 최대 쪽 수 */
const PAGE_SIZE = 100;
const PAGE_MAX = 5;

const IMAGE_UNSUPPORTED = "상품 이미지 변경은 아직 지원하지 않아요. (백엔드 업로드 API 없음)";
const CREATE_UNSUPPORTED = "상품 등록은 아직 지원하지 않아요. (백엔드 이미지 업로드 API 없음)";
const OPTION_UNSUPPORTED = "저장된 옵션의 이름은 바꿀 수 없어요. 삭제하고 새로 추가해 주세요.";
const HIDDEN_UNSUPPORTED = "비노출 상태는 백엔드에 없어요. 품절(판매 종료)로 바꿔 주세요.";
const SAFETY_UNSUPPORTED = "안전재고 설정은 아직 지원하지 않아요.";

const id = (value: string) => encodeURIComponent(value);
const base = (shopUuid: string) => `/api/v1/seller/shops/${id(shopUuid)}/products`;
const one = (shopUuid: string, productId: string) => `${base(shopUuid)}/${id(productId)}`;

function auth({ accessToken }: ProductRequest) {
  return {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    timeout: 8000,
  };
}

const failed = (response: ApiResponse<unknown>) => response.status < 200 || response.status >= 300;

const done: ApiResponse<null> = {
  status: 200,
  code: "COMMON2000",
  message: "",
  data: null,
  errors: null,
};

/** 백엔드에 HIDDEN 은 없다. DRAFT 처럼 모르는 값은 비노출로 보여 준다 */
function saleStatusOf(status: string): ProductSaleStatus {
  if (status === "ON_SALE") return "ON_SALE";
  if (status === "SALE_ENDED") return "SOLD_OUT";
  if (status === "SCHEDULED") return "PRE_ORDER";
  return "HIDDEN";
}

const BACKEND_STATUS: Record<Exclude<ProductSaleStatus, "HIDDEN">, string> = {
  ON_SALE: "ON_SALE",
  SOLD_OUT: "SALE_ENDED",
  PRE_ORDER: "SCHEDULED",
};

/** `.example` 은 DB 더미데이터에만 있는 열 수 없는 주소다 */
const usableUrl = (url: string | undefined) =>
  url && !/^https?:\/\/[^/]+\.example\//.test(url) ? url : null;

export function toProduct(item: SummaryBody): SellerProduct {
  return {
    productId: item.productUuid,
    productName: item.productName,
    // 백엔드에 품번·화면 카테고리가 없다. 카테고리를 비우면 "전체"에서만 보인다
    sku: "",
    category: "" as SellerProduct["category"],
    thumbnailUrl: usableUrl(item.contents?.representativeImage?.imageUrl),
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

function toImage(image: ImageBody): ProductImage {
  return {
    mediaId: image.imageUuid ?? image.imageUrl,
    url: usableUrl(image.imageUrl),
    caption: "",
  };
}

function toDetail({ product, productDescription, detailContent }: DetailBody): ProductDetail {
  const image = product.contents?.representativeImage;
  return {
    ...toProduct(product),
    productCode: "",
    englishName: "",
    subCategory: "",
    summary: productDescription ?? "",
    maxPerOrder: 1,
    thumbnail: image ? toImage(image) : { mediaId: "", url: null, caption: "" },
    detailImages: (product.contents?.detailImages ?? []).map(toImage),
    detailHtml: detailContent ?? "",
    material: "",
    materialNote: "",
    origin: "",
    originNote: "",
    care: "",
    careNote: "",
    soldCount: 0,
    conversionRate: 0,
    updatedAt: "",
    updatedBy: "",
  };
}

/** 백엔드 판매자 목록은 검색 · 분류가 없어서 전부 읽은 뒤 화면에서 거른다 */
async function allProducts(request: ProductRequest): Promise<ApiResponse<SellerProduct[]>> {
  const products: SellerProduct[] = [];
  for (let page = 0; page < PAGE_MAX; page += 1) {
    const response = await getProductService<PageBody>(base(request.shopUuid), {
      ...auth(request),
      params: { page, size: PAGE_SIZE },
    });
    if (!response.data) return { ...response, data: null };
    products.push(...response.data.content.map(toProduct));
    if (products.length >= response.data.totalElements || response.data.content.length === 0) break;
  }
  return { ...done, data: products };
}

async function readDetail(
  request: ProductRequest,
  productId: string
): Promise<ApiResponse<DetailBody>> {
  return getProductService<DetailBody>(one(request.shopUuid, productId), auth(request));
}

async function getProduct(
  request: ProductRequest,
  productId: string
): Promise<ApiResponse<ProductDetail>> {
  const response = await readDetail(request, productId);
  return { ...response, data: response.data ? toDetail(response.data) : null };
}

/** 재고는 읽은 값(expectedQuantity)이 그대로일 때만 바뀐다 */
function changeStock(
  request: ProductRequest,
  productId: string,
  optionId: string,
  expectedQuantity: number,
  stockQuantity: number
) {
  return gatewayClient.patch<unknown>(
    `${one(request.shopUuid, productId)}/inventories/${id(optionId)}`,
    { expectedQuantity, stockQuantity },
    auth(request)
  );
}

/** 새 옵션 등록 + 처음 재고 */
async function addOption(
  request: ProductRequest,
  productId: string,
  names: string[],
  option: ProductSaveBody["options"][number]
): Promise<ApiResponse<unknown>> {
  const values = [option.color, option.size]
    .map((value, index) => ({ name: names[index] ?? (index === 0 ? "색상" : "사이즈"), value }))
    .filter((item) => item.value);
  const created = await gatewayClient.post<{ combinationUuid: string }>(
    `${one(request.shopUuid, productId)}/options`,
    { values, additionalPrice: option.extraPrice },
    auth(request)
  );
  if (failed(created) || !created.data || option.stock === 0) return created;

  const optionId = created.data.combinationUuid;
  const registered = await gatewayClient.post<unknown>(
    `${one(request.shopUuid, productId)}/inventories/${id(optionId)}`,
    { stockQuantity: option.stock },
    auth(request)
  );
  // 옵션을 만들 때 재고 0 이 이미 생겨 있으면 409 → 0 에서 바꾼다
  if (registered.status !== 409) return registered;
  return changeStock(request, productId, optionId, 0, option.stock);
}

/** 이름 · 설명 · 가격 · 판매 상태 · 옵션(추가 · 삭제 · 추가금액 · 재고)을 저장한다 */
async function updateProduct(
  request: ProductRequest,
  productId: string,
  body: ProductSaveBody
): Promise<ApiResponse<ProductDetail>> {
  const detail = await getProduct(request, productId);
  const current = detail.data;
  if (!current) return detail;

  // 일부만 저장되지 않도록, 바꾸기 전에 지원하지 않는 변경부터 확인한다
  if (
    body.thumbnailMediaId !== current.thumbnail.mediaId ||
    body.detailImageMediaIds.join() !== current.detailImages.map((image) => image.mediaId).join()
  )
    return unsupported(IMAGE_UNSUPPORTED);
  const renamed = body.options.some((option) => {
    const before = current.options.find((item) => item.optionId === option.optionId);
    return before && (before.color !== option.color || before.size !== option.size);
  });
  if (renamed) return unsupported(OPTION_UNSUPPORTED);
  if (body.saleStatus === "HIDDEN" && current.saleStatus !== "HIDDEN")
    return unsupported(HIDDEN_UNSUPPORTED);

  const updated = await gatewayClient.patch<unknown>(
    one(request.shopUuid, productId),
    {
      productName: body.productName,
      productDescription: body.summary,
      detailContent: body.detailHtml,
      regularPrice: body.price,
      salePrice: body.salePrice,
      clearSalePrice: body.salePrice === null,
      saleStatus: body.saleStatus === "HIDDEN" ? undefined : BACKEND_STATUS[body.saleStatus],
    },
    auth(request)
  );
  if (failed(updated)) return { ...updated, data: null };

  // 새 옵션을 먼저 만들고 지운다 (상품에는 옵션이 하나 이상 있어야 한다)
  const raw = await readDetail(request, productId);
  const names = raw.data?.product.contents?.options[0]?.values.map((value) => value.name) ?? [];
  for (const option of body.options) {
    const before = current.options.find((item) => item.optionId === option.optionId);
    if (!before) {
      const added = await addOption(request, productId, names, option);
      if (failed(added)) return { ...added, data: null };
      continue;
    }
    if (before.extraPrice !== option.extraPrice) {
      const priced = await gatewayClient.patch<unknown>(
        `${one(request.shopUuid, productId)}/options/${id(before.optionId)}`,
        { additionalPrice: option.extraPrice },
        auth(request)
      );
      if (failed(priced)) return { ...priced, data: null };
    }
    if (before.stock !== option.stock) {
      const stocked = await changeStock(
        request,
        productId,
        before.optionId,
        before.stock,
        option.stock
      );
      if (failed(stocked)) return { ...stocked, data: null };
    }
  }
  for (const before of current.options) {
    if (body.options.some((option) => option.optionId === before.optionId)) continue;
    const removed = await gatewayClient.delete<unknown>(
      `${one(request.shopUuid, productId)}/options/${id(before.optionId)}`,
      auth(request)
    );
    if (failed(removed)) return { ...removed, data: null };
  }
  return getProduct(request, productId);
}

/** 진짜 product-service 판매자 상품 API (SellerProduct · Option · Inventory Controller) */
export const productManageApi: ProductManagePort = {
  async getProducts(request, query) {
    const response = await allProducts(request);
    if (!response.data) return { ...response, data: null };
    const keyword = query.keyword.trim().toLowerCase();
    const matched = response.data.filter(
      (item) => !keyword || item.productName.toLowerCase().includes(keyword)
    );
    const categoryCounts: ProductCategoryCounts = {
      ALL: matched.length,
      OUTER: 0,
      TOP: 0,
      BOTTOM: 0,
      ACC: 0,
    };
    const filtered = query.category === "ALL" ? matched : [];
    const totalPages = Math.max(1, Math.ceil(filtered.length / query.size));
    const page = Math.min(Math.max(query.page, 0), totalPages - 1);
    return {
      ...response,
      data: {
        content: filtered.slice(page * query.size, (page + 1) * query.size),
        page,
        size: query.size,
        totalElements: filtered.length,
        totalPages,
        hasNext: page < totalPages - 1,
        categoryCounts,
      },
    };
  },

  async getSummary(request) {
    const response = await allProducts(request);
    if (!response.data) return { ...response, data: null };
    const products = response.data;
    const options = products.flatMap((product) => product.options);
    const soldOutOptions = options.filter((option) => option.stock === 0).length;
    return {
      ...response,
      data: {
        totalCount: products.length,
        onSaleCount: products.filter((item) => item.saleStatus === "ON_SALE").length,
        soldOutCount: products.filter((item) => item.saleStatus === "SOLD_OUT").length,
        lowStockSkuCount: soldOutOptions,
        totalStock: options.reduce((sum, option) => sum + option.stock, 0),
        availableRate: options.length
          ? Math.round(((options.length - soldOutOptions) / options.length) * 100)
          : 0,
        // 출고 · 입고 · 마감 시각은 백엔드에 없다
        todayOutbound: 0,
        todayInbound: 0,
        cutoffTime: "-",
      },
    };
  },

  async createProduct() {
    return unsupported(CREATE_UNSUPPORTED);
  },

  getProduct,

  updateProduct,

  async deleteProduct(request, productId) {
    const response = await gatewayClient.delete<unknown>(
      one(request.shopUuid, productId),
      auth(request)
    );
    return { ...response, data: null };
  },

  async updateOptionStock(request, productId, optionId, stock) {
    const detail = await getProduct(request, productId);
    const option = detail.data?.options.find((item) => item.optionId === optionId);
    if (!option) return detail.data ? unsupported("옵션을 찾을 수 없어요.") : detail;
    const response = await changeStock(request, productId, optionId, option.stock, stock);
    if (failed(response)) return { ...response, data: null };
    return getProduct(request, productId);
  },

  async stockIn(request, productId, quantity) {
    const detail = await getProduct(request, productId);
    if (!detail.data) return { ...detail, data: null };
    const option = detail.data.options[0];
    if (!option) return unsupported("입고할 옵션이 없어요.");
    const response = await changeStock(
      request,
      productId,
      option.optionId,
      option.stock,
      option.stock + quantity
    );
    if (failed(response)) return { ...response, data: null };
    return getProduct(request, productId);
  },

  async updateSaleStatus(request, productIds, saleStatus) {
    if (saleStatus === "HIDDEN") return unsupported(HIDDEN_UNSUPPORTED);
    for (const productId of productIds) {
      const response = await gatewayClient.patch<unknown>(
        one(request.shopUuid, productId),
        { saleStatus: BACKEND_STATUS[saleStatus] },
        auth(request)
      );
      if (failed(response)) return { ...response, data: null };
    }
    return done;
  },

  async updateSafetyStock() {
    return unsupported(SAFETY_UNSUPPORTED);
  },
};
