import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";

type Access = "full" | "assigned" | "denied";

/**
 * 기능별 오너 / 스태프 권한 (화면 정책. 사이드바 오너 전용 메뉴와 같은 기준)
 * - full: 허용(전체), assigned: 지정 허용, denied: 제한됨
 */
const MATRIX: { area: string; owner: Access; staff: Access }[] = [
  { area: "상품 등록 및 수정", owner: "full", staff: "assigned" },
  { area: "주문 & 배송 처리", owner: "full", staff: "assigned" },
  { area: "라이브 방송 & 숏폼 진행", owner: "full", staff: "assigned" },
  { area: "쇼핑몰 기본정보 수정", owner: "full", staff: "denied" },
  { area: "직원 초대 및 권한 제어", owner: "full", staff: "denied" },
];

const LABEL: Record<Access, string> = {
  full: "허용(전체)",
  assigned: "지정 허용",
  denied: "제한됨",
};

function AccessMark({ access }: { access: Access }) {
  return (
    <span
      className={cn(
        "mx-auto grid size-7 place-items-center rounded-full",
        access === "full" && "bg-owner text-primary",
        access === "assigned" && "bg-surface text-primary-deep",
        access === "denied" && "bg-surface text-neutral-400"
      )}
    >
      {access === "full" ? (
        <span className="size-2.5 rounded-full border-2 border-current" aria-hidden="true" />
      ) : access === "assigned" ? (
        <span className="size-2 rounded-full bg-current" aria-hidden="true" />
      ) : (
        <span className="text-xs font-bold" aria-hidden="true">
          ✕
        </span>
      )}
      <span className="sr-only">{LABEL[access]}</span>
    </span>
  );
}

/** 역할 및 권한 안내 매트릭스 (보기 전용) */
export function PermissionMatrix({ className }: { className?: string }) {
  return (
    <section className={className} aria-labelledby="staff-matrix">
      <h2
        id="staff-matrix"
        className="flex items-center gap-1.5 text-base font-medium text-neutral sm:text-lg"
      >
        <DashboardIcon name="table" size={17} className="text-secondary" />
        역할 및 권한 안내 매트릭스
      </h2>
      <p className="mt-1 text-xs text-neutral-500">기능별 오너 및 직원 권한 상세 대조표</p>

      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">기능별 오너와 스태프 권한</caption>
        <thead>
          <tr className="bg-page text-[11px] text-neutral-500">
            <th scope="col" className="rounded-l-lg px-3 py-2.5 font-medium">
              기능 영역
            </th>
            <th scope="col" className="px-2 py-2.5 text-center font-medium">
              오너
              <br />
              (OWNER)
            </th>
            <th scope="col" className="rounded-r-lg px-2 py-2.5 text-center font-medium">
              스태프
              <br />
              (STAFF)
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {MATRIX.map((row) => (
            <tr key={row.area}>
              <th scope="row" className="px-3 py-3.5 font-normal text-neutral">
                {row.area}
              </th>
              <td className="px-2 py-3.5 text-center">
                <AccessMark access={row.owner} />
              </td>
              <td className="px-2 py-3.5 text-center">
                <AccessMark access={row.staff} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3 text-[11px] text-neutral-500">
        <ul className="flex flex-wrap gap-3">
          <li className="inline-flex items-center gap-1">
            <span className="size-2.5 rounded-full bg-owner" aria-hidden="true" />
            허용 (전체)
          </li>
          <li className="inline-flex items-center gap-1">
            <span
              className="size-2.5 rounded-full bg-surface ring-1 ring-line"
              aria-hidden="true"
            />
            지정 허용
          </li>
          <li className="inline-flex items-center gap-1">
            <span aria-hidden="true">✕</span>
            제한됨
          </li>
        </ul>
        <span className="font-medium text-secondary">실시간 동기화됨</span>
      </div>
    </section>
  );
}
