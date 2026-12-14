import { Icon } from "@/components/shared/ui/Icon";
import { BestsellerAccordion } from "@/components/user/home/BestsellerAccordion";
import { HomeHero } from "@/components/user/home/HomeHero";
import { PopularLives } from "@/components/user/home/PopularLives";
import { PopularShorts } from "@/components/user/home/PopularShorts";
import { SectionHeading } from "@/components/user/home/SectionHeading";
import { getCachedPopularLives } from "@/service/live";
import { getCachedBestsellers } from "@/service/product";
import { getCachedPopularShorts } from "@/service/shortform";

/**
 * 유저 홈 (로그인 전/후 같은 화면)
 * 배너 → 인기 실시간 라이브 → 실시간 인기 숏폼 → 인기 상품
 * 데이터는 로그인과 상관없어서 캐시된 조회를 쓴다 (지금은 가짜 데이터).
 * 아주 넓은 화면(2000px 이상)에서는 본문 폭을 1760px 로 묶고 가운데 둔다.
 */
export default async function HomePage() {
  const [lives, shorts, products] = await Promise.all([
    getCachedPopularLives(),
    getCachedPopularShorts(),
    getCachedBestsellers(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1760px] flex-col gap-12 px-4 py-5 sm:px-6 sm:py-6 md:gap-16 lg:px-8 lg:py-8 3xl:gap-20 3xl:py-12">
      <HomeHero featured={lives[0]} />

      <section aria-labelledby="home-lives-title">
        <SectionHeading
          icon={<span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
          eyebrow="REALTIME STREAMS"
          title="인기 실시간 라이브"
          titleId="home-lives-title"
          moreHref="/lives"
          moreLabel="전체 라이브 보기"
        />
        <PopularLives lives={lives} />
      </section>

      <section aria-labelledby="home-shorts-title">
        <SectionHeading
          icon={<Icon name="playCircle" size={13} />}
          eyebrow="TRENDING VIDEOS"
          title="실시간 인기 숏폼"
          titleId="home-shorts-title"
          moreHref="/shorts"
          moreLabel="숏폼 피드 전체보기"
        />
        <PopularShorts shorts={shorts} />
      </section>

      <section aria-labelledby="home-products-title">
        <SectionHeading
          icon={<Icon name="trendingUp" size={13} />}
          eyebrow="BESTSELLERS"
          title="인기 상품"
          titleId="home-products-title"
          moreHref="/products"
          moreLabel="인기 상품 더보기"
        />
        <BestsellerAccordion products={products} />
      </section>
    </div>
  );
}
