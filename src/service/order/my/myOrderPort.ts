import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/** 마이페이지 대시보드 "진행중 주문" 카드 */
export type MyOrderSummary = {
  /** 결제 완료(PAID) 후 아직 끝나지 않은 주문 수 */
  inProgressCount: number;
  /** 배송 준비 중(READY_FOR_SHIPPING) */
  preparingCount: number;
  /** 배송 중(IN_DELIVERY) */
  inDeliveryCount: number;
  /** 배송 완료(DELIVERED) — 구매 확정 전 */
  deliveredCount: number;
};

// ───────── order-service enum ─────────

export type OrderStatus =
  "CREATED" | "PAID" | "CANCEL_REQUESTED" | "PARTIALLY_CANCELED" | "CANCELED" | "COMPLETED";

export type DeliveryStatus =
  | "BEFORE_PAYMENT"
  | "READY_FOR_SHIPPING"
  | "IN_DELIVERY"
  | "DELIVERED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "CANCELED";

export type OrderItemStatus =
  "ORDERED" | "PAID" | "CANCEL_REQUESTED" | "CANCELED" | "RETURN_REQUESTED" | "REFUNDED";

export type PurchaseChannel = "PRODUCT_PAGE" | "LIVE" | "SHORTFORM";

// ───────── order-service 응답 ─────────

/** OrderItemResponse (+ 화면용 sku: 백엔드에 없으면 null) */
export type OrderItem = {
  orderItemId: string;
  productId: string;
  optionCombinationId: string | null;
  productName: string;
  optionName: string | null;
  imageUrl: string | null;
  purchaseChannel: PurchaseChannel;
  contentId: string | null;
  contentTitle: string | null;
  regularUnitPrice: number;
  saleUnitPrice: number;
  quantity: number;
  lineAmount: number;
  couponDiscountAmount: number;
  status: OrderItemStatus;
  sku?: string | null;
};

/** OrderShopResponse */
export type OrderShop = {
  orderShopId: string;
  shopId: string;
  shopName: string;
  shopImageUrl: string | null;
  productAmount: number;
  discountAmount: number;
  deliveryFee: number;
  paymentAmount: number;
  deliveryRequest: string | null;
  deliveryStatus: DeliveryStatus;
  items: OrderItem[];
};

/** OrderSummaryResponse (+ 결제수단 표시: 백엔드 목록에는 없어 null) */
export type MyOrderListItem = {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  finalPaymentAmount: number;
  orderedAt: string;
  shops: OrderShop[];
  paymentLabel?: string | null;
};

export type OrderReceiver = {
  name: string;
  phone: string;
  zipCode: string;
  address: string;
  addressDetail: string | null;
};

export type OrderCoupon = {
  orderShopId: string;
  couponName: string;
  issuerType: string;
  discountType: string;
  fixedDiscountAmount: number | null;
  discountRate: number | null;
  maxDiscountAmount: number | null;
  minimumOrderAmount: number;
  discountAmount: number;
};

/** payment-service PaymentDetailResponse 중 화면에 쓰는 값 */
export type OrderPayment = {
  paymentId: string;
  status: string;
  amount: number;
  canceledAmount: number;
  /** 토스페이먼츠 (카드 간편결제) */
  method: string | null;
  /** 현대카드(앱카드 9410-****) 일시불 — 백엔드에 없으면 null */
  cardLabel?: string | null;
  approvedAt: string | null;
  receiptUrl: string | null;
  failCode: string | null;
  failMessage: string | null;
};

/** OrderDetailResponse + 결제 */
export type MyOrderDetail = {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  orderSource: "CART" | "DIRECT";
  totalRegularAmount: number;
  totalProductAmount: number;
  totalDiscountAmount: number;
  totalDeliveryFee: number;
  finalPaymentAmount: number;
  totalRefundedAmount: number;
  ordererName: string;
  receiver: OrderReceiver | null;
  orderedAt: string;
  paidAt: string | null;
  canceledAt: string | null;
  shops: OrderShop[];
  coupons: OrderCoupon[];
  payment: OrderPayment | null;
};

