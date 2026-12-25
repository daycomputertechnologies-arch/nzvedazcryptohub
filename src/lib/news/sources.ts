import type { NewsCategory } from "./types";

export type NewsSource = {
  name: string;
  url: string;
  categories?: NewsCategory[];
};

export const newsSources: NewsSource[] = [
  { name: "Cointelegraph", url: "https://cointelegraph.com/rss" },
  {
    name: "Cointelegraph",
    url: "https://cointelegraph.com/rss/tag/bnb",
    categories: ["BNB"],
  },
  {
    name: "Cointelegraph",
    url: "https://cointelegraph.com/rss/tag/defi",
    categories: ["DeFi & Web3"],
  },
  { name: "Decrypt", url: "https://decrypt.co/feed" },
  { name: "The Block", url: "https://www.theblock.co/rss.xml" },
];
