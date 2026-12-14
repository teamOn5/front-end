import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 백엔드가 못 주는 것을 프론트 임시 데이터로 대신한다 (화면을 끝까지 볼 수 있게).
 * 끄려면 .env.local 에 NEXT_PUBLIC_API_FALLBACK=off 를 넣고 다시 빌드한다. 운영에 올리기 전에는 꺼야 한다.
 */
export const API_FALLBACK = process.env.NEXT_PUBLIC_API_FALLBACK !== "off";

/** 백엔드 주소가 가짜일 때 대신 트는 공개 HLS 시험 영상 */
export const SAMPLE_STREAM_URL = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

/** DB 더미데이터의 재생 주소. `.example` 은 예약 도메인이고 playback.livepick 은 기본 설정값이라 열리지 않는다 */
export function isDummyStreamUrl(url: string | null | undefined) {
  return /^https?:\/\/([^/]+\.example|playback\.livepick)(:\d+)?\//.test(url ?? "");
}

const ok = (response: ApiResponse<unknown>) => response.status >= 200 && response.status < 300;

/**
 * 비회원의 401 과 권한 거절(403)은 대신하지 않는다.
 * 게이트웨이는 꺼진 서비스에도 401 을 주므로, 토큰을 보냈는데 받은 401 은 대신한다
 * (그때는 lib/fetchClients 가 안내 문구를 바꿔 둔다).
 */
export const canFallBack = (response: ApiResponse<unknown>) =>
  API_FALLBACK &&
  !ok(response) &&
  response.status !== 403 &&
  !(response.status === 401 && response.message.startsWith("로그인이 필요"));

/**
 * names 에 적은 메서드만: 진짜 API 를 먼저 부르고, 실패하면 가짜 구현의 결과를 돌려준다.
 * 가짜 구현도 실패하면 원래 오류를 그대로 보여 준다.
 */
export function withFallback<T extends object>(
  api: T,
  mock: T,
  names: (keyof T)[] = Object.keys(api) as (keyof T)[]
): T {
  if (!API_FALLBACK) return api;
  const wrapped = { ...api };
  for (const name of names) {
    const real = api[name] as (...args: unknown[]) => Promise<ApiResponse<unknown>>;
    const fake = mock[name] as (...args: unknown[]) => Promise<ApiResponse<unknown>>;
    wrapped[name] = (async (...args: unknown[]) => {
      const response = await real.apply(api, args);
      if (!canFallBack(response)) return response;
      const substitute = await fake.apply(mock, args);
      return ok(substitute) ? substitute : response;
    }) as T[keyof T];
  }
  return wrapped;
}

/** 조회(get·search·list·check)만 대신한다. 저장·삭제는 진짜 결과를 그대로 보여 준다 */
export function readsFallback<T extends object>(api: T, mock: T): T {
  const reads = Object.keys(api).filter((name) => /^(get|search|list|check)/.test(name));
  return withFallback(api, mock, reads as (keyof T)[]);
}
