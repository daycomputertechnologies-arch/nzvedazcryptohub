export type MarketAsset = {
  id: string;
  rank: number;
  symbol: string;
  name: string;
  image: string;
  price: number;
  change24h: number | null;
  change1h?: number | null;
  change7d?: number | null;
  change30d?: number | null;
  marketCap: number;
  volume24h: number;
  sparkline7d?: number[];
};

export type GlobalMarket = {
  totalMarketCapUsd: number;
  totalVolume24hUsd: number;
  btcDominancePct: number;
  marketCapChange24hPct: number;
  updatedAt: string;
};

export type MarketSnapshot = {
  topAssets: MarketAsset[];
  topGainers: MarketAsset[];
  topLosers: MarketAsset[];
  global: GlobalMarket | null;
  fetchedAt: string;
};

export type NewsCategory =
  | 'Bitcoin & Ethereum'
  | 'BNB'
  | 'Altcoins'
  | 'DeFi & Web3'
  | 'Regulation'
  | 'Blockchain & Tech';

export type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  excerpt: string;
  categories: NewsCategory[];
};

export type PromotionAudience = 'general' | 'mentee';

export type PromotionImage = {
  id: string;
  publicUrl: string;
  storagePath: string;
};

export type Promotion = {
  id: string;
  title: string;
  description: string;
  link: string | null;
  audience: PromotionAudience;
  status: 'draft' | 'published';
  eventDate: string | null;
  expiresAt: string | null;
  createdAt: string;
  images: PromotionImage[];
};
