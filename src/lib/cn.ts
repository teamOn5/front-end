/** 클래스 이름 합치기. 거짓 값은 뺀다. (외부 패키지 없이 직접 작성) */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
