const wonFormat = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

export function formatWon(amountWon: number) {
  return wonFormat.format(amountWon);
}
