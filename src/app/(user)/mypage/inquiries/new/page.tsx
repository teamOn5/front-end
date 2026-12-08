import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { InquiryForm } from "@/components/user/mypage/inquiry/InquiryForm";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myInquiryService } from "@/service/inquiry/my";

export const metadata: Metadata = {
  title: "1:1 문의 작성하기 | LIVE PICK",
};

/**
 * 1:1 문의 작성 (/mypage/inquiries/new)
 * 사용자 1:1 문의·첨부 업로드 API 가 백엔드에 없어 가짜 (service/inquiry/my)
 * 첨부는 공통 미디어 업로드 흐름(upload-url → S3 PUT → complete)을 그대로 쓴다.
 */
export default function MypageInquiryNewPage() {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <InquiryNewContent />
    </Suspense>
  );
}

async function InquiryNewContent() {
  const viewer = await requireUserViewer(mypageRoutes.inquiryNew);
  await connection();
  const service = myInquiryService();
  const [shops, orders, desk] = await Promise.all([
    service.getShopOptions(viewer),
    service.getOrderOptions(viewer),
    service.getDeskStats(),
  ]);

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "문의 내역", href: mypageRoutes.inquiries },
          { label: "1:1 문의 작성하기" },
        ]}
        title="1:1 문의 작성하기"
        description="관심 쇼핑몰과 라이브 크리에이터를 구독하고, 실시간 방송 시작 알림 및 구독자 전용 쿠폰·특가 혜택을 맞춤 설정할 수 있습니다."
        actions={
          desk.data && (
            <>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs text-neutral-700">
                <span className="size-1.5 rounded-full bg-primary" />
                평균 답변 대기{" "}
                <b className="font-mono text-neutral">{desk.data.averageWaitHours}시간</b>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-2 text-xs text-secondary">
                당일 접수 처리율 <b className="font-mono">{desk.data.sameDayResolvedRate}%</b>
              </span>
            </>
          )
        }
      />

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface px-5 py-3.5 text-xs text-neutral-700">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <span className="flex items-center gap-1.5">
            <MypageIcon name="clock" size={14} />
            운영시간: 평일 09:00 ~ 18:00 (점심 12:00 ~ 13:00)
          </span>
          <span className="flex items-center gap-1.5">
            <MypageIcon name="phone" size={14} />
            유선 상담센터: <b className="font-mono text-neutral">1588-0000</b>
          </span>
        </div>
        <span className="font-mono font-semibold tracking-wider text-neutral">CONCIERGE DESK</span>
      </div>

      <InquiryForm shops={shops.data ?? []} orders={orders.data ?? []} />
    </MypageMain>
  );
}
