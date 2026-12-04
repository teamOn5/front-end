"use client";

import { Fragment, useState } from "react";

import { Modal } from "@/components/shared/atoms/Modal";
import { cn } from "@/lib/cn";
import type { Policy, PolicyLink } from "@/types/policy";

type PolicyLinksProps = {
  links: PolicyLink[];
  /** 링크 사이 작은 점 (판매자 푸터 디자인) */
  dotted?: boolean;
  className?: string;
};

/** 푸터 링크. 누르면 해당 문구를 모달로 연다. (유저·판매자 공용) */
export function PolicyLinks({ links, dotted = false, className }: PolicyLinksProps) {
  const [open, setOpen] = useState<Policy | null>(null);

  return (
    <>
      <ul
        className={cn(
          "flex flex-wrap items-center gap-y-2 text-[13px] text-neutral-700",
          dotted ? "gap-x-3 sm:gap-x-4" : "gap-x-4 sm:gap-x-6",
          className
        )}
      >
        {links.map((link, index) => (
          <Fragment key={link.label}>
            {dotted && index > 0 && (
              <li aria-hidden="true" className="size-1 rounded-full bg-neutral-300" />
            )}
            <li>
              <button
                type="button"
                onClick={() => setOpen(link.policy)}
                className="hover:text-primary"
              >
                {link.label}
              </button>
            </li>
          </Fragment>
        ))}
      </ul>

      <Modal open={open !== null} onClose={() => setOpen(null)} title={open?.title ?? ""}>
        {open?.sections.map((section) => (
          <section key={section.heading} className="mb-4 last:mb-0">
            <h3 className="mb-1 font-semibold text-neutral">{section.heading}</h3>
            <p>{section.body}</p>
          </section>
        ))}
      </Modal>
    </>
  );
}
