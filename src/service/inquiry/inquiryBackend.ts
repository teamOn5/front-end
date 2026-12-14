import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/** utility-service 문의 API 의 응답 모양과 공통 조회 */

export type BackendInquirySubtype =
  | "ORDER"
  | "DELIVERY"
  | "PAYMENT"
  | "CANCEL_RETURN"
  | "PRODUCT"
  | "LIVE"
  | "SHORTFORM"
  | "USER"
  | "ETC";

/** InquiryListResponse */
export type BackendInquiry = {
  inquiryId: string;
  inquiryNo: string;
  inquiryType: "SHOP" | "SYSTEM";
  storeUuid: string | null;
  subtype: BackendInquirySubtype | null;
  relatedOrderNo: string | null;
  title: string | null;
  status: "DRAFT" | "WAITING" | "ANSWERED";
  createdAt: string;
  repliedAt: string | null;
};

/** InquiryDetailResponse */
export type BackendInquiryDetail = BackendInquiry & {
  content: string | null;
  replyContent: string | null;
  repliedByDisplayName: string | null;
};

const PAGE_SIZE = 100;
const MAX_PAGES = 5;

export const bearer = (accessToken: string | null | undefined) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

const hasZone = (value: string) => /(Z|[+-]\d{2}:?\d{2})$/.test(value);

/**
 * 서버 시각에는 시간대가 없고 칸마다 기준이 다르다.
 * 접수 시각(createdAt)은 서버 기본 시간대(UTC), 답변 시각(repliedAt)은 서울 시각으로 저장된다.
 */
export const createdIso = (value: string) => (hasZone(value) ? value : `${value}Z`);
export const repliedIso = (value: string) => (hasZone(value) ? value : `${value}+09:00`);

/**
 * 목록을 끝까지 읽는다 (최대 500건). 백엔드에 유형·기간·검색어 조건이 없어 거르기는 프론트에서 한다.
 * 임시저장(DRAFT) 문의는 화면에 없어 뺀다.
 */
export async function readAllInquiries(
  path: string,
  accessToken: string | null
): Promise<ApiResponse<BackendInquiry[]>> {
  const items: BackendInquiry[] = [];
  for (let page = 0; ; page += 1) {
    const response = await gatewayClient.get<PageResult<BackendInquiry>>(path, {
      headers: bearer(accessToken),
      params: { page, size: PAGE_SIZE },
    });
    if (!response.data) return { ...response, data: null };
    items.push(...response.data.content.filter((item) => item.status !== "DRAFT"));
    if (!response.data.hasNext || page + 1 >= MAX_PAGES) return { ...response, data: items };
  }
}

/** 목록에는 본문·답변이 없어 보이는 건만 상세를 읽어 붙인다. 못 읽으면 본문 없이 둔다 */
export function withDetails(
  items: BackendInquiry[],
  pathOf: (inquiryId: string) => string,
  accessToken: string | null
): Promise<BackendInquiryDetail[]> {
  return Promise.all(
    items.map(async (item) => {
      const { data } = await gatewayClient.get<BackendInquiryDetail>(pathOf(item.inquiryId), {
        headers: bearer(accessToken),
      });
      return data ?? { ...item, content: null, replyContent: null, repliedByDisplayName: null };
    })
  );
}
