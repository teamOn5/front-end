import Link from "next/link";

export function SectionHeading({
  title,
  subtitle,
  href,
  action,
  pulse = false,
}: {
  title: string;
  subtitle: string;
  href: string;
  action: string;
  pulse?: boolean;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[30px] font-bold leading-[42px] tracking-[-1px] text-ink">
            {title}
          </h2>
          {pulse ? <span className="mb-1 size-2 rounded-full bg-status-live" aria-hidden /> : null}
        </div>
        <Link href={href} className="shrink-0 text-[13px] font-medium leading-[18px] text-ink">
          {action}
        </Link>
      </div>
      <p className="text-[14px] leading-5 text-muted">{subtitle}</p>
    </div>
  );
}
