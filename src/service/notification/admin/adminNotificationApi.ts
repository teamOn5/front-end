import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

/** notification-service NotificationType */
export const NOTIFICATION_TYPES = [
  "PAYMENT_COMPLETED",
  "PAYMENT_CANCELED",
  "ORDER_COMPLETED",
  "ORDER_CANCELED",
  "ORDER_DELIVERED",
  "COUPON_EXPIRING",
  "LIVE_CREATED",
  "LIVE_UPDATED",
  "LIVE_STARTED",
  "LIVE_CANCELED",
  "LIVE_START_SCHEDULED",
  "INQUIRY_CREATED",
  "INQUIRY_UPDATED",
  "INQUIRY_ANSWERED",
  "SHOP_SUBSCRIBED",
] as const;
export const CHANNEL_TYPES = ["IN_APP", "PUSH", "EMAIL"] as const;
export const TEST_EVENT_TYPES = [
  "LIVE_STARTED",
  "LIVE_CANCELED",
  "SHOP_SUBSCRIBED",
  "COUPON_EXPIRING",
] as const;

export type TemplateBody = {
  notificationType: string;
  channelType: string;
  titleTemplate: string;
  contentTemplate: string;
  isActive: boolean;
};

export type NotificationTemplate = TemplateBody & { templateId: string; updatedAt: string };

const BASE = "/api/v1/admin/notifications";

function auth(accessToken: string | null) {
  return {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    timeout: 8000,
  };
}

export const adminNotificationApi = {
  getTemplates(accessToken: string | null, page: number) {
    return gatewayClient.get<PageResult<NotificationTemplate>>(`${BASE}/templates`, {
      ...auth(accessToken),
      params: { page, size: 20 },
    });
  },
  createTemplate(accessToken: string | null, body: TemplateBody) {
    return gatewayClient.post<unknown>(`${BASE}/templates`, body, auth(accessToken));
  },
  updateTemplate(accessToken: string | null, templateId: string, body: TemplateBody) {
    return gatewayClient.patch<unknown>(
      `${BASE}/templates/${encodeURIComponent(templateId)}`,
      body,
      auth(accessToken)
    );
  },
  sendTemplate(accessToken: string | null, templateId: string, recipientUserIds: string[]) {
    return gatewayClient.post<unknown>(
      `${BASE}/test/templates/${encodeURIComponent(templateId)}/send`,
      { recipientUserIds },
      auth(accessToken)
    );
  },
  sendEvent(accessToken: string | null, eventType: string, recipientUserIds: string[]) {
    return gatewayClient.post<unknown>(
      `${BASE}/test/events`,
      { eventType, recipientUserIds },
      auth(accessToken)
    );
  },
};
