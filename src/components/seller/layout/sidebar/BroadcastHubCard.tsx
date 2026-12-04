import type { BroadcastHubStatus } from "@/service/live/livePort";

/** 사이드바 아래 송출 엔진 상태 */
export function BroadcastHubCard({ status }: { status: BroadcastHubStatus }) {
  return (
    <div className="rounded-xl bg-hub px-4 py-3.5" role="status">
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        <span className="flex items-center gap-2 font-semibold tracking-wide text-primary">
          <span
            aria-hidden="true"
            className={
              status.online ? "size-2 rounded-full bg-hub-dot" : "size-2 rounded-full bg-danger"
            }
          />
          BROADCAST HUB
        </span>
        <span className="text-neutral-500">{status.version}</span>
      </div>
      <p className="mt-1.5 text-xs text-neutral-700">
        {status.online ? "미디어 엔진 정상 가동 중" : "미디어 엔진 점검 중"}
      </p>
    </div>
  );
}
