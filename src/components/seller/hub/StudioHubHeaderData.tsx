import { getStudioHubContext } from "@/lib/seller/studioHubContext";

import { StudioHubHeader } from "./StudioHubHeader";

/** 이름·알림 수를 읽어 헤더에 넘긴다 (<Suspense> 안에서만 쓴다) */
export async function StudioHubHeaderData() {
  const { sellerName, unreadCount, shops } = await getStudioHubContext();
  return <StudioHubHeader viewer={{ name: sellerName, unreadCount, shops }} />;
}
