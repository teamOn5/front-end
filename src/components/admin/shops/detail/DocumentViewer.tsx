"use client";

import { useRef, useState } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { adminCardClass, adminIconButtonClass } from "@/components/admin/common/adminUi";
import { formatAdminDate } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import type { ShopApplicationDetail } from "@/service/admin/review/shopReviewPort";

const ZOOM_MIN = 50;
const ZOOM_MAX = 200;
const ZOOM_STEP = 10;

/**
 * 첨부 서류 뷰어 (사업자등록증).
 * 서류 파일 API 가 없어 신청 정보로 그린 예시 미리보기를 보여 준다. 확대·축소·회전·전체화면은 동작하고
 * 다운로드는 파일이 없어 막아 둔다.
 */
export function DocumentViewer({ application }: { application: ShopApplicationDetail }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const { document: doc } = application;

  const rows: [string, string, boolean?][] = [
    ["등록번호", application.businessNumber, true],
    ["법인명(단체명)", application.corporateName],
    ["대표자", application.representative.split("").join(" ")],
    ["사업장 소재지", doc.address],
    ["사업의 종류", doc.businessKind],
  ];

  function fullscreen() {
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.requestFullscreen?.();
  }

  return (
    <section className={cn(adminCardClass, "overflow-hidden")} aria-label="첨부 서류 뷰어">
      <div className="flex flex-col gap-2 border-b border-line-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
          <AdminIcon name="filePdf" size={17} className="shrink-0 text-danger" />
          <span className="font-medium text-neutral">첨부 서류 뷰어: {doc.fileName}</span>
          <span className="font-mono text-[11px] text-neutral-400">
            ({doc.sizeLabel}, {doc.hashLabel})
          </span>
          <span className="rounded bg-page px-1.5 py-0.5 text-[10px] font-semibold text-neutral-500 ring-1 ring-line">
            예시 미리보기 · 파일 연동 전
          </span>
        </p>
        <div className="flex items-center gap-1.5" role="toolbar" aria-label="서류 보기 도구">
          <button
            type="button"
            className={adminIconButtonClass}
            aria-label="축소"
            disabled={zoom <= ZOOM_MIN}
            onClick={() => setZoom((value) => Math.max(ZOOM_MIN, value - ZOOM_STEP))}
          >
            <AdminIcon name="zoomOut" size={16} />
          </button>
          <span className="w-12 rounded-md border border-line-soft py-1 text-center font-mono text-[11px] text-neutral-700">
            {zoom}%
          </span>
          <button
            type="button"
            className={adminIconButtonClass}
            aria-label="확대"
            disabled={zoom >= ZOOM_MAX}
            onClick={() => setZoom((value) => Math.min(ZOOM_MAX, value + ZOOM_STEP))}
          >
            <AdminIcon name="zoomIn" size={16} />
          </button>
          <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
          <button
            type="button"
            className={adminIconButtonClass}
            aria-label="90도 회전"
            onClick={() => setRotation((value) => (value + 90) % 360)}
          >
            <AdminIcon name="rotate" size={16} />
          </button>
          <button
            type="button"
            className={adminIconButtonClass}
            aria-label="전체화면"
            onClick={fullscreen}
          >
            <AdminIcon name="expand" size={16} />
          </button>
          <button
            type="button"
            className={adminIconButtonClass}
            aria-label="다운로드 (서류 파일 연동 전)"
            title="서류 파일 연동 전이라 받을 수 없어요"
            disabled
          >
            <AdminIcon name="download" size={16} />
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        className="flex max-h-[720px] justify-center overflow-auto bg-neutral-100/70 px-3 py-6 sm:px-6 sm:py-8"
      >
        <div
          className="w-full max-w-[560px] shrink-0 origin-top transition-transform duration-200"
          style={{ transform: `scale(${zoom / 100}) rotate(${rotation}deg)` }}
        >
          <article className="w-full bg-white p-3 shadow-lg sm:p-4">
            <div className="border border-line px-4 py-6 sm:px-6">
              <div className="relative text-center">
                <h3 className="font-serif text-2xl tracking-[0.5em] text-neutral sm:text-[26px]">
                  사업자등록증
                </h3>
                <p className="mt-1 text-xs text-neutral-500">(법인사업자)</p>
                <div className="absolute top-0 right-0 hidden rotate-[-4deg] rounded-sm border-2 border-dashed border-secondary px-2.5 py-1 text-center text-secondary sm:block">
                  <p className="font-mono text-[9px] font-bold">[ HOMETAX VERIFIED ]</p>
                  <p className="text-[8px]">국세청 전산 정상 등록</p>
                </div>
              </div>

              <dl className="mt-6 border-y-2 border-neutral text-[12px] sm:text-[13px]">
                {rows.map(([label, value, strong]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[96px_1fr] gap-2 border-b border-line-soft px-2 py-2.5 last:border-b-0 sm:grid-cols-[120px_1fr]"
                  >
                    <dt className="text-neutral-500">{label}:</dt>
                    <dd className={cn("break-keep text-neutral", strong && "font-mono font-bold")}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 flex items-center justify-between text-[11px] text-neutral-500">
                <span>발행세무서: {doc.taxOffice}</span>
                <span className="font-mono">발급일자: {formatAdminDate(doc.issuedAt)}</span>
              </div>

              <p className="mt-6 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary px-3 py-1 text-[11px] font-medium text-secondary ring-1 ring-secondary/25">
                  <AdminIcon name="shieldCheck" size={13} />
                  디지털 위변조 분석 결과: {doc.forgeryResult}
                </span>
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
