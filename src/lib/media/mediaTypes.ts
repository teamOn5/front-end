/**
 * 미디어 업로드 공통 약속 (모든 서비스가 같은 흐름)
 * 1) POST {서비스}/media/upload-url → 업로드 주소 받기
 * 2) 브라우저가 S3 로 직접 PUT
 * 3) POST {서비스}/media/{uploadId}/complete → mediaId 받기
 * 4) 도메인 API 에는 URL 이 아니라 mediaId 를 보낸다
 * mediaId·uploadId 는 서비스마다 자기 Media 테이블의 UUID 다 (다른 서비스에 넘기지 않는다).
 * 재시도할 때는 처음부터 다시 (새 업로드 주소). 라이브 방송 영상은 이 흐름을 쓰지 않는다.
 */
export type MediaUploadRequest = {
  originalFileName: string;
  contentType: string;
  fileSize: number;
  /** 어디에 쓰는 파일인지 (예: SHOP_LOGO) */
  purpose: string;
};

export type MediaUploadTicket = {
  uploadId: string;
  /** S3 업로드 주소. 가짜 모드에서는 null (S3 로 안 보낸다) */
  uploadUrl: string | null;
  mediaKey: string;
  /** 업로드 주소 유효 시간(초) */
  expiresIn: number;
  requiredHeaders: Record<string, string>;
};

export type UploadedMedia = {
  /** 서비스 Media 테이블의 UUID */
  mediaId: string;
  mediaKey: string;
  fileUrl: string | null;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  purpose: string;
  createdAt: string;
};

/** 서버 액션 결과 (화면에 넘길 수 있는 단순한 모양) */
export type ActionResult<T> = { ok: true; data: T } | { ok: false; message: string };

/** 파일 종류·크기 규칙 (프론트에서 먼저 확인, 최종 확인은 백엔드) */
export type MediaRule = {
  /** 허용 MIME 타입 */
  accept: string[];
  /** 최대 크기 (MB) */
  maxMb: number;
};
