import { getPublicProducts, toProductCard } from "./publicProducts";
import type { ProductPort } from "./productPort";

/** (임시) 백엔드에 인기순 · 판매량이 없어 홈 상품 칸에는 최신 상품을 보여 준다 */
export const productApi: ProductPort = {
  async getBestsellers() {
    const response = await getPublicProducts({ page: 0, size: 5 });
    return {
      ...response,
      data: response.data
        ? response.data.content.map((product, index) => ({
            ...toProductCard(product),
            rank: index + 1,
            summary: "",
            highlight: "새로 나온 상품",
          }))
        : null,
    };
  },
};
