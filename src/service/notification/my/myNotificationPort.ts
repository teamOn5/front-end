import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/** notification-service NotificationCategory */
export type NotificationCategory =
  "ORDER" | "PAYMENT" | "DELIVERY" | "INQUIRY" | "LIVE" | "SHOP" | "BENEFIT_COUPON" | "SELLER";

/** notification-service NotificationType (모르는 값이 와도 화면이 깨지지 않게 string 도 받는다) */
export type NotificationType =
  | "PAYMENT_COMPLETED"
  | "PAYMENT_CANCELED"
  | "ORDER_CANCELED"
  | "ORDER_DELIVERED"
  | "COUPON_EXPIRING"
  | "LIVE_CREATED"
  | "LIVE_UPDATED"
  | "LIVE_STARTED"
  | "LIVE_CANCELED"
  | "LIVE_START_SCHEDULED"
  | "INQUIRY_CREATED"
  | "INQUIRY_UPDATED"
  | "INQUIRY_ANSWERED"
  | "SHOP_SUBSCRIBED"
  | (string & {});

/** notification-service NotificationResponse */
export type MyNotification = {
  notificationId: string;
  notificationType: NotificationType;
  category: NotificationCategory;
  title: string;
  content: string;
  targetLink: string | null;
  /** 알림마다 다른 추가 값 (JSON). 화면에서는 아는 키만 쓴다 */
  payload: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

/** notification-service NotificationListResponse */
export type MyNotificationList = {
  notifications: MyNotification[];
  unreadCount: number;
  nextCursor: string | null;
  hasNext: boolean;
};

export type MyNotificationQuery = {
  category?: NotificationCategory | null;
  isRead?: boolean | null;
  cursor?: string | null;
  size: number;
};

export type MyNotificationSummary = { unreadCount: number };

/** notification-service NotificationSettingResponse */
export type MyNotificationSetting = {
  allEnabled: boolean;
  benefitCouponEnabled: boolean;
  shopEnabled: boolean;
  liveEnabled: boolean;
  /** 야간(21:00~08:00) 마케팅 알림 받기. 켜려면 benefitCouponEnabled 도 켜져 있어야 한다 */
  nightEnabled: boolean;
  marketingConsentedAt: string | null;
  nightConsentedAt: string | null;
  updatedAt: string | null;
};

/** PATCH /api/v1/notification-settings — 바꿀 값만 보낸다 */
export type MyNotificationSettingUpdate = Partial<
  Pick<
    MyNotificationSetting,
    "allEnabled" | "benefitCouponEnabled" | "shopEnabled" | "liveEnabled" | "nightEnabled"
  >
>;

/** 푸시 알림 기기 (iPhone, Chrome …) */
export type PushDevice = {
  deviceId: string;
  deviceName: string;
  /** iOS 17.4 • App v4.2 */
  description: string;
  kind: "MOBILE" | "DESKTOP";
  status: "ACTIVE" | "INACTIVE";
};

/** 채널별 수신 현황 (푸시 기기 + 이메일) */
export type NotificationChannels = {
  pushDevices: PushDevice[];
  email: { address: string; description: string; status: "ACTIVE" | "INACTIVE" } | null;
  /** false 면 백엔드에 이메일 채널 API 가 없다 */
  emailSupported?: boolean;
};

/**
 * notification-service
 * - /api/v1/notifications, /api/v1/notification-settings, /api/v1/notification-tokens
 * - 판매자 전용 알림 API 는 없다. 알림은 계정(받는 사람) 단위다
 * - 이메일 채널 API 는 없다
 */
export interface MyNotificationPort {
  getNotifications(
    viewer: UserViewer,
    query: MyNotificationQuery
  ): Promise<ApiResponse<MyNotificationList>>;
  getSummary(viewer: UserViewer): Promise<ApiResponse<MyNotificationSummary>>;
  markRead(viewer: UserViewer, notificationId: string): Promise<ApiResponse<null>>;
  markAllRead(viewer: UserViewer): Promise<ApiResponse<null>>;
  deleteRead(viewer: UserViewer): Promise<ApiResponse<null>>;
  deleteNotification(viewer: UserViewer, notificationId: string): Promise<ApiResponse<null>>;
  getSetting(viewer: UserViewer): Promise<ApiResponse<MyNotificationSetting>>;
  updateSetting(
    viewer: UserViewer,
    update: MyNotificationSettingUpdate
  ): Promise<ApiResponse<MyNotificationSetting>>;
  getChannels(viewer: UserViewer): Promise<ApiResponse<NotificationChannels>>;
  setDeviceStatus(
    viewer: UserViewer,
    deviceId: string,
    status: PushDevice["status"]
  ): Promise<ApiResponse<null>>;
  deleteDevice(viewer: UserViewer, deviceId: string): Promise<ApiResponse<null>>;
  setEmailStatus(viewer: UserViewer, status: "ACTIVE" | "INACTIVE"): Promise<ApiResponse<null>>;
  /** 이 브라우저의 푸시 토큰 등록 (FCM 연결 후 사용) */
  registerPushToken(
    viewer: UserViewer,
    token: string,
    deviceName: string
  ): Promise<ApiResponse<null>>;
}
