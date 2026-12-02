import Link from "next/link";

import { getCatalog } from "@/service/discovery/discoveryService";

export default function BrandsPage() {
  const brands = [...new Set(getCatalog().products.map((product) => product.brand))];

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-16">
      <h1 className="font-display text-[30px] font-bold leading-[42px] text-ink">브랜드</h1>
      <p className="mt-1 mb-8 text-[14px] text-muted">라이브에서 만난 브랜드</p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {brands.map((brand) => (
          <li key={brand}>
            <Link
              href={`/shop?brand=${encodeURIComponent(brand)}`}
              className="flex h-[120px] items-end rounded-2xl bg-surface-subtle p-5 font-display text-[18px] font-bold text-ink"
            >
              {brand}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
