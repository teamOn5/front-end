"use client";

import Link from "next/link";
import { Fragment, useState, useTransition } from "react";

import {
  cancelSellerOrdersAction,
  completeDeliveryAction,
  loadSellerOrderAction,
  loadSellerOrdersAction,
  type SellerOrderBoardData,
} from "@/app/(seller)/studio/[shopUuid]/orders/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  StudioPagination,
  studioCardClass,
  studioOutlineButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import type {
  SellerOrderCounts,
  SellerOrderDetail,
  SellerOrderQuery,
  SellerOrderRow,
  SellerOrderStage,
} from "@/service/order/seller/sellerOrderPort";
import { maskName, maskSellerPhone, sellerStageOf } from "@/service/order/seller/sellerOrderRules";

import { SellerProductCell, StageBadge, shortTime, fieldClass } from "./sellerOrderUi";
import { SellerReturnPanel } from "./SellerReturnPanel";
import { TrackingModal } from "./TrackingModal";

const TABS: { stage: SellerOrderQuery["stage"]; label: string; count: keyof SellerOrderCounts }[] =
  [
    { stage: "ALL", label: "전체", count: "all" },
    { stage: "PAID", label: "결제완료", count: "paid" },
    { stage: "PREPARING", label: "배송준비", count: "preparing" },
    { stage: "IN_DELIVERY", label: "배송중", count: "inDelivery" },
    { stage: "DELIVERED", label: "배송완료", count: "delivered" },
    { stage: "CLAIM", label: "취소/반품", count: "claims" },
  ];

const CANCELABLE: SellerOrderStage[] = ["PAID", "PREPARING", "CLAIM"];

/** 주문 상태 기준 결제 상태 */
function sellerPaymentLabel({ orderStatus, paidAt }: SellerOrderDetail) {
  if (orderStatus === "CANCEL_REQUESTED") return "환불 처리중";
  if (orderStatus === "CANCELED") return paidAt ? "취소 · 환불 완료" : "결제 전 취소";
  if (orderStatus === "PARTIALLY_CANCELED") return "부분 취소";
  return paidAt ? "결제 완료" : "결제 대기";
}

type Props = {
  shopUuid: string;
  initial: SellerOrderBoardData;
  initialQuery: SellerOrderQuery;
  now: number;
};

