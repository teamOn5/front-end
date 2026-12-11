import type { ApiResponse } from "@/types/response/apiResponse";

type QueryValue = string | number | boolean | null | undefined;

export type ClientRequest = {
  params?: Record<string, QueryValue>;
  headers?: HeadersInit;
  signal?: AbortSignal;
  timeout?: number;
};

const CONNECT_FAILURE_MESSAGE = "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";

const REJECTED_TOKEN_MESSAGE =
  "서버가 요청을 받아주지 않았어요. 잠시 후 다시 시도하고, 계속되면 다시 로그인해 주세요.";

function isAbsoluteUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

function queryString(params?: Record<string, QueryValue>) {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.append(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

function buildUrl(baseUrl: string, path: string, params?: Record<string, QueryValue>) {
  const search = queryString(params);
  if (isAbsoluteUrl(path)) return `${path}${search}`;
  const base = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}${search}`;
}

function headerRecord(input?: HeadersInit): Record<string, string> {
  if (!input) return {};
  if (input instanceof Headers) return Object.fromEntries(input.entries());
  if (Array.isArray(input)) return Object.fromEntries(input);
  return { ...input };
}

function isApiBody<T>(value: unknown): value is ApiResponse<T> {
  if (!value || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  return typeof body.status === "number" && typeof body.code === "string";
}

function failure<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null };
}

export function createFetchClient(baseUrl: string) {
  async function request<T>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
    options: ClientRequest = {}
  ): Promise<ApiResponse<T>> {
    if (!baseUrl && !isAbsoluteUrl(path)) {
      return failure(0, "CLIENT0000", "API 주소가 설정되지 않았습니다.");
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...headerRecord(options.headers),
    };
    const controller = new AbortController();
    const timeout = options.timeout;
    const timer =
      timeout && timeout > 0 ? setTimeout(() => controller.abort(), timeout) : undefined;
    if (options.signal) {
      options.signal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    const init: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };
    if (body !== undefined && method !== "GET") {
      init.body = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }

    try {
      const response = await fetch(buildUrl(baseUrl, path, options.params), init);
      const parsed: unknown = await response.json().catch(() => undefined);
      if (isApiBody<T>(parsed)) {
        // 토큰을 보냈는데 401 이면 "로그인이 필요합니다"는 틀린 안내가 된다 (서비스가 꺼져 있어도 401 이 온다)
        if (response.status === 401 && headers.Authorization && parsed.code === "COMMON4010") {
          return { ...parsed, message: REJECTED_TOKEN_MESSAGE };
        }
        return parsed;
      }
      if (!response.ok) {
        // 공통 모양이 아닌 오류 본문({code, message})도 코드 · 문구는 살린다
        const loose = parsed as { code?: unknown; message?: unknown } | undefined;
        if (typeof loose?.code === "string") {
          const message = typeof loose.message === "string" ? loose.message : "";
          return failure(response.status, loose.code, message || "요청에 실패했습니다.");
        }
        // product-service 는 Spring 기본 오류 모양({detail})으로 이유를 알려 준다
        const { detail } = (parsed ?? {}) as { detail?: unknown };
        return failure(
          response.status,
          "CLIENT4000",
          typeof detail === "string" && detail ? detail : "요청에 실패했습니다."
        );
      }
      return {
        status: response.status,
        code: "CLIENT2000",
        message: "",
        data: (parsed ?? null) as T | null,
        errors: null,
      };
    } catch {
      return failure(0, "CLIENT0001", CONNECT_FAILURE_MESSAGE);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return {
    get: <T>(path: string, options?: ClientRequest) => request<T>("GET", path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: ClientRequest) =>
      request<T>("POST", path, body, options),
    put: <T>(path: string, body?: unknown, options?: ClientRequest) =>
      request<T>("PUT", path, body, options),
    patch: <T>(path: string, body?: unknown, options?: ClientRequest) =>
      request<T>("PATCH", path, body, options),
    delete: <T>(path: string, options?: ClientRequest) =>
      request<T>("DELETE", path, undefined, options),
  };
}

export function isSuccess<T>(response: ApiResponse<T>) {
  return response.status >= 200 && response.status < 300 && response.data !== null;
}
