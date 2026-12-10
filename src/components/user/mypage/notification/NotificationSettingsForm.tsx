"use client";

import { useState, useTransition, type ReactNode } from "react";

import {
  deletePushDeviceAction,
  setEmailChannelAction,
  setPushDeviceStatusAction,
  updateNotificationSettingAction,
} from "@/actions/user/notificationActions";
import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import { MypageCard } from "@/components/user/mypage/common/mypageUi";
import { cn } from "@/lib/cn";
import type {
  MyNotificationSetting,
  MyNotificationSettingUpdate,
  NotificationChannels,
  PushDevice,
} from "@/service/notification/my/myNotificationPort";

type Toggles = Pick<
  MyNotificationSetting,
  "allEnabled" | "benefitCouponEnabled" | "liveEnabled" | "nightEnabled"
>;

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        checked ? "bg-primary" : "bg-line"
      )}
    >
      <span
        className={cn(
          "absolute size-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
}

function SettingRow({
  icon,
  title,
  description,
  children,
  muted,
}: {
  icon: MypageIconName;
  title: string;
  description: string;
  children: ReactNode;
  muted?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-4 py-5", muted && "opacity-50")}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
        <MypageIcon name={icon} size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-neutral">{title}</p>
        <p className="mt-1 text-xs leading-5 break-keep text-neutral-500">{description}</p>
      </div>
      {children}
    </div>
  );
}

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <h2 className="flex items-baseline gap-2 text-base font-semibold text-neutral">
      {title}
      {sub && <span className="font-mono text-[11px] font-medium text-neutral-500">{sub}</span>}
    </h2>
  );
}

const smallButton =
  "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

/**
 * 알림 환경설정 폼
 * - 토글은 모아 두었다가 [설정 저장 완료] 에서 바뀐 값만 PATCH
 * - 기기·이메일 버튼은 누르는 즉시 반영
 */
