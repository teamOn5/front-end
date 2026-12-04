import type { ApiResponse } from "@/types/response/apiResponse";

/** 백엔드 성공 응답 모양 그대로 가짜 응답을 만든다. */
export function mockOk<T>(data: T): ApiResponse<T> {
  return {
    status: 200,
    code: "SUCCESS",
    message: "요청에 성공했습니다.",
    data,
    errors: null,
    timestamp: new Date().toISOString(),
  };
}
