import Image from "next/image";

const icons = {
  search: { src: "/livepick/icon-search.svg", width: 20, height: 20 },
  bell: { src: "/livepick/icon-bell.svg", width: 22, height: 22 },
  bag: { src: "/livepick/icon-bag.svg", width: 22, height: 22 },
  globe: { src: "/livepick/icon-globe.svg", width: 20, height: 20 },
} as const;

export function Icon({ name }: { name: keyof typeof icons }) {
  const icon = icons[name];
  return <Image src={icon.src} alt="" width={icon.width} height={icon.height} />;
}
