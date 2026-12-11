"use server";

import { readUserViewer } from "@/lib/user/userViewer";

/** 지금 로그인한 회원인지. 저장 API 가 아직 없는 버튼(찜 등)이 비회원을 막을 때 쓴다 */
export async function isMemberAction(): Promise<boolean> {
  return (await readUserViewer()) !== null;
}
