/**
 * 가짜 데이터(mock)와 진짜 API(api) 중 무엇을 쓸지.
 * .env 의 API_MODE 로 정한다. 비어 있으면 mock.
 */
export type ApiMode = "mock" | "api";

export function apiMode(): ApiMode {
  return process.env.API_MODE === "api" ? "api" : "mock";
}
