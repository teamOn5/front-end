import { customerCenter } from "@/config/user/footer";

/** 푸터 오른쪽 고객센터 카드 */
export function CustomerCenterCard() {
  return (
    <div className="w-full rounded-2xl bg-card-muted px-5 py-4 sm:w-80 md:shrink-0">
      <p className="text-[11px] font-semibold tracking-[0.06em] text-neutral-700">
        {customerCenter.label}
      </p>
      <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-primary">
        {customerCenter.phone}
      </p>
      <p className="mt-2 text-xs text-neutral-700">{customerCenter.hours}</p>
    </div>
  );
}
