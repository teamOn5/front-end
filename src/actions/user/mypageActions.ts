"use server";

import { refresh } from "next/cache";

import { toggleReservationAction } from "@/actions/live/liveActions";
import type {
  ActionResult,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "@/lib/media/mediaTypes";
import { responseErrorMessage } from "@/lib/api/apiErrors";
import { nicknameProblem, passwordProblem } from "@/lib/auth/authRules";
import { readUserViewer } from "@/lib/user/userViewer";
import { myInquiryService } from "@/service/inquiry/my";
import {
  INQUIRY_ATTACHMENT_PURPOSE,
  INQUIRY_ATTACHMENT_RULE,
  type CreateMyInquiryRequest,
  type MyInquiry,
} from "@/service/inquiry/my/myInquiryPort";
import { setMockReservation } from "@/service/live/list/liveListMock";
import { addressService } from "@/service/profile/address";
import type { DeliveryAddress, DeliveryAddressInput } from "@/service/profile/address/addressPort";
import { meProfileService } from "@/service/profile/me";
import type {
  MyAccountProfile,
  NicknameAvailability,
  VerificationIssued,
} from "@/service/profile/me/meProfilePort";
import { mySubscriptionService } from "@/service/shop/mySubscription";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 마이페이지 서버 액션. 모든 액션은 첫 줄에서 로그인을 다시 확인한다 */
const LOGIN_REQUIRED = "로그인한 회원만 이용할 수 있어요.";

// 닉네임 · 비밀번호 규칙은 백엔드(user-service · auth-service)와 같은 lib/auth/authRules 를 쓴다
const NICKNAME_MESSAGE = "닉네임은 2~20자의 한글, 영문, 숫자, _ 만 사용할 수 있습니다.";
const PHONE_RULE = /^01[016789]-?\d{3,4}-?\d{4}$/;
const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 서비스 오류 코드 중 화면 문구를 다듬을 것 */
const CODE_MESSAGES: Record<string, string> = {
  AUTH4004: "현재 비밀번호가 일치하지 않아요.",
  AUTH4005: "새 비밀번호가 현재 비밀번호와 같아요. 다른 비밀번호를 입력해 주세요.",
  PROFILE4090: "이미 사용 중인 닉네임이에요.",
  PROFILE4040: "프로필 정보를 찾을 수 없어요. 잠시 후 다시 시도해 주세요.",
};

function result<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300) {
    return { ok: true, data: response.data as T };
  }
  return {
    ok: false,
    message: CODE_MESSAGES[response.code] ?? responseErrorMessage(response, fallback),
  };
}

// ───────── 개인정보 수정 ─────────

export async function checkNicknameAction(
  nickname: string
): Promise<ActionResult<NicknameAvailability>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const value = nickname.trim();
  if (nicknameProblem(value)) return { ok: false, message: NICKNAME_MESSAGE };
  return result(await meProfileService().checkNickname(viewer, value), "중복 확인에 실패했어요.");
}

export async function updateNicknameAction(
  nickname: string
): Promise<ActionResult<MyAccountProfile>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const value = nickname.trim();
  if (nicknameProblem(value)) return { ok: false, message: NICKNAME_MESSAGE };
  const saved = result(
    await meProfileService().updateMe(viewer, { nickname: value }),
    "저장하지 못했어요."
  );
  if (saved.ok) refresh();
  return saved;
}

/** 기본 이미지로 변경 (사진 지우기) */
export async function resetProfileImageAction(): Promise<ActionResult<MyAccountProfile>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const saved = result(
    await meProfileService().updateMe(viewer, { imageRef: "" }),
    "기본 이미지로 바꾸지 못했어요."
  );
  if (saved.ok) refresh();
  return saved;
}

/** 인증번호 API 가 없는 진짜 모드: PATCH /api/v1/profiles/me 로 번호를 바로 바꾼다 */
export async function updateContactAction(
  contact: string
): Promise<ActionResult<MyAccountProfile>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!PHONE_RULE.test(contact)) return { ok: false, message: "휴대폰 번호를 다시 확인해 주세요." };
  const saved = result(
    await meProfileService().updateMe(viewer, { contact }),
    "저장하지 못했어요."
  );
  if (saved.ok) refresh();
  return saved;
}

export async function requestContactCodeAction(
  contact: string
): Promise<ActionResult<VerificationIssued>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!PHONE_RULE.test(contact)) return { ok: false, message: "휴대폰 번호를 다시 확인해 주세요." };
  return result(
    await meProfileService().requestContactCode(viewer, contact),
    "인증번호를 보내지 못했어요."
  );
}

export async function verifyContactCodeAction(
  contact: string,
  code: string
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!/^\d{6}$/.test(code)) return { ok: false, message: "인증번호 6자리를 입력해 주세요." };
  const verified = result(
    await meProfileService().verifyContactCode(viewer, contact, code),
    "인증에 실패했어요."
  );
  if (verified.ok) refresh();
  return verified;
}

export async function requestEmailCodeAction(
  email: string
): Promise<ActionResult<VerificationIssued>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!EMAIL_RULE.test(email)) return { ok: false, message: "이메일 주소를 다시 확인해 주세요." };
  return result(
    await meProfileService().requestEmailCode(viewer, email),
    "인증 메일을 보내지 못했어요."
  );
}

export async function verifyEmailCodeAction(
  email: string,
  code: string
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!/^[A-Za-z0-9]{8}$/.test(code))
    return { ok: false, message: "보안 코드 8자리를 입력해 주세요." };
  const verified = result(
    await meProfileService().verifyEmailCode(viewer, email, code),
    "인증에 실패했어요."
  );
  if (verified.ok) refresh();
  return verified;
}

