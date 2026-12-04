import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/cn";

type LogoProps = {
  href?: string;
  className?: string;
};

/** 로고. 이미지는 public/images/logo.png */
export function Logo({ href = "/", className }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="LIVE PICK 홈"
      className={cn("inline-flex shrink-0 items-center", className)}
    >
      <Image
        src="/images/mainLogo.png"
        alt="LIVE PICK"
        width={140}
        height={24}
        priority
        className="h-5 w-auto sm:h-6"
      />
    </Link>
  );
}
