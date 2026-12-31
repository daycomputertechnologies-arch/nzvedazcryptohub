import type { Course } from "../types";

export const introductionToDefi: Course = {
  slug: "introduction-to-defi",
  title: "Introduction to DeFi",
  description:
    "Decentralised finance: exchanges, lending, yield and the risks that come with open contracts.",
  level: "Beginner",
  lessons: [
    {
      slug: "what-is-defi",
      title: "What Is DeFi?",
      summary: "Financial services built from smart contracts instead of intermediaries.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "DeFi, or decentralised finance, describes financial applications built on smart contracts. Trading, lending, borrowing and earning can happen through code that anyone can use, without a bank account application or a broker's approval.",
        },
        {
          type: "paragraph",
          text: "The trade-off is responsibility. You interact directly with contracts, so the quality of the code and your own transaction hygiene matter more than a support desk.",
        },
        {
          type: "heading",
          text: "Common categories",
        },
        {
          type: "list",
          items: [
            "Decentralised exchanges for swapping tokens.",
            "Lending markets for supplying and borrowing against collateral.",
            "Stablecoins and yield products built on both.",
            "Bridges that move assets between chains.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Transparency",
          text: "On-chain activity is public. You can check a contract's balances and history on a block explorer, which is both an advantage and a reason to be careful about addresses you use.",
        },
      ],
      quiz: [
        {
          question: "What replaces the intermediary in DeFi?",
          options: ["A government agency", "Smart contracts running on a blockchain", "Nothing; there is always a bank"],
          answer: 1,
          explanation:
            "Contracts execute the rules. Participants still bear the risk if the code is wrong.",
        },
      ],
    },
    {
      slug: "dexes-and-liquidity",
      title: "DEXes and Liquidity",
      summary: "How automated market makers price swaps and where liquidity comes from.",
      access: "public",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "A decentralised exchange lets users trade tokens from their own wallet. Many use an automated market maker: liquidity providers deposit pairs of tokens into a pool, and a formula sets prices as trades shift the balances.",
        },
        {
          type: "paragraph",
          text: "A common formula is the constant product model, where the product of the two reserves stays roughly constant. Large trades move the price against the trader, which is called slippage. Fees paid on each trade go to liquidity providers.",
        },
        {
          type: "heading",
          text: "What providers face",
        },
        {
          type: "list",
          items: [
            "Impermanent loss: the pair can underperform simply holding the two assets.",
            "Smart-contract risk in the pool and the tokens.",
            "Fee income that may or may not offset those risks.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Approvals",
          text: "Swapping often requires an approval that lets a contract spend a token. Prefer limited approvals and revoke old ones when they are no longer needed.",
        },
      ],
      quiz: [
        {
          question: "What is slippage?",
          options: [
            "The difference between expected and executed price, larger for big trades",
            "A fee paid to the exchange only",
            "The time a transaction takes to confirm",
          ],
          answer: 0,
          explanation:
            "Trades move pool balances, so the effective price worsens as size grows.",
        },
      ],
    },
    {
      slug: "lending-and-yield",
      title: "Lending and Yield",
      summary: "Collateral, interest rates, liquidations and where 'yield' really comes from.",
      access: "mentee",
      estimatedMinutes: 8,
      blocks: [
        {
          type: "paragraph",
          text: "Lending protocols let suppliers deposit assets and borrowers post collateral. Borrowers pay interest, which is shared with suppliers. Rates adjust automatically with utilisation: more borrowing against a limited supply raises rates.",
        },
        {
          type: "paragraph",
          text: "Loans are over-collateralised because there is no credit check. If the value of collateral falls below a threshold, anyone can liquidate the position, selling collateral and charging a penalty. That protects lenders and hurts careless borrowers.",
        },
        {
          type: "heading",
          text: "Where yield comes from",
        },
        {
          type: "list",
          items: [
            "Interest paid by borrowers.",
            "Trading fees earned by liquidity providers.",
            "Protocol incentives, such as token emissions, which can dilute value.",
            "Leverage and strategy risk, which amplifies both gains and losses.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "High yield means high risk",
          text: "Double-digit returns usually come from leverage, emissions or a risk you have not identified yet. Ask who is paying, and why.",
        },
      ],
      quiz: [
        {
          question: "Why do DeFi loans require collateral?",
          options: [
            "Because there is no credit check or legal recovery mechanism",
            "To make borrowing slower",
            "Because collateral always earns yield",
          ],
          answer: 0,
          explanation:
            "Over-collateralisation and liquidation replace credit assessment and courts.",
        },
      ],
    },
    {
      slug: "defi-risks",
      title: "DeFi Risks",
      summary: "Exploits, oracle failures, rug pulls, bridges and how to limit exposure.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "DeFi is experimental software holding real value. The main risks are technical, economic and human.",
        },
        {
          type: "heading",
          text: "The risk list",
        },
        {
          type: "list",
          items: [
            "Smart-contract bugs and exploits.",
            "Oracle problems, where a price feed is manipulated or stale.",
            "Governance attacks, where an admin key or vote changes the rules.",
            "Rug pulls, where developers withdraw pooled funds.",
            "Bridge risk, as bridges have been a frequent target of hacks.",
            "Liquidation cascades and market contagion.",
          ],
        },
        {
          type: "paragraph",
          text: "Reduce exposure by using audited and long-running contracts, limiting amounts, diversifying across protocols, and checking what any approval lets a contract do. No checklist removes the risk entirely.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Educational only",
          text: "This is not financial advice. Only deposit what you can afford to lose while you are learning.",
        },
      ],
      quiz: [
        {
          question: "Which risk is most specific to token bridges?",
          options: [
            "Large smart-contract and custody exposure that has been hacked repeatedly",
            "They cannot connect two chains",
            "They always charge zero fees",
          ],
          answer: 0,
          explanation:
            "Bridges concentrate funds and complex logic, which makes them attractive targets.",
        },
      ],
    },
  ],
};

