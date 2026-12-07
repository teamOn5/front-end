import type { ApiResponse } from "@/types/response/apiResponse";

import type { ActionResult } from "./mediaTypes";

/**
 * 미디어 업로드 API 실패를 화면 안내 문구로 바꾼다 (미디어 업로드 문서의 주요 오류 표 기준)
 * - 409(만료·상태 불일치·파일 없음), 404(uploadId 없음)는 "처음부터 다시 올리기" 로 안내한다.
 * - 400·413 은 백엔드가 준 이유(형식·크기)를 그대로 보여 준다.
 */
export function mediaResult<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300 && response.data !== null) {
    return { ok: true, data: response.data };
  }
  return { ok: false, message: mediaErrorMessage(response.status, response.message, fallback) };
}

function mediaErrorMessage(status: number, serverMessage: string, fallback: string): string {
  switch (status) {
    case 401:
      return "로그인이 필요해요. 다시 로그인한 뒤 올려 주세요.";
    case 403:
      return "이 쇼핑몰에 파일을 올릴 권한이 없어요.";
    case 404:
      return "업로드 정보를 찾을 수 없어요. 파일을 다시 올려 주세요.";
    case 409:
      return "업로드 시간이 지났거나 파일이 아직 확인되지 않았어요. 파일을 다시 올려 주세요.";
    case 413:
      return serverMessage || "파일이 너무 커요.";
    case 400:
      return serverMessage || "지원하지 않는 파일 형식이거나 크기가 너무 커요.";
    case 502:
    case 503:
      return "파일 저장소가 잠시 불안정해요. 잠시 후 다시 시도해 주세요.";
    default:
      return serverMessage || fallback;
  }
}
