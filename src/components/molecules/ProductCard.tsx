import Image from "next/image";
import Link from "next/link";

import { Price } from "@/components/atoms/Price";
import type { CatalogProduct } from "@/types/discovery";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <article className="relative">
      <Link
        href={`/shop/${product.id}`}
        className="relative block h-[330px] overflow-hidden rounded-[10px]"
      >
        <Image
          src={product.imageSrc}
          alt={product.name}
          fill
          sizes="310px"
          className="object-cover"
        />
      </Link>
      <span className="absolute top-3 left-3 flex h-[25px] items-center rounded-full bg-surface px-3 text-[12px] font-medium text-ink">
        라이브 PICK
      </span>
      <div className="pt-3.5">
        <p className="font-display text-[11px] font-bold leading-4 text-muted">{product.brand}</p>
        <Link
          href={`/shop/${product.id}`}
          className="mt-2.5 block text-[15px] font-bold leading-[22px] text-ink"
        >
          {product.name}
        </Link>
        <Price amountWon={product.priceWon} className="mt-2 text-[22px] leading-8" />
        <p className="mt-1 text-[11px] leading-4 text-muted">{product.shippingLabel}</p>
      </div>
    </article>
  );
}
