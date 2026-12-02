import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Price } from "@/components/atoms/Price";
import { findProduct } from "@/service/discovery/discoveryService";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const product = findProduct(productId);
  if (!product) notFound();

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-4 py-10 md:px-16 lg:grid-cols-2">
      <div className="relative h-[520px] overflow-hidden rounded-[10px]">
        <Image
          src={product.imageSrc}
          alt={product.name}
          fill
          sizes="640px"
          className="object-cover"
        />
      </div>
      <div>
        <p className="font-display text-[11px] font-bold text-muted">{product.brand}</p>
        <h1 className="mt-3 text-[28px] font-bold leading-[41px] text-ink">{product.name}</h1>
        <Price amountWon={product.priceWon} className="mt-4 text-[22px] leading-8" />
        <p className="mt-2 text-[11px] text-muted">{product.shippingLabel}</p>
        <p className="mt-6 max-w-md text-[14px] leading-5 text-muted">
          표시된 금액은 상품 가격입니다. 결제 금액은 주문을 만들 때 서버가 확정합니다.
        </p>
        <Link
          href="/cart"
          className="mt-8 flex h-[52px] w-[204px] items-center justify-center rounded-full bg-brand-primary text-[14px] font-bold text-on-primary"
        >
          장바구니 보기
        </Link>
      </div>
    </section>
  );
}