export async function changePasswordAction(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (!currentPassword) return { ok: false, message: "현재 비밀번호를 입력해 주세요." };
  const passwordIssue = passwordProblem(newPassword);
  if (passwordIssue) return { ok: false, message: passwordIssue };
  if (newPassword !== confirmPassword)
    return { ok: false, message: "새 비밀번호가 일치하지 않아요." };
  return result(
    await meProfileService().changePassword(viewer, currentPassword, newPassword),
    "비밀번호를 바꾸지 못했어요."
  );
}

export async function withdrawAction(): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  return result(await meProfileService().withdraw(viewer), "탈퇴 신청을 하지 못했어요.");
}

export async function clearRecentViewsAction(): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const cleared = result(
    await meProfileService().clearRecentViews(viewer),
    "시청 기록을 지우지 못했어요."
  );
  if (cleared.ok) refresh();
  return cleared;
}

// ───────── 배송지 ─────────

function checkAddress(input: DeliveryAddressInput): string | null {
  if (!input.label.trim() || input.label.trim().length > 10)
    return "배송지 이름을 10자 이내로 입력해 주세요.";
  if (!input.recipientName.trim()) return "수령인 성명을 입력해 주세요.";
  if (!PHONE_RULE.test(input.phone)) return "휴대폰 번호를 다시 확인해 주세요.";
  if (!/^\d{5}$/.test(input.zipCode) || !input.address1.trim())
    return "배송지 주소를 입력해 주세요.";
  return null;
}

export async function saveAddressAction(
  addressId: string | null,
  input: DeliveryAddressInput
): Promise<ActionResult<DeliveryAddress>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const invalid = checkAddress(input);
  if (invalid) return { ok: false, message: invalid };
  const service = addressService();
  const saved = result(
    addressId
      ? await service.updateAddress(viewer, addressId, input)
      : await service.createAddress(viewer, input),
    "배송지를 저장하지 못했어요."
  );
  if (saved.ok) refresh();
  return saved;
}

export async function deleteAddressAction(addressId: string): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const deleted = result(
    await addressService().deleteAddress(viewer, addressId),
    "배송지를 삭제하지 못했어요."
  );
  if (deleted.ok) refresh();
  return deleted;
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<ActionResult<DeliveryAddress>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const saved = result(
    await addressService().setDefault(viewer, addressId),
    "대표 배송지로 바꾸지 못했어요."
  );
  if (saved.ok) refresh();
  return saved;
}

// ───────── 구독 · 라이브 예약 ─────────

export async function unsubscribeShopAction(shopUuid: string): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await mySubscriptionService().unsubscribe(viewer, shopUuid),
    "구독을 취소하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

/** 라이브 알림 예약 / 취소 (LIVE-27 / LIVE-28). 기존 라이브 액션을 그대로 쓰고 가짜 목록에도 반영한다 */
export async function toggleLiveReservationAction(
  liveId: string,
  reserve: boolean
): Promise<ActionResult<boolean>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const response = await toggleReservationAction(liveId, reserve);
  if (!response.ok) return response;
  setMockReservation(liveId, response.data.isReserved);
  return { ok: true, data: response.data.isReserved };
}

// ───────── 1:1 문의 ─────────

export async function requestInquiryUploadAction(
  request: MediaUploadRequest
): Promise<ActionResult<MediaUploadTicket>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (request.purpose !== INQUIRY_ATTACHMENT_PURPOSE) {
    return { ok: false, message: "지원하지 않는 파일 용도예요." };
  }
  if (!INQUIRY_ATTACHMENT_RULE.accept.includes(request.contentType)) {
    return { ok: false, message: "지원하지 않는 파일 형식이에요." };
  }
  if (request.fileSize > INQUIRY_ATTACHMENT_RULE.maxMb * 1024 * 1024) {
    return {
      ok: false,
      message: `파일은 ${INQUIRY_ATTACHMENT_RULE.maxMb}MB 이하만 올릴 수 있어요.`,
    };
  }
  return result(
    await myInquiryService().requestUploadUrl(viewer, request),
    "파일을 올리지 못했어요."
  );
}

export async function completeInquiryUploadAction(
  uploadId: string
): Promise<ActionResult<UploadedMedia>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  return result(
    await myInquiryService().completeUpload(viewer, uploadId),
    "파일을 올리지 못했어요."
  );
}

export async function createInquiryAction(
  request: CreateMyInquiryRequest
): Promise<ActionResult<MyInquiry>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const title = request.title.trim();
  const content = request.content.trim();
  if (!title || title.length > 50)
    return { ok: false, message: "문의 제목을 50자 이내로 입력해 주세요." };
  if (content.length < 20 || content.length > 2000) {
    return { ok: false, message: "문의 내용을 20자 이상 2000자 이내로 입력해 주세요." };
  }
  if (request.recipient === "SHOP" && !request.shopUuid) {
    return { ok: false, message: "문의할 쇼핑몰을 선택해 주세요." };
  }
  if (request.attachmentMediaIds.length > INQUIRY_ATTACHMENT_RULE.maxCount) {
    return {
      ok: false,
      message: `첨부 파일은 ${INQUIRY_ATTACHMENT_RULE.maxCount}개까지 올릴 수 있어요.`,
    };
  }
  return result(
    await myInquiryService().createInquiry(viewer, { ...request, title, content }),
    "문의를 등록하지 못했어요."
  );
}
