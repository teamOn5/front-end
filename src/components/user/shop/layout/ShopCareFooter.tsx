import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import type { StorefrontInfo, StorefrontShop } from "@/service/shop/storefront/storefrontPort";

/**
 * 스토어 하단 고객센터 띠 (공지사항·전체 상품 탭 아래)
 * CUSTOMER CARE CENTER 전화 / 운영 시간          사업자 정보 한 줄
 * 값은 모두 판매자가 스튜디오에서 수정한 값이다.
 */
export function ShopCareFooter({ shop, info }: { shop: StorefrontShop; info: StorefrontInfo }) {
  const { business } = info;
  return (
    <section
      aria-label={`${shop.shopName} 고객센터`}
      className="mt-12 flex flex-col gap-5 rounded-2xl bg-surface px-5 py-6 sm:px-7 lg:mt-14 lg:flex-row lg:items-end lg:justify-between"
    >
      <div>
        <p className="font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
          CUSTOMER CARE CENTER
        </p>
        <p className="mt-1 font-mono text-[28px] leading-tight font-bold tracking-tight text-neutral sm:text-3xl">
          {shop.customerServicePhone ?? "-"}
        </p>
        <p className="mt-1 text-[11px] text-neutral-500">
          {info.customerServiceHours}
          {shop.customerServiceEmail && ` · ${shop.customerServiceEmail}`}
        </p>
      </div>

      <div className="text-[11px] leading-relaxed text-neutral-500 lg:max-w-[58%] lg:text-right">
        {business ? (
          <>
            <p>
              상호 {business.businessName} | 대표 {business.representativeName} | 사업자등록번호{" "}
              {business.businessNumber}
              {business.ecommerceLicenseNumber &&
                ` | 통신판매업신고 ${business.ecommerceLicenseNumber}`}
            </p>
            <p>사업장 {business.businessAddress}</p>
          </>
        ) : (
          <p>사업자 정보가 아직 등록되지 않았어요.</p>
        )}
        <p className="mt-1 flex flex-wrap items-center gap-1 font-mono text-neutral-400 lg:justify-end">
          {business?.verified && <DashboardIcon name="shieldCheck" size={12} />}© {shop.shopName}.
          All Rights Reserved.
        </p>
      </div>
    </section>
  );
}
