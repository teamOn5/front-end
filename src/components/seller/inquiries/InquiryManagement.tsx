"use client";

import { useRef, useState, useTransition } from "react";

import {
  exportInquiriesAction,
  getInquiryAction,
  loadInquiriesAction,
} from "@/app/(seller)/studio/[shopUuid]/inquiries/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { downloadCsv } from "@/lib/seller/csv";
import {
  INQUIRY_TYPE_TAG,
  type InquiryDetail,
  type InquiryList,
  type InquiryListQuery,
  type InquirySummary,
} from "@/service/inquiry/manage/inquiryManagePort";

import { InquiryDetailPanel } from "./InquiryDetailPanel";
import { InquiryKpiCards } from "./InquiryKpiCards";
import { InquiryListPanel } from "./InquiryListPanel";

type InquiryManagementProps = {
  shopUuid: string;
  sellerName: string;
  initialList: InquiryList;
  initialQuery: InquiryListQuery;
  initialSummary: InquirySummary;
  initialDetail: InquiryDetail | null;
  now: number;
};

/** 1:1 고객 문의 및 실시간 답변 관리 (오너·직원 공통) */
export function InquiryManagement({
  shopUuid,
  sellerName,
  initialList,
  initialQuery,
  initialSummary,
  initialDetail,
  now: initialNow,
}: InquiryManagementProps) {
  const [list, setList] = useState(initialList);
  const [query, setQuery] = useState(initialQuery);
  const [summary, setSummary] = useState(initialSummary);
  const [detail, setDetail] = useState(initialDetail);
  const [selectedId, setSelectedId] = useState(initialDetail?.inquiryId ?? null);
  const [now, setNow] = useState(initialNow);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [listLoading, startList] = useTransition();
  const [detailLoading, startDetail] = useTransition();
  const [exporting, startExport] = useTransition();
  const detailRef = useRef<HTMLDivElement>(null);

  const message = (tone: "success" | "error" | "info", text: string) => setNotice({ tone, text });

  const loadList = (next: InquiryListQuery) => {
    setQuery(next);
    startList(async () => {
      const result = await loadInquiriesAction(shopUuid, next);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setList(result.data);
      setNow(Date.now());
    });
  };

  const select = (inquiryId: string) => {
    setSelectedId(inquiryId);
    // 좁은 화면에서는 상세가 목록 아래에 있다 → 상세로 내려간다
    if (window.matchMedia("(max-width: 1023px)").matches) {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    startDetail(async () => {
      const result = await getInquiryAction(shopUuid, inquiryId);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setDetail(result.data);
    });
  };

  const exportCsv = () => {
    startExport(async () => {
      const result = await exportInquiriesAction(shopUuid);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      downloadCsv(`${shopUuid}-inquiries.csv`, [
        [
          "문의 번호",
          "접수 일시",
          "상태",
          "유형",
          "고객",
          "상품",
          "문의 내용",
          "답변",
          "답변 일시",
        ],
        ...result.data.map((item) => [
          item.inquiryNo,
          kstDateTime(item.createdAt),
          item.status === "WAITING" ? "미답변" : "답변완료",
          INQUIRY_TYPE_TAG[item.type],
          item.customerName,
          item.product?.productName ?? "",
          item.content,
          item.reply?.content ?? "",
          item.reply ? kstDateTime(item.reply.answeredAt) : "",
        ]),
      ]);
      message("success", `문의 내역 ${result.data.length}건을 내려받았어요.`);
    });
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={["고객 케어", "CS 관리", "1:1 고객 문의 및 답변 관리"]}
        title="1:1 고객 문의 및 실시간 답변 관리"
        description="라이브 방송 판매 상품, 배송 현황, 교환/반품 등 실시간 접수된 고객 문의를 즉각 확인하고 최적의 템플릿으로 신속하게 응대합니다."
        actions={
          <button
            type="button"
            onClick={exportCsv}
            className={studioPrimaryButtonClass}
            disabled={exporting}
          >
            <DashboardIcon name="download" size={16} />
            {exporting ? "준비 중…" : "문의 내역 엑셀 다운로드"}
          </button>
        }
      />

      <InquiryKpiCards summary={summary} />

      <StudioNoticeBar notice={notice} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-6">
        <InquiryListPanel
          list={list}
          query={query}
          now={now}
          selectedId={selectedId}
          loading={listLoading}
          onQuery={loadList}
          onSelect={select}
        />
        <div ref={detailRef} className="min-w-0 scroll-mt-[calc(var(--header-h)+1rem)]">
          <InquiryDetailPanel
            shopUuid={shopUuid}
            detail={detail}
            loading={detailLoading}
            sellerName={sellerName}
            now={now}
            onMessage={message}
            onReplied={(answered, latest) => {
              setDetail(answered);
              if (latest) setSummary(latest);
              loadList(query);
            }}
          />
        </div>
      </div>
    </div>
  );
}
