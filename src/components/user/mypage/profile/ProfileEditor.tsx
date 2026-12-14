"use client";

import { signOut } from "next-auth/react";
import { avatarTone } from "@/lib/user/randomProfile";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import {
  changePasswordAction,
  checkNicknameAction,
  requestContactCodeAction,
  requestEmailCodeAction,
  resetProfileImageAction,
  updateContactAction,
  updateNicknameAction,
  verifyContactCodeAction,
  verifyEmailCodeAction,
  withdrawAction,
} from "@/actions/user/mypageActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { buttonClass, inputClass, MypageCard } from "@/components/user/mypage/common/mypageUi";
import { checkMediaFile } from "@/lib/media/uploadMedia";
import { passwordChecks } from "@/lib/auth/authRules";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { formatDot, formatPhoneInput } from "@/lib/user/mypageFormat";
import type { MyAccountProfile } from "@/service/profile/me/meProfilePort";

const PHOTO_RULE = { accept: ["image/jpeg", "image/png"], maxMb: 10 };

type Message = { tone: "ok" | "error"; text: string } | null;

function Notice({ message }: { message: Message }) {
  if (!message) return null;
  return (
    <p
      role={message.tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs",
        message.tone === "ok" ? "bg-accent-soft text-secondary" : "bg-[#fde8e8] text-danger"
      )}
    >
      <MypageIcon name={message.tone === "ok" ? "check" : "alert"} size={13} />
      {message.text}
    </p>
  );
}

/** 3:00 카운트다운 (0 이 되면 멈춘다) */
function useCountdown() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  const label = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  return { left, label, start: setLeft };
}

// ───────── 프로필 기본 정보 ─────────

