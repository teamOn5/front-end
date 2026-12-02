import { DiscoveryHero } from "@/components/organisms/DiscoveryHero";
import { LiveShowCard } from "@/components/molecules/LiveShowCard";
import { ProductCard } from "@/components/molecules/ProductCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ShortCard } from "@/components/molecules/ShortCard";
import { UpcomingShowCard } from "@/components/molecules/UpcomingShowCard";
import type { DiscoverHome } from "@/types/discovery";

export function DiscoverHomeView({ home }: { home: DiscoverHome }) {
  return (
    <>
      <DiscoveryHero hero={home.hero} />
      <section className="mx-auto w-full max-w-[1440px] px-4 pb-14 md:px-16">
        <SectionHeading
          title="Happening now"
          subtitle="지금 가장 주목받는 라이브쇼"
          href="/live"
          action="전체 라이브 보기  →"
          pulse
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {home.lives.map((live) => (
            <LiveShowCard key={live.id} live={live} />
          ))}
        </div>
      </section>
      <section className="mx-auto w-full max-w-[1440px] px-4 pb-14 md:px-16">
        <SectionHeading
          title="Worth the wait"
          subtitle="놓치고 싶지 않은 다음 라이브"
          href="/schedule"
          action="전체 편성표 보기  →"
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {home.upcoming.map((show) => (
            <UpcomingShowCard key={show.id} show={show} />
          ))}
        </div>
      </section>
      <section className="mx-auto w-full max-w-[1440px] px-4 pb-14 md:px-16">
        <SectionHeading
          title="Seen live. Loved daily."
          subtitle="라이브에서 발견한, 오래 함께할 아이템"
          href="/shop"
          action="전체 상품 보기  →"
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {home.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <section className="mx-auto w-full max-w-[1440px] px-4 pb-14 md:px-16">
        <SectionHeading
          title="A little watch. A new favorite."
          subtitle="짧게 보고, 깊게 빠지는 취향"
          href="/shorts"
          action="숏폼 더 보기  →"
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {home.shorts.map((clip) => (
            <ShortCard key={clip.id} clip={clip} />
          ))}
        </div>
      </section>
    </>
  );
}
