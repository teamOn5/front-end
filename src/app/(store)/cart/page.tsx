import Link from "next/link";

import { Price } from "@/components/atoms/Price";
import { getCatalog } from "@/service/discovery/discoveryService";

export default function CartPage() {
  const items = getCatalog().products.slice(0, 2);

  return (
    <section className="mx-auto w-full max-w-[860px] px-4 py-10 md:px-16">
      <h1 className="font-display text-[30px] font-bold leading-[42px] text-ink">장바구니</h1>
      <ul className="mt-8 flex flex-col gap-4">
        {items.map((product) => (
          <li
            key={product.id}
            className="flex items-center justify-between gap-4 rounded-2xl bg-surface-subtle p-4"
          >
            <Link href={`/shop/${product.id}`} className="text-[15px] font-bold text-ink">
              {product.name}
            </Link>
            <Price amountWon={product.priceWon} className="text-[17px] leading-[25px]" />
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[14px] leading-5 text-muted">
        화면의 가격은 안내입니다. 결제 금액은 주문을 만들 때 서버가 확정하며, 이 화면은 합산 금액을
        보내지 않습니다.
      </p>
    </section>
  );
}
