export const metadata = { title: "정산 관리 | LIVE PICK" };

const STATS = ["이번 달 판매액", "플랫폼 수수료", "정산 예정 금액", "지급 완료 금액"];
const COLUMNS = ["정산 기간", "주문 수", "판매액", "환불", "수수료", "지급액", "상태", "지급일"];
const card = "rounded-2xl border border-line-soft bg-white";

/** 정산 관리 (오너 전용). 정산 API 가 없어 금액은 0, 내역은 비어 있다 */
export default function Page() {
  return (
    <section className="flex flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-2xl font-semibold text-neutral">정산 관리</h1>
        <p className="mt-1 text-[13px] text-neutral-500">판매 대금과 지급 내역을 확인합니다.</p>
      </header>
      <p
        role="status"
        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-800"
      >
        정산 API 가 아직 없어 금액이 0 으로 보여요.
      </p>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATS.map((label) => (
          <div key={label} className={`${card} px-5 py-4`}>
            <dt className="text-xs text-neutral-500">{label}</dt>
            <dd className="mt-1 text-xl font-extrabold text-neutral">₩0</dd>
          </div>
        ))}
      </dl>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[760px] text-left text-xs">
          <caption className="sr-only">정산 내역</caption>
          <thead className="border-b border-line-soft text-neutral-500">
            <tr>
              {COLUMNS.map((label) => (
                <th key={label} className="px-4 py-3 font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={COLUMNS.length} className="py-16 text-center text-neutral-500">
                정산 내역 0건
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
