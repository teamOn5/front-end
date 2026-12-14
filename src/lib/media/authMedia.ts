/** 백엔드가 주는 미디어 주소. 게이트웨이는 로그인한 요청에만 열어 준다 */
export const isAuthMedia = (src: unknown): boolean =>
  typeof src === "string" &&
  /^\/api\/(v1\/(shop\/)?media\/[0-9a-f-]{36}|shortforms\/media\/\d+)$/i.test(src);
