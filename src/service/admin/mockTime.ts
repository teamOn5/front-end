/**
 * 관리자 가짜 데이터의 시각. "지금부터 n분 전"으로 만들어 경과 시간이 자연스럽게 보이게 한다.
 * new Date() 를 쓰므로 화면에서는 connection() 뒤에 부른다.
 */
export function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}
