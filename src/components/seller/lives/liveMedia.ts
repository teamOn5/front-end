import {
  completeLiveMediaUploadAction,
  requestLiveMediaUploadAction,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import type { MediaUploadOptions } from "@/lib/media/useMediaUpload";
import { LIVE_IMAGE_RULE } from "@/lib/seller/sellerLiveRules";

/**
 * 라이브 사진 업로드 설정 (공통 미디어 업로드 + live-service 서버 액션).
 * 주소 받기 → S3 PUT → 완료 → mediaId. 라이브 생성·수정 요청에는 mediaId 만 보낸다.
 * (임시) 호스트 프로필 사진 용도가 아직 없어 썸네일 용도(LIVE_THUMBNAIL)로 같이 올린다.
 */
export function liveMediaOptions(shopUuid: string): MediaUploadOptions {
  return {
    purpose: "LIVE_THUMBNAIL",
    rule: LIVE_IMAGE_RULE,
    requestUploadUrl: (request) => requestLiveMediaUploadAction(shopUuid, request),
    completeUpload: (uploadId) => completeLiveMediaUploadAction(shopUuid, uploadId),
  };
}
