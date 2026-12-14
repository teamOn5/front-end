import type { MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { myOrderService } from "@/service/order/my";
import { mySubscriptionService } from "@/service/shop/mySubscription";
import { storefrontApi } from "@/service/shop/storefront/storefrontApi";
import { unsupported } from "@/service/unsupported";

import {
  bearer,
  readAllInquiries,
  createdIso,
  repliedIso,
  withDetails,
  type BackendInquiry,
  type BackendInquiryDetail,
  type BackendInquirySubtype,
} from "../inquiryBackend";
import type { InquiryOrderOption, MyInquiry, MyInquiryPort, MyInquiryType } from "./myInquiryPort";

const PATH = "/api/v1/inquiries";

const TYPE_OF: Record<BackendInquirySubtype, MyInquiryType> = {
  DELIVERY: "DELIVERY",
  ORDER: "ORDER",
  PAYMENT: "ORDER",
  CANCEL_RETURN: "CANCEL",
  LIVE: "LIVE",
  USER: "ACCOUNT",
  PRODUCT: "ETC",
  SHORTFORM: "ETC",
  ETC: "ETC",
};

const SUBTYPE_OF: Record<MyInquiryType, BackendInquirySubtype> = {
  DELIVERY: "DELIVERY",
  ORDER: "ORDER",
  CANCEL: "CANCEL_RETURN",
  LIVE: "LIVE",
  ACCOUNT: "USER",
  ETC: "ETC",
};

/** 주문서에서 문의에 연결할 수 있는 최근 주문 (쇼핑몰마다 한 줄). 못 읽으면 빈 목록 */
async function orderOptions(viewer: UserViewer): Promise<InquiryOrderOption[]> {
  const day = (value: number) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(value);
  const { data } = await myOrderService().getOrders(viewer, {
    tab: "ALL",
    from: day(Date.now() - 180 * 86_400_000),
    to: day(Date.now()),
    keyword: "",
    limit: 20,
  });
  return (data?.cards ?? []).flatMap(({ order, shop }) => {
    const first = shop.items[0];
    if (!first) return [];
    return [
      {
        shopUuid: shop.shopId,
        orderNumber: order.orderNumber,
        productName: first.productName,
        extraCount: shop.items.length - 1,
        thumbnailUrl: first.imageUrl,
        orderedAt: order.orderedAt,
        deliveryStatusLabel: DELIVERY_LABEL[shop.deliveryStatus] ?? "",
        quantity: first.quantity,
        price: first.lineAmount,
        sellerName: shop.shopName,
        fromLive: first.purchaseChannel === "LIVE",
      },
    ];
  });
}

const DELIVERY_LABEL: Record<string, string> = {
  BEFORE_PAYMENT: "결제 대기",
  READY_FOR_SHIPPING: "배송준비중",
  IN_DELIVERY: "배송중",
  DELIVERED: "배송완료",
  RETURN_REQUESTED: "반품요청",
  RETURNED: "반품완료",
  CANCELED: "취소",
};

/** 문의에는 쇼핑몰 ID 만 있어 이름을 shop-service 에서 읽는다 */
async function shopNames(ids: (string | null)[]) {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  const entries = await Promise.all(
    unique.map(async (id) => {
      const { data } = await storefrontApi.getShop(id);
      return [id, data?.shopName ?? null] as const;
    })
  );
  return new Map(entries);
}

function toMyInquiry(
  item: BackendInquiryDetail,
  shopName: string | null,
  orders: InquiryOrderOption[]
): MyInquiry {
  const platform = item.inquiryType === "SYSTEM";
  return {
    inquiryId: item.inquiryId,
    inquiryNumber: item.inquiryNo,
    type: TYPE_OF[item.subtype ?? "ETC"],
    status: item.status === "ANSWERED" ? "ANSWERED" : "WAITING",
    title: item.title ?? "",
    content: item.content ?? "",
    recipient: platform ? "PLATFORM" : "SHOP",
    shopUuid: item.storeUuid,
    shopName,
    order: orders.find((order) => order.orderNumber === item.relatedOrderNo) ?? null,
    // 상세 응답에 첨부 목록이 없다
    attachments: [],
    notifyChannelLabel: null,
    createdAt: createdIso(item.createdAt),
    answer: item.replyContent
      ? {
          responderName:
            item.repliedByDisplayName || (platform ? "LIVE PICK 고객센터" : shopName) || "판매자",
          answeredAt: item.repliedAt ? repliedIso(item.repliedAt) : createdIso(item.createdAt),
          content: item.replyContent,
          ticketStatusLabel: "답변 완료",
          shipping: null,
        }
      : null,
  };
}

const detailPath = (inquiryId: string) => `${PATH}/${encodeURIComponent(inquiryId)}`;

export const myInquiryApi: MyInquiryPort = {
  async getInquiries(viewer, { status, type, months, keyword, sort, page, size }) {
    const response = await readAllInquiries(`${PATH}/me`, viewer.accessToken);
    if (!response.data) return { ...response, data: null };
    const all = response.data;
    const since = Date.now() - months * 30 * 86_400_000;
    const word = keyword.toLowerCase();
    const answeredFirst = (item: BackendInquiry) =>
      Date.parse(item.repliedAt ? repliedIso(item.repliedAt) : createdIso(item.createdAt));
    const found = all
      .filter((item) => !status || item.status === status)
      .filter((item) => !type || TYPE_OF[item.subtype ?? "ETC"] === type)
      .filter((item) => Date.parse(createdIso(item.createdAt)) >= since)
      // 목록에 본문이 없어 검색은 제목 · 주문번호 · 문의번호로 한다
      .filter((item) =>
        [item.title, item.relatedOrderNo, item.inquiryNo].some((value) =>
          value?.toLowerCase().includes(word)
        )
      )
      .sort((a, b) =>
        sort === "CREATED_DESC"
          ? b.createdAt.localeCompare(a.createdAt)
          : answeredFirst(b) - answeredFirst(a)
      );
    const shown = found.slice(page * size, page * size + size);
    const [details, names, orders] = await Promise.all([
      withDetails(shown, detailPath, viewer.accessToken),
      shopNames(shown.map((item) => item.storeUuid)),
      shown.some((item) => item.relatedOrderNo) ? orderOptions(viewer) : [],
    ]);
    const waiting = all.filter((item) => item.status === "WAITING").length;
    return {
      ...response,
      data: {
        page: {
          content: details.map((item) =>
            toMyInquiry(item, names.get(item.storeUuid ?? "") ?? null, orders)
          ),
          page,
          size,
          totalElements: found.length,
          totalPages: Math.ceil(found.length / size),
          hasNext: (page + 1) * size < found.length,
        },
        counts: { all: all.length, waiting, answered: all.length - waiting },
      },
    };
  },
  async createInquiry(viewer, request) {
    const platform = request.recipient === "PLATFORM";
    const response = await gatewayClient.post<{
      inquiryId: string;
      inquiryNo: string;
      createdAt: string;
    }>(
      PATH,
      {
        type: SUBTYPE_OF[request.type],
        recipientType: platform ? "SYSTEM" : "SHOP",
        shopId: platform ? null : request.shopUuid,
        orderNo: request.orderNumber,
        title: request.title,
        content: request.content,
        attachmentMediaIds: request.attachmentMediaIds,
      },
      { headers: bearer(viewer.accessToken) }
    );
    if (!response.data) return { ...response, data: null };
    const data = toMyInquiry(
      {
        ...response.data,
        inquiryType: platform ? "SYSTEM" : "SHOP",
        storeUuid: request.shopUuid,
        subtype: SUBTYPE_OF[request.type],
        relatedOrderNo: request.orderNumber,
        title: request.title,
        content: request.content,
        status: "WAITING",
        repliedAt: null,
        replyContent: null,
        repliedByDisplayName: null,
      },
      null,
      []
    );
    return { ...response, data };
  },
  // 구독한 쇼핑몰과 주문한 쇼핑몰에 문의할 수 있다
  async getShopOptions(viewer) {
    const [subscriptions, orders] = await Promise.all([
      mySubscriptionService().getMySubscriptions(viewer),
      orderOptions(viewer),
    ]);
    const shops = new Map<string, string>();
    for (const shop of subscriptions.data ?? []) shops.set(shop.shopUuid, shop.shopName);
    for (const order of orders) shops.set(order.shopUuid, order.sellerName);
    return {
      ...subscriptions,
      data: [...shops].map(([shopUuid, shopName]) => ({ shopUuid, shopName })),
    };
  },
  async getOrderOptions(viewer) {
    return { status: 200, code: "OK", message: "", data: await orderOptions(viewer), errors: null };
  },
  // 상담 데스크 통계 API 는 없다 (화면은 그 칸을 숨긴다)
  async getDeskStats() {
    return unsupported("상담 데스크 통계는 아직 서버가 없어요.");
  },
  requestUploadUrl(viewer, request) {
    return gatewayClient.post<MediaUploadTicket>(`${PATH}/media/upload-url`, request, {
      headers: bearer(viewer.accessToken),
    });
  },
  completeUpload(viewer, uploadId) {
    return gatewayClient.post<UploadedMedia>(
      `${PATH}/media/${encodeURIComponent(uploadId)}/complete`,
      {},
      { headers: bearer(viewer.accessToken) }
    );
  },
};
