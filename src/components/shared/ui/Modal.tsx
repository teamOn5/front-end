"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { Icon } from "./Icon";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

/**
 * 공통 모달. shadcn 없이 브라우저 기본 <dialog> 를 쓴다.
 * ESC, 바깥 클릭, X 버튼으로 닫힌다.
 */
export function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        // 바깥(배경)을 누르면 닫기
        if (event.target === ref.current) onClose();
      }}
      aria-label={title}
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl border border-line bg-white p-0 text-neutral shadow-xl backdrop:bg-neutral/40"
    >
      <div className="flex items-center justify-between border-b border-line-soft px-5 py-3.5 sm:px-6 sm:py-4">
        <h2 className="font-display text-lg font-bold text-primary">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="flex size-9 items-center justify-center rounded-full text-neutral-500 hover:bg-page hover:text-primary"
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="max-h-[70vh] overflow-y-auto px-5 py-4 break-keep sm:max-h-[60vh] sm:px-6 sm:py-5 text-sm leading-6 text-neutral-700">
        {children}
      </div>
    </dialog>
  );
}
