"use server";

import { mediaResult } from "@/lib/media/mediaErrors";
import type {
  ActionResult,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "@/lib/media/mediaTypes";
import {
  contentMediaIdsOf,
  PRODUCT_HTML_MAX,
  sanitizeProductHtml,
} from "@/lib/product/productHtml";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import {
  PRODUCT_LIMITS,
  toProductSaveBody,
  validateProductDraft,
  type ProductDraft,
} from "@/lib/seller/productRules";
import { productManageService } from "@/service/product/manage";
import {
  PRODUCT_SALE_STATUS_LABEL,
  type ProductDetail,
  type ProductList,
  type ProductListQuery,
  type ProductSaleStatus,
  type ProductSummary,
  type SellerProduct,
} from "@/service/product/manage/productManagePort";
import { productMediaService } from "@/service/product/media";
import {
  PRODUCT_MEDIA_PURPOSES,
  type ProductMediaPurpose,
} from "@/service/product/media/productMediaPort";

type Request = { shopUuid: string; accessToken: string | null };

async function member(shopUuid: string): Promise<ActionResult<Request>> {
  const result = await requireShopMember(shopUuid);
  if (!result.ok) return result;
  return { ok: true, data: { shopUuid, accessToken: result.accessToken } };
}

/** 입력 확인 + HTML 정리 → 요청 본문 */
function saveBody(draft: ProductDraft) {
  // 화면 검사를 건너뛴 요청 대비 서버에서 한 번 더 확인
  const errors = Object.values(validateProductDraft(draft));
  if (errors.length > 0)
    return { ok: false as const, message: errors[0] ?? "입력값을 확인해 주세요." };
  if (draft.detailHtml.length > PRODUCT_HTML_MAX)
    return { ok: false as const, message: "상세 설명이 너무 길어요. 내용을 줄여 주세요." };
  const detailHtml = sanitizeProductHtml(draft.detailHtml);
  return {
    ok: true as const,
    body: toProductSaveBody(draft, { detailHtml, contentMediaIds: contentMediaIdsOf(detailHtml) }),
  };
}

function isIdList(ids: unknown): ids is string[] {
  return (
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= 200 &&
    ids.every((id) => typeof id === "string" && id.length <= 80)
  );
}

/** 상품 목록 + 최신 요약 (탭·검색·쪽 바꿀 때, 일괄 처리 뒤) */
export async function loadProductsAction(
  shopUuid: string,
  query: ProductListQuery
): Promise<ActionResult<{ list: ProductList; summary: ProductSummary | null }>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  const size = Math.min(Math.max(query.size, 1), 100);
  const service = productManageService();
  const list = await service.getProducts(request.data, {
    ...query,
    keyword: query.keyword.slice(0, 50),
    page: Math.max(query.page, 0),
    size,
  });
  if (!list.data) return { ok: false, message: list.message || "상품 목록을 불러오지 못했어요." };
  const summary = await service.getSummary(request.data);
  return { ok: true, data: { list: list.data, summary: summary.data } };
}

/** 신규 상품 등록 */
export async function createProductAction(
  shopUuid: string,
  draft: ProductDraft
): Promise<ActionResult<ProductDetail>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  const checked = saveBody(draft);
  if (!checked.ok) return checked;
  const created = await productManageService().createProduct(request.data, checked.body);
  if (!created.data) return { ok: false, message: created.message || "상품을 등록하지 못했어요." };
  return { ok: true, data: created.data };
}

/** 상품 정보 수정 (수정 화면 "수정 내용 저장하기") */
export async function updateProductAction(
  shopUuid: string,
  productId: string,
  draft: ProductDraft
): Promise<ActionResult<ProductDetail>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  const checked = saveBody(draft);
  if (!checked.ok) return checked;
  const updated = await productManageService().updateProduct(request.data, productId, checked.body);
  if (!updated.data) return { ok: false, message: updated.message || "상품을 저장하지 못했어요." };
  return { ok: true, data: updated.data };
}

/** 상품 상세 다시 불러오기 (수정 화면 "동기화 리프레시") */
export async function getProductAction(
  shopUuid: string,
  productId: string
): Promise<ActionResult<ProductDetail>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  const response = await productManageService().getProduct(request.data, productId);
  if (!response.data)
    return { ok: false, message: response.message || "상품을 불러오지 못했어요." };
  return { ok: true, data: response.data };
}

