import type { MediaUploadRequest, MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 문의 파일 용도 (답변 사진 첨부) */
export type InquiryMediaPurpose = "INQUIRY_REPLY_ATTACHMENT";

export const INQUIRY_MEDIA_PURPOSES: InquiryMediaPurpose[] = ["INQUIRY_REPLY_ATTACHMENT"];

/** utility-service /api/v1/inquiries/media/upload-url · /{uploadId}/complete — 공통 미디어 업로드 흐름 */
export interface InquiryMediaPort {
  requestUploadUrl(
    request: MediaUploadRequest,
    accessToken: string | null
  ): Promise<ApiResponse<MediaUploadTicket>>;
  completeUpload(uploadId: string, accessToken: string | null): Promise<ApiResponse<UploadedMedia>>;
}
