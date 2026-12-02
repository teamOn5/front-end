import { LiveShowCard } from "@/components/molecules/LiveShowCard";
import { ProductCard } from "@/components/molecules/ProductCard";
import { searchCatalog } from "@/service/discovery/discoveryService";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const result = searchCatalog(q);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-16">
      <h1 className="font-display text-[30px] font-bold leading-[42px] text-ink">검색</h1>
      <p className="mt-1 mb-8 text-[14px] text-muted">{q ? `"${q}"` : "어떤 라이브를 찾으세요?"}</p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {result.lives.map((live) => (
          <LiveShowCard key={live.id} live={live} />
        ))}
        {result.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
