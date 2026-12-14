"use client";

import { useState, useTransition } from "react";

import {
  changeCategoryStatusAction,
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/actions/category/adminCategoryActions";
import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  AdminChip,
  AdminNoticeBar,
  adminCardClass,
  adminDangerButtonClass,
  adminInputClass,
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
  type AdminNotice,
} from "@/components/admin/common/adminUi";
import { Modal } from "@/components/shared/ui/Modal";
import { formatAdminDate } from "@/lib/admin/adminFormat";
import {
  CATEGORY_NAME_MAX,
  CATEGORY_STATUS_LABEL,
  type AdminCategory,
  type CategoryStatus,
} from "@/service/category/admin/adminCategoryPort";

type Editing = { mode: "create" } | { mode: "edit"; category: AdminCategory } | null;

function sorted(list: AdminCategory[]) {
  return [...list].sort((a, b) => a.displayOrder - b.displayOrder || a.categoryId - b.categoryId);
}

/**
 * 카테고리 관리: 목록 · 등록 · 이름/순서 수정 · 사용 여부 · 삭제
 * 사용 중인 카테고리만 사용자 화면(사이드바)에 나온다.
 */
export function CategoryManagement({ initial }: { initial: AdminCategory[] }) {
  const [categories, setCategories] = useState(() => sorted(initial));
  const [filter, setFilter] = useState<"ALL" | CategoryStatus>("ALL");
  const [notice, setNotice] = useState<AdminNotice>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [name, setName] = useState("");
  const [order, setOrder] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);
  const [pending, startTransition] = useTransition();

  const visible = categories.filter((item) => filter === "ALL" || item.status === filter);
  const counts = {
    ALL: categories.length,
    ACTIVE: categories.filter((item) => item.status === "ACTIVE").length,
    INACTIVE: categories.filter((item) => item.status === "INACTIVE").length,
  };

  function replace(next: AdminCategory) {
    setCategories((list) =>
      sorted(
        list.some((item) => item.categoryUuid === next.categoryUuid)
          ? list.map((item) => (item.categoryUuid === next.categoryUuid ? next : item))
          : [...list, next]
      )
    );
  }

  function openCreate() {
    setEditing({ mode: "create" });
    setName("");
    setOrder(String(Math.max(0, ...categories.map((item) => item.displayOrder)) + 1));
    setFormError(null);
  }

  function openEdit(category: AdminCategory) {
    setEditing({ mode: "edit", category });
    setName(category.categoryName);
    setOrder(String(category.displayOrder));
    setFormError(null);
  }

  function save() {
    if (!editing) return;
    const body = { categoryName: name, displayOrder: Number(order) };
    startTransition(async () => {
      const result =
        editing.mode === "create"
          ? await createCategoryAction(body)
          : await updateCategoryAction(editing.category.categoryUuid, body);
      if (!result.ok) {
        setFormError(result.message);
        return;
      }
      replace(result.data);
      setEditing(null);
      setNotice({
        tone: "success",
        text: editing.mode === "create" ? "카테고리를 등록했어요." : "카테고리를 수정했어요.",
      });
    });
  }

  function toggleStatus(category: AdminCategory) {
    const next: CategoryStatus = category.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    startTransition(async () => {
      const result = await changeCategoryStatusAction(category.categoryUuid, next);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      replace(result.data);
      setNotice({
        tone: "success",
        text: `'${category.categoryName}' 을(를) ${CATEGORY_STATUS_LABEL[next]}(으)로 바꿨어요.`,
      });
    });
  }

  function remove() {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const result = await deleteCategoryAction(target.categoryUuid);
      setDeleting(null);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setCategories((list) => list.filter((item) => item.categoryUuid !== target.categoryUuid));
      setNotice({ tone: "success", text: `'${target.categoryName}' 을(를) 삭제했어요.` });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <AdminNoticeBar notice={notice} />

      <div className={`${adminCardClass} flex flex-col gap-4 p-4 sm:p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="사용 여부로 보기">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={
                  filter === value
                    ? "rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white"
                    : "rounded-full bg-page px-3.5 py-1.5 text-xs text-neutral-700 hover:bg-tertiary"
                }
              >
                {value === "ALL" ? "전체" : CATEGORY_STATUS_LABEL[value]} ({counts[value]})
              </button>
            ))}
          </div>
          <button type="button" className={adminPrimaryButtonClass} onClick={openCreate}>
            <AdminIcon name="edit" size={16} />
            카테고리 등록
          </button>
        </div>

        {visible.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-12 text-center text-sm text-neutral-500">
            카테고리가 없어요.
          </p>
        ) : (
          <>
            {/* 모바일: 카드 */}
            <ul className="flex flex-col gap-3 md:hidden">
              {visible.map((category) => (
                <li key={category.categoryUuid} className="rounded-xl border border-line-soft p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral">
                        {category.categoryName}
                      </p>
                      <p className="mt-1 font-mono text-xs text-neutral-500">
                        순서 {category.displayOrder} · {formatAdminDate(category.updatedAt)}
                      </p>
                    </div>
                    <AdminChip tone={category.status === "ACTIVE" ? "green" : "muted"}>
                      {CATEGORY_STATUS_LABEL[category.status]}
                    </AdminChip>
                  </div>
                  <RowActions
                    category={category}
                    pending={pending}
                    onEdit={() => openEdit(category)}
                    onToggle={() => toggleStatus(category)}
                    onDelete={() => setDeleting(category)}
                  />
                </li>
              ))}
            </ul>

            {/* 태블릿 이상: 표 */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-xs text-neutral-500">
                  <tr>
                    <th className="py-2.5 pr-3 font-medium">순서</th>
                    <th className="py-2.5 pr-3 font-medium">카테고리 이름</th>
                    <th className="py-2.5 pr-3 font-medium">사용 여부</th>
                    <th className="py-2.5 pr-3 font-medium">수정일</th>
                    <th className="py-2.5 text-right font-medium">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {visible.map((category) => (
                    <tr key={category.categoryUuid}>
                      <td className="py-3 pr-3 font-mono text-neutral-700">
                        {category.displayOrder}
                      </td>
                      <td className="py-3 pr-3 font-semibold text-neutral">
                        {category.categoryName}
                      </td>
                      <td className="py-3 pr-3">
                        <AdminChip tone={category.status === "ACTIVE" ? "green" : "muted"}>
                          {CATEGORY_STATUS_LABEL[category.status]}
                        </AdminChip>
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-neutral-500">
                        {formatAdminDate(category.updatedAt)}
                      </td>
                      <td className="py-3">
                        <RowActions
                          category={category}
                          pending={pending}
                          onEdit={() => openEdit(category)}
                          onToggle={() => toggleStatus(category)}
                          onDelete={() => setDeleting(category)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.mode === "edit" ? "카테고리 수정" : "카테고리 등록"}
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral">
            카테고리 이름
            <input
              className={adminInputClass}
              value={name}
              maxLength={CATEGORY_NAME_MAX}
              onChange={(event) => setName(event.target.value)}
              placeholder="예: 아우터"
              required
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral">
            노출 순서
            <input
              className={adminInputClass}
              type="number"
              min={0}
              inputMode="numeric"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
              required
            />
            <span className="text-xs font-normal text-neutral-500">
              숫자가 작을수록 앞에 나와요.
            </span>
          </label>
          {formError && <p className="text-sm text-danger">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={adminOutlineButtonClass}
              onClick={() => setEditing(null)}
            >
              취소
            </button>
            <button type="submit" className={adminPrimaryButtonClass} disabled={pending}>
              {pending ? "저장 중…" : "저장"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="카테고리 삭제">
        <p className="text-sm text-neutral-700">
          <b className="text-neutral">{deleting?.categoryName}</b> 카테고리를 삭제할까요? 삭제하면
          되돌릴 수 없어요. 잠시 숨기려면 &lsquo;사용 안 함&rsquo;으로 바꿔 주세요.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            className={adminOutlineButtonClass}
            onClick={() => setDeleting(null)}
          >
            취소
          </button>
          <button
            type="button"
            className={adminDangerButtonClass}
            onClick={remove}
            disabled={pending}
          >
            삭제
          </button>
        </div>
      </Modal>
    </div>
  );
}

function RowActions({
  category,
  pending,
  onEdit,
  onToggle,
  onDelete,
}: {
  category: AdminCategory;
  pending: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const small = "h-8 px-2.5 text-xs";
  return (
    <div className="mt-3 flex flex-wrap justify-end gap-1.5 md:mt-0">
      <button type="button" className={`${adminOutlineButtonClass} ${small}`} onClick={onEdit}>
        수정
      </button>
      <button
        type="button"
        className={`${adminOutlineButtonClass} ${small}`}
        onClick={onToggle}
        disabled={pending}
      >
        {category.status === "ACTIVE" ? "사용 안 함" : "사용"}
      </button>
      <button type="button" className={`${adminDangerButtonClass} ${small}`} onClick={onDelete}>
        삭제
      </button>
    </div>
  );
}
