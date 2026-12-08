import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ShopTabSkeleton } from "@/components/user/shop/common/ShopTabSkeleton";
import { ShopCareFooter } from "@/components/user/shop/layout/ShopCareFooter";
import { ProductCatalog } from "@/components/user/shop/products/ProductCatalog";
import { loadStorefrontShop } from "@/lib/shop/storefrontLoader";
import { shopProductService } from "@/service/product/shop";
import { storefrontService } from "@/service/shop/storefront";

export const metadata: Metadata = { title: "전체 상품 | LIVE PICK" };

/** 스토어 전체 상품 (/shops/{shopUuid}/products) — (임시) 가짜 상품 목록 */
export default function ShopProductsPage({ params }: PageProps<"/shops/[shopUuid]/products">) {
  return (
    <Suspense fallback={<ShopTabSkeleton />}>
      <ShopProductsContent params={params} />
    </Suspense>
  );
}

async function ShopProductsContent({
  params,
}: Pick<PageProps<"/shops/[shopUuid]/products">, "params">) {
  const { shopUuid } = await params;
  // 구독 여부·가짜 데이터의 지금 시각이 요청마다 달라서 요청 때 그린다
  await connection();
  const [shop, products, info] = await Promise.all([
    loadStorefrontShop(shopUuid),
    shopProductService().getProducts(shopUuid),
    storefrontService().getInfo(shopUuid),
  ]);
  if (!shop.data) return null;

  return (
    <>
      <ProductCatalog products={products.data ?? []} />
      {info.data && <ShopCareFooter shop={shop.data} info={info.data} />}
    </>
  );
}