/** 주문 관리 현황 (상태 탭·목록·취소/환불 접수) */
export function SellerOrderManage({ shopUuid, initial, initialQuery, now }: Props) {
  const [data, setData] = useState(initial);
  const [query, setQuery] = useState(initialQuery);
  const [keyword, setKeyword] = useState(initialQuery.keyword);
  const [selected, setSelected] = useState<string[]>([]);
  const [opened, setOpened] = useState<string | null>(null);
  const [detail, setDetail] = useState<SellerOrderDetail | null>(null);
  const [modalRows, setModalRows] = useState<SellerOrderRow[] | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [pending, startTransition] = useTransition();

  const rows = data.page.content;
  const picked = rows.filter((row) => selected.includes(row.orderShopId));
  const allChecked = rows.length > 0 && rows.every((row) => selected.includes(row.orderShopId));

  const load = (next: SellerOrderQuery, done?: string) => {
    startTransition(async () => {
      const result = await loadSellerOrdersAction(shopUuid, next);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setData(result.data);
      setQuery(next);
      setSelected([]);
      setOpened(null);
      setNotice(done ? { tone: "success", text: done } : null);
    });
  };

  const toggleDetail = (orderShopId: string) => {
    const next = opened === orderShopId ? null : orderShopId;
    setOpened(next);
    setDetail(null);
    if (!next) return;
    startTransition(async () => {
      const result = await loadSellerOrderAction(shopUuid, next);
      if (result.ok) setDetail(result.data);
      else setNotice({ tone: "error", text: result.message });
    });
  };

  const complete = (row: SellerOrderRow) => {
    if (!window.confirm(`${row.orderNumber} 주문을 배송 완료로 처리할까요?`)) return;
    startTransition(async () => {
      const result = await completeDeliveryAction(shopUuid, row.orderShopId);
      if (!result.ok) setNotice({ tone: "error", text: result.message });
      else load(query, "배송 완료로 처리했어요.");
    });
  };

  const cancel = () => {
    const ids = picked
      .filter((row) => CANCELABLE.includes(sellerStageOf(row)))
      .map((row) => row.orderShopId);
    if (ids.length === 0) {
      setNotice({
        tone: "info",
        text: "배송 출고 전 주문 또는 취소 요청 주문만 취소/환불 접수할 수 있어요.",
      });
      return;
    }
    startTransition(async () => {
      const result = await cancelSellerOrdersAction(shopUuid, ids, reason);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setCanceling(false);
      setReason("");
      load(query, `${result.data.done}건 취소/환불 접수를 완료했어요.`);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <StudioPageHeading
        crumbs={["스튜디오", "주문 및 배송 관리", "주문 관리 현황"]}
        title="주문 관리 현황"
        description="주문 상태별로 확인하고 송장 입력, 취소/환불 접수를 처리하세요."
        actions={
          <Link href={`/studio/${shopUuid}/orders`} className={studioOutlineButtonClass}>
            <DashboardIcon name="arrowLeft" size={15} />
            발주/배송 관리로 돌아가기
          </Link>
        }
      />

      <div className={cn(studioCardClass, "overflow-hidden")}>
        <div className="flex flex-col gap-3 border-b border-line-soft px-5 pt-4 lg:flex-row lg:items-end lg:justify-between">
          <div role="tablist" aria-label="주문 상태" className="-mb-px flex gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const active = query.stage === tab.stage;
              return (
                <button
                  key={tab.stage}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => load({ ...query, stage: tab.stage, page: 0 })}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 pb-3 text-sm font-semibold whitespace-nowrap",
                    active
                      ? "border-primary text-neutral"
                      : "border-transparent text-neutral-500 hover:text-neutral"
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-mono text-[10px]",
                      active
                        ? "bg-primary text-white"
                        : tab.stage === "CLAIM" && data.counts.claims > 0
                          ? "bg-danger/10 text-danger"
                          : "bg-surface text-neutral-500"
                    )}
                  >
                    {data.counts[tab.count]}
                  </span>
                </button>
              );
            })}
          </div>
          <form
            className="flex gap-2 pb-3"
            onSubmit={(event) => {
              event.preventDefault();
              load({ ...query, keyword, page: 0 });
            }}
          >
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="주문번호, 수령인, 상품명 검색"
              aria-label="주문 검색"
              maxLength={50}
              className={cn(fieldClass, "h-9 w-60 text-xs")}
            />
            <button
              type="submit"
              disabled={pending}
              aria-label="검색"
              className="grid size-9 place-items-center rounded-lg bg-primary text-white hover:bg-primary-800"
            >
              <DashboardIcon name="search" size={15} />
            </button>
          </form>
        </div>

        <StudioNoticeBar notice={notice} />

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-xs">
            <thead className="bg-page text-[11px] text-neutral-500">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="이 쪽 주문 모두 선택"
                    checked={allChecked}
                    onChange={() =>
                      setSelected(allChecked ? [] : rows.map((row) => row.orderShopId))
                    }
                    className="size-4 accent-primary"
                  />
                </th>
                <th className="px-3 py-3 font-medium">주문번호</th>
                <th className="px-3 py-3 font-medium">주문일시</th>
                <th className="px-3 py-3 font-medium">상품 정보</th>
                <th className="px-3 py-3 font-medium">주문자</th>
                <th className="px-3 py-3 text-right font-medium">결제금액</th>
                <th className="px-3 py-3 font-medium">상태</th>
                <th className="px-3 py-3 text-center font-medium">관리</th>
              </tr>
            </thead>
            <tbody className={cn(pending && "opacity-60")}>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-sm text-neutral-500">
                    해당 상태의 주문이 없어요.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const checked = selected.includes(row.orderShopId);
                  const stage = sellerStageOf(row);
                  const open = opened === row.orderShopId;
                  const loaded = open && detail?.orderShopId === row.orderShopId ? detail : null;
                  const delivery = loaded?.delivery;
                  return (
                    <Fragment key={row.orderShopId}>
                      <tr
                        className={cn(
                          "border-t border-line-soft align-middle",
                          checked && "bg-tertiary/40"
                        )}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            aria-label={`${row.orderNumber} 선택`}
                            checked={checked}
                            onChange={() =>
                              setSelected((current) =>
                                checked
                                  ? current.filter((id) => id !== row.orderShopId)
                                  : [...current, row.orderShopId]
                              )
                            }
                            className="size-4 accent-primary"
                          />
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] font-semibold whitespace-nowrap text-neutral">
                          {row.orderNumber}
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] whitespace-nowrap text-neutral-500">
                          {shortTime(row.orderedAt)}
                        </td>
                        <td className="max-w-[280px] px-3 py-3">
                          <SellerProductCell row={row} />
                        </td>
                        <td className="px-3 py-3 text-xs text-neutral">
                          {maskName(row.ordererName ?? row.receiverName)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-neutral">
                          {formatPrice(row.paymentAmount)}
                        </td>
                        <td className="px-3 py-3">
                          <StageBadge row={row} />
                          {row.claimReason ? (
                            <p className="mt-1 text-[10px] text-danger">{row.claimReason}</p>
                          ) : null}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-center gap-1.5">
                            {(stage === "PAID" || stage === "PREPARING") && !row.trackingNumber ? (
                              <button
                                type="button"
                                onClick={() => setModalRows([row])}
                                className="inline-flex h-8 items-center rounded-lg bg-primary px-2.5 text-[11px] font-semibold text-white hover:bg-primary-800"
                              >
                                송장입력
                              </button>
                            ) : null}
                            {stage === "IN_DELIVERY" ? (
                              <>
                                <button
                                  type="button"
                                  disabled={pending}
                                  onClick={() => setModalRows([row])}
                                  className="inline-flex h-8 items-center rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold whitespace-nowrap text-neutral-700 hover:border-secondary hover:text-secondary"
                                >
                                  송장수정
                                </button>
                                <button
                                  type="button"
                                  disabled={pending}
                                  onClick={() => complete(row)}
                                  className="inline-flex h-8 items-center rounded-lg bg-primary px-2.5 text-[11px] font-semibold whitespace-nowrap text-white hover:bg-primary-800 disabled:opacity-60"
                                >
                                  배송완료
                                </button>
                              </>
                            ) : null}
                            <button
                              type="button"
                              aria-expanded={open}
                              onClick={() => toggleDetail(row.orderShopId)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold text-neutral-700 hover:border-secondary hover:text-secondary"
                            >
                              상세보기
                              <DashboardIcon
                                name="chevronDown"
                                size={12}
                                className={cn("transition-transform", open && "rotate-180")}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {open ? (
                        <tr className="bg-page">
                          <td />
                          <td colSpan={7} className="px-3 py-4">
                            {row.deliveryStatus === "RETURN_REQUESTED" && (
                              <SellerReturnPanel
                                shopUuid={shopUuid}
                                orderShopId={row.orderShopId}
                                onDecided={(message) => load(query, message)}
                              />
                            )}
                            <dl className="grid gap-3 text-[11px] sm:grid-cols-4">
                              <div>
                                <dt className="text-neutral-500">수령인 / 연락처</dt>
                                <dd className="mt-1 text-neutral">
                                  {maskName(row.receiverName)} ·{" "}
                                  <span className="font-mono">
                                    {maskSellerPhone(delivery?.receiverPhone ?? row.receiverPhone)}
                                  </span>
                                </dd>
                              </div>
                              <div className="sm:col-span-2">
                                <dt className="text-neutral-500">배송지</dt>
                                <dd className="mt-1 text-neutral">
                                  {delivery
                                    ? `[${delivery.zipCode}] ${delivery.address} ${delivery.addressDetail ?? ""}`
                                    : (row.receiverAddress ?? "-")}
                                  {delivery?.deliveryRequest ? (
                                    <span className="mt-0.5 block text-neutral-500">
                                      요청: {delivery.deliveryRequest}
                                    </span>
                                  ) : null}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">택배사 / 송장</dt>
                                <dd className="mt-1 font-mono text-neutral">
                                  {row.trackingNumber
                                    ? `${row.courierCompany} ${row.trackingNumber}`
                                    : stage === "IN_DELIVERY" || stage === "DELIVERED"
                                      ? "조회 미지원"
                                      : "미등록"}
                                </dd>
                              </div>
                              {loaded ? (
                                <div className="sm:col-span-4">
                                  <dt className="text-neutral-500">결제 정보</dt>
                                  <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-neutral">
                                    <span className="font-semibold">
                                      {sellerPaymentLabel(loaded)}
                                    </span>
                                    <span>
                                      결제일시 {loaded.paidAt ? shortTime(loaded.paidAt) : "-"}
                                    </span>
                                    <span>상품 {formatPrice(loaded.productAmount)}</span>
                                    <span>할인 -{formatPrice(loaded.discountAmount)}</span>
                                    <span>배송비 {formatPrice(loaded.deliveryFee)}</span>
                                    <span className="font-semibold">
                                      결제금액 {formatPrice(loaded.paymentAmount)}
                                    </span>
                                  </dd>
                                </div>
                              ) : null}
                              <div className="sm:col-span-4">
                                <dt className="text-neutral-500">주문 상품</dt>
                                <dd className="mt-1 flex flex-col gap-1 text-neutral">
                                  {row.items.map((item) => (
                                    <span
                                      key={item.orderItemId}
                                      className="flex justify-between gap-3"
                                    >
                                      <span>
                                        {item.productName}{" "}
                                        <span className="text-neutral-500">
                                          / {item.optionName} × {item.quantity}
                                        </span>
                                      </span>
                                      <span className="font-mono">
                                        {formatPrice(item.lineAmount)}
                                      </span>
                                    </span>
                                  ))}
                                </dd>
                              </div>
                            </dl>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {canceling ? (
          <div className="flex flex-col gap-2 border-t border-line-soft bg-danger/5 px-5 py-4 sm:flex-row sm:items-center">
            <label htmlFor="cancel-reason" className="shrink-0 text-xs font-semibold text-danger">
              취소/환불 사유
            </label>
            <input
              id="cancel-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="예) 재고 소진으로 발송 불가"
              maxLength={500}
              className={cn(fieldClass, "h-9 flex-1 text-xs")}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCanceling(false)}
                className={cn(studioOutlineButtonClass, "h-9 text-xs")}
              >
                닫기
              </button>
              <button
                type="button"
                onClick={cancel}
                disabled={pending}
                className="inline-flex h-9 items-center rounded-lg bg-danger px-4 text-xs font-semibold text-white disabled:opacity-60"
              >
                {selected.length}건 취소/환불 접수
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-line-soft px-5 py-4 sm:flex-row">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-500">
              선택 <b className="text-neutral">{selected.length}</b>건
            </span>
            <button
              type="button"
              disabled={selected.length === 0 || pending}
              onClick={() => setCanceling(true)}
              className={cn(
                studioOutlineButtonClass,
                "h-9 text-xs hover:border-danger hover:text-danger"
              )}
            >
              <DashboardIcon name="x" size={13} />
              선택 취소/환불 접수
            </button>
            <button
              type="button"
              disabled={selected.length === 0 || pending}
              onClick={() =>
                setNotice({
                  tone: "info",
                  text: "배송지 변경은 고객의 변경 요청 문의를 확인한 뒤 출고 전까지 진행해 주세요.",
                })
              }
              className={cn(studioOutlineButtonClass, "h-9 text-xs")}
            >
              <DashboardIcon name="pin" size={13} />
              배송지 변경
            </button>
          </div>
          <StudioPagination
            page={query.page}
            totalPages={data.page.totalPages}
            onChange={(page) => load({ ...query, page })}
            disabled={pending}
          />
        </div>
      </div>

      {modalRows ? (
        <TrackingModal
          shopUuid={shopUuid}
          rows={modalRows}
          now={now}
          onClose={() => setModalRows(null)}
          onDone={(text) => {
            setModalRows(null);
            load(query, text);
          }}
        />
      ) : null}
    </div>
  );
}
