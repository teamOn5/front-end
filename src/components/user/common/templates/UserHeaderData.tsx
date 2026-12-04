import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/authOptions";
import { cartService } from "@/service/cart";
import { notificationService } from "@/service/notification";
import { profileService } from "@/service/profile";

import { UserHeader, type UserHeaderViewer } from "../organisms/UserHeader";

/**
 * 헤더에 필요한 데이터를 서버에서 읽는다. (요청마다 다르므로 <Suspense> 안에서만 쓴다)
 * MOCK_LOGIN=true 이면 로그인하지 않아도 가짜 사용자로 로그인 후 헤더를 보여 준다.
 */
export async function UserHeaderData() {
  const session = await getServerSession(authOptions);
  const accountUuid =
    session?.accountUuid ?? (process.env.MOCK_LOGIN === "true" ? "mock-account-uuid" : null);

  if (!accountUuid) return <UserHeader viewer={null} />;

  const [profile, notification, cart] = await Promise.all([
    profileService().getMyProfile(accountUuid),
    notificationService().getSummary(accountUuid),
    cartService().getSummary(accountUuid),
  ]);

  const viewer: UserHeaderViewer = {
    name: profile.data?.name ?? "회원",
    unreadCount: notification.data?.unreadCount ?? 0,
    cartCount: cart.data?.itemCount ?? 0,
  };

  return <UserHeader viewer={viewer} />;
}
