import { authServiceUrl } from "@/config/apiuri";
import { createFetchClient, isSuccess } from "@/lib/fetchClients";
import type { TokenData } from "@/types/response/apiResponse";

const authClient = createFetchClient(authServiceUrl());

export async function loginWithCredentials(loginId: string, password: string) {
  const response = await authClient.post<TokenData>("/api/v1/auth/login", {
    loginId,
    password,
  });
  if (!isSuccess(response) || !response.data?.accountUuid || !response.data.accessToken) {
    return { ok: false as const, message: response.message || "로그인에 실패했습니다." };
  }
  return {
    ok: true as const,
    accountUuid: response.data.accountUuid,
    accessToken: response.data.accessToken,
  };
}
