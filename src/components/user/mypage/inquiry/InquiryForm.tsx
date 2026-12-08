"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";

import {
  completeInquiryUploadAction,
  createInquiryAction,
  requestInquiryUploadAction,
} from "@/actions/user/mypageActions";
import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { buttonClass, inputClass, MypageCard } from "@/components/user/mypage/common/mypageUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { uploadMedia } from "@/lib/media/uploadMedia";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { formatDot, formatFileSize } from "@/lib/user/mypageFormat";
import {
  INQUIRY_ATTACHMENT_PURPOSE,
  INQUIRY_ATTACHMENT_RULE,
  MY_INQUIRY_TYPES,
  type InquiryOrderOption,
  type InquiryRecipient,
  type InquiryShopOption,
  type MyInquiryType,
} from "@/service/inquiry/my/myInquiryPort";

type Attachment = {
  key: string;
  file: File;
  status: "uploading" | "done" | "error";
  mediaId: string | null;
  message: string | null;
};

const TITLE_MAX = 50;
const CONTENT_MAX = 2000;
const CONTENT_MIN = 20;
const MB = 1024 * 1024;

function Section({
  step,
  title,
  required,
  optional,
  hint,
  children,
}: {
  step: string;
  title: string;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <MypageCard className="px-6 py-8 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-light text-neutral">
          <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
            {step}
          </span>
          {title}
          {required && <span className="text-danger">*</span>}
          {optional && (
            <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-neutral-700">
              선택사항
            </span>
          )}
        </h2>
        {hint && <span className="text-xs text-neutral-700">{hint}</span>}
      </div>
      {children}
    </MypageCard>
  );
}

