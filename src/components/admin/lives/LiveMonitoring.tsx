"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  ADMIN_MOCK_NOTICE,
  AdminChip,
  AdminNoticeBar,
  AdminPagination,
  adminCardClass,
  adminDangerButtonClass,
  adminOutlineButtonClass,
  type AdminNotice,
} from "@/components/admin/common/adminUi";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { Modal } from "@/components/shared/ui/Modal";
import { formatAdminTime, formatElapsed } from "@/lib/admin/adminFormat";
import { useStoredState } from "@/lib/admin/useStoredState";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import {
  FORCE_END_REASONS,
  type AdminLiveMonitor,
  type AdminLiveStream,
} from "@/service/admin/live/adminLivePort";

/** 관리자 라이브 API 가 없어 조치는 이 브라우저에 남긴다 */
type Moderation = { warned: string[]; ended: string[]; handled: string[] };
const NO_MODERATION: Moderation = { warned: [], ended: [], handled: [] };

type LiveMonitoringProps = {
  monitor: AdminLiveMonitor;
  /** 서버에서 구한 지금 시각 (경과 시간 표시) */
  now: number;
};

/** 라이브 방송 모니터링: 송출 중인 방송 · 신고 · 경고 / 강제 종료 (브라우저에 임시 저장) */
export function LiveMonitoring({ monitor, now }: LiveMonitoringProps) {
  const [saved, save] = useStoredState("livepick-admin-lives", NO_MODERATION);
  const streams = monitor.streams.filter((stream) => !saved.ended.includes(stream.liveId));
  const reports = monitor.reports.filter(
    (report) => !saved.handled.includes(report.reportId) && !saved.ended.includes(report.liveId)
  );
  const warned = new Set(saved.warned);
  const [notice, setNotice] = useState<AdminNotice>(null);
  const [target, setTarget] = useState<AdminLiveStream | null>(null);
  const [reason, setReason] = useState<string>(FORCE_END_REASONS[0]);
  const [onlyReported, setOnlyReported] = useState(false);
  const router = useRouter();
  const moderation = monitor.moderation !== false;
  const { paging } = monitor;

  const visible = onlyReported ? streams.filter((stream) => stream.reportCount > 0) : streams;
  const viewers = streams.reduce((sum, stream) => sum + stream.viewerCount, 0);
  const stats = [
    {
      label: "송출 중 방송",
      value: `${(paging?.totalElements ?? monitor.streams.length) - (monitor.streams.length - streams.length)}개`,
      icon: "signal" as const,
    },
    {
      label: paging && paging.totalPages > 1 ? "동시 시청자 (이 쪽)" : "동시 시청자",
      value: `${formatCount(viewers)}명`,
      icon: "eye" as const,
    },
    {
      label: "대역폭",
      value: `${monitor.bandwidthGbps ?? 0} Gbps`,
      icon: "server" as const,
    },
    {
      label: "미처리 신고",
      value: `${reports.length}건`,
      icon: "flag" as const,
      danger: reports.length > 0,
    },
  ];

  function warn(stream: AdminLiveStream) {
    save((prev) => ({ ...prev, warned: [...prev.warned, stream.liveId] }));
    setNotice({
      tone: "info",
      text: `${stream.liveId} 판매자에게 경고 표시: ${ADMIN_MOCK_NOTICE}`,
    });
  }

  function forceEnd(stream: AdminLiveStream) {
    save((prev) => ({ ...prev, ended: [...prev.ended, stream.liveId] }));
    setNotice({
      tone: "info",
      text: `${stream.liveId} 강제 종료 (ADMIN_FORCED · ${reason}): ${ADMIN_MOCK_NOTICE}`,
    });
    setTarget(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={cn(adminCardClass, "flex items-center gap-3 px-5 py-4")}>
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                stat.danger ? "bg-danger/10 text-danger" : "bg-tertiary text-secondary"
              )}
            >
              <AdminIcon name={stat.icon} size={19} />
            </span>
            <div className="min-w-0">
              <dt className="text-xs text-neutral-500">{stat.label}</dt>
              <dd className="font-display text-lg font-extrabold text-neutral sm:text-xl">
                {stat.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <AdminNoticeBar
        notice={
          moderation
            ? notice
            : {
                tone: "info",
                text: "관리자용 라이브 API 가 없어 조회만 할 수 있어요. 경고·강제 종료·신고 처리는 지원하지 않아요.",
              }
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <section aria-label="송출 중인 방송" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-neutral">
              <span className="size-2 rounded-full bg-danger" aria-hidden="true" />
              송출 중인 방송
            </h2>
            {moderation && (
              <label className="flex items-center gap-2 text-xs text-neutral-700">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={onlyReported}
                  onChange={(event) => setOnlyReported(event.target.checked)}
                />
                신고 들어온 방송만
              </label>
            )}
          </div>

          {visible.length === 0 ? (
            <p className={cn(adminCardClass, "py-16 text-center text-sm text-neutral-500")}>
              보여 줄 방송이 없어요.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {visible.map((stream) => (
                <li
                  key={stream.liveId}
                  className={cn(adminCardClass, "flex flex-col overflow-hidden")}
                >
                  <div className="relative aspect-video bg-neutral-100">
                    <MediaImage
                      src={stream.thumbnailUrl}
                      alt={`${stream.title} 방송 화면`}
                      sizes="(min-width: 1536px) 25vw, (min-width: 640px) 45vw, 100vw"
                    />
                    <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-bold text-white",
                          stream.status === "RUNNING" ? "bg-danger" : "bg-neutral-700"
                        )}
                      >
                        {stream.status === "RUNNING" ? "LIVE" : "PAUSED"}
                      </span>
                      <span className="rounded bg-neutral/70 px-1.5 py-0.5 font-mono text-[10px] text-white">
                        {stream.liveId.slice(0, 13)}
                      </span>
                    </div>
                    <span className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded bg-neutral/70 px-1.5 py-0.5 text-[11px] text-white">
                      <AdminIcon name="eye" size={12} />
                      {formatCount(stream.viewerCount)}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <p className="line-clamp-1 text-sm font-semibold text-neutral">
                      {stream.title}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {stream.shopName} · {stream.category}
                      {stream.startedAt &&
                        ` · ${formatElapsed(stream.startedAt, now).replace(" 전", "")} 째`}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {stream.health && (
                        <AdminChip tone={stream.health === "GOOD" ? "green" : "warning"}>
                          {stream.health === "GOOD" ? "송출 안정" : "송출 불안정"} ·{" "}
                          {stream.bitrateMbps} Mbps
                        </AdminChip>
                      )}
                      {stream.reportCount > 0 && (
                        <AdminChip tone="danger" icon="flag">
                          신고 {stream.reportCount}
                        </AdminChip>
                      )}
                      {warned.has(stream.liveId) && (
                        <AdminChip tone="yellow">경고 표시됨</AdminChip>
                      )}
                    </div>
                    <div
                      className={cn("mt-auto grid grid-cols-2 gap-2 pt-2", !moderation && "hidden")}
                    >
                      <button
                        type="button"
                        className={cn(adminOutlineButtonClass, "h-9 text-xs")}
                        disabled={warned.has(stream.liveId)}
                        onClick={() => warn(stream)}
                      >
                        <AdminIcon name="alert" size={14} />
                        경고
                      </button>
                      <button
                        type="button"
                        className={cn(adminDangerButtonClass, "h-9 text-xs")}
                        onClick={() => {
                          setReason(FORCE_END_REASONS[0]);
                          setTarget(stream);
                        }}
                      >
                        <AdminIcon name="power" size={14} />
                        강제 종료
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {paging && (
            <div className="flex justify-center">
              <AdminPagination
                page={paging.page}
                totalPages={paging.totalPages}
                onChange={(next) => router.push(`/admin/lives?page=${next + 1}`)}
              />
            </div>
          )}
        </section>

        <section className={cn(adminCardClass, "h-fit p-5")} aria-label="신고 접수">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-neutral">
            <AdminIcon name="flag" size={17} className="text-danger" />
            신고 접수
          </h2>
          {reports.length === 0 ? (
            <p className="py-8 text-center text-xs text-neutral-500">
              {moderation ? "미처리 신고가 없어요." : "신고 조회는 아직 지원하지 않아요."}
            </p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-line-soft">
              {reports.map((report) => (
                <li key={report.reportId} className="flex flex-col gap-1.5 py-3">
                  <p className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-neutral-500">
                      {report.reportId} → {report.liveId}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-400">
                      {formatAdminTime(report.reportedAt)}
                    </span>
                  </p>
                  <p className="text-[13px] font-medium text-neutral">{report.liveTitle}</p>
                  <p className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-danger">
                      {report.reason} · {report.count}건
                    </span>
                    <button
                      type="button"
                      className="text-xs font-medium text-secondary hover:underline"
                      onClick={() => {
                        save((prev) => ({
                          ...prev,
                          handled: [...prev.handled, report.reportId],
                        }));
                        setNotice({
                          tone: "info",
                          text: `${report.reportId} 확인 처리: ${ADMIN_MOCK_NOTICE}`,
                        });
                      }}
                    >
                      확인 완료
                    </button>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal open={target !== null} onClose={() => setTarget(null)} title="라이브 강제 종료">
        {target && (
          <div className="flex flex-col gap-4">
            <p>
              <b className="text-neutral">
                [{target.liveId}] {target.title}
              </b>{" "}
              ({target.shopName}) 방송을 강제로 종료합니다. 시청자 {formatCount(target.viewerCount)}
              명의 화면이 &quot;라이브 종료&quot;로 바뀌어요.
            </p>
            <fieldset>
              <legend className="text-xs font-semibold text-neutral">종료 사유</legend>
              <div className="mt-2 flex flex-col gap-1.5">
                {FORCE_END_REASONS.map((item) => (
                  <label key={item} className="flex items-center gap-2 text-[13px]">
                    <input
                      type="radio"
                      name="force-end-reason"
                      className="accent-primary"
                      checked={reason === item}
                      onChange={() => setReason(item)}
                    />
                    {item}
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="text-xs text-neutral-500">{ADMIN_MOCK_NOTICE}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={adminOutlineButtonClass}
                onClick={() => setTarget(null)}
              >
                취소
              </button>
              <button
                type="button"
                className={adminDangerButtonClass}
                onClick={() => forceEnd(target)}
              >
                강제 종료 (임시)
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
