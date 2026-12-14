import { readUserViewer } from "@/lib/user/userViewer";
import { cartService } from "@/service/cart";
import { myNotificationService } from "@/service/notification/my";
import { profileService } from "@/service/profile";

import { UserHeader, type UserHeaderViewer } from "./UserHeader";

/**
 * 헤더에 필요한 데이터를 서버에서 읽는다. (요청마다 다르므로 <Suspense> 안에서만 쓴다)
 * MOCK_LOGIN=true 이면 로그인하지 않아도 가짜 사용자로 로그인 후 헤더를 보여 준다.
 * 안 읽은 알림 수는 GET /api/v1/notifications 의 unreadCount (API_MODE=api)
 */
export async function UserHeaderData() {
  const user = await readUserViewer();
  if (!user) return <UserHeader viewer={null} />;

  const [profile, notification, cart] = await Promise.all([
    profileService().getMyProfile(user.accountUuid, user.accessToken),
    myNotificationService().getSummary(user),
    cartService().getSummary(user.accountUuid),
  ]);

  const viewer: UserHeaderViewer = {
    name: profile.data?.name ?? "회원",
    unreadCount: notification.data?.unreadCount ?? 0,
    cartCount: cart.data?.itemCount ?? 0,
  };

  return <UserHeader viewer={viewer} />;
}