/** 주문 내역 탭 */
export type MyOrderTab = "ALL" | "CANCELED" | "PAID" | "IN_DELIVERY" | "DELIVERED" | "COMPLETED";

export type MyOrderQuery = {
  tab: MyOrderTab;
  /** yyyy-MM-dd */
  from: string;
  to: string;
  keyword: string;
  /** 몇 건까지 보여 줄지 (더 불러오기) */
  limit: number;
};

/** 주문 한 건의 쇼핑몰 묶음 (목록 카드 하나) */
export type MyOrderCard = { order: MyOrderListItem; shop: OrderShop; tab: MyOrderTab };

export type MyOrderList = {
  cards: MyOrderCard[];
  counts: Record<MyOrderTab, number>;
  hasMore: boolean;
};

// ───────── 주문 생성 (POST /api/v1/orders) ─────────

export type CreateOrderRequest = {
  orderSource: "CART" | "DIRECT";
  addressId: string | null;
  shops: {
    shopId: string;
    userCouponId: string | null;
    deliveryRequest: string | null;
    items: {
      productId: string;
      optionCombinationId: string | null;
      quantity: number;
      cartItemId: string | null;
      purchaseChannel: PurchaseChannel;
      contentId: string | null;
      contentTitle: string | null;
    }[];
  }[];
};

export type CreatedOrder = {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  totalProductAmount: number;
  totalDiscountAmount: number;
  totalDeliveryFee: number;
  finalPaymentAmount: number;
  orderedAt: string;
};

export type OrderCancelResult = {
  orderId: string;
  status: OrderStatus;
  cancelRequestId: string | null;
  refundAmount: number;
};

// ───────── 배송 조회 (배송 이력 API 없음: api 모드는 주문 상세로 만든다) ─────────

export type DeliveryStepState = "DONE" | "CURRENT" | "TODO";

export type MyDeliveryTracking = {
  orderId: string;
  orderNumber: string;
  orderShopId: string;
  shopName: string;
  deliveryStatus: DeliveryStatus;
  courierCompany: string | null;
  trackingNumber: string | null;
  /** 0~100 */
  progressPercent: number;
  /** 마포구 Sub 배송출발 */
  currentLocation: string | null;
  /** 마지막 갱신 */
  syncedAt: string | null;
  steps: {
    label: string;
    title: string;
    at: string | null;
    place?: string | null;
    state: DeliveryStepState;
  }[];
  driver: { name: string; hub: string; phone: string; message: string } | null;
  events: { at: string; location: string; status: string; description: string }[];
  receiver: OrderReceiver | null;
  deliveryRequest: string | null;
  isDefaultAddress: boolean;
  /** 주문 상세의 배송 상태만 있는 경우 (택배사·운송장·이동 이력 없음) */
  fromOrderOnly?: boolean;
  /** 쇼핑몰이 여러 곳인 주문에서 골라 볼 목록 */
  shops?: { orderShopId: string; shopName: string }[];
};

// ───────── 반품 (POST · GET /api/v1/orders/{orderId}/returns) ─────────

export type ReturnReasonCode =
  "CHANGE_OF_MIND" | "SIZE_COLOR" | "DEFECT_SELLER" | "WRONG_DELIVERY" | "DAMAGED";

export const RETURN_REASONS: { code: ReturnReasonCode; label: string; sellerFault: boolean }[] = [
  {
    code: "DEFECT_SELLER",
    label: "상품 불량 / 오배송 / 파손 (판매자 귀책 - 무료 반품)",
    sellerFault: true,
  },
  {
    code: "WRONG_DELIVERY",
    label: "주문과 다른 상품 배송 (판매자 귀책 - 무료 반품)",
    sellerFault: true,
  },
  {
    code: "CHANGE_OF_MIND",
    label: "단순 변심 (구매자 귀책 - 왕복 배송비 부담)",
    sellerFault: false,
  },
  { code: "SIZE_COLOR", label: "사이즈 / 색상 불만족 (구매자 귀책)", sellerFault: false },
];

