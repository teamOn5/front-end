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
};

export type TokenData = {
  accountUuid: string;
  accessToken: string;
};
