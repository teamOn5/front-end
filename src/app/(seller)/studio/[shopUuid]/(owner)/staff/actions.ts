"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { requireOwner } from "@/lib/seller/ownerAccess";
import { shopMemberService } from "@/service/shop/member";
import type { ShopInvitationCode, ShopMember } from "@/service/shop/member/shopMemberPort";

/** SHOP-24 초대코드 재설정 (오너 전용). 예전 코드는 바로 못 쓰게 된다 */
export async function resetInvitationCodeAction(
  shopUuid: string
): Promise<ActionResult<ShopInvitationCode>> {
  const owner = await requireOwner(shopUuid);
  if (!owner.ok) return owner;
  const response = await shopMemberService().resetInvitationCode({
    shopUuid,
    accessToken: owner.accessToken,
  });
  if (!response.data) {
    return { ok: false, message: response.message || "초대코드를 재설정하지 못했어요." };
  }
  return { ok: true, data: response.data };
}

/** SHOP-25 직원 삭제 (오너 전용). 삭제 후 최신 목록을 돌려준다 */
export async function removeMemberAction(
  shopUuid: string,
  userUuid: string
): Promise<ActionResult<ShopMember[]>> {
  const owner = await requireOwner(shopUuid);
  if (!owner.ok) return owner;
  const service = shopMemberService();
  const request = { shopUuid, accessToken: owner.accessToken };

  // 오너 계정은 못 지운다 (화면에서도 버튼이 없지만 서버에서 한 번 더 확인)
  const members = await service.getMembers(request);
  const target = members.data?.find((member) => member.userUuid === userUuid);
  if (!target) return { ok: false, message: "이미 내보냈거나 없는 직원이에요." };
  if (target.adminRole === "OWNER") return { ok: false, message: "오너 계정은 삭제할 수 없어요." };

  const response = await service.removeMember(request, userUuid);
  if (response.status < 200 || response.status >= 300) {
    return { ok: false, message: response.message || "직원을 삭제하지 못했어요." };
  }
  const latest = await service.getMembers(request);
  return { ok: true, data: latest.data ?? [] };
}
