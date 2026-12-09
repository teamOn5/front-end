import type { ReactNode, SVGProps } from "react";

/** 숏폼 화면 전용 아이콘 (공통 Icon 에 없는 것만 여기서 그린다) */
const PATHS = {
  play: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.8v6.4l5-3.2-5-3.2Z" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  heart: (
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />
  ),
  comment: <path d="M5 18.5 4 21l3.5-1.5A8.5 8.5 0 1 0 5 18.5Z" />,
  share: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  up: <path d="m6 14 6-6 6 6" />,
  down: <path d="m6 10 6 6 6-6" />,
  right: <path d="m9 6 6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  bag: (
    <>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  expand: <path d="M14 5h5v5M19 5l-7 7M10 19H5v-5" />,
  volume: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Zm11.5-.5a4.5 4.5 0 0 1 0 6" />,
  mute: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Zm11 0 5 5m0-5-5 5" />,
} satisfies Record<string, ReactNode>;

export type ShortformIconName = keyof typeof PATHS;

export function ShortformIcon({
  name,
  size = 20,
  filled = false,
  ...props
}: { name: ShortformIconName; size?: number; filled?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
