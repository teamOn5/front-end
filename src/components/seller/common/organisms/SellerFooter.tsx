import { Logo } from "@/components/shared/atoms/Logo";
import { PolicyLinks } from "@/components/shared/molecules/PolicyLinks";
import { sellerFooterInfo, sellerFooterLinks } from "@/config/seller/footer";

import { PartnerCenterCard } from "../molecules/PartnerCenterCard";

/** 판매자 공통 푸터. 항상 같고, 링크는 모달로 연다. */
export function SellerFooter() {
  return (
    <footer className="border-t border-line-soft bg-studio-footer px-5 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-col gap-3.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Logo />
            <span className="text-xs text-neutral-500">{sellerFooterInfo.tagline}</span>
          </div>
          <PolicyLinks links={sellerFooterLinks} dotted />
          <div className="max-w-xl text-xs leading-5 break-keep text-neutral-500">
            <p>{sellerFooterInfo.company}</p>
            <p className="mt-1">{sellerFooterInfo.copyright}</p>
          </div>
        </div>
        <PartnerCenterCard />
      </div>
    </footer>
  );
}
