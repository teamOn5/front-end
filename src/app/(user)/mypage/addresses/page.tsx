import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { AddressManager, AddressPageActions } from "@/components/user/mypage/address/AddressList";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";
import { addressService } from "@/service/profile/address";
import { MAX_ADDRESS_COUNT } from "@/service/profile/address/addressPort";

export const metadata: Metadata = {
  title: "배송지 관리 | LIVE PICK",
};

/** 배송지 관리 (/mypage/addresses). 백엔드 API 가 없어 가짜 주소록을 쓴다 (service/profile/address) */
export default function MypageAddressesPage() {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <AddressesContent />
    </Suspense>
  );
}

async function AddressesContent() {
  const viewer = await requireUserViewer(mypageRoutes.addresses);
  await connection();
  const response = await addressService().getAddresses(viewer);
  const addresses = response.data ?? [];

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[{ label: "마이페이지", href: mypageRoutes.home }, { label: "배송지 관리" }]}
        title="배송지 관리"
        description="주문 시 자주 사용하는 배송 주소를 등록 및 대표 배송지로 관리합니다."
        actions={<AddressPageActions count={addresses.length} />}
      />

      <section className="relative mb-8 overflow-hidden rounded-2xl bg-surface px-6 py-6">
        <span className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-tertiary/60" />
        <div className="relative flex gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-secondary">
            <MypageIcon name="info" size={20} />
          </span>
          <div>
            <h2 className="text-lg text-neutral">배송지 운영 및 변경 주의 안내</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm text-neutral-700">
              <li className="flex gap-1.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
                <span>
                  배송지는 최대 <b className="text-neutral">{MAX_ADDRESS_COUNT}개</b>까지 등록할 수
                  있으며, 결제 시 <b className="text-neutral">기본 배송지</b>가 자동 설정됩니다.
                </span>
              </li>
              <li className="flex gap-1.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
                <span>
                  기본 배송지는 최소 1건 필수 등록 규칙에 따라 바로 삭제할 수 없으며, 타 배송지를
                  대표로 변경한 후 삭제가 가능합니다.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {!response.data && <p className="mb-4 text-sm text-danger">{response.message}</p>}
      <AddressManager addresses={addresses} />
    </MypageMain>
  );
}
