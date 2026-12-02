import { ProductCard } from "@/components/molecules/ProductCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { getCatalog } from "@/service/discovery/discoveryService";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const { brand } = await searchParams;
  const products = getCatalog().products.filter((product) =>
    brand ? product.brand === brand : true
  );

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-16">
      <SectionHeading
        title="Seen live. Loved daily."
        subtitle={brand ? brand : "라이브에서 발견한, 오래 함께할 아이템"}
        href="/"
        action="홈으로  →"
      />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
