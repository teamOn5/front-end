"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import {
  confirmSellerOrdersAction,
  loadSellerOrdersAction,
  shipSellerOrdersAction,
  type SellerOrderBoardData,
} from "@/app/(seller)/studio/[shopUuid]/orders/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  StudioPagination,
  studioCardClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import {
  COURIERS,
  type SellerChannel,
  type SellerOrderQuery,
  type SellerOrderRow,
} from "@/service/order/seller/sellerOrderPort";
import {
  maskName,
  maskSellerPhone,
  sellerChannelOf,
  sellerStageOf,
} from "@/service/order/seller/sellerOrderRules";

import {
  CHANNEL_LABEL,
  SellerProductCell,
  StageBadge,
  shortTime,
  ymdOf,
  fieldClass,
} from "./sellerOrderUi";
import { TrackingModal } from "./TrackingModal";

const PERIODS = [
  { label: "오늘", days: 0 },
  { label: "1주일", days: 7 },
  { label: "1개월", days: 30 },
  { label: "3개월", days: 90 },
] as const;

const KEYWORD_TYPES = ["주문번호", "수령인", "상품명"] as const;

type Props = {
  shopUuid: string;
  initial: SellerOrderBoardData;
  initialQuery: SellerOrderQuery;
  now: number;
};

