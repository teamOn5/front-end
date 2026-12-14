import type { Metadata } from "next";
import Link from "next/link";
import { authApiMode } from "@/lib/apiMode";
import { connection } from "next/server";
import { Suspense } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  buttonClass,
  MypageEmpty,
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { ProfileEditor } from "@/components/user/mypage/profile/ProfileEditor";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";
import { meProfileService } from "@/service/profile/me";
import { MOCK_MILEAGE_POINT } from "@/service/profile/me/meProfileData";

export const metadata: Metadata = {
  title: "개인정보 수정 | LIVE PICK",
};

/**
 * 개인정보 수정 (/mypage/profile)
 * - 닉네임 저장: user-service PATCH /api/v1/profiles/me (진짜 API 준비됨)
 * - 닉네임 중복 확인·휴대폰/이메일 인증·비밀번호 변경·탈퇴·사진 업로드: 백엔드 API 가 없어 가짜
 */
export default function MypageProfilePage() {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const viewer = await requireUserViewer(mypageRoutes.profile);
  await connection();
  const profile = await meProfileService().getMe(viewer);

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "프로필 및 계정 관리" },
          { label: "개인정보 수정" },
        ]}
        title="개인정보 수정"
        description="회원님의 프로필 정보 및 계정 보안 설정을 관리합니다."
        actions={
          <Link href={mypageRoutes.home} className={buttonClass.outline}>
            <MypageIcon name="arrowLeft" size={16} />
            대시보드로 돌아가기
          </Link>
        }
      />
      {profile.data ? (
        // 마일리지 API 가 없어 진짜 모드에서는 표시하지 않는다
        <ProfileEditor
          profile={profile.data}
          mileage={authApiMode() === "api" ? null : MOCK_MILEAGE_POINT}
          phoneVerification={authApiMode() !== "api"}
          // 프로필 사진 업로드 · 이메일 변경은 백엔드에 없다
          photoAndEmailReady={authApiMode() !== "api"}
        />
      ) : (
        <MypageEmpty>{profile.message || "프로필을 불러오지 못했어요."}</MypageEmpty>
      )}
    </MypageMain>
  );
}