export function NotificationSettingsForm({
  setting,
  channels,
}: {
  setting: MyNotificationSetting | null;
  channels: NotificationChannels | null;
}) {
  const initial: Toggles = {
    allEnabled: setting?.allEnabled ?? true,
    benefitCouponEnabled: setting?.benefitCouponEnabled ?? false,
    liveEnabled: setting?.liveEnabled ?? true,
    nightEnabled: setting?.nightEnabled ?? false,
  };
  const [saved, setSaved] = useState(initial);
  const [toggles, setToggles] = useState(initial);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const change = (patch: Partial<Toggles>) => {
    setMessage(null);
    setToggles((prev) => {
      const next = { ...prev, ...patch };
      // 혜택·쿠폰을 끄면 야간 수신도 함께 끈다 (백엔드 규칙)
      if (patch.benefitCouponEnabled === false) next.nightEnabled = false;
      return next;
    });
  };

  const diff: MyNotificationSettingUpdate = {};
  for (const key of Object.keys(toggles) as (keyof Toggles)[]) {
    if (toggles[key] !== saved[key]) diff[key] = toggles[key];
  }
  const dirty = Object.keys(diff).length > 0;

  const save = () => {
    if (!dirty) {
      setMessage({ tone: "success", text: "이미 최신 설정이에요." });
      return;
    }
    if (toggles.nightEnabled && !toggles.benefitCouponEnabled) {
      setMessage({
        tone: "error",
        text: "야간 알림을 받으려면 혜택 및 쿠폰 알림을 먼저 켜 주세요.",
      });
      return;
    }
    startTransition(async () => {
      const done = await updateNotificationSettingAction(diff);
      if (!done.ok) {
        setMessage({ tone: "error", text: done.message });
        return;
      }
      const next: Toggles = done.data
        ? {
            allEnabled: done.data.allEnabled,
            benefitCouponEnabled: done.data.benefitCouponEnabled,
            liveEnabled: done.data.liveEnabled,
            nightEnabled: done.data.nightEnabled,
          }
        : toggles;
      setSaved(next);
      setToggles(next);
      setMessage({ tone: "success", text: "알림 설정을 저장했어요." });
    });
  };

  const off = !toggles.allEnabled;

  return (
    <div className="flex flex-col gap-6">
      <MypageCard className="px-6 py-6 sm:px-8">
        <SectionTitle title="알림 수신 설정" sub="(PREFERENCES)" />
        <SettingRow
          icon="clock"
          title="야간 알림 제한"
          description="21:00 ~ 08:00 사이에는 마케팅·혜택 푸시 알림을 자동으로 차단합니다. 주문·배송 알림은 그대로 받습니다."
          muted={off}
        >
          <Switch
            label="야간 알림 제한"
            checked={!toggles.nightEnabled}
            disabled={off || pending}
            onChange={(restrict) => change({ nightEnabled: !restrict })}
          />
        </SettingRow>
        {!toggles.nightEnabled && !toggles.benefitCouponEnabled && (
          <p className="-mt-2 pl-14 text-[11px] text-neutral-500">
            야간 알림 제한을 풀려면 혜택 및 쿠폰 알림을 켜 주세요.
          </p>
        )}
      </MypageCard>

      <MypageCard className="px-6 py-6 sm:px-8">
        <SectionTitle title="카테고리별 푸시 알림 제어" />
        <div className="divide-y divide-line-soft">
          <SettingRow
            icon="bellRing"
            title="전체 알림 수신"
            description="끄면 주문·배송 등 꼭 필요한 알림을 제외한 모든 푸시 알림을 받지 않습니다."
          >
            <Switch
              label="전체 알림 수신"
              checked={toggles.allEnabled}
              disabled={pending}
              onChange={(value) => change({ allEnabled: value })}
            />
          </SettingRow>
          <SettingRow
            icon="ticket"
            title="쇼핑몰 혜택 및 쿠폰 알림"
            description="구독 쇼핑몰의 쿠폰 발급, 만료 임박, 기획전 소식을 알려 드립니다. (마케팅 수신 동의)"
            muted={off}
          >
            <Switch
              label="쇼핑몰 혜택 및 쿠폰 알림"
              checked={toggles.benefitCouponEnabled}
              disabled={off || pending}
              onChange={(value) => change({ benefitCouponEnabled: value })}
            />
          </SettingRow>
          <SettingRow
            icon="liveTv"
            title="구독 쇼핑몰 라이브 방송 시작 알림"
            description="구독 중인 쇼핑몰이 라이브를 시작하거나 예약한 방송이 곧 시작될 때 바로 알려 드립니다."
            muted={off}
          >
            <Switch
              label="구독 쇼핑몰 라이브 방송 시작 알림"
              checked={toggles.liveEnabled}
              disabled={off || pending}
              onChange={(value) => change({ liveEnabled: value })}
            />
          </SettingRow>
        </div>
      </MypageCard>

      <ChannelSection channels={channels} />

      <div className="flex flex-col gap-2">
        {message && (
          <p
            role={message.tone === "error" ? "alert" : "status"}
            className={cn(
              "text-center text-sm",
              message.tone === "error" ? "text-danger" : "text-secondary"
            )}
          >
            {message.text}
          </p>
        )}
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-[15px] font-semibold text-white transition-colors hover:bg-primary-800 disabled:opacity-60"
        >
          <MypageIcon name="save" size={18} />
          {pending ? "저장하는 중…" : "설정 저장 완료"}
        </button>
      </div>
    </div>
  );
}

