"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { readSession } from "@/lib/session";
import {
  adminNotificationApi,
  type TemplateBody,
} from "@/service/notification/admin/adminNotificationApi";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 권한 검사는 게이트웨이(MANAGER)가 한다 */
async function token() {
  return (await readSession())?.accessToken ?? null;
}

function done(response: ApiResponse<unknown>, fallback: string): ActionResult<null> {
  return response.status >= 200 && response.status < 300
    ? { ok: true, data: null }
    : { ok: false, message: response.message || fallback };
}

function recipients(text: string) {
  return text.split(/[\s,]+/).filter(Boolean);
}

export async function saveTemplateAction(
  templateId: string | null,
  body: TemplateBody
): Promise<ActionResult<null>> {
  const title = body.titleTemplate.trim();
  if (!title || title.length > 50) return { ok: false, message: "제목은 1~50자로 입력해 주세요." };
  if (!body.contentTemplate.trim()) return { ok: false, message: "내용을 입력해 주세요." };
  const next = { ...body, titleTemplate: title };
  const accessToken = await token();
  const response = templateId
    ? await adminNotificationApi.updateTemplate(accessToken, templateId, next)
    : await adminNotificationApi.createTemplate(accessToken, next);
  return done(response, "저장하지 못했어요.");
}

export async function sendTestAction(
  target: { templateId: string } | { eventType: string },
  userIds: string
): Promise<ActionResult<null>> {
  const ids = recipients(userIds);
  if (ids.length === 0 || ids.length > 100)
    return { ok: false, message: "받는 회원 UUID 를 1~100개 입력해 주세요." };
  const accessToken = await token();
  const response =
    "templateId" in target
      ? await adminNotificationApi.sendTemplate(accessToken, target.templateId, ids)
      : await adminNotificationApi.sendEvent(accessToken, target.eventType, ids);
  return done(response, "보내지 못했어요.");
}