/** 1:1 문의 작성 (유형 → 수신자·주문 → 제목·본문 → 첨부) */
export function InquiryForm({
  shops,
  orders,
}: {
  shops: InquiryShopOption[];
  orders: InquiryOrderOption[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<MyInquiryType>("DELIVERY");
  const [recipient, setRecipient] = useState<InquiryRecipient>("SHOP");
  const [shopUuid, setShopUuid] = useState<string>(shops[0]?.shopUuid ?? "");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const shopOrders =
    recipient === "SHOP" ? orders.filter((order) => order.shopUuid === shopUuid) : orders;
  const order = orders.find((item) => item.orderNumber === orderNumber) ?? null;
  const totalBytes = files.reduce((sum, item) => sum + item.file.size, 0);
  const uploading = files.some((item) => item.status === "uploading");

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setError(null);
    let used = totalBytes;
    let count = files.length;
    const added: Attachment[] = [];
    for (const file of Array.from(list)) {
      if (count >= INQUIRY_ATTACHMENT_RULE.maxCount) {
        setError(`첨부 파일은 ${INQUIRY_ATTACHMENT_RULE.maxCount}개까지 올릴 수 있어요.`);
        break;
      }
      if (used + file.size > INQUIRY_ATTACHMENT_RULE.maxTotalMb * MB) {
        setError(
          `첨부 파일은 모두 합쳐 ${INQUIRY_ATTACHMENT_RULE.maxTotalMb}MB 까지 올릴 수 있어요.`
        );
        break;
      }
      used += file.size;
      count += 1;
      added.push({
        key: `${file.name}-${file.size}-${Math.random()}`,
        file,
        status: "uploading",
        mediaId: null,
        message: null,
      });
    }
    if (added.length === 0) return;
    setFiles((prev) => [...prev, ...added]);
    for (const item of added) {
      void uploadMedia(item.file, {
        purpose: INQUIRY_ATTACHMENT_PURPOSE,
        rule: INQUIRY_ATTACHMENT_RULE,
        requestUploadUrl: requestInquiryUploadAction,
        completeUpload: completeInquiryUploadAction,
      }).then((result) =>
        setFiles((prev) =>
          prev.map((file) =>
            file.key !== item.key
              ? file
              : result.ok
                ? { ...file, status: "done", mediaId: result.data.mediaId }
                : { ...file, status: "error", message: result.message }
          )
        )
      );
    }
  };

  const submit = () => {
    setError(null);
    if (uploading) return setError("파일을 올리는 중이에요. 잠시 후 다시 눌러 주세요.");
    startTransition(async () => {
      const done = await createInquiryAction({
        type,
        recipient,
        shopUuid: recipient === "SHOP" ? shopUuid || null : null,
        orderNumber,
        title,
        content,
        attachmentMediaIds: files.flatMap((file) => (file.mediaId ? [file.mediaId] : [])),
      });
      if (!done.ok) return setError(done.message);
      router.push(mypageRoutes.inquiries);
      router.refresh();
    });
  };

  const selectClass = cn(inputClass, "appearance-none pr-10");
  const chevron = (
    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-neutral-700">
      <MypageIcon name="chevronDown" size={14} />
    </span>
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex flex-col gap-8"
    >
      <Section
        step="01"
        title="문의 유형 선택"
        required
        hint="정확한 유형 선택 시 전담 상담사에게 자동 배정됩니다"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MY_INQUIRY_TYPES.map((item) => {
            const active = item.code === type;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setType(item.code)}
                aria-pressed={active}
                className={cn(
                  "flex items-start justify-between gap-2 rounded-xl px-5 py-5 text-left transition-colors",
                  active ? "bg-primary text-white" : "bg-surface text-neutral hover:bg-tertiary"
                )}
              >
                <span>
                  <span className="flex items-center gap-2 text-[17px]">
                    <MypageIcon name={item.icon as MypageIconName} size={18} />
                    {item.label}
                    {item.code === "LIVE" && <span className="size-1.5 rounded-full bg-danger" />}
                  </span>
                  <span
                    className={cn(
                      "mt-2 block text-[11px]",
                      active ? "text-white/75" : "text-neutral-700"
                    )}
                  >
                    {item.hint}
                  </span>
                </span>
                {active ? (
                  <span className="text-accent">
                    <MypageIcon name="checkCircle" size={20} />
                  </span>
                ) : (
                  <span className="size-4 rounded-full border border-neutral-400" />
                )}
              </button>
            );
          })}
        </div>
      </Section>

      <Section
        step="02"
        title="문의 수신자 선택"
        required
        hint="쇼핑몰 문의 시 담당 쇼핑몰을 선택해주세요"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <span className="relative">
            <select
              value={recipient}
              onChange={(event) => {
                setRecipient(event.target.value as InquiryRecipient);
                setOrderNumber(null);
              }}
              aria-label="문의 수신자"
              className={selectClass}
            >
              <option value="SHOP">입점 쇼핑몰 (판매자)</option>
              <option value="PLATFORM">LIVE PICK 고객센터</option>
            </select>
            {chevron}
          </span>
          {recipient === "SHOP" ? (
            <span className="relative">
              <select
                value={shopUuid}
                onChange={(event) => {
                  setShopUuid(event.target.value);
                  setOrderNumber(null);
                }}
                aria-label="문의할 쇼핑몰"
                className={selectClass}
              >
                {shops.length === 0 && <option value="">구독·구매한 쇼핑몰이 없어요</option>}
                {shops.map((shop) => (
                  <option key={shop.shopUuid} value={shop.shopUuid}>
                    {shop.shopName}
                  </option>
                ))}
              </select>
              {chevron}
            </span>
          ) : (
            <p className="flex items-center rounded-lg bg-surface px-4 text-sm text-neutral-700">
              LIVE PICK 고객센터 상담사에게 전달됩니다
            </p>
          )}
        </div>

        <div className="mt-8 flex items-center gap-2">
          <h3 className="text-[17px] text-neutral">관련 주문 / 상품 선택</h3>
          <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-neutral-700">
            선택사항
          </span>
        </div>
        {order ? (
          <div className="mt-3 flex items-center gap-4 rounded-xl bg-surface px-4 py-3">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white">
              {order.thumbnailUrl && (
                <MypageImage
                  src={order.thumbnailUrl}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              )}
              {order.fromLive && (
                <span className="absolute bottom-1 left-1 rounded bg-primary px-1 text-[9px] font-bold text-white">
                  LIVE
                </span>
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-700">
                <b className="font-mono text-neutral">#{order.orderNumber}</b>
                {formatDot(order.orderedAt)} 결제완료
                <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] text-white">
                  {order.deliveryStatusLabel}
                </span>
              </p>
              <p className="mt-1 truncate text-[15px] text-neutral">{order.productName}</p>
              <p className="mt-0.5 text-[11px] text-neutral-700">
                수량 {order.quantity}개 /{" "}
                <span className="font-mono">{formatPrice(order.price)}</span> / 판매자:{" "}
                {order.sellerName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOrderNumber(null)}
              aria-label="주문 선택 해제"
              className="flex size-8 items-center justify-center rounded-md text-neutral-700 hover:bg-white"
            >
              <MypageIcon name="close" size={16} />
            </button>
          </div>
        ) : (
          <span className="relative mt-3 block">
            <select
              value=""
              onChange={(event) => setOrderNumber(event.target.value || null)}
              aria-label="관련 주문 선택"
              className={selectClass}
            >
              <option value="">
                {shopOrders.length ? "관련 주문을 선택해 주세요" : "선택할 수 있는 주문이 없어요"}
              </option>
              {shopOrders.map((item) => (
                <option key={item.orderNumber} value={item.orderNumber}>
                  #{item.orderNumber} · {item.productName}
                </option>
              ))}
            </select>
            {chevron}
          </span>
        )}
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-surface px-4 py-3 text-xs text-neutral-700">
          <MypageIcon name="info" size={15} />
          특정 주문 또는 라이브 방송 상품에 대한 문의 시 주문을 연동하시면 시스템 추적으로 2배 더
          신속한 처리가 가능합니다.
        </p>
      </Section>

      <Section
        step="03"
        title="문의 제목 및 본문 입력"
        required
        hint={<span className="font-mono">UTF-8 ENC</span>}
      >
        <label className="block">
          <span className="mb-2 flex items-center justify-between text-xs text-neutral-700">
            문의 제목
            <span className="font-mono">
              {title.length}/{TITLE_MAX}자
            </span>
          </span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value.slice(0, TITLE_MAX))}
            placeholder="문의 제목을 입력해 주세요"
            className={inputClass}
          />
        </label>
        <label className="mt-5 block">
          <span className="mb-2 flex items-center justify-between text-xs text-neutral-700">
            문의 상세 내용
            <span className="font-mono">
              {content.length}/{CONTENT_MAX}자 (최소 {CONTENT_MIN}자)
            </span>
          </span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value.slice(0, CONTENT_MAX))}
            rows={7}
            placeholder="문의하실 내용을 자세히 입력해 주세요."
            className={cn(inputClass, "resize-y leading-6")}
          />
        </label>
        {type === "DELIVERY" && (
          <p className="mt-4 flex gap-2 rounded-lg bg-accent-soft px-4 py-3 text-xs leading-5 text-neutral-700">
            <span className="text-secondary">
              <MypageIcon name="shieldCheck" size={16} />
            </span>
            <span>
              <b className="text-neutral">배송지 변경 안내:</b> 운송장 번호 부여 및 출고 전
              [배송준비중] 단계일 때에만 1:1 문의를 통해 즉시 배송지 변경이 반영됩니다.
              <br />
              이미 [배송중] 상태인 경우 택배사 고객센터로 직접 요청하셔야합니다.
            </span>
          </p>
        )}
      </Section>

      <Section
        step="04"
        title="사진 / 증빙 자료 첨부"
        optional
        hint={
          <span className="font-mono">
            용량 현황: <b className="text-neutral">{(totalBytes / MB).toFixed(2)} MB</b> /{" "}
            {INQUIRY_ATTACHMENT_RULE.maxTotalMb} MB | <b className="text-neutral">{files.length}</b>{" "}
            / {INQUIRY_ATTACHMENT_RULE.maxCount}개
          </span>
        }
      >
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "flex w-full flex-col items-center gap-2 rounded-xl px-4 py-10 text-center transition-colors",
            dragging ? "bg-tertiary" : "bg-surface hover:bg-tertiary/70"
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white text-neutral">
            <MypageIcon name="fileUp" size={20} />
          </span>
          <span className="mt-2 text-sm text-neutral">
            파일을 마우스로 끌어오거나 클릭하여 업로드하세요
          </span>
          <span className="text-xs text-neutral-700">
            지원 포맷: JPG, PNG, GIF, WEBP, PDF (최대 {INQUIRY_ATTACHMENT_RULE.maxCount}개 파일,
            개당 최대 {INQUIRY_ATTACHMENT_RULE.maxMb}MB)
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept={INQUIRY_ATTACHMENT_RULE.accept.join(",")}
          className="hidden"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        {files.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {files.map((item) => {
              const pdf = item.file.type === "application/pdf";
              return (
                <li
                  key={item.key}
                  className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3 text-sm"
                >
                  <MypageIcon name={pdf ? "file" : "image"} size={16} />
                  <span className="min-w-0 truncate text-neutral">{item.file.name}</span>
                  <span className="shrink-0 font-mono text-xs text-neutral-700">
                    {formatFileSize(item.file.size)}
                  </span>
                  {item.status === "done" && (
                    <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-secondary">
                      {pdf ? "DOC CHECKED" : "IMG VERIFIED"}
                    </span>
                  )}
                  {item.status === "uploading" && (
                    <span className="shrink-0 text-xs text-neutral-500">올리는 중…</span>
                  )}
                  {item.status === "error" && (
                    <span className="shrink-0 text-xs text-danger">{item.message}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((file) => file.key !== item.key))}
                    aria-label={`${item.file.name} 삭제`}
                    className="ml-auto flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-700 hover:bg-white"
                  >
                    <MypageIcon name="close" size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${Math.min(100, (totalBytes / (INQUIRY_ATTACHMENT_RULE.maxTotalMb * MB)) * 100)}%`,
            }}
          />
        </div>
      </Section>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <Link href={mypageRoutes.inquiries} className={buttonClass.ghost}>
          취소 및 목록으로
        </Link>
        <button
          type="submit"
          disabled={pending || uploading}
          className={cn(buttonClass.primary, "px-8 py-3")}
        >
          <MypageIcon name="send" size={16} />
          {pending ? "등록 중…" : "1:1 문의 등록하기"}
        </button>
      </div>
    </form>
  );
}
