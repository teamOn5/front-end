import { formatWon } from "@/lib/money";

export function Price({ amountWon, className = "" }: { amountWon: number; className?: string }) {
  return (
    <span className={`font-display font-bold text-ink ${className}`}>{formatWon(amountWon)}</span>
  );
}
