"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  saveTemplateAction,
  sendTestAction,
} from "@/actions/notification/adminNotificationActions";
import {
  adminCardClass,
  adminInputClass,
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
} from "@/components/admin/common/adminUi";
import { cn } from "@/lib/cn";
import {
  CHANNEL_TYPES,
  NOTIFICATION_TYPES,
  TEST_EVENT_TYPES,
  type NotificationTemplate,
  type TemplateBody,
} from "@/service/notification/admin/adminNotificationApi";
import type { PageResult } from "@/types/response/pageResult";

const EMPTY: TemplateBody = {
  notificationType: NOTIFICATION_TYPES[0],
  channelType: CHANNEL_TYPES[0],
  titleTemplate: "",
  contentTemplate: "",
  isActive: true,
};

export function NotificationTemplates({ list }: { list: PageResult<NotificationTemplate> }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<TemplateBody>(EMPTY);
  const [userIds, setUserIds] = useState("");
  const [eventType, setEventType] = useState<string>(TEST_EVENT_TYPES[0]);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const set = (patch: Partial<TemplateBody>) => setForm((prev) => ({ ...prev, ...patch }));
  const reset = () => {
    setEditing(null);
    setForm(EMPTY);
  };
  const run = (task: () => Promise<{ ok: boolean; message?: string }>, success: string) =>
    startTransition(async () => {
      const result = await task();
      setMessage(result.ok ? success : (result.message ?? "실패했어요."));
      if (result.ok) router.refresh();
    });

  const send = (target: { templateId: string } | { eventType: string }) => {
    if (!window.confirm("입력한 회원에게 실제 알림이 전송돼요. 보낼까요?")) return;
    run(() => sendTestAction(target, userIds), "테스트 알림을 보냈어요.");
  };

  return (
    <div className="flex flex-col gap-6">
      {message && (
        <p role="status" className={cn(adminCardClass, "px-4 py-3 text-sm")}>
          {message}
        </p>
      )}

      <form
        className={cn(adminCardClass, "grid gap-3 p-5 sm:grid-cols-2")}
        onSubmit={(event) => {
          event.preventDefault();
          run(async () => {
            const result = await saveTemplateAction(editing, form);
            if (result.ok) reset();
            return result;
          }, "저장했어요.");
        }}
      >
        <h2 className="text-sm font-semibold sm:col-span-2">
          {editing ? "템플릿 수정" : "새 템플릿"}
        </h2>
        <select
          aria-label="알림 종류"
          value={form.notificationType}
          onChange={(event) => set({ notificationType: event.target.value })}
          className={adminInputClass}
        >
          {NOTIFICATION_TYPES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          aria-label="보내는 방법"
          value={form.channelType}
          onChange={(event) => set({ channelType: event.target.value })}
          className={adminInputClass}
        >
          {CHANNEL_TYPES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <input
          aria-label="제목"
          placeholder="제목 (50자 이하)"
          maxLength={50}
          value={form.titleTemplate}
          onChange={(event) => set({ titleTemplate: event.target.value })}
          className={cn(adminInputClass, "sm:col-span-2")}
        />
        <textarea
          aria-label="내용"
          placeholder="내용"
          rows={3}
          value={form.contentTemplate}
          onChange={(event) => set({ contentTemplate: event.target.value })}
          className={cn(adminInputClass, "h-auto py-2 sm:col-span-2")}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => set({ isActive: event.target.checked })}
          />
          사용
        </label>
        <div className="flex justify-end gap-2">
          {editing && (
            <button type="button" onClick={reset} className={adminOutlineButtonClass}>
              취소
            </button>
          )}
          <button type="submit" disabled={pending} className={adminPrimaryButtonClass}>
            {editing ? "수정 저장" : "등록"}
          </button>
        </div>
      </form>

      <section className={cn(adminCardClass, "flex flex-col gap-3 p-5")}>
        <h2 className="text-sm font-semibold">테스트 발송</h2>
        <input
          aria-label="받는 회원 UUID"
          placeholder="받는 회원 UUID (여러 명은 쉼표로 구분)"
          value={userIds}
          onChange={(event) => setUserIds(event.target.value)}
          className={adminInputClass}
        />
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="테스트 이벤트"
            value={eventType}
            onChange={(event) => setEventType(event.target.value)}
            className={cn(adminInputClass, "w-auto")}
          >
            {TEST_EVENT_TYPES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <button
            type="button"
            disabled={pending}
            onClick={() => send({ eventType })}
            className={adminOutlineButtonClass}
          >
            이벤트로 보내기
          </button>
        </div>
      </section>

      <section className={cn(adminCardClass, "divide-y divide-line-soft")}>
        {list.content.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-neutral-500">등록된 템플릿이 없어요.</p>
        )}
        {list.content.map((item) => (
          <div key={item.templateId} className="flex flex-wrap items-center gap-3 px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] text-neutral-500">
                {item.notificationType} · {item.channelType} · {item.isActive ? "사용" : "중지"}
              </p>
              <p className="text-sm font-semibold">{item.titleTemplate}</p>
              <p className="text-xs break-all text-neutral-700">{item.contentTemplate}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditing(item.templateId);
                setForm({
                  notificationType: item.notificationType,
                  channelType: item.channelType,
                  titleTemplate: item.titleTemplate,
                  contentTemplate: item.contentTemplate,
                  isActive: item.isActive,
                });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={adminOutlineButtonClass}
            >
              수정
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => send({ templateId: item.templateId })}
              className={adminOutlineButtonClass}
            >
              테스트 발송
            </button>
          </div>
        ))}
      </section>

      {list.totalPages > 1 && (
        <nav aria-label="쪽 이동" className="flex items-center justify-center gap-3 text-sm">
          {list.page > 0 && <Link href={`?page=${list.page}`}>이전</Link>}
          <span>
            {list.page + 1} / {list.totalPages}
          </span>
          {list.hasNext && <Link href={`?page=${list.page + 2}`}>다음</Link>}
        </nav>
      )}
    </div>
  );
}
