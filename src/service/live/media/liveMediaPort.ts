import type { MediaUploadRequest, MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * live-service 미디어 용도 (MediaPurpose.java). 지금은 라이브 썸네일 하나뿐이다.
 * (임시) 호스트 프로필 사진 용도가 아직 없어 LIVE_THUMBNAIL 로 같이 올린다.
 */
export type LiveMediaPurpose = "LIVE_THUMBNAIL";

export const LIVE_MEDIA_PURPOSES: LiveMediaPurpose[] = ["LIVE_THUMBNAIL"];

/**
 * live-service 공통 미디어 업로드 (완료된 API)
 * - POST /api/v1/media/upload-url
 * - POST /api/v1/media/{uploadId}/complete
 * image/* 만, 10MB 까지, 업로드 주소는 5분 동안 유효.
 */
export interface LiveMediaPort {
  requestUploadUrl(
    request: MediaUploadRequest,
    accessToken: string | null
  ): Promise<ApiResponse<MediaUploadTicket>>;
  completeUpload(uploadId: string, accessToken: string | null): Promise<ApiResponse<UploadedMedia>>;
}