function ProfileBasics({
  profile,
  photoReady,
}: {
  profile: MyAccountProfile;
  photoReady: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [nickname, setNickname] = useState(profile.nickname);
  const [checked, setChecked] = useState<string | null>(profile.nickname);
  const [nicknameMessage, setNicknameMessage] = useState<Message>(null);
  const [photoMessage, setPhotoMessage] = useState<Message>(null);
  const [saveMessage, setSaveMessage] = useState<Message>(null);
  const [pending, startTransition] = useTransition();

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  const pickPhoto = (file: File | undefined) => {
    if (!file) return;
    const invalid = checkMediaFile(file, PHOTO_RULE);
    if (invalid) {
      setPhotoMessage({ tone: "error", text: invalid });
      return;
    }
    setPreview(URL.createObjectURL(file));
    // (임시) 프로필 사진 업로드 API 가 아직 없어 미리보기만 한다
    setPhotoMessage({ tone: "ok", text: "미리보기만 적용됐어요. 사진 업로드는 준비 중이에요." });
  };

  const resetPhoto = () => {
    setPhotoMessage(null);
    startTransition(async () => {
      const done = await resetProfileImageAction();
      if (!done.ok) setPhotoMessage({ tone: "error", text: done.message });
      else {
        setPreview(null);
        setPhotoMessage({ tone: "ok", text: "기본 이미지로 변경했어요." });
      }
    });
  };

  const checkNickname = () => {
    setNicknameMessage(null);
    startTransition(async () => {
      const done = await checkNicknameAction(nickname);
      if (!done.ok) {
        setNicknameMessage({ tone: "error", text: done.message });
        return;
      }
      if (done.data.available === null) {
        setChecked(done.data.nickname);
        setNicknameMessage({ tone: "ok", text: "중복 여부는 저장할 때 확인돼요" });
      } else if (done.data.available) {
        setChecked(done.data.nickname);
        setNicknameMessage({ tone: "ok", text: "사용 가능한 닉네임입니다" });
      } else {
        setChecked(null);
        setNicknameMessage({ tone: "error", text: "이미 사용 중인 닉네임입니다" });
      }
    });
  };

  const save = () => {
    setSaveMessage(null);
    if (checked !== nickname.trim()) {
      setSaveMessage({ tone: "error", text: "닉네임 중복 확인을 먼저 해 주세요." });
      return;
    }
    startTransition(async () => {
      const done = await updateNicknameAction(nickname);
      setSaveMessage(
        done.ok
          ? { tone: "ok", text: "수정사항을 저장했어요." }
          : { tone: "error", text: done.message }
      );
    });
  };

  const image = preview ?? profile.imageUrl;

  return (
    <MypageCard className="flex flex-col px-6 py-7">
      <div className="flex items-center justify-between">
        <h2 className="text-lg text-neutral">프로필 기본 정보</h2>
        <span className="font-mono text-[11px] font-semibold tracking-widest text-neutral-700">
          PROFILE
        </span>
      </div>

      <div className="mt-6 flex gap-4 rounded-xl bg-surface p-4">
        <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-white">
          {image ? (
            // 로컬 미리보기(blob:)는 MypageImage 가 알아서 최적화 없이 보여 준다
            <MypageImage src={image} alt="" fill sizes="80px" className="object-cover" />
          ) : (
            <span
              className={`flex size-full items-center justify-center text-2xl ${avatarTone(profile.nickname)}`}
            >
              {profile.nickname.slice(0, 1)}
            </span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-sm text-neutral">회원 프로필 사진</p>
          <p className="mt-1 text-xs leading-5 text-neutral-700">
            정방형 비율(1:1), 10MB 이하 · JPG/PNG 권장
          </p>
          {!photoReady && (
            <p className="mt-2 text-xs text-neutral-500">사진 변경은 준비 중이에요.</p>
          )}
          <div className={cn("mt-2 flex flex-wrap gap-1.5", !photoReady && "hidden")}>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-md bg-primary px-2.5 py-1 text-xs text-white hover:bg-primary-800"
            >
              사진 변경
            </button>
            <button
              type="button"
              onClick={resetPhoto}
              disabled={pending}
              className="rounded-md bg-white px-2.5 py-1 text-xs text-neutral hover:text-primary disabled:opacity-50"
            >
              기본 이미지로 변경
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={PHOTO_RULE.accept.join(",")}
            className="hidden"
            onChange={(event) => {
              pickPhoto(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      </div>
      {photoMessage && (
        <div className="mt-2">
          <Notice message={photoMessage} />
        </div>
      )}

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-neutral">
            로그인 아이디<span className="text-danger">*</span>
          </p>
          <span className="inline-flex items-center gap-1 rounded bg-surface px-2 py-0.5 text-[10px] text-neutral-700">
            <MypageIcon name="lock" size={11} />
            변경 불가 - 고유 계정
          </span>
        </div>
        <div className="relative mt-2">
          <input
            value={profile.loginId ?? "-"}
            disabled
            aria-label="로그인 아이디"
            className={cn(inputClass, "font-mono")}
          />
          <span className="absolute top-1/2 right-4 -translate-y-1/2 text-secondary">
            <MypageIcon name="checkCircle" size={18} />
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-700">
          <span>
            계정 생성일: <span className="font-mono">{formatDot(profile.joinedAt)}</span>
          </span>
          {profile.socialProvider === "KAKAO" && (
            <span className="inline-flex items-center gap-1.5 text-secondary">
              <span className="size-1.5 rounded-full bg-secondary" />
              카카오 소셜 연동 계정
            </span>
          )}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="mypage-nickname" className="text-neutral">
            닉네임
          </label>
          <span className="font-mono text-xs text-neutral-700">{nickname.length}/20자</span>
        </div>
        <div className="mt-2 flex gap-2">
          <input
            id="mypage-nickname"
            value={nickname}
            onChange={(event) => {
              setNickname(event.target.value.slice(0, 20));
              setNicknameMessage(null);
            }}
            className={inputClass}
          />
          <button
            type="button"
            onClick={checkNickname}
            disabled={pending}
            className={cn(buttonClass.soft, "shrink-0")}
          >
            중복 확인
          </button>
        </div>
        {nicknameMessage && (
          <div className="mt-2">
            <Notice message={nicknameMessage} />
          </div>
        )}
        <p className="mt-2 text-xs text-neutral-700">한글/영문/숫자/_ 2~20자 이내</p>
      </div>

      <div className="mt-auto pt-8">
        {saveMessage && (
          <div className="mb-2">
            <Notice message={saveMessage} />
          </div>
        )}
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className={cn(buttonClass.primary, "w-full py-3")}
        >
          <MypageIcon name="save" size={18} />
          수정사항 저장하기
        </button>
      </div>
    </MypageCard>
  );
}

// ───────── 연락처 및 본인인증 ─────────

function VerifyBox({
  title,
  current,
  changeLabel,
  onChangeClick,
  children,
  footer,
}: {
  title: string;
  current: ReactNode;
  /** 없으면 변경 버튼을 그리지 않는다 */
  changeLabel?: string;
  onChangeClick?: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-surface px-4 py-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-neutral">{title}</p>
          <p className="mt-1 text-xs text-neutral-700">{current}</p>
        </div>
        {changeLabel && (
          <button
            type="button"
            onClick={onChangeClick}
            className="rounded-md bg-white px-3 py-1.5 text-xs text-neutral hover:text-primary"
          >
            {changeLabel}
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-2">{children}</div>
      <div className="mt-3 text-xs text-neutral-700">{footer}</div>
    </div>
  );
}

const whiteInput = cn(inputClass, "bg-white");

function ContactSection({
  profile,
  phoneVerification,
  emailReady,
}: {
  profile: MyAccountProfile;
  /** false = 인증번호 API 가 없어 번호를 바로 저장한다 */
  phoneVerification: boolean;
  emailReady: boolean;
}) {
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [phoneSent, setPhoneSent] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState<Message>(null);
  const [email, setEmail] = useState(profile.email ?? "");
  const [emailCode, setEmailCode] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailMessage, setEmailMessage] = useState<Message>(null);
  const timer = useCountdown();
  const [pending, startTransition] = useTransition();

  const sendPhone = () => {
    setPhoneMessage(null);
    startTransition(async () => {
      const done = await requestContactCodeAction(phone);
      if (!done.ok) return setPhoneMessage({ tone: "error", text: done.message });
      setPhoneSent(true);
      timer.start(done.data.expiresInSeconds);
      setPhoneMessage({ tone: "ok", text: "인증번호를 보냈어요." });
    });
  };

  const verifyPhone = () => {
    setPhoneMessage(null);
    if (timer.left <= 0)
      return setPhoneMessage({ tone: "error", text: "인증 시간이 지났어요. 재발송해 주세요." });
    startTransition(async () => {
      const done = await verifyContactCodeAction(phone, phoneCode);
      if (!done.ok) return setPhoneMessage({ tone: "error", text: done.message });
      setPhoneSent(false);
      timer.start(0);
      setPhone("");
      setPhoneCode("");
      setPhoneMessage({ tone: "ok", text: "휴대전화 번호를 변경했어요." });
    });
  };

  const savePhone = () => {
    setPhoneMessage(null);
    startTransition(async () => {
      const done = await updateContactAction(phone);
      if (!done.ok) return setPhoneMessage({ tone: "error", text: done.message });
      setPhone("");
      setPhoneMessage({ tone: "ok", text: "휴대전화 번호를 변경했어요." });
    });
  };

  const sendEmail = () => {
    setEmailMessage(null);
    startTransition(async () => {
      const done = await requestEmailCodeAction(email);
      if (!done.ok) return setEmailMessage({ tone: "error", text: done.message });
      setEmailSent(true);
      setEmailMessage({ tone: "ok", text: "인증 메일을 보냈어요." });
    });
  };

  const verifyEmail = () => {
    setEmailMessage(null);
    startTransition(async () => {
      const done = await verifyEmailCodeAction(email, emailCode);
      if (!done.ok) return setEmailMessage({ tone: "error", text: done.message });
      setEmailSent(false);
      setEmailCode("");
      setEmailMessage({ tone: "ok", text: "이메일 주소를 변경했어요." });
    });
  };

  return (
    <MypageCard className="flex flex-col gap-6 px-6 py-7">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg text-neutral">연락처 및 본인인증 정보</h2>
        {profile.identityVerified && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] text-secondary">
            <span className="size-1.5 rounded-full bg-secondary" />
            본인인증 완료 계정
          </span>
        )}
      </div>

      <VerifyBox
        title="휴대전화 번호"
        current={
          <>
            현재 등록 번호: <b className="font-mono text-neutral">{profile.contact ?? "-"}</b>
          </>
        }
        changeLabel="전화번호 변경"
        onChangeClick={() => phoneRef.current?.focus()}
        footer={
          phoneVerification ? (
            <span className="flex flex-wrap items-center justify-between gap-2">
              SMS 수신 불가 시 스팸 문자함 확인 또는 통신사 본인확인 재시도
              <button
                type="button"
                onClick={sendPhone}
                disabled={pending || !phoneSent}
                className="text-neutral hover:text-primary disabled:text-neutral-400"
              >
                재발송 요청
              </button>
            </span>
          ) : (
            "휴대전화 본인인증은 준비 중이라 입력한 번호가 바로 저장돼요."
          )
        }
      >
        <div className="flex gap-2">
          <input
            ref={phoneRef}
            value={phone}
            onChange={(event) => setPhone(formatPhoneInput(event.target.value))}
            inputMode="numeric"
            placeholder="새로운 휴대전화 번호 입력 (- 제외)"
            aria-label="새로운 휴대전화 번호"
            className={whiteInput}
          />
          <button
            type="button"
            onClick={phoneVerification ? sendPhone : savePhone}
            disabled={pending}
            className={cn(buttonClass.primary, "w-36 shrink-0")}
          >
            {phoneVerification ? "인증번호 발송" : "번호 저장"}
          </button>
        </div>
        <div className={cn("flex gap-2", !phoneVerification && "hidden")}>
          <span className="relative w-full">
            <input
              value={phoneCode}
              onChange={(event) => setPhoneCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              placeholder="인증번호 6자리 입력"
              aria-label="휴대전화 인증번호"
              disabled={!phoneSent}
              className={cn(whiteInput, "pr-16")}
            />
            {phoneSent && (
              <span className="absolute top-1/2 right-4 -translate-y-1/2 font-mono text-sm text-danger">
                {timer.label}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={verifyPhone}
            disabled={pending || !phoneSent}
            className={cn(buttonClass.soft, "w-36 shrink-0")}
          >
            인증 확인
          </button>
        </div>
        {phoneMessage && <Notice message={phoneMessage} />}
      </VerifyBox>

      {emailReady ? (
        <VerifyBox
          title="이메일 주소"
          current={
            <>
              현재 등록 이메일: <b className="font-mono text-neutral">{profile.email ?? "-"}</b>
            </>
          }
          changeLabel="이메일 변경"
          onChangeClick={() => emailRef.current?.focus()}
          footer="배송 상태, 라이브 경품 당첨 안내 및 전자세금계산서 발행 시 사용됩니다."
        >
          <div className="flex gap-2">
            <input
              ref={emailRef}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value.trim())}
              placeholder="새 이메일 주소"
              aria-label="새 이메일 주소"
              className={whiteInput}
            />
            <button
              type="button"
              onClick={sendEmail}
              disabled={pending}
              className={cn(buttonClass.outline, "w-36 shrink-0 border-0")}
            >
              인증 메일 발송
            </button>
          </div>
          <div className="flex gap-2">
            <input
              value={emailCode}
              onChange={(event) =>
                setEmailCode(event.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 8))
              }
              placeholder="이메일로 전송된 8자리 보안 코드"
              aria-label="이메일 보안 코드"
              disabled={!emailSent}
              className={whiteInput}
            />
            <button
              type="button"
              onClick={verifyEmail}
              disabled={pending || !emailSent}
              className={cn(buttonClass.outline, "w-36 shrink-0 border-0")}
            >
              인증코드 확인
            </button>
          </div>
          {emailMessage && <Notice message={emailMessage} />}
        </VerifyBox>
      ) : (
        <VerifyBox
          title="이메일 주소"
          current={
            <>
              현재 등록 이메일: <b className="font-mono text-neutral">{profile.email ?? "-"}</b>
            </>
          }
          footer="배송 상태, 라이브 경품 당첨 안내 및 전자세금계산서 발행 시 사용됩니다."
        >
          <p className="text-xs text-neutral-500">이메일 변경은 준비 중이에요.</p>
        </VerifyBox>
      )}
    </MypageCard>
  );
}

// ───────── 비밀번호 ─────────

const PASSWORD_RULES = [
  // auth-service 비밀번호 규칙 (8자 이상 · 공백 X · 4종류 중 3종류 이상)
  { label: "8자 이상", test: (value: string) => passwordChecks(value).length },
  {
    label: "공백 없음",
    test: (value: string) => value.length > 0 && passwordChecks(value).noSpace,
  },
  {
    label: "대/소문자·숫자·특수문자 중 3종류 이상",
    test: (value: string) => passwordChecks(value).kindCount >= 3,
  },
];

function PasswordSection() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<Message>(null);
  const [pending, startTransition] = useTransition();
  const matched = next.length > 0 && next === confirm;

  const submit = () => {
    setMessage(null);
    startTransition(async () => {
      const done = await changePasswordAction(current, next, confirm);
      if (!done.ok) return setMessage({ tone: "error", text: done.message });
      setCurrent("");
      setNext("");
      setConfirm("");
      setMessage({ tone: "ok", text: "비밀번호를 변경했어요." });
    });
  };

  const field = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    placeholder: string,
    auto: string
  ) => (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-neutral">{label}</span>
      <input
        type="password"
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, 20))}
        placeholder={placeholder}
        autoComplete={auto}
        className={inputClass}
      />
    </label>
  );

  return (
    <MypageCard className="px-6 py-8">
      <h2 className="flex items-center gap-2 text-lg text-neutral">
        <MypageIcon name="key" size={20} />
        비밀번호 변경 및 보안
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {field("현재 비밀번호", current, setCurrent, "기존 비밀번호 입력", "current-password")}
        {field("새 비밀번호", next, setNext, "새 비밀번호 입력", "new-password")}
        {field("새 비밀번호 확인", confirm, setConfirm, "새 비밀번호 재입력", "new-password")}
      </div>
      <div className="mt-6 flex flex-col gap-3 rounded-xl bg-surface px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-700">
          <li className="font-semibold">보안 조합 기준:</li>
          {PASSWORD_RULES.map((rule) => (
            <li key={rule.label} className="flex items-center gap-1.5">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  next && rule.test(next) ? "bg-secondary" : "bg-neutral-400"
                )}
              />
              {rule.label}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          {matched && (
            <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2.5 py-1 text-xs text-secondary">
              <MypageIcon name="check" size={13} />
              비밀번호 일치 확인됨
            </span>
          )}
          <button type="button" onClick={submit} disabled={pending} className={buttonClass.primary}>
            비밀번호 변경 적용
          </button>
        </div>
      </div>
      {message && (
        <div className="mt-3">
          <Notice message={message} />
        </div>
      )}
    </MypageCard>
  );
}

// ───────── 회원 탈퇴 ─────────

function WithdrawSection({ mileage }: { mileage: number | null }) {
  const [message, setMessage] = useState<Message>(null);
  const [pending, startTransition] = useTransition();

  const withdraw = () => {
    if (
      !window.confirm(
        "탈퇴하면 쿠폰, 마일리지, 주문 내역, 구독 정보가 모두 삭제돼요. 정말 탈퇴할까요?"
      )
    )
      return;
    setMessage(null);
    startTransition(async () => {
      const done = await withdrawAction();
      if (!done.ok) {
        setMessage({ tone: "error", text: done.message });
        return;
      }
      // 탈퇴한 계정의 로그인 세션은 남기지 않는다
      window.alert("탈퇴가 완료됐어요.");
      await signOut({ callbackUrl: "/" });
    });
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-[#f9ecea] px-6 py-7 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-lg text-danger">
          <MypageIcon name="alert" size={20} />
          회원 탈퇴를 원하시나요?
        </h2>
        <p className="mt-2 text-sm leading-6 break-keep text-neutral-700">
          탈퇴 시 보유 중인 할인 쿠폰
          {mileage !== null && (
            <>
              , 마일리지(<span className="font-mono text-danger">{formatCount(mileage)} P</span>)
            </>
          )}
          , 주문 내역 조회 및 실시간 라이브 구독 정보가 영구 삭제 처리되며 재가입 시에도 복원되지
          않습니다.
        </p>
        {message && (
          <div className="mt-2">
            <Notice message={message} />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={withdraw}
        disabled={pending}
        className="shrink-0 rounded-lg bg-white px-4 py-2.5 text-sm text-danger hover:bg-[#fde8e8] disabled:opacity-50"
      >
        회원 탈퇴 신청하기
      </button>
    </section>
  );
}

/** 개인정보 수정 화면 본문 */
export function ProfileEditor({
  profile,
  mileage,
  phoneVerification,
  photoAndEmailReady,
}: {
  profile: MyAccountProfile;
  mileage: number | null;
  phoneVerification: boolean;
  /** false 면 사진 업로드 · 이메일 변경을 "준비 중"으로 보여 준다 */
  photoAndEmailReady: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ProfileBasics profile={profile} photoReady={photoAndEmailReady} />
        <ContactSection
          profile={profile}
          phoneVerification={phoneVerification}
          emailReady={photoAndEmailReady}
        />
      </div>
      <PasswordSection />
      <WithdrawSection mileage={mileage} />
    </div>
  );
}
