export type NewsCategory =
  | "Bitcoin & Ethereum"
  | "BNB"
  | "Altcoins"
  | "DeFi & Web3"
  | "Regulation"
  | "Blockchain & Tech";

export type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  excerpt: string;
  categories: NewsCategory[];
};
