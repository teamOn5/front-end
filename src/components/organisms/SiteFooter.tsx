export function SiteFooter() {
  return (
    <footer className="bg-surface-subtle">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 py-7 md:px-16">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <p className="font-display text-[28px] leading-[39px] font-bold tracking-[-1.4px] text-ink">
            livepick
          </p>
          <p className="text-[13px] font-medium leading-[18px] text-ink">
            서비스 소개&nbsp;&nbsp;&nbsp;&nbsp;입점 문의&nbsp;&nbsp;&nbsp;&nbsp;크리에이터
            지원&nbsp;&nbsp;&nbsp;&nbsp;고객센터
          </p>
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <p className="text-[13px] leading-[18px] text-muted">라이브로 연결되는 취향과 쇼핑.</p>
          <p className="text-[12px] leading-[17px] text-muted">
            이용약관&nbsp;&nbsp;&nbsp;&nbsp;개인정보처리방침&nbsp;&nbsp;&nbsp;&nbsp;쇼핑 안전 안내
          </p>
        </div>
        <p className="text-[11px] leading-[15px] text-muted md:text-right">
          LIVEPICK은 브랜드와 크리에이터, 시청자를 연결하는 라이브 커머스 중계 플랫폼입니다.
        </p>
        <p className="font-display text-[11px] leading-[15px] text-muted">
          © LIVEPICK. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
