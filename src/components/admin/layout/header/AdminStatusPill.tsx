import type { AdminConsole } from "@/service/admin/console/adminConsolePort";

/** ● STATUS: NORMAL | CPU 18% / MEM 32% */
export function AdminStatusPill({ console: data }: { console: AdminConsole }) {
  const normal = data.status === "NORMAL";
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-full border border-secondary/25 bg-tertiary/60 px-4 py-1.5 text-xs"
    >
      <span className="flex items-center gap-1.5 font-bold text-primary">
        <span
          className={normal ? "size-2 rounded-full bg-accent" : "size-2 rounded-full bg-danger"}
          aria-hidden="true"
        />
        STATUS: {data.status}
      </span>
      <span className="h-3.5 w-px bg-secondary/30" aria-hidden="true" />
      <span className="font-mono text-[11px] text-neutral-700">
        CPU {data.cpuPercent}% / MEM {data.memPercent}%
      </span>
    </div>
  );
}
