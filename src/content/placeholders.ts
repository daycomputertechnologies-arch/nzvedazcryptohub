export type PlaceholderSlug =
  | "ecosystem"
  | "education"
  | "intelligence"
  | "markets"
  | "news"
  | "calendar"
  | "learn"
  | "academy"
  | "bubbles"
  | "about"
  | "login"
  | "register";

export const placeholderRoutes: Record<
  PlaceholderSlug,
  { title: string; description: string; phase: string }
> = {
  ecosystem: {
    title: "Ecosystem",
    description:
      "Detailed profiles for Big Five Token, BabyBFT, Big Five Swap and the NZVEDAZ Foundation are being prepared. Official assets and links appear only once verified.",
    phase: "a later phase",
  },
  education: {
    title: "Education",
    description:
      "Free Learn lessons and the Mentees-only NZVEDAZ Crypto Academy live here.",
    phase: "a later phase",
  },
  intelligence: {
    title: "Intelligence",
    description: "Live markets, crypto news and the economic calendar will live here.",
    phase: "a later phase",
  },
  markets: {
    title: "Markets",
    description: "Live prices, market overview, movers and asset details.",
    phase: "a later phase",
  },
  news: {
    title: "Crypto News",
    description:
      "Aggregated headlines from reputable publishers with source attribution and links to original reporting.",
    phase: "a later phase",
  },
  calendar: {
    title: "Economic Calendar",
    description: "Global economic events powered by TradingView.",
    phase: "a later phase",
  },
  learn: {
    title: "Learn",
    description: "Free, plain-language beginner courses on cryptocurrency and blockchain.",
    phase: "a later phase",
  },
  academy: {
    title: "NZVEDAZ Crypto Academy",
    description: "Mentees-only advanced education and structured learning.",
    phase: "a later phase",
  },
  bubbles: {
    title: "Crypto Bubbles",
    description: "An interactive market visualisation of the top cryptocurrencies.",
    phase: "a later phase",
  },
  about: {
    title: "About NZVEDAZ",
    description:
      "Our story, the Nzvedaz Foundation, Women in Crypto and community initiatives.",
    phase: "a later phase",
  },
  login: {
    title: "Log in",
    description: "Log in to your General or Mentee account.",
    phase: "a later phase",
  },
  register: {
    title: "Create your account",
    description:
      "Create a General account, or register as a paid Academy mentee with your enrolment details.",
    phase: "a later phase",
  },
};
