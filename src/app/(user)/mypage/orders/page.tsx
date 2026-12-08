import type { Metadata } from "next";

import { MypagePlaceholder } from "@/components/user/mypage/common/mypageUi";

export const metadata: Metadata = {
  title: "주문 내역 | LIVE PICK",
};

/** 주문 내역 (/mypage/orders). 디자인을 받으면 화면을 만든다 */
export default function MypageOrdersPage() {
  return <MypagePlaceholder title="주문 내역" />;
}
