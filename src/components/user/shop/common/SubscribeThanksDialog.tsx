"use client";

import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";

/**
 * 스토어 홈의 혜택 띠 버튼은 구독하면 화면에서 사라진다.
 * 그래서 창은 계속 남아 있는 상단 카드가 띄우고, 띠 버튼은 이 이벤트로 알려 준다.
 */
export const SHOP_SUBSCRIBED_EVENT = "livepick:shop-subscribed";

/** 구독에 성공했을 때 띄우는 감사 창 */
export function SubscribeThanksDialog({
  open,
  shopName,
  onClose,
}: {
  open: boolean;
  shopName: string;
  onClose: () => void;
}) {
  return (
    <NoticeDialog
      open={open}
      onClose={onClose}
      tone="success"
      title="구독이 완료되었습니다!"
      message={`${shopName} 구독 감사합니다 🎉\n라이브 시작 알림과 구독자 전용 혜택을 보내 드릴게요.`}
    />
  );
}
