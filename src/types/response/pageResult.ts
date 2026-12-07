/**
 * 백엔드 공통 페이지 응답 (common-module PageResult)
 * page 는 0 부터 센다.
 */
export type PageResult<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};
