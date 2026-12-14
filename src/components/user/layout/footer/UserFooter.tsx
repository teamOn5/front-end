import { Logo } from "@/components/shared/logo/Logo";
import { PolicyLinks } from "@/components/shared/policy/PolicyLinks";
import { companyInfo, footerLinks } from "@/config/user/footer";

import { CustomerCenterCard } from "./CustomerCenterCard";

/** 유저 공통 푸터. 항상 같고, 링크는 모달로 연다. */
export function UserFooter() {
  return (
    <footer className="border-t border-line-soft bg-surface px-5 py-8 sm:px-6 lg:px-10 lg:py-10">
      {/* 아주 넓은 화면(2000px 이상)에서는 홈 본문 내용과 같은 폭(1760px - 좌우 여백)으로 가운데 */}
      <div className="mx-auto w-full max-w-[1696px]">
        <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <PolicyLinks links={footerLinks} />
        </div>

        <div className="flex flex-col gap-6 pt-6 sm:pt-8 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 flex-col gap-1.5 text-xs leading-5 break-keep text-neutral-700">
            <p className="font-semibold text-neutral">{companyInfo.headline}</p>
            <p>{companyInfo.registration}</p>
            <p>{companyInfo.address}</p>
            <p className="mt-2 font-mono text-xs text-neutral-500">{companyInfo.copyright}</p>
          </div>
          <CustomerCenterCard />
        </div>
      </div>
    </footer>
  );
}
