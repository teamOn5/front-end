import type { Metadata } from "next";

import { MypagePlaceholder } from "@/components/user/mypage/common/mypageUi";

export const metadata: Metadata = {
  title: "알림 내역 | LIVE PICK",
};

/** 알림 내역 (/mypage/notifications). 디자인을 받으면 화면을 만든다 */
export default function MypageNotificationsPage() {
  return <MypagePlaceholder title="알림 내역" />;
}
