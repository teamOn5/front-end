"use server";

import { mediaResult } from "@/lib/media/mediaErrors";
import type {
  ActionResult,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "@/lib/media/mediaTypes";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import {
  toProductCreateBody,
  validateProductDraft,
  type ProductDraft,
} from "@/lib/seller/productRules";
import { productManageService } from "@/service/product/manage";
import type {
  ProductList,
  ProductListQuery,
  ProductSummary,
  SellerProduct,
} from "@/service/product/manage/productManagePort";
import { productMediaService } from "@/service/product/media";
import {
  PRODUCT_MEDIA_PURPOSES,
  type ProductMediaPurpose,
} from "@/service/product/media/productMediaPort";

/** 상품 목록 (탭·검색·쪽 바꿀 때) */
export async function loadProductsAction(
  shopUuid: string,
  query: ProductListQuery
): Promise<ActionResult<ProductList>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const size = Math.min(Math.max(query.size, 1), 100);
  const response = await productManageService().getProducts(
    { shopUuid, accessToken: member.accessToken },
    { ...query, page: Math.max(query.page, 0), size }
  );
  if (!response.data)
    return { ok: false, message: response.message || "상품 목록을 불러오지 못했어요." };
  return { ok: true, data: response.data };
}

/** 신규 상품 등록 → 등록된 상품 + 최신 요약 */
export async function createProductAction(
  shopUuid: string,
  draft: ProductDraft
): Promise<ActionResult<{ product: SellerProduct; summary: ProductSummary | null }>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  // 화면 검사를 건너뛴 요청 대비 서버에서 한 번 더 확인
  const errors = Object.values(validateProductDraft(draft));
  if (errors.length > 0) return { ok: false, message: errors[0] ?? "입력값을 확인해 주세요." };

  const request = { shopUuid, accessToken: member.accessToken };
  const service = productManageService();
  const created = await service.createProduct(request, toProductCreateBody(draft));
  if (!created.data) return { ok: false, message: created.message || "상품을 등록하지 못했어요." };
  const summary = await service.getSummary(request);
  return { ok: true, data: { product: created.data, summary: summary.data } };
}

/** 재고 발주 (+N개) → 최신 요약 (품절 임박 목록 포함) */
export async function requestRestockAction(
  shopUuid: string,
  productId: string,
  quantity: number
): Promise<ActionResult<ProductSummary>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 10_000) {
    return { ok: false, message: "발주 수량을 확인해 주세요." };
  }
  const response = await productManageService().requestRestock(
    { shopUuid, accessToken: member.accessToken },
    productId,
    quantity
  );
  if (!response.data)
    return { ok: false, message: response.message || "발주를 요청하지 못했어요." };
  return { ok: true, data: response.data };
}

/** 상품 이미지 업로드 주소 받기 (공통 미디어 업로드 1단계) */
export async function requestProductMediaUploadAction(
  shopUuid: string,
  request: MediaUploadRequest
): Promise<ActionResult<MediaUploadTicket>> {
  if (!PRODUCT_MEDIA_PURPOSES.includes(request.purpose as ProductMediaPurpose)) {
    return { ok: false, message: "알 수 없는 파일 용도예요." };
  }
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await productMediaService().requestUploadUrl(request, member.accessToken);
  return mediaResult(response, "업로드 주소를 받지 못했어요.");
}

/** 상품 이미지 업로드 완료 알리기 → mediaId (공통 미디어 업로드 3단계) */
export async function completeProductMediaUploadAction(
  shopUuid: string,
  uploadId: string
): Promise<ActionResult<UploadedMedia>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await productMediaService().completeUpload(uploadId, member.accessToken);
  return mediaResult(response, "업로드를 마무리하지 못했어요.");
}