/** 주문 현황 및 발주/배송 관리 */
export function SellerOrderBoard({ shopUuid, initial, initialQuery, now }: Props) {
  const [data, setData] = useState(initial);
  const [query, setQuery] = useState(initialQuery);
  const [draft, setDraft] = useState(initialQuery);
  const [period, setPeriod] = useState<number | null>(90);
  const [keywordType, setKeywordType] = useState<(typeof KEYWORD_TYPES)[number]>("주문번호");
  const [selected, setSelected] = useState<string[]>([]);
  const [modalRows, setModalRows] = useState<SellerOrderRow[] | null>(null);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [pending, startTransition] = useTransition();

  const rows = data.page.content;
  const counts = data.counts;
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
      setNotice(done ? { tone: "success", text: done } : null);
    });
  };

  const pickPeriod = (days: number) => {
    setPeriod(days);
    setDraft((current) => ({ ...current, from: ymdOf(now - days * 86_400_000), to: ymdOf(now) }));
  };

  const reset = () => {
    setPeriod(90);
    setKeywordType("주문번호");
    setDraft(initialQuery);
    load(initialQuery);
  };

  const confirm = () => {
    const ids = picked
      .filter((row) => sellerStageOf(row) === "PAID" && !row.confirmed)
      .map((row) => row.orderShopId);
    if (ids.length === 0) {
      setNotice({ tone: "info", text: "발주 확인 전인 신규 주문을 선택해 주세요." });
      return;
    }
    startTransition(async () => {
      const result = await confirmSellerOrdersAction(shopUuid, ids);
      if (!result.ok) setNotice({ tone: "error", text: result.message });
      else load(query, `${ids.length}건 발주 확인을 완료했어요.`);
    });
  };

  const openTracking = () => {
    const targets = picked.filter((row) => ["PAID", "PREPARING"].includes(sellerStageOf(row)));
    if (targets.length === 0) {
      setNotice({ tone: "info", text: "송장을 입력할 결제완료·배송준비 주문을 선택해 주세요." });
      return;
    }
    setModalRows(targets);
  };

  const ship = () => {
    startTransition(async () => {
      const result = await shipSellerOrdersAction(
        shopUuid,
        picked
          .filter((row) => sellerStageOf(row) === "PREPARING")
          .map((row) => ({
            orderShopId: row.orderShopId,
            courierCompany: row.courierCompany ?? null,
            trackingNumber: row.trackingNumber ?? null,
          }))
      );
      if (!result.ok) setNotice({ tone: "info", text: result.message });
      else load(query, `${result.data.done}건을 배송 출고 처리했어요.`);
    });
  };

  const kpis: {
    label: string;
    value: number;
    sub: string;
    icon: DashboardIconName;
    tone?: "dark" | "danger";
  }[] = [
    {
      label: "신규 주문 (결제완료)",
      value: counts.paid,
      sub: "발주 확인이 필요한 주문",
      icon: "cart",
      tone: "dark",
    },
    {
      label: "발주 확인 대기",
      value: counts.unconfirmed,
      sub: "24시간 이내 확인 권장",
      icon: "clipboard",
    },
    {
      label: "배송 준비 (송장 대기)",
      value: counts.waitingTracking,
      sub: "송장 등록 후 출고",
      icon: "box",
    },
    { label: "배송중", value: counts.inDelivery, sub: "택배사 인계 완료", icon: "truck" },
    {
      label: "취소·반품 요청",
      value: counts.claims,
      sub: `취소 ${counts.cancelClaims} · 반품 ${counts.returnClaims}`,
      icon: "alert",
      tone: "danger",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <StudioPageHeading
        crumbs={["스튜디오", "주문 및 배송 관리"]}
        title="주문 현황 및 발주/배송 관리"
        description="신규 주문의 발주 확인부터 송장 등록, 배송 출고까지 한 화면에서 처리하세요."
        actions={
          <>
            <Link href={`/studio/${shopUuid}/orders/manage`} className={studioOutlineButtonClass}>
              <DashboardIcon name="list" size={15} />
              주문 관리 현황
            </Link>
            <button
              type="button"
              onClick={() => load(query)}
              disabled={pending}
              className={studioOutlineButtonClass}
            >
              <DashboardIcon name="refresh" size={15} />
              새로 고침
            </button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={
              kpi.tone === "dark"
                ? "rounded-2xl border border-primary bg-primary p-5 text-white shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)]"
                : cn(studioCardClass, "p-5")
            }
          >
            <div className="flex items-center justify-between gap-2">
              <p
                className={cn(
                  "text-xs font-medium",
                  kpi.tone === "dark" ? "text-white/80" : "text-neutral-700"
                )}
              >
                {kpi.label}
              </p>
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-lg",
                  kpi.tone === "dark"
                    ? "bg-white/15 text-white"
                    : kpi.tone === "danger"
                      ? "bg-danger/10 text-danger"
                      : "bg-page text-neutral-700"
                )}
              >
                <DashboardIcon name={kpi.icon} size={15} />
              </span>
            </div>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span
                className={cn(
                  "font-mono text-[30px] leading-none font-bold",
                  kpi.tone === "dark"
                    ? "text-white"
                    : kpi.tone === "danger"
                      ? "text-danger"
                      : "text-neutral"
                )}
              >
                {kpi.value.toLocaleString("ko-KR")}
              </span>
              <span
                className={cn(
                  "text-xs",
                  kpi.tone === "dark" ? "text-white/70" : "text-neutral-500"
                )}
              >
                건
              </span>
            </p>
            <p
              className={cn(
                "mt-3 border-t pt-2.5 text-[11px]",
                kpi.tone === "dark"
                  ? "border-white/15 text-white/70"
                  : "border-line-soft text-neutral-500"
              )}
            >
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      <form
        className={cn(studioCardClass, "flex flex-col gap-4 p-5 sm:p-6")}
        onSubmit={(event) => {
          event.preventDefault();
          load({ ...draft, page: 0 });
        }}
      >
        <h2 className="flex items-center gap-2 text-sm font-bold text-neutral">
          <DashboardIcon name="sliders" size={15} />
          상세 검색 필터
        </h2>
        <div className="grid gap-4 lg:grid-cols-[110px_1fr]">
          <p className="text-xs font-semibold text-neutral-700 lg:pt-2.5">조회 기간</p>
          <div className="flex flex-wrap items-center gap-2">
            {PERIODS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => pickPeriod(item.days)}
                className={cn(
                  "h-9 rounded-lg border px-3.5 text-xs font-semibold",
                  period === item.days
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-white text-neutral-700 hover:border-secondary"
                )}
              >
                {item.label}
              </button>
            ))}
            <input
              type="date"
              aria-label="시작일"
              value={draft.from}
              onChange={(event) => {
                setPeriod(null);
                setDraft({ ...draft, from: event.target.value });
              }}
              className={cn(fieldClass, "h-9 w-40 text-xs")}
            />
            <span className="text-xs text-neutral-400">~</span>
            <input
              type="date"
              aria-label="종료일"
              value={draft.to}
              onChange={(event) => {
                setPeriod(null);
                setDraft({ ...draft, to: event.target.value });
              }}
              className={cn(fieldClass, "h-9 w-40 text-xs")}
            />
          </div>

          <p className="text-xs font-semibold text-neutral-700 lg:pt-2.5">검색어</p>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="검색 기준"
              value={keywordType}
              onChange={(event) =>
                setKeywordType(event.target.value as (typeof KEYWORD_TYPES)[number])
              }
              className={cn(fieldClass, "h-9 w-32 text-xs")}
            >
              {KEYWORD_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
            <input
              value={draft.keyword}
              onChange={(event) => setDraft({ ...draft, keyword: event.target.value })}
              placeholder={`${keywordType}를 입력해 주세요`}
              maxLength={50}
              className={cn(fieldClass, "h-9 max-w-md flex-1 text-xs")}
            />
          </div>

          <p className="text-xs font-semibold text-neutral-700 lg:pt-2.5">유입 채널</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CHANNEL_LABEL) as SellerChannel[]).map((channel) => (
              <button
                key={channel}
                type="button"
                onClick={() => setDraft({ ...draft, channel })}
                className={cn(
                  "h-9 rounded-full border px-4 text-xs font-semibold",
                  draft.channel === channel
                    ? "border-secondary bg-tertiary text-secondary"
                    : "border-line bg-white text-neutral-700 hover:border-secondary"
                )}
              >
                {CHANNEL_LABEL[channel]}
              </button>
            ))}
          </div>

          <p className="text-xs font-semibold text-neutral-700 lg:pt-2.5">택배사</p>
          <select
            aria-label="택배사"
            value={draft.courier}
            onChange={(event) => setDraft({ ...draft, courier: event.target.value })}
            className={cn(fieldClass, "h-9 w-48 text-xs")}
          >
            <option value="">전체 택배사</option>
            {COURIERS.map((courier) => (
              <option key={courier}>{courier}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 border-t border-line-soft pt-4">
          <button
            type="button"
            onClick={reset}
            disabled={pending}
            className={cn(studioOutlineButtonClass, "h-10")}
          >
            <DashboardIcon name="refresh" size={14} />
            초기화
          </button>
          <button type="submit" disabled={pending} className={cn(studioPrimaryButtonClass, "h-10")}>
            <DashboardIcon name="search" size={14} />
            검색
          </button>
        </div>
      </form>

      <StudioNoticeBar notice={notice} />

      <div className={cn(studioCardClass, "overflow-hidden")}>
        <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-bold text-neutral">
            검색 결과{" "}
            <span className="text-secondary">
              {data.page.totalElements.toLocaleString("ko-KR")}
            </span>
            건
            {selected.length > 0 ? (
              <span className="ml-2 text-xs font-medium text-neutral-500">
                ({selected.length}건 선택)
              </span>
            ) : null}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirm}
              disabled={pending}
              className={cn(studioOutlineButtonClass, "h-9 text-xs")}
            >
              <DashboardIcon name="checkDouble" size={14} />
              발주확인
            </button>
            <button
              type="button"
              onClick={openTracking}
              disabled={pending}
              className={cn(studioOutlineButtonClass, "h-9 text-xs")}
            >
              <DashboardIcon name="edit" size={14} />
              송장 입력
            </button>
            <button
              type="button"
              onClick={ship}
              disabled={pending}
              className={cn(studioPrimaryButtonClass, "h-9 text-xs")}
            >
              <DashboardIcon name="truck" size={14} />
              배송출고
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={cn(studioOutlineButtonClass, "h-9 text-xs")}
            >
              <DashboardIcon name="printer" size={14} />
              인쇄
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-xs">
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
                <th className="px-3 py-3 font-medium">주문번호 / 일시</th>
                <th className="px-3 py-3 font-medium">유입 채널</th>
                <th className="px-3 py-3 font-medium">상품 정보</th>
                <th className="px-3 py-3 text-right font-medium">수량 / 결제금액</th>
                <th className="px-3 py-3 font-medium">수령인 / 연락처</th>
                <th className="px-3 py-3 font-medium">상태</th>
                <th className="px-3 py-3 font-medium">택배사 / 송장</th>
              </tr>
            </thead>
            <tbody className={cn(pending && "opacity-60")}>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-sm text-neutral-500">
                    조건에 맞는 주문이 없어요.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const checked = selected.includes(row.orderShopId);
                  const channel = sellerChannelOf(row);
                  return (
                    <tr
                      key={row.orderShopId}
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
                      <td className="px-3 py-3">
                        <p className="font-mono text-[11px] font-semibold text-neutral">
                          {row.orderNumber}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                          {shortTime(row.orderedAt)}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            channel === "LIVE"
                              ? "bg-danger/10 text-danger"
                              : channel === "SHORTFORM"
                                ? "bg-tertiary text-secondary"
                                : "bg-surface text-neutral-700"
                          )}
                        >
                          {channel === "LIVE" ? (
                            <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
                          ) : null}
                          {CHANNEL_LABEL[channel]}
                        </span>
                      </td>
                      <td className="max-w-[280px] px-3 py-3">
                        <SellerProductCell row={row} />
                      </td>
                      <td className="px-3 py-3 text-right">
                        <p className="text-[11px] text-neutral-500">
                          {row.items.reduce((sum, item) => sum + item.quantity, 0)}개
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-semibold text-neutral">
                          {formatPrice(row.paymentAmount)}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs text-neutral">{maskName(row.receiverName)}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                          {maskSellerPhone(row.receiverPhone)}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <StageBadge row={row} />
                      </td>
                      <td className="px-3 py-3">
                        {row.trackingNumber ? (
                          <>
                            <p className="text-[11px] text-neutral-700">{row.courierCompany}</p>
                            <p className="mt-0.5 font-mono text-[11px] text-secondary">
                              {row.trackingNumber}
                            </p>
                          </>
                        ) : ["PAID", "PREPARING"].includes(sellerStageOf(row)) ? (
                          <button
                            type="button"
                            onClick={() => setModalRows([row])}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-dashed border-line px-2.5 text-[11px] font-semibold text-neutral-700 hover:border-secondary hover:text-secondary"
                          >
                            <DashboardIcon name="plus" size={12} />
                            송장 입력
                          </button>
                        ) : (
                          <span className="text-[11px] text-neutral-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-line-soft px-5 py-4 sm:flex-row">
          <p className="text-[11px] text-neutral-500">
            {data.page.totalElements > 0
              ? `${query.page * query.size + 1}-${Math.min((query.page + 1) * query.size, data.page.totalElements)} / ${data.page.totalElements}건`
              : "0건"}
          </p>
          <StudioPagination
            page={query.page}
            totalPages={data.page.totalPages}
            onChange={(page) => load({ ...query, page })}
            disabled={pending}
          />
        </div>
      </div>

      <div className="flex gap-3 rounded-2xl bg-surface px-5 py-4">
        <DashboardIcon name="info" size={16} className="mt-0.5 shrink-0 text-secondary" />
        <ul className="flex flex-col gap-1 text-[11px] leading-5 text-neutral-700">
          <li>
            결제완료 주문은 24시간 이내에 발주 확인하고, 영업일 기준 2일 이내에 출고해 주세요.
          </li>
          <li>
            송장을 등록하면 주문이 배송중으로 바뀌고 고객에게 배송 시작 푸시 알림이 발송됩니다.
          </li>
          <li>개인정보 보호를 위해 수령인 이름과 연락처는 일부 가려서 표시됩니다.</li>
        </ul>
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
