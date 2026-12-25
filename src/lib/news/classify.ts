import type { NewsCategory } from "./types";

export const newsCategories: NewsCategory[] = [
  "Bitcoin & Ethereum",
  "BNB",
  "Altcoins",
  "DeFi & Web3",
  "Regulation",
  "Blockchain & Tech",
];

const rules: Array<{ category: NewsCategory; pattern: RegExp }> = [
  { category: "Bitcoin & Ethereum", pattern: /\b(bitcoin|btc|ethereum|ether|eth)\b/ },
  { category: "BNB", pattern: /\b(bnb|binance coin|binance smart chain|bsc)\b/ },
  { category: "Altcoins", pattern: /\b(altcoin|solana|xrp|dogecoin|meme coin|shiba|polkadot|avalanche)\b/ },
  {
    category: "DeFi & Web3",
    pattern: /\b(defi|dex|web3|nft|dao|staking|yield|liquidity|smart contract|dapp|tokenomics)\b/,
  },
  {
    category: "Regulation",
    pattern: /\b(sec|regulat\w*|lawsuit|ban|policy|congress|court|etf|stablecoin bill)\b/,
  },
  {
    category: "Blockchain & Tech",
    pattern: /\b(blockchain|layer 2|rollup|consensus|validator|node|protocol upgrade|hack|exploit)\b/,
  },
];

export function classifyNews(text: string, hints: NewsCategory[] = []): NewsCategory[] {
  const haystack = text.toLowerCase();
  const found = new Set<NewsCategory>(hints);
  for (const rule of rules) {
    if (rule.pattern.test(haystack)) found.add(rule.category);
  }
  if (found.size === 0) found.add("Blockchain & Tech");
  return newsCategories.filter((category) => found.has(category));
}
