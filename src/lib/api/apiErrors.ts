/**
 * 모든 서비스가 같이 쓰는 오류 코드 → 화면 문구.
 * - 게이트웨이(GatewayErrorCode): COMMON4010 로그인 필요, COMMON4030 권한 없음, GATEWAY5030 서비스 중단 …
 * - common-module(CommonErrorCode): COMMON4000 입력값 오류(errors[] 에 필드별 안내) …
 * - 프론트에서 만든 실패(fetchClients): CLIENT0000 주소 없음, CLIENT0001 연결 실패
 * 서비스별 코드(AUTH····, PROFILE···· …)는 각 화면이 먼저 다듬고, 남은 것만 여기로 온다.
 */
import type { ApiResponse } from "@/types/response/apiResponse";

export const LOGIN_REQUIRED_MESSAGE = "로그인이 필요합니다. 로그인 후 이용해 주세요.";
export const NETWORK_TROUBLE_MESSAGE = "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";

const COMMON_MESSAGES: Record<string, string> = {
  COMMON4010: LOGIN_REQUIRED_MESSAGE,
  UNAUTHORIZED: LOGIN_REQUIRED_MESSAGE,
  AUTH4011: "로그인이 만료됐어요. 다시 로그인해 주세요.",
  AUTH4013: "로그인이 만료됐어요. 다시 로그인해 주세요.",
  AUTH4014: "로그인이 만료됐어요. 다시 로그인해 주세요.",
  COMMON4030: "접근 권한이 없습니다.",
  COMMON4040: "요청한 정보를 찾을 수 없습니다.",
  COMMON4050: "지원하지 않는 요청입니다.",
  GATEWAY4130: "요청 크기가 너무 큽니다.",
  GATEWAY4150: "지원하지 않는 요청 형식입니다.",
  GATEWAY4290: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
  COMMON5000: "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
  GATEWAY5020: "서비스 응답을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  GATEWAY5030: "서비스를 일시적으로 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.",
  GATEWAY5040: "서비스 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.",
  CLIENT0000: NETWORK_TROUBLE_MESSAGE,
  CLIENT0001: NETWORK_TROUBLE_MESSAGE,
};

/** 공통 코드면 정해 둔 문구, 아니면 백엔드 메시지, 그것도 없으면 fallback */
export function apiErrorMessage(code: string, message: string, fallback: string): string {
  return COMMON_MESSAGES[code] ?? (message || fallback);
}

/** COMMON4000 같은 입력 오류의 첫 번째 필드 안내 (없으면 null) */
export function firstFieldError<T>(
  response: ApiResponse<T>
): { field: string; message: string } | null {
  const first = response.errors?.find((error) => error.field || error.message || error.reason);
  if (!first) return null;
  return { field: first.field ?? "", message: first.message ?? first.reason ?? "" };
}

/** 실패 응답 → 화면 문구 (필드 오류가 있으면 그 문구가 먼저) */
export function responseErrorMessage<T>(response: ApiResponse<T>, fallback: string): string {
  const field = firstFieldError(response);
  if (field?.message && (response.code === "COMMON4000" || response.status === 400)) {
    return field.message;
  }
  return apiErrorMessage(response.code, response.message, fallback);
}

/**
 * 서버 · 연결 문제(5xx, 게이트웨이 오류, 연결 실패)인지.
 * 입력 실수가 아니라서 입력란 아래가 아니라 오류 창으로 알린다.
 */
export function isServerTrouble(code: string, status?: number): boolean {
  if (status !== undefined && status >= 500) return true;
  return (
    code.startsWith("CLIENT000") ||
    code.startsWith("GATEWAY5") ||
    code === "COMMON5000" ||
    /^[A-Z]+50\d\d$/.test(code)
  );
}

/** 토큰이 없거나 만료 · 폐기돼서 다시 로그인해야 하는 응답인지 */
export function isLoginRequired<T>(response: ApiResponse<T>): boolean {
  return (
    response.status === 401 ||
    response.code === "COMMON4010" ||
    response.code === "AUTH4011" ||
    response.code === "AUTH4013" ||
    response.code === "AUTH4014"
  );
}
