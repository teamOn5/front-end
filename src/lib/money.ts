const wonFormat = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

/** ₩189,000 */
export function formatWon(amountWon: number) {
  return wonFormat.format(amountWon);
}

const numberFormat = new Intl.NumberFormat("ko-KR");

/** 189,000원 (디자인의 가격 표시) */
export function formatPrice(amountWon: number) {
  return `${numberFormat.format(amountWon)}원`;
}
