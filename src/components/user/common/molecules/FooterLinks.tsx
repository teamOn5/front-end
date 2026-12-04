"use client";

import { useState } from "react";

import { Modal } from "@/components/shared/atoms/Modal";
import { footerLinks } from "@/config/user/footer";
import { policies, type PolicyKey } from "@/config/user/policies";

/** 푸터 링크. 누르면 해당 문구를 모달로 연다. */
export function FooterLinks() {
  const [openKey, setOpenKey] = useState<PolicyKey | null>(null);
  const policy = openKey ? policies[openKey] : null;

  return (
    <>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6 text-[13px] text-neutral-700">
        {footerLinks.map((link) => (
          <li key={link.policy}>
            <button
              type="button"
              onClick={() => setOpenKey(link.policy)}
              className="hover:text-primary"
            >
              {link.label}
            </button>
          </li>
        ))}
      </ul>

      <Modal open={policy !== null} onClose={() => setOpenKey(null)} title={policy?.title ?? ""}>
        {policy?.sections.map((section) => (
          <section key={section.heading} className="mb-4 last:mb-0">
            <h3 className="mb-1 font-semibold text-neutral">{section.heading}</h3>
            <p>{section.body}</p>
          </section>
        ))}
      </Modal>
    </>
  );
}
