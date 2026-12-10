import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 진짜 모드(API_MODE=api)에서 백엔드가 아직 만들지 않은 기능.
 * 가짜 데이터를 섞지 않고, 안내 문구를 담은 실패를 돌려준다.
 */
export function unsupported<T>(message: string): ApiResponse<T> {
  return { status: 501, code: "CLIENT5010", message, data: null, errors: null };
}
