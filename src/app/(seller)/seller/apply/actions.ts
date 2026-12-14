"use server";

import { apiMode } from "@/lib/apiMode";
import { canUseStudio } from "@/lib/auth/authRules";
import { mediaResult } from "@/lib/media/mediaErrors";
import type {
  ActionResult,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "@/lib/media/mediaTypes";
import { readSession } from "@/lib/session";
import {
  EMAIL_PATTERN,
  isValidBusinessNumber,
  PHONE_PATTERN,
  SHOP_APPLY_LIMITS,
  shopUrlProblem,
} from "@/lib/seller/shopApplyRules";
import { API_FALLBACK } from "@/lib/apiFallback";
import { addApplication } from "@/service/admin/review/applicationStore";
import { shopApplyService } from "@/service/shop/apply";
import type {
  InvitationAcceptResult,
  ShopApplyRequest,
  ShopApplyResult,
} from "@/service/shop/apply/shopApplyPort";
import { shopMediaService } from "@/service/shop/media";
import type { ShopMediaPurpose } from "@/service/shop/media/shopMediaPort";
import type { ApiResponse } from "@/types/response/apiResponse";

const SHOP_MEDIA_PURPOSES: ShopMediaPurpose[] = [
  "SHOP_LOGO",
  "SHOP_BANNER",
  "BUSINESS_LICENSE",
  "ECOMMERCE_LICENSE",
  "SHOP_NOTICE_BANNER",
];

/** 로그인 토큰. 진짜 모드인데 로그인 안 했으면 null + 안내 */
async function token(): Promise<
  { ok: true; value: string | null } | { ok: false; message: string }
> {
  const session = await readSession();
  const value = session?.accessToken ?? null;
  if (apiMode() === "api" && !value) return { ok: false, message: "로그인이 필요해요." };
  if (session && !canUseStudio(session.role)) {
    return { ok: false, message: "판매자 회원만 할 수 있어요." };
  }
  return { ok: true, value };
}

function toResult<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.data === null || response.status >= 400) {
    return { ok: false, message: response.message || fallback };
  }
  return { ok: true, data: response.data };
}

/** SHOP-03 쇼핑몰 URL 중복 확인 */
export async function checkShopUrlAction(shopUrl: string): Promise<ActionResult<boolean>> {
  const problem = shopUrlProblem(shopUrl);
  if (problem) return { ok: false, message: problem };
  const auth = await token();
  if (!auth.ok) return auth;
  const response = await shopApplyService().checkUrlAvailability(shopUrl, auth.value);
  const result = toResult(response, "URL 확인에 실패했어요.");
  return result.ok ? { ok: true, data: result.data.available } : result;
}

/** SHOP-05 직원 초대코드로 쇼핑몰 참여 */
export async function acceptInvitationAction(
  invitationCode: string
): Promise<ActionResult<InvitationAcceptResult>> {
  const code = invitationCode.trim().toUpperCase();
  if (!code) return { ok: false, message: "초대코드를 입력해 주세요." };
  const auth = await token();
  if (!auth.ok) return auth;
  const response = await shopApplyService().acceptInvitation(code, auth.value);
  return toResult(response, "초대코드 확인에 실패했어요.");
}

/** SHOP-04 파일 업로드 주소 받기 */
export async function requestShopMediaUploadAction(
  request: MediaUploadRequest
): Promise<ActionResult<MediaUploadTicket>> {
  if (!SHOP_MEDIA_PURPOSES.includes(request.purpose as ShopMediaPurpose)) {
    return { ok: false, message: "알 수 없는 파일 용도예요." };
  }
  const auth = await token();
  if (!auth.ok) return auth;
  const response = await shopMediaService().requestUploadUrl(request, auth.value);
  return mediaResult(response, "업로드 주소를 받지 못했어요.");
}

/** SHOP-04 업로드 완료 알리기 → mediaId */
export async function completeShopMediaUploadAction(
  uploadId: string
): Promise<ActionResult<UploadedMedia>> {
  const auth = await token();
  if (!auth.ok) return auth;
  const response = await shopMediaService().completeUpload(uploadId, auth.value);
  return mediaResult(response, "업로드를 마무리하지 못했어요.");
}

/** 서버에서 한 번 더 확인 (화면 검사를 건너뛴 요청 대비). 문제가 있으면 안내 문구 */
function requestProblem(request: ShopApplyRequest): string | null {
  const required: [string, string][] = [
    [request.shopName, "쇼핑몰 이름을 입력해 주세요."],
    [request.businessName, "사업자 상호명을 입력해 주세요."],
    [request.representativeName, "대표자명을 입력해 주세요."],
    [request.businessAddress, "사업자 등록 주소를 입력해 주세요."],
  ];
  for (const [value, message] of required) {
    if (!value.trim()) return message;
  }
  const urlProblem = shopUrlProblem(request.shopUrl);
  if (urlProblem) return urlProblem;
  if (request.categoryIds.length === 0) return "취급 카테고리를 하나 이상 골라 주세요.";
  if (request.shopName.length > SHOP_APPLY_LIMITS.shopName) return "쇼핑몰 이름이 너무 길어요.";
  if (request.customerServiceEmail && !EMAIL_PATTERN.test(request.customerServiceEmail)) {
    return "고객센터 이메일 형식을 확인해 주세요.";
  }
  if (request.customerServicePhone && !PHONE_PATTERN.test(request.customerServicePhone)) {
    return "고객센터 전화번호 형식을 확인해 주세요.";
  }
  if (!isValidBusinessNumber(request.businessNumber)) return "사업자 등록 번호를 확인해 주세요.";
  if (!request.businessLicenseMediaId) return "사업자 등록증 사본을 첨부해 주세요.";
  return null;
}

/** 관리자 심사 API 가 없어 신청서를 프론트 심사함에 넣는다 */
async function handToAdmin(request: ShopApplyRequest, shopUuid: string) {
  const session = await readSession();
  const accountUuid = session?.accountUuid;
  if (!accountUuid) return;
  const categories = (await shopApplyService().getCategoryOptions()).data ?? [];
  addApplication({
    ownerAccountUuid: accountUuid,
    shopUuid,
    shopName: request.shopName,
    shopUrl: request.shopUrl,
    businessNumber: request.businessNumber,
    representative: request.representativeName,
    contact: request.customerServicePhone || "-",
    address: request.businessAddress,
    postalCode: "-",
    category:
      categories
        .filter((item) => request.categoryIds.includes(item.categoryId))
        .map((item) => item.name)
        .join(" / ") || "-",
  });
}

/** SHOP-02 새 쇼핑몰 개설 신청 */
export async function applyShopAction(
  request: ShopApplyRequest
): Promise<ActionResult<ShopApplyResult>> {
  const problem = requestProblem(request);
  if (problem) return { ok: false, message: problem };
  const auth = await token();
  if (!auth.ok) return auth;
  const response = await shopApplyService().applyShop(request, auth.value);
  if (API_FALLBACK && response.data) await handToAdmin(request, response.data.shopUuid);
  return toResult(response, "개설 신청에 실패했어요. 잠시 후 다시 시도해 주세요.");
}
