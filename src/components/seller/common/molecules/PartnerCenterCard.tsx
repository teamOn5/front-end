import { Icon } from "@/components/shared/atoms/Icon";
import { partnerCenter } from "@/config/seller/footer";

/** 판매자 푸터 오른쪽 파트너 전용 고객센터 카드 */
export function PartnerCenterCard() {
  return (
    <div className="flex w-full items-center gap-4 rounded-2xl bg-studio-footer-card px-5 py-4 sm:w-auto md:shrink-0">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-primary">
        <Icon name="headset" size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-neutral-500">{partnerCenter.label}</p>
        <p className="font-mono text-xl font-bold tracking-tight text-primary">
          {partnerCenter.phone}
        </p>
        <p className="text-xs text-neutral-700 break-keep">{partnerCenter.hours}</p>
      </div>
    </div>
  );
}
