"use server";

import { mediaResult } from "@/lib/media/mediaErrors";
import type {
  ActionResult,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "@/lib/media/mediaTypes";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { getStudioContext } from "@/lib/seller/studioContext";
import { inquiryManageService } from "@/service/inquiry/manage";
import {
  INQUIRY_REPLY_LIMITS,
  type InquiryAttachment,
  type InquiryDetail,
  type InquiryList,
  type InquiryListQuery,
  type InquirySummary,
  type SellerInquiry,
} from "@/service/inquiry/manage/inquiryManagePort";
import { inquiryMediaService } from "@/service/inquiry/media";
import {
  INQUIRY_MEDIA_PURPOSES,
  type InquiryMediaPurpose,
} from "@/service/inquiry/media/inquiryMediaPort";

/** INQUIRY-06 문의 목록 (탭·유형·쪽 바꿀 때) */
export async function loadInquiriesAction(
  shopUuid: string,
  query: InquiryListQuery
): Promise<ActionResult<InquiryList>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await inquiryManageService().getInquiries(
    { shopUuid, accessToken: member.accessToken },
    { ...query, page: Math.max(query.page, 0), size: Math.min(Math.max(query.size, 1), 100) }
  );
  if (!response.data)
    return { ok: false, message: response.message || "문의 목록을 불러오지 못했어요." };
  return { ok: true, data: response.data };
}

/** 문의 상세 (고객·상품·내부 메모) */
export async function getInquiryAction(
  shopUuid: string,
  inquiryId: string
): Promise<ActionResult<InquiryDetail>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await inquiryManageService().getInquiry(
    { shopUuid, accessToken: member.accessToken },
    inquiryId
  );
  if (!response.data)
    return { ok: false, message: response.message || "문의를 불러오지 못했어요." };
  return { ok: true, data: response.data };
}

type ReplyInput = {
  content: string;
  attachments: InquiryAttachment[];
  notifyCustomer: boolean;
};

/** INQUIRY-07 답변 등록 → 답변이 붙은 상세 + 최신 요약 */
export async function replyInquiryAction(
  shopUuid: string,
  inquiryId: string,
  input: ReplyInput
): Promise<ActionResult<{ detail: InquiryDetail; summary: InquirySummary | null }>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const content = input.content.trim();
  if (!content) return { ok: false, message: "답변 내용을 입력해 주세요." };
  if (content.length > INQUIRY_REPLY_LIMITS.contentMax) {
    return {
      ok: false,
      message: `답변은 ${INQUIRY_REPLY_LIMITS.contentMax}자 이하로 입력해 주세요.`,
    };
  }
  if (input.attachments.length > INQUIRY_REPLY_LIMITS.attachmentMax) {
    return {
      ok: false,
      message: `사진은 ${INQUIRY_REPLY_LIMITS.attachmentMax}장까지 첨부할 수 있어요.`,
    };
  }

  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: member.accessToken };
  const service = inquiryManageService();
  const response = await service.reply(request, inquiryId, {
    content,
    attachmentMediaIds: input.attachments.map((item) => item.mediaId),
    notifyCustomer: input.notifyCustomer,
    answeredBy: context.sellerName,
    attachments: input.attachments,
  });
  if (!response.data)
    return { ok: false, message: response.message || "답변을 등록하지 못했어요." };
  const summary = await service.getSummary(request);
  return { ok: true, data: { detail: response.data, summary: summary.data } };
}

/** 문의 내역 엑셀 다운로드용 (최근 100건) */
export async function exportInquiriesAction(
  shopUuid: string
): Promise<ActionResult<SellerInquiry[]>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await inquiryManageService().getInquiries(
    { shopUuid, accessToken: member.accessToken },
    { status: "ALL", type: "ALL", page: 0, size: 100 }
  );
  if (!response.data)
    return { ok: false, message: response.message || "문의 내역을 불러오지 못했어요." };
  return { ok: true, data: response.data.content };
}

/** 답변 사진 업로드 주소 받기 (공통 미디어 업로드 1단계) */
export async function requestInquiryMediaUploadAction(
  shopUuid: string,
  request: MediaUploadRequest
): Promise<ActionResult<MediaUploadTicket>> {
  if (!INQUIRY_MEDIA_PURPOSES.includes(request.purpose as InquiryMediaPurpose)) {
    return { ok: false, message: "알 수 없는 파일 용도예요." };
  }
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await inquiryMediaService().requestUploadUrl(request, member.accessToken);
  return mediaResult(response, "업로드 주소를 받지 못했어요.");
}

/** 답변 사진 업로드 완료 알리기 → mediaId (공통 미디어 업로드 3단계) */
export async function completeInquiryMediaUploadAction(
  shopUuid: string,
  uploadId: string
): Promise<ActionResult<UploadedMedia>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await inquiryMediaService().completeUpload(uploadId, member.accessToken);
  return mediaResult(response, "업로드를 마무리하지 못했어요.");
}