/** 상품 영구 삭제 */
export async function deleteProductAction(
  shopUuid: string,
  productId: string
): Promise<ActionResult<null>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  const response = await productManageService().deleteProduct(request.data, productId);
  if (response.status < 200 || response.status >= 300)
    return { ok: false, message: response.message || "상품을 삭제하지 못했어요." };
  return { ok: true, data: null };
}

/** 옵션 하나 재고 바로 수정 */
export async function updateOptionStockAction(
  shopUuid: string,
  productId: string,
  optionId: string,
  stock: number
): Promise<ActionResult<ProductDetail>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  if (!Number.isInteger(stock) || stock < 0 || stock > PRODUCT_LIMITS.stockMax)
    return { ok: false, message: "재고는 0 이상 숫자로 입력해 주세요." };
  const response = await productManageService().updateOptionStock(
    request.data,
    productId,
    optionId,
    stock
  );
  if (!response.data) return { ok: false, message: response.message || "재고를 바꾸지 못했어요." };
  return { ok: true, data: response.data };
}

/** 입고 (+N개) — 목록의 간편 입고·긴급 입고·입고 등록 */
export async function stockInAction(
  shopUuid: string,
  productId: string,
  quantity: number
): Promise<ActionResult<SellerProduct>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 10_000)
    return { ok: false, message: "입고 수량을 확인해 주세요." };
  const response = await productManageService().stockIn(request.data, productId, quantity);
  if (!response.data) return { ok: false, message: response.message || "입고하지 못했어요." };
  return { ok: true, data: response.data };
}

/** 선택 일괄 판매 상태 변경 (판매중지 = 비노출) */
export async function bulkSaleStatusAction(
  shopUuid: string,
  productIds: string[],
  saleStatus: ProductSaleStatus
): Promise<ActionResult<null>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  if (!isIdList(productIds)) return { ok: false, message: "상품을 먼저 골라 주세요." };
  if (!(saleStatus in PRODUCT_SALE_STATUS_LABEL))
    return { ok: false, message: "판매 상태를 확인해 주세요." };
  const response = await productManageService().updateSaleStatus(
    request.data,
    productIds,
    saleStatus
  );
  if (response.status < 200 || response.status >= 300)
    return { ok: false, message: response.message || "판매 상태를 바꾸지 못했어요." };
  return { ok: true, data: null };
}

/** 안전재고 일괄 설정 */
export async function bulkSafetyStockAction(
  shopUuid: string,
  productIds: string[],
  safetyStock: number
): Promise<ActionResult<null>> {
  const request = await member(shopUuid);
  if (!request.ok) return request;
  if (!isIdList(productIds)) return { ok: false, message: "상품을 먼저 골라 주세요." };
  if (!Number.isInteger(safetyStock) || safetyStock < 0 || safetyStock > PRODUCT_LIMITS.stockMax)
    return { ok: false, message: "안전재고는 0 이상 숫자로 입력해 주세요." };
  const response = await productManageService().updateSafetyStock(
    request.data,
    productIds,
    safetyStock
  );
  if (response.status < 200 || response.status >= 300)
    return { ok: false, message: response.message || "안전재고를 바꾸지 못했어요." };
  return { ok: true, data: null };
}

/** 상품 이미지 업로드 주소 받기 (공통 미디어 업로드 1단계) */
export async function requestProductMediaUploadAction(
  shopUuid: string,
  request: MediaUploadRequest
): Promise<ActionResult<MediaUploadTicket>> {
  if (!PRODUCT_MEDIA_PURPOSES.includes(request.purpose as ProductMediaPurpose)) {
    return { ok: false, message: "알 수 없는 파일 용도예요." };
  }
  const result = await requireShopMember(shopUuid);
  if (!result.ok) return result;
  const response = await productMediaService().requestUploadUrl(request, result.accessToken);
  return mediaResult(response, "업로드 주소를 받지 못했어요.");
}

/** 상품 이미지 업로드 완료 알리기 → mediaId (공통 미디어 업로드 3단계) */
export async function completeProductMediaUploadAction(
  shopUuid: string,
  uploadId: string
): Promise<ActionResult<UploadedMedia>> {
  const result = await requireShopMember(shopUuid);
  if (!result.ok) return result;
  const response = await productMediaService().completeUpload(uploadId, result.accessToken);
  return mediaResult(response, "업로드를 마무리하지 못했어요.");
}