/** 반품 배송비 (구매자 귀책, 왕복) */
export const RETURN_FEE = 6_000;

export const CANCEL_REASONS = [
  "단순 변심 (색상/스펙 재검토)",
  "다른 상품으로 다시 주문",
  "배송 지연 예상",
  "결제 수단 변경",
  "기타",
] as const;

export type CreateReturnRequest = {
  orderShopId: string;
  orderItemIds: string[];
  reasonCode: ReturnReasonCode;
  reasonDetail: string;
  attachmentNames: string[];
  pickupAddressId: string | null;
  pickupMethod: "COURIER_PICKUP" | "SELF_SEND";
  driverMessage: string;
};

export type MyReturnClaim = {
  claimId: string;
  claimNumber: string;
  orderId: string;
  orderNumber: string;
  requestedAt: string;
  typeLabel: string;
  shopName: string;
  courierBundle: string;
  item: {
    productName: string;
    brand: string;
    optionName: string;
    imageUrl: string | null;
    quantity: number;
    paidAmount: number;
    sizeLabel: string | null;
  };
  reasonLabel: string;
  buyerFault: boolean;
  reasonDetail: string;
  returnFee: number;
  pickup: {
    courier: string;
    trackingNumber: string;
    visitFrom: string;
    visitTo: string;
    receiverName: string;
    receiverPhone: string;
    address: string;
    message: string;
  } | null;
  refund: {
    productAmount: number;
    couponReclaim: number;
    pointReclaim: number;
    returnFee: number;
    finalAmount: number;
    method: string;
    methodDetail: string;
    timing: string;
  };
};

export interface MyOrderPort {
  /** order-service GET /api/v1/orders?status=PAID 로 센다 (완료) */
  getSummary(viewer: UserViewer): Promise<ApiResponse<MyOrderSummary>>;
  /** GET /api/v1/orders (완료). 탭 나누기·검색은 받은 목록으로 한다 */
  getOrders(viewer: UserViewer, query: MyOrderQuery): Promise<ApiResponse<MyOrderList>>;
  /** GET /api/v1/orders/{orderId} + GET /api/v1/payments/orders/{orderId} → /payments/{paymentId} (완료) */
  getOrder(viewer: UserViewer, orderId: string): Promise<ApiResponse<MyOrderDetail>>;
  /** POST /api/v1/orders (완료) */
  createOrder(
    viewer: UserViewer,
    request: CreateOrderRequest,
    idempotencyKey: string
  ): Promise<ApiResponse<CreatedOrder>>;
  /** POST /api/v1/orders/{orderId}/cancel (완료) */
  cancelOrder(
    viewer: UserViewer,
    orderId: string,
    reasonDetail: string
  ): Promise<ApiResponse<OrderCancelResult>>;
  /** 구매 확정 (백엔드 없음) */
  confirmPurchase(viewer: UserViewer, orderId: string): Promise<ApiResponse<null>>;
  /** 배송 조회. api 모드는 GET /api/v1/orders/{orderId} 의 배송 상태 */
  getDelivery(
    viewer: UserViewer,
    orderId: string,
    orderShopId?: string
  ): Promise<ApiResponse<MyDeliveryTracking>>;
  /** 반품 신청 (백엔드 없음) */
  requestReturn(
    viewer: UserViewer,
    orderId: string,
    request: CreateReturnRequest
  ): Promise<ApiResponse<MyReturnClaim>>;
  /** GET /api/v1/orders/{orderId}/returns/{returnId} */
  getReturn(
    viewer: UserViewer,
    orderId: string,
    claimId: string
  ): Promise<ApiResponse<MyReturnClaim>>;
}

export function pageOf<T>(content: T[], page: number, size: number): PageResult<T> {
  const totalElements = content.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / size));
  return {
    content: content.slice(page * size, page * size + size),
    page,
    size,
    totalElements,
    totalPages,
    hasNext: page < totalPages - 1,
  };
}
