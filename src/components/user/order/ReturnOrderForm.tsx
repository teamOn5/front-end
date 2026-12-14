"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { requestReturnAction } from "@/actions/user/orderActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { formatWon } from "@/lib/money";
import { formatFileSize } from "@/lib/user/mypageFormat";
import {
  RETURN_FEE,
  RETURN_REASONS,
  type MyOrderDetail,
  type ReturnReasonCode,
} from "@/service/order/my/myOrderPort";

import { OrderCard, ProductThumb } from "./orderUi";

const MAX_FILES = 5;
const MAX_BYTES = 20 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,video/mp4,video/quicktime";

type Picked = { name: string; size: number; preview: string | null };

/** 주문 상품 목록(반품할 상품 고르기) + 반품 사유 + 수거지 + 반품 환불 명세서 */
export function ReturnOrderForm({
  order,
  wholeShopOnly = false,
}: {
  order: MyOrderDetail;
  /** 진짜 백엔드: 쇼핑몰 묶음 전체만 반품. 사진 첨부 · 새 수거지는 없다 */
  wholeShopOnly?: boolean;
}) {
  const initialIds = (entry: MyOrderDetail["shops"][number] | null | undefined) =>
    new Set(
      (wholeShopOnly ? entry?.items : entry?.items.slice(0, 1))?.map((item) => item.orderItemId)
    );
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const shippedShops = order.shops.filter((shop) =>
    ["IN_DELIVERY", "DELIVERED", "READY_FOR_SHIPPING"].includes(shop.deliveryStatus)
  );
  const [shopId, setShopId] = useState(shippedShops[0]?.orderShopId ?? "");
  const shop = order.shops.find((entry) => entry.orderShopId === shopId) ?? null;
  const [itemIds, setItemIds] = useState<Set<string>>(() => initialIds(shop));
  const [reason, setReason] = useState<ReturnReasonCode>("DEFECT_SELLER");
  const [detail, setDetail] = useState("");
  const [files, setFiles] = useState<Picked[]>([]);
  const [pickup, setPickup] = useState<"ORIGIN" | "NEW">("ORIGIN");
  const [method, setMethod] = useState<"COURIER_PICKUP" | "SELF_SEND">("COURIER_PICKUP");
  const [message, setMessage] = useState(
    "문 앞 부재 시 경비실 위탁 (박스 겉면에 '반품' 표기 완료)"
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const reasonInfo = RETURN_REASONS.find((entry) => entry.code === reason)!;
  const items = shop?.items.filter((item) => itemIds.has(item.orderItemId)) ?? [];
  const productAmount = items.reduce((sum, item) => sum + item.lineAmount, 0);
  const coupon = items.reduce((sum, item) => sum + item.couponDiscountAmount, 0);
  const fee = reasonInfo.sellerFault ? 0 : RETURN_FEE;
  const refund = Math.max(0, productAmount - coupon - fee);
  const card = order.payment?.cardLabel ?? order.payment?.method ?? "원 결제수단";

  const toggleItem = (id: string, on: boolean) =>
    setItemIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= MAX_FILES)
        return setError(`증빙 파일은 ${MAX_FILES}개까지 올릴 수 있어요.`);
      if (file.size > MAX_BYTES) return setError(`${file.name}: 20MB 이하 파일만 올릴 수 있어요.`);
      next.push({
        name: file.name,
        size: file.size,
        preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      });
    }
    setError(null);
    setFiles(next);
  };

  const submit = () => {
    if (!shop) return setError("반품할 쇼핑몰 묶음을 골라 주세요.");
    setError(null);
    startTransition(async () => {
      const done = await requestReturnAction(order.orderId, {
        orderShopId: shop.orderShopId,
        orderItemIds: [...itemIds],
        reasonCode: reason,
        reasonDetail: detail,
        attachmentNames: files.map((file) => file.name),
        pickupAddressId: null,
        pickupMethod: method,
        driverMessage: message,
      });
      if (!done.ok) {
        setError(done.message);
        return;
      }
      router.push(orderRoutes.returnComplete(order.orderId, done.data.claimId));
    });
  };

  return (
    <>
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl text-neutral">
            주문 상품 목록
            <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] text-neutral-700">
              총 {items.length}종 / {shop?.items.length ?? 0}건
            </span>
          </h2>
          <p className="flex items-center gap-1.5 text-xs text-neutral-700">
            <DashboardIcon name="info" size={13} className="text-secondary" />
            {wholeShopOnly
              ? "반품은 쇼핑몰별 주문 전체 단위로 접수됩니다."
              : "체크박스를 선택하여 개별 품목 단위로 반품을 요청할 수 있습니다."}
          </p>
        </div>
        {order.shops.map((entry) => (
          <OrderCard key={entry.orderShopId} className="mt-4 overflow-hidden">
            <label className="flex items-center gap-3 bg-surface px-5 py-3.5 text-sm text-neutral">
              <input
                type="radio"
                name="return-shop"
                checked={entry.orderShopId === shopId}
                onChange={() => {
                  setShopId(entry.orderShopId);
                  setItemIds(initialIds(entry));
                }}
                className="size-4 accent-primary"
              />
              {entry.shopName}
            </label>
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-neutral-500">
                <tr className="border-b border-line-soft">
                  <th className="w-10 px-5 py-2.5" />
                  <th className="py-2.5 font-medium">상품 / 옵션 정보</th>
                  <th className="hidden py-2.5 font-medium sm:table-cell">수량</th>
                  <th className="hidden py-2.5 text-right font-medium sm:table-cell">
                    정상가/할인가
                  </th>
                  <th className="hidden py-2.5 text-right font-medium md:table-cell">쿠폰 혜택</th>
                  <th className="px-5 py-2.5 text-right font-medium">실 결제금액</th>
                </tr>
              </thead>
              <tbody>
                {entry.items.map((item) => (
                  <tr key={item.orderItemId} className="border-b border-line-soft last:border-b-0">
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        aria-label={`${item.productName} 반품 선택`}
                        disabled={wholeShopOnly || entry.orderShopId !== shopId}
                        checked={entry.orderShopId === shopId && itemIds.has(item.orderItemId)}
                        onChange={(event) => toggleItem(item.orderItemId, event.target.checked)}
                        className="size-4 accent-primary"
                      />
                    </td>
                    <td className="py-4">
                      <span className="flex items-center gap-3">
                        <ProductThumb src={item.imageUrl} alt={item.productName} size={48} />
                        <span className="min-w-0">
                          <span className="block font-mono text-[10px] text-neutral-500">
                            {item.sku ?? item.productId}
                          </span>
                          <span className="block text-neutral">{item.productName}</span>
                          <span className="block text-[11px] text-neutral-500">
                            옵션: {item.optionName ?? "-"}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="hidden py-4 sm:table-cell">{item.quantity}개</td>
                    <td className="hidden py-4 text-right font-mono sm:table-cell">
                      {item.regularUnitPrice > item.saleUnitPrice && (
                        <span className="block text-neutral-400 line-through">
                          {formatWon(item.regularUnitPrice * item.quantity)}
                        </span>
                      )}
                      {formatWon(item.lineAmount)}
                    </td>
                    <td className="hidden py-4 text-right md:table-cell">
                      {item.couponDiscountAmount > 0 ? (
                        <span className="font-mono text-danger">
                          -{formatWon(item.couponDiscountAmount)}
                        </span>
                      ) : (
                        <span className="text-neutral-400">적용 혜택 없음</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-semibold text-neutral">
                      {formatWon(item.lineAmount - item.couponDiscountAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </OrderCard>
        ))}
      </section>

      <OrderCard className="mt-8 px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl text-neutral">2. 반품 사유 작성</h2>
          <span className="rounded bg-surface px-2 py-1 font-mono text-[10px] text-neutral-500">
            REASON_CODE: {reason}
          </span>
        </div>
        <label className="mt-6 block text-xs text-neutral-700">
          반품 사유 분류 <span className="text-danger">*</span>
          <span className="relative mt-2 block">
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value as ReturnReasonCode)}
              className="h-12 w-full appearance-none rounded-xl bg-surface px-4 text-sm text-neutral outline-none focus:ring-2 focus:ring-secondary-300"
            >
              {RETURN_REASONS.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.label}
                </option>
              ))}
            </select>
            <DashboardIcon
              name="chevronDown"
              size={16}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
            />
          </span>
        </label>
        <p
          className={cn(
            "mt-4 flex gap-3 rounded-xl px-5 py-4 text-xs leading-5",
            reasonInfo.sellerFault
              ? "bg-accent-soft text-neutral-700"
              : "bg-[#fef3c7] text-[#92400e]"
          )}
        >
          <DashboardIcon name="checkCircle" size={17} className="shrink-0 text-secondary" />
          <span>
            <b className="block text-sm font-medium text-neutral">
              {reasonInfo.sellerFault
                ? "판매자 귀책 사유 적용 (반품 배송비 면제)"
                : `구매자 귀책 사유 (반품 배송비 ${formatWon(RETURN_FEE)} 차감)`}
            </b>
            {reasonInfo.sellerFault
              ? "선택하신 사유는 판매자 귀책으로 분류되어 기본 왕복 배송비는 전액 면제 처리됩니다. 단, 입고 후 검수 과정에서 실물 이상이 없거나 사용자 과실이 확인될 경우 왕복 배송비가 청구될 수 있습니다."
              : "단순 변심·사이즈 불만족 반품은 왕복 배송비가 환불 금액에서 차감됩니다."}
          </span>
        </p>
        <label className="mt-6 block text-xs text-neutral-700">
          <span className="flex justify-between">
            <span>
              상세 사유 입력 <span className="text-danger">*</span>
            </span>
            <span className="font-mono">{detail.length} / 500자</span>
          </span>
          <textarea
            value={detail}
            maxLength={500}
            onChange={(event) => setDetail(event.target.value)}
            placeholder="반품 사유를 자세히 적어 주세요. (500자 이내)"
            className="mt-2 h-28 w-full resize-none rounded-xl bg-surface px-4 py-3 text-sm text-neutral outline-none focus:ring-2 focus:ring-secondary-300"
          />
        </label>
        <div className={cn("mt-6", wholeShopOnly && "hidden")}>
          <p className="flex justify-between text-xs text-neutral-700">
            <span>
              증빙 사진 / 동영상 첨부 <span className="text-danger">*</span>
              {reasonInfo.sellerFault && (
                <span className="text-danger"> 불량 증빙 필수 (최소 1장)</span>
              )}
            </span>
            <span className="text-neutral-500">최대 5개 (개당 20MB)</span>
          </p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-2 flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-line bg-surface px-4 py-10 text-xs text-neutral-700 hover:bg-tertiary"
          >
            <DashboardIcon name="upload" size={22} className="text-secondary" />
            클릭하여 불량 상태 사진 또는 동영상을 업로드하세요
            <span className="text-[11px] text-neutral-500">
              JPG, PNG, MP4, MOV (디스플레이 불량 화면 및 시리얼 번호 포함 권장)
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT}
            multiple
            hidden
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          {files.length > 0 && (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                    {file.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={file.preview} alt="" className="size-full object-cover" />
                    ) : (
                      <DashboardIcon name="video" size={16} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block truncate text-neutral">{file.name}</span>
                    <span className="text-[11px] text-neutral-500">
                      {formatFileSize(file.size)} · 업로드 대기
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`${file.name} 빼기`}
                    onClick={() =>
                      setFiles((prev) => prev.filter((_, position) => position !== index))
                    }
                    className="text-neutral-500 hover:text-danger"
                  >
                    <DashboardIcon name="x" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </OrderCard>

      <OrderCard className="mt-8 px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl text-neutral">3. 수거지(반품 회수) 정보 설정</h2>
          <span className="rounded bg-surface px-2 py-1 font-mono text-[10px] text-neutral-500">
            LOGISTICS_DISPATCH: CJ_CORP
          </span>
        </div>
        <label className="mt-6 flex items-start gap-3 rounded-xl bg-surface px-5 py-4">
          <input
            type="radio"
            checked={pickup === "ORIGIN"}
            onChange={() => setPickup("ORIGIN")}
            className="mt-1 size-4 accent-primary"
          />
          <span className="min-w-0 flex-1 text-sm text-neutral">
            원 배송지로 방문 수거 요청
            <span className="mt-1 block text-xs text-neutral-700">
              [{order.receiver?.zipCode}] {order.receiver?.address} {order.receiver?.addressDetail}
            </span>
            <span className="text-[11px] text-neutral-500">
              수령인: {order.receiver?.name} ({order.receiver?.phone})
            </span>
          </span>
          <Link
            href={mypageRoutes.addresses}
            className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-[11px] text-neutral-700"
          >
            수거지 변경
          </Link>
        </label>
        <label
          className={cn(
            "mt-3 flex items-center gap-3 px-5 py-3 text-sm text-neutral-700",
            wholeShopOnly && "hidden"
          )}
        >
          <input
            type="radio"
            checked={pickup === "NEW"}
            onChange={() => setPickup("NEW")}
            className="size-4 accent-primary"
          />
          새로운 수거지로 방문 수거 요청 (신규 주소 등록)
        </label>
        {pickup === "NEW" && (
          <p className="ml-12 text-xs text-neutral-500">
            <Link href={mypageRoutes.addresses} className="text-secondary underline">
              배송지 관리
            </Link>
            에서 새 주소를 추가한 뒤 대표 배송지로 지정해 주세요.
          </p>
        )}
        <p className="mt-6 text-xs font-medium text-neutral">회수 방법 선택</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {[
            {
              value: "COURIER_PICKUP" as const,
              title: "전담 택배사 기사 수거",
              sub: "CJ대한통운 접수 영업일 1~2일 내 방문 수거 (송장 자동 생성)",
            },
            {
              value: "SELF_SEND" as const,
              title: "직접 발송 (타 택배)",
              sub: "고객 직접 발송 후 송장번호 별도 등록 (선불 결제)",
            },
          ].map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex items-start gap-3 rounded-xl px-5 py-4",
                method === option.value ? "bg-surface" : "bg-white ring-1 ring-line-soft"
              )}
            >
              <input
                type="radio"
                checked={method === option.value}
                onChange={() => setMethod(option.value)}
                className="mt-1 size-4 accent-primary"
              />
              <span className="text-sm text-neutral">
                {option.title}
                <span className="mt-1 block text-[11px] text-neutral-500">{option.sub}</span>
              </span>
            </label>
          ))}
        </div>
        <label className="mt-6 block text-xs font-medium text-neutral">
          기사님 전달사항
          <input
            value={message}
            maxLength={100}
            onChange={(event) => setMessage(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl bg-surface px-4 text-sm font-normal outline-none focus:ring-2 focus:ring-secondary-300"
          />
        </label>
      </OrderCard>

      <OrderCard className="mt-8 px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl text-neutral">
            <DashboardIcon name="fileText" size={19} />
            반품 및 환불 예정 명세서
          </h2>
          <span className="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[10px] text-secondary">
            CALC-RETURN-SYNC
          </span>
        </div>
        <dl className="mt-6 flex flex-col gap-3 text-xs">
          {[
            ["반품 대상 상품 금액 합계", formatWon(productAmount), ""],
            ["쿠폰 혜택 반환 (라이브 쿠폰 회수)", `-${formatWon(coupon)}`, "text-danger"],
            ["실 결제금액 기준 대상", formatWon(productAmount - coupon), ""],
          ].map(([label, value, tone]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-neutral-700">{label}</dt>
              <dd className={cn("font-mono text-neutral", tone)}>{value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3">
            <dt className="text-neutral-700">
              반품 배송비 (왕복 수거비){" "}
              {reasonInfo.sellerFault ? "[판매자 귀책 면제]" : "[구매자 부담]"}
            </dt>
            <dd className="font-mono text-neutral">
              {reasonInfo.sellerFault ? (
                <>
                  <span className="mr-2 text-neutral-400 line-through">
                    {formatWon(RETURN_FEE)}
                  </span>
                  ₩0
                </>
              ) : (
                <span className="text-danger">-{formatWon(RETURN_FEE)}</span>
              )}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-surface px-6 py-6">
          <span>
            <span className="block text-lg text-neutral">최종 환불 예정 금액</span>
            <span className="text-[11px] text-neutral-500">검수 완료 후 최종 확정</span>
          </span>
          <span className="text-[34px] font-bold text-neutral">{formatWon(refund)}</span>
        </div>
        <dl className="mt-4 flex flex-col gap-1.5 rounded-xl bg-surface px-6 py-4 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-neutral-700">원 결제 수단</dt>
            <dd className="text-right text-neutral">{card}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-neutral-700">환불 처리 일정</dt>
            <dd className="text-right text-neutral">검수 완료 후 2~3 영업일 내 카드 취소</dd>
          </div>
        </dl>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-[#fde8e8] px-4 py-3 text-xs text-danger">
            {error}
          </p>
        )}
        <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <button
            type="button"
            onClick={submit}
            disabled={pending || items.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary py-4 text-sm text-white hover:bg-primary-800 disabled:opacity-50"
          >
            <DashboardIcon name="checkCircle" size={17} />
            {pending ? "접수하는 중…" : "반품 신청 접수하기"}
          </button>
          <Link
            href={orderRoutes.detail(order.orderId)}
            className="flex items-center justify-center gap-2 rounded-xl bg-surface py-4 text-sm text-neutral hover:bg-tertiary"
          >
            <DashboardIcon name="arrowLeft" size={15} />
            주문 상세 화면으로 돌아가기
          </Link>
        </div>

        <p className="mt-8 text-xs font-medium text-neutral">반품 진행 프로세스 가이드</p>
        <ol className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["반품 접수", "기사 회수", "입고 검수", "환불 승인"].map((step, index) => (
            <li
              key={step}
              className={cn(
                "rounded-xl px-4 py-4 text-center",
                index === 0 ? "bg-primary text-white" : "bg-surface text-neutral-700"
              )}
            >
              <span className="block font-mono text-[10px] opacity-70">STEP {index + 1}</span>
              <span className="mt-1 block text-sm">{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 rounded-xl bg-surface px-6 py-5">
          <p className="flex items-center justify-between text-xs text-neutral">
            반품 검수 보증 SLA
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] text-secondary">
              48시간 보장제
            </span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
            <div className="h-full w-[85%] rounded-full bg-primary" />
          </div>
          <p className="mt-2 text-[11px] text-neutral-500">
            물류센터 도착 후 영업일 기준 48시간 이내 검수 미완료 시 전액 자동 환불됩니다.
          </p>
        </div>
      </OrderCard>
    </>
  );
}
