import type {
  ActionResult,
  MediaRule,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "./mediaTypes";

/** 파일이 규칙에 맞는지 먼저 확인. 맞으면 null, 아니면 안내 문구 */
export function checkMediaFile(file: File, rule: MediaRule): string | null {
  if (!rule.accept.includes(file.type)) return "지원하지 않는 파일 형식이에요.";
  if (file.size > rule.maxMb * 1024 * 1024) return `파일은 ${rule.maxMb}MB 이하만 올릴 수 있어요.`;
  return null;
}

type UploadOptions = {
  purpose: string;
  rule: MediaRule;
  /** 서비스별 서버 액션 (업로드 주소 받기) */
  requestUploadUrl: (request: MediaUploadRequest) => Promise<ActionResult<MediaUploadTicket>>;
  /** 서비스별 서버 액션 (업로드 완료 알리기) */
  completeUpload: (uploadId: string) => Promise<ActionResult<UploadedMedia>>;
};

/**
 * 공통 미디어 업로드 (브라우저에서 쓴다)
 * 확인 → 업로드 주소 받기 → S3 PUT → 완료 알리기. 어느 단계든 실패하면 안내 문구를 돌려준다.
 * 다시 시도할 때는 이 함수를 다시 부르면 새 업로드 주소를 받는다.
 */
export async function uploadMedia(
  file: File,
  { purpose, rule, requestUploadUrl, completeUpload }: UploadOptions
): Promise<ActionResult<UploadedMedia>> {
  const invalid = checkMediaFile(file, rule);
  if (invalid) return { ok: false, message: invalid };

  const ticket = await requestUploadUrl({
    originalFileName: file.name,
    contentType: file.type,
    fileSize: file.size,
    purpose,
  });
  if (!ticket.ok) return ticket;

  // 가짜 모드는 uploadUrl 이 없다 (S3 로 보내지 않고 바로 완료)
  if (ticket.data.uploadUrl) {
    try {
      const response = await fetch(ticket.data.uploadUrl, {
        method: "PUT",
        // 서명할 때 쓴 Content-Type 과 같아야 한다 → 서버가 준 requiredHeaders 가 우선.
        // 주소(uploadUrl)의 쿼리는 절대 고치거나 다시 만들지 않는다.
        headers: { "Content-Type": file.type, ...ticket.data.requiredHeaders },
        body: file,
      });
      // S3 403 = 주소 만료 또는 서명 불일치 → 새 주소로 처음부터
      if (response.status === 403)
        return { ok: false, message: "업로드 시간이 지났어요. 파일을 다시 올려 주세요." };
      if (!response.ok)
        return { ok: false, message: "파일 업로드에 실패했어요. 다시 시도해 주세요." };
    } catch {
      return { ok: false, message: "파일 업로드에 실패했어요. 다시 시도해 주세요." };
    }
  }

  return completeUpload(ticket.data.uploadId);
}
