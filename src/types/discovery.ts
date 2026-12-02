export type Won = number;

export type LiveShow = {
  id: string;
  title: string;
  brand: string;
  categoryLabel: string;
  viewerLabel: string;
  badgeLayout: "pair" | "split";
  coverSrc: string;
  productId: string;
  productName: string;
  productThumbSrc: string;
  priceWon: Won;
};

export type UpcomingShow = {
  id: string;
  meta: string;
  title: string;
  coverSrc: string;
  notified: boolean;
};

export type CatalogProduct = {
  id: string;
  brand: string;
  name: string;
  priceWon: Won;
  imageSrc: string;
  shippingLabel: string;
};

export type ShortClip = {
  id: string;
  title: string;
  viewsLabel: string;
  imageSrc: string;
};

export type DiscoverHero = {
  liveId: string;
  productId: string;
  eyebrow: string;
  title: [string, string];
  lead: string;
  body: [string, string];
  action: string;
  indexLabel: string;
  coverSrc: string;
  liveBadge: string;
  viewerLabel: string;
  studioLabel: string;
  headline: string;
  subhead: string;
  productKicker: string;
  productName: string;
  productPriceWon: Won;
  productImageSrc: string;
  productAction: string;
};

export type DiscoverHome = {
  hero: DiscoverHero;
  lives: LiveShow[];
  upcoming: UpcomingShow[];
  products: CatalogProduct[];
  shorts: ShortClip[];
};

export type RemoteLiveItem = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  status: string;
  viewerCount: number | null;
  shop: { shopId: string; name: string } | null;
};
