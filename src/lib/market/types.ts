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
