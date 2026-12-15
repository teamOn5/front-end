import {
  completeLiveMediaUploadAction,
  requestLiveMediaUploadAction,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import type { MediaUploadOptions } from "@/lib/media/useMediaUpload";
import { LIVE_IMAGE_RULE } from "@/lib/seller/sellerLiveRules";
import type { LiveMediaPurpose } from "@/service/live/media/liveMediaPort";

/**
 * 라이브 사진 업로드 설정 (공통 미디어 업로드 + live-service 서버 액션).
 * 주소 받기 → S3 PUT → 완료 → mediaId. 라이브 생성·수정 요청에는 mediaId 만 보낸다.
 * 썸네일은 LIVE_THUMBNAIL, 호스트 프로필 사진은 HOST_PHOTO 로 올린다.
 */
export function liveMediaOptions(
  shopUuid: string,
  purpose: LiveMediaPurpose = "LIVE_THUMBNAIL"
): MediaUploadOptions {
  return {
    purpose,
    rule: LIVE_IMAGE_RULE,
    requestUploadUrl: (request) => requestLiveMediaUploadAction(shopUuid, request),
    completeUpload: (uploadId) => completeLiveMediaUploadAction(shopUuid, uploadId),
  };
}
