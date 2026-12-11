"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { changeShopStatusAction, verifyBusinessAction } from "@/actions/admin/shopApprovalActions";
import {
  AdminNoticeBar,
  adminCardClass,
  adminDangerButtonClass,
  adminInputClass,
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
  type AdminNotice,
} from "@/components/admin/common/adminUi";
import { cn } from "@/lib/cn";
import type { ActionResult } from "@/lib/media/mediaTypes";
import type { AdminShopDetail } from "@/service/admin/shopApproval/shopApprovalApi";

import { SHOP_STATUS_TEXT, VERIFICATION_TEXT } from "./ApiShopReviewList";

function Rows({ rows }: { rows: [string, string | null][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[140px_1fr]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-neutral-500">{label}</dt>
          <dd className="break-all text-neutral">{value || "-"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 서버 심사 상세: 사업자 인증 결과와 쇼핑몰 승인·정지를 저장한다 */
export function ApiShopReviewDetail({ shop }: { shop: AdminShopDetail }) {
  const [pending, start] = useTransition();
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState<AdminNotice>(null);
  const business = shop.businessInfo;

  function run(label: string, action: () => Promise<ActionResult<null>>) {
    if (!window.confirm(`${shop.shopName}: ${label} 처리할까요?`)) return;
    start(async () => {
      const response = await action();
      setNotice(
        response.ok
          ? { tone: "success", text: `${label} 처리했어요.` }
          : { tone: "error", text: response.message }
      );
    });
  }

  function reject() {
    if (!reason.trim()) {
      setNotice({ tone: "error", text: "반려 사유를 입력해 주세요." });
      return;
    }
    run("사업자 인증 반려", () => verifyBusinessAction(shop.shopUuid, "REJECTED", reason.trim()));
  }

  return (
    <div className="flex flex-col gap-5">
      <Link href="/admin/shops" className="text-xs text-neutral-500 hover:text-secondary">
        ← 입점 심사 목록
      </Link>
      <AdminNoticeBar notice={notice} />

      <section className={cn(adminCardClass, "flex flex-col gap-4 p-5")}>
        <h1 className="text-xl font-semibold text-neutral">
          {shop.shopName}{" "}
          <span className="text-sm text-secondary">{SHOP_STATUS_TEXT[shop.shopStatus]}</span>
        </h1>
        <Rows
          rows={[
            ["소개", shop.shopDescription],
            ["쇼핑몰 URL", shop.shopUrl],
            ["주소", shop.shopAddress],
            ["고객센터 전화", shop.customerServicePhone],
            ["고객센터 이메일", shop.customerServiceEmail],
          ]}
        />
        <div className="flex flex-wrap gap-2">
          {shop.shopStatus !== "ACTIVE" && shop.shopStatus !== "INACTIVE" && (
            <button
              type="button"
              disabled={pending}
              className={adminPrimaryButtonClass}
              onClick={() => run("승인", () => changeShopStatusAction(shop.shopUuid, "ACTIVE"))}
            >
              승인
            </button>
          )}
          {shop.shopStatus !== "SUSPENDED" && (
            <button
              type="button"
              disabled={pending}
              className={adminDangerButtonClass}
              onClick={() => run("정지", () => changeShopStatusAction(shop.shopUuid, "SUSPENDED"))}
            >
              정지
            </button>
          )}
        </div>
      </section>

      <section className={cn(adminCardClass, "flex flex-col gap-4 p-5")}>
        <h2 className="text-[15px] font-semibold text-neutral">사업자 정보</h2>
        {!business ? (
          <p className="text-sm text-neutral-500">등록된 사업자 정보가 없어요.</p>
        ) : (
          <>
            <Rows
              rows={[
                ["인증 상태", VERIFICATION_TEXT[business.verificationStatus]],
                ["반려 사유", business.rejectionReason],
                ["상호", business.businessName],
                ["대표자", business.representativeName],
                ["사업자등록번호", business.businessNumber],
                ["사업장 주소", business.businessAddress],
                ["통신판매업 신고번호", business.ecommerceLicenseNumber],
              ]}
            />
            <div className="flex flex-wrap gap-2">
              {[
                ["사업자등록증", business.businessCertificateUrl],
                ["통신판매업 신고증", business.salesLicenseUrl],
              ].map(([label, url]) =>
                url ? (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className={adminOutlineButtonClass}
                  >
                    {label} 열기
                  </a>
                ) : null
              )}
            </div>
            <input
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="반려할 때 사유를 입력하세요"
              aria-label="반려 사유"
              className={adminInputClass}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pending}
                className={adminPrimaryButtonClass}
                onClick={() =>
                  run("사업자 인증 완료", () =>
                    verifyBusinessAction(shop.shopUuid, "VERIFIED", null)
                  )
                }
              >
                인증 완료
              </button>
              <button
                type="button"
                disabled={pending}
                className={adminDangerButtonClass}
                onClick={reject}
              >
                인증 반려
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
