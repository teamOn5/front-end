export type ApiFieldError = {
  field?: string;
  message?: string;
  reason?: string;
};

export type ApiResponse<T> = {
  status: number;
  code: string;
  message: string;
  data: T | null;
  errors: ApiFieldError[] | null;
  /** 백엔드 응답에 들어 있는 시간. 프론트에서 만든 실패 응답에는 없다. */
  timestamp?: string;
};

export type TokenData = {
  accountUuid: string;
  accessToken: string;
};
