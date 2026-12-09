"use client";

import Link from "next/link";
import { useState } from "react";

import { updateShortformAction } from "@/app/(seller)/studio/[shopUuid]/shorts/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioCardClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import type { SellerShortformDetail } from "@/service/shortform/seller/sellerShortformPort";
import type { ShortformCategory } from "@/service/shortform/viewer/shortformViewerPort";

import {
  SellerShortformFields,
  checkShortformInfo,
  emptyShortformInfo,
  type ShortformInfoDraft,
  type ShortformInfoErrors,
  type ShortformProductChoice,
} from "./SellerShortformFields";
import {
  SellerShortformThumbnailPicker,
  SellerShortformVideoPicker,
  useLocalPreview,
} from "./SellerShortformVideoPicker";

const isBackendId = (shortformId: string) => /^\d+$/.test(shortformId);

/**
 * 숏폼 직접 업로드 / 수정.
 * - 등록: (임시) 숏폼 등록·영상 업로드 API 연동 전 → 입력 확인 후 "저장되지 않았어요" 안내만.
 * - 수정: 제목·설명만 실제 API(PATCH, 숫자 ID). 나머지 항목은 수정 API 에 없어 저장되지 않는다고 안내.
 * - 영상 용량·길이 검사는 하지 않는다 (정책 확정 전).
 */
export function SellerShortformUploadForm({
  shopUuid,
  categories,
  choices,
  editing,
}: {
  shopUuid: string;
  categories: ShortformCategory[];
  choices: ShortformProductChoice[];
  editing?: SellerShortformDetail;
}) {
  const [info, setInfo] = useState<ShortformInfoDraft>(() =>
    editing
      ? {
          title: editing.title,
          description: editing.description,
          hashtags: editing.hashtags,
          categoryPath: editing.categoryPath,
          products: editing.products,
        }
      : emptyShortformInfo()
  );
  const video = useLocalPreview();
  const thumbnail = useLocalPreview();
  const [errors, setErrors] = useState<ShortformInfoErrors & { video?: string }>({});
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [saving, setSaving] = useState(false);
  const listHref = studioHref(shopUuid, "/shorts");

  const submit = async () => {
    const next: ShortformInfoErrors & { video?: string } = checkShortformInfo(info, categories);
    if (!editing && !video.picked) next.video = "영상을 골라 주세요.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setNotice({ tone: "error", text: "필수 항목을 확인해 주세요." });
      return;
    }
    if (!editing) {
      setNotice({
        tone: "info",
        text: "숏폼 등록·영상 업로드 API 연동 전이라 아직 저장되지 않았어요. 입력 내용은 이 화면에만 남아 있어요.",
      });
      return;
    }
    setSaving(true);
    const result = await updateShortformAction(shopUuid, editing.shortformId, {
      title: info.title,
      description: info.description,
    });
    setSaving(false);
    if (!result.ok) {
      setNotice({ tone: "error", text: result.message });
      return;
    }
    setNotice(
      isBackendId(editing.shortformId)
        ? {
            tone: "success",
            text: "제목·설명을 저장했어요. 해시태그·카테고리·연결 상품·영상은 수정 API 연동 전이라 저장되지 않았어요.",
          }
        : { tone: "info", text: "(임시) 가짜 데이터라 저장되지 않았어요." }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <StudioPageHeading
        crumbs={["판매자 센터", "숏폼 관리", editing ? "숏폼 수정" : "숏폼 업로드"]}
        title={editing ? "숏폼 수정" : "숏폼 업로드"}
        description={
          editing
            ? "숏폼 정보를 수정합니다."
            : "세로(9:16) 영상을 올리고 내 쇼핑몰 상품을 연결합니다."
        }
      />

      <StudioNoticeBar notice={notice} />

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className={cn(studioCardClass, "flex flex-col gap-7 p-6")}>
          <SellerShortformVideoPicker
            picked={video.picked}
            onPick={(file) => {
              video.pick(file);
              setErrors((all) => ({ ...all, video: undefined }));
            }}
            existingUrl={editing?.videoUrl}
            error={errors.video}
          />
          <SellerShortformThumbnailPicker picked={thumbnail.picked} onPick={thumbnail.pick} />
        </div>

        <div className={cn(studioCardClass, "p-6 sm:p-8")}>
          <SellerShortformFields
            idPrefix="shortform"
            value={info}
            onChange={(patch) => setInfo((all) => ({ ...all, ...patch }))}
            categories={categories}
            choices={choices}
            errors={errors}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Link href={listHref} className={studioOutlineButtonClass}>
          취소
        </Link>
        <button
          type="button"
          onClick={() => void submit()}
          disabled={saving}
          className={studioPrimaryButtonClass}
        >
          {editing ? (saving ? "저장 중…" : "저장하기") : "등록하기"}
        </button>
      </div>
    </div>
  );
}