/** 채널별 디바이스 동기화 현황 (푸시 기기 · 이메일) */
function ChannelSection({ channels }: { channels: NotificationChannels | null }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const devices = channels?.pushDevices ?? [];
  const activeCount = devices.filter((device) => device.status === "ACTIVE").length;
  const email = channels?.email ?? null;

  const run = (task: () => Promise<{ ok: boolean; message?: string }>) => {
    setError(null);
    startTransition(async () => {
      const done = await task();
      if (!done.ok) setError(done.message ?? "처리하지 못했어요.");
    });
  };

  const toggleDevice = (device: PushDevice) =>
    run(() =>
      setPushDeviceStatusAction(device.deviceId, device.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")
    );

  const removeDevice = (device: PushDevice) => {
    if (!window.confirm(`'${device.deviceName}' 기기를 알림 수신 목록에서 삭제할까요?`)) return;
    run(() => deletePushDeviceAction(device.deviceId));
  };

  return (
    <MypageCard className="px-6 py-6 sm:px-8">
      <SectionTitle title="채널별 디바이스 동기화 현황" />
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold text-neutral">
              <MypageIcon name="bellRing" size={16} />
              PUSH 알림{" "}
              <span className="text-xs font-normal text-neutral-500">(앱 & 브라우저)</span>
            </p>
            <ChannelBadge active={activeCount > 0}>
              {activeCount > 0 ? `활성 (${activeCount}기기)` : "비활성"}
            </ChannelBadge>
          </div>
          <ul className="mt-4 flex flex-col gap-2">
            {!channels && (
              <li className="rounded-lg bg-white px-4 py-5 text-center text-xs text-danger">
                기기 목록을 불러오지 못했어요.
              </li>
            )}
            {channels && devices.length === 0 && (
              <li className="rounded-lg bg-white px-4 py-5 text-center text-xs text-neutral-500">
                알림을 받는 기기가 없어요. LIVE PICK 앱이나 브라우저에서 알림을 허용해 주세요.
              </li>
            )}
            {devices.map((device) => {
              const active = device.status === "ACTIVE";
              return (
                <li
                  key={device.deviceId}
                  className="flex items-center gap-3 rounded-lg bg-white px-4 py-3"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      active ? "bg-accent-soft text-secondary" : "bg-surface text-neutral-500"
                    )}
                  >
                    <MypageIcon name={device.kind === "MOBILE" ? "phone" : "monitor"} size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral">{device.deviceName}</p>
                    <p className="truncate text-[11px] text-neutral-500">{device.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => toggleDevice(device)}
                    className={cn(
                      smallButton,
                      active
                        ? "bg-surface text-neutral-700 hover:bg-tertiary"
                        : "bg-primary text-white hover:bg-primary-800"
                    )}
                  >
                    {active ? "비활성화" : "활성화"}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => removeDevice(device)}
                    aria-label={`${device.deviceName} 삭제`}
                    className={cn(smallButton, "bg-[#fde8e8] text-danger hover:bg-[#fbd5d5]")}
                  >
                    삭제
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-xl bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold text-neutral">
              <MypageIcon name="mail" size={16} />
              이메일 수신
            </p>
            <ChannelBadge active={email?.status === "ACTIVE"}>
              {email?.status === "ACTIVE" ? "활성" : "비활성"}
            </ChannelBadge>
          </div>
          <ul className="mt-4 flex flex-col gap-2">
            {!email && (
              <li className="rounded-lg bg-white px-4 py-5 text-center text-xs text-neutral-500">
                {channels?.emailSupported === false
                  ? "이메일 수신 설정은 아직 지원하지 않아요."
                  : "등록된 이메일이 없어요."}
              </li>
            )}
            {email && (
              <li className="flex items-center gap-3 rounded-lg bg-white px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-secondary">
                  <MypageIcon name="mail" size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral">{email.address}</p>
                  <p className="truncate text-[11px] text-neutral-500">{email.description}</p>
                </div>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    run(() =>
                      setEmailChannelAction(email.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")
                    )
                  }
                  className={cn(
                    smallButton,
                    email.status === "ACTIVE"
                      ? "bg-surface text-neutral-700 hover:bg-tertiary"
                      : "bg-primary text-white hover:bg-primary-800"
                  )}
                >
                  {email.status === "ACTIVE" ? "비활성화" : "활성화"}
                </button>
              </li>
            )}
          </ul>
          <p className="mt-3 text-[11px] leading-4 break-keep text-neutral-500">
            이메일로는 주문 완료·배송 완료 등 주요 주문 현황과 보안 알림만 발송됩니다.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-xs text-danger">
          {error}
        </p>
      )}
    </MypageCard>
  );
}

function ChannelBadge({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        active ? "bg-accent-soft text-secondary" : "bg-white text-neutral-500"
      )}
    >
      <span className={cn("size-1.5 rounded-full", active ? "bg-secondary" : "bg-neutral-300")} />
      {children}
    </span>
  );
}
