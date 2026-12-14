import type {
  DeliveryStatus,
  OrderItem,
  OrderStatus,
  PurchaseChannel,
} from "@/service/order/my/myOrderPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

export type SellerRequest = { shopUuid: string; accessToken: string | null };

/** SellerOrderSummaryResponse (+ 화면용 값: 백엔드 목록에 없으면 null) */
export type SellerOrderRow = {
  orderShopId: string;
  orderId: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  deliveryStatus: DeliveryStatus;
  orderedAt: string;
  paidAt: string | null;
  receiverName: string;
  productAmount: number;
  discountAmount: number;
  deliveryFee: number;
  paymentAmount: number;
  items: OrderItem[];
  ordererName?: string | null;
  receiverPhone?: string | null;
  receiverAddress?: string | null;
  courierCompany?: string | null;
  trackingNumber?: string | null;
  /** 발주 확인 여부 (백엔드 없음) */
  confirmed?: boolean;
  /** 취소 요청 사유 */
  claimReason?: string | null;
};

/** SellerOrderDetailResponse */
export type SellerOrderDetail = {
  orderShopId: string;
  orderId: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  deliveryStatus: DeliveryStatus;
  orderedAt: string;
  paidAt: string | null;
  regularAmount: number;
  productAmount: number;
  discountAmount: number;
  deliveryFee: number;
  paymentAmount: number;
  delivery: {
    receiverName: string;
    receiverPhone: string;
    zipCode: string;
    address: string;
    addressDetail: string | null;
    deliveryRequest: string | null;
  } | null;
  items: OrderItem[];
};

/** 화면 상태 (발주/배송 단계) */
export type SellerOrderStage =
  "PAID" | "PREPARING" | "IN_DELIVERY" | "DELIVERED" | "CLAIM" | "CANCELED";

export type SellerChannel = "ALL" | "LIVE" | "SHORTFORM" | "STORE";

export type SellerOrderQuery = {
  stage: SellerOrderStage | "ALL";
  /** yyyy-MM-dd */
  from: string;
  to: string;
  keyword: string;
  channel: SellerChannel;
  courier: string;
  page: number;
  size: number;
};

export type SellerOrderCounts = {
  all: number;
  paid: number;
  unconfirmed: number;
  preparing: number;
  waitingTracking: number;
  inDelivery: number;
  delivered: number;
  claims: number;
  cancelClaims: number;
  returnClaims: number;
};

export type SellerDeliveryUpdate = {
  deliveryStatus: DeliveryStatus;
  courierCompany: string | null;
  trackingNumber: string | null;
};

/**
 * order-service 판매자 주문 (/api/v1/seller/shops/{shopId}/orders)
 * - 완료: 목록·상세·판매자 취소·배송 상태/송장 변경
 * - 백엔드 없음: 발주 확인, 등록한 택배사·송장 조회 (목록·상세 응답에 없다)
 */
/** 판매자가 보는 반품 접수 (order-service OrderReturnResponse) */
export type SellerReturn = {
  status: "REQUESTED" | "APPROVED" | "REJECTED" | "COMPLETED";
  reasonLabel: string;
  buyerFault: boolean;
  reasonDetail: string | null;
  pickupMethod: "COURIER_PICKUP" | "SELF_SEND";
  driverMessage: string | null;
  returnFee: number;
};

export interface SellerOrderPort {
  /** GET …/orders/{orderShopId}/return */
  getReturn(request: SellerRequest, orderShopId: string): Promise<ApiResponse<SellerReturn>>;
  /** POST …/return/approve · reject. rejectReason 이 null 이면 승인 */
  decideReturn(
    request: SellerRequest,
    orderShopId: string,
    rejectReason: string | null
  ): Promise<ApiResponse<null>>;
  getOrders(
    request: SellerRequest,
    query: SellerOrderQuery
  ): Promise<ApiResponse<PageResult<SellerOrderRow>>>;
  getCounts(request: SellerRequest): Promise<ApiResponse<SellerOrderCounts>>;
  getOrder(request: SellerRequest, orderShopId: string): Promise<ApiResponse<SellerOrderDetail>>;
  cancel(
    request: SellerRequest,
    orderShopId: string,
    reasonDetail: string
  ): Promise<ApiResponse<null>>;
  updateDelivery(
    request: SellerRequest,
    orderShopId: string,
    body: SellerDeliveryUpdate
  ): Promise<ApiResponse<null>>;
  confirmOrders(request: SellerRequest, orderShopIds: string[]): Promise<ApiResponse<null>>;
}

export const COURIERS = ["CJ대한통운", "우체국택배", "한진택배", "롯데택배", "로젠택배"] as const;

export type { PurchaseChannel };
