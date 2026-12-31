import type { Course } from "../types";

export const understandingAltcoins: Course = {
  slug: "understanding-altcoins",
  title: "Understanding Altcoins",
  description:
    "Beyond Bitcoin: smart-contract platforms, stablecoins and how to evaluate a project without hype.",
  level: "Beginner",
  lessons: [
    {
      slug: "what-is-an-altcoin",
      title: "What Is an Altcoin?",
      summary: "A catch-all term and why it hides very different assets.",
      access: "public",
      estimatedMinutes: 5,
      blocks: [
        {
          type: "paragraph",
          text: "'Altcoin' means any crypto asset other than Bitcoin. The label groups together payment coins, smart-contract platforms, stablecoins, exchange tokens and experimental projects. Those have little in common, so treat the term as a starting point, not a category you can judge.",
        },
        {
          type: "paragraph",
          text: "Many altcoins are built on another chain as tokens. Others are native coins with their own validators and rules. The distinction matters when you consider security, fees and how the asset is issued.",
        },
        {
          type: "heading",
          text: "Questions worth asking",
        },
        {
          type: "list",
          items: [
            "What is the asset required for, and who uses it?",
            "Who can change the rules or mint more?",
            "Is the team public and is the code open?",
            "Where does the asset trade, and how liquid is it?",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Higher risk is common",
          text: "Many altcoins are far more volatile and less liquid than Bitcoin. Some fail completely.",
        },
      ],
      quiz: [
        {
          question: "What does the term altcoin describe?",
          options: [
            "Only tokens built on Ethereum",
            "Any crypto asset other than Bitcoin",
            "Any asset with a stable price",
          ],
          answer: 1,
          explanation:
            "It is a broad label, not a quality rating or a single technology.",
        },
      ],
    },
    {
      slug: "ethereum-and-smart-contracts",
      title: "Ethereum and Smart Contracts",
      summary: "The largest smart-contract platform and what Ether is used for.",
      access: "public",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "Ethereum launched in 2015 as a platform for programmable applications. Its native asset, Ether (ETH), pays transaction fees and secures the network through staking. Developers deploy smart contracts that others can call, which made tokens, lending protocols and NFTs practical.",
        },
        {
          type: "paragraph",
          text: "Ethereum's execution environment is the Ethereum Virtual Machine. Contracts are deterministic: the same transaction and state produce the same outcome on every validator. Gas measures computational work and limits what a transaction can do.",
        },
        {
          type: "heading",
          text: "Why it matters",
        },
        {
          type: "list",
          items: [
            "A large ecosystem of tools, wallets and audited contract patterns.",
            "Tokens and applications share one settlement layer and network effects.",
            "Fees rise when the network is busy, which pushed activity to Layer 2 rollups.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Many chains, same idea",
          text: "Other smart-contract platforms such as Solana, BNB Chain and Avalanche compete on throughput, fees and developer experience. Each has a different design and security model.",
        },
      ],
      quiz: [
        {
          question: "What is ETH used for on Ethereum?",
          options: [
            "Paying transaction fees and securing the network through staking",
            "Only buying NFTs",
            "Nothing; tokens do all the work",
          ],
          answer: 0,
          explanation:
            "ETH is the native asset used for gas and staking. Tokens are separate assets built on top.",
        },
      ],
    },
    {
      slug: "evaluating-a-project",
      title: "Evaluating a Project",
      summary: "A checklist for separating a real product from marketing.",
      access: "mentee",
      estimatedMinutes: 8,
      blocks: [
        {
          type: "paragraph",
          text: "Most projects look good on a landing page. Evaluation means checking claims against independent evidence and deciding whether the risk matches your understanding.",
        },
        {
          type: "heading",
          text: "Evidence worth checking",
        },
        {
          type: "list",
          items: [
            "Public team and verifiable history, not anonymous claims alone.",
            "Open-source code that is active and reviewable.",
            "Audits with published reports, plus a clear list of unresolved findings.",
            "Token allocation: who holds supply, when it unlocks and who controls it.",
            "Real usage: active addresses and revenue are more useful than follower counts.",
            "Whether the asset is actually needed for the product to work.",
          ],
        },
        {
          type: "paragraph",
          text: "Be sceptical of promises of guaranteed returns, pressure to act quickly, and communities that punish questions. Those are patterns, not proof of fraud, but they justify caution.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Token unlocks",
          text: "A large unlock can increase supply quickly. Check the vesting schedule before assuming the current price reflects the full float.",
        },
      ],
      quiz: [
        {
          question: "Which signal is strongest evidence of real usage?",
          options: [
            "A large follower count",
            "Active on-chain addresses and revenue that can be independently checked",
            "A promise of guaranteed returns",
          ],
          answer: 1,
          explanation:
            "Verifiable activity matters more than social metrics or promises.",
        },
      ],
    },
    {
      slug: "stablecoins",
      title: "Stablecoins",
      summary: "How tokens aim to hold a steady value and where they can break.",
      access: "mentee",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "A stablecoin is a token designed to track a reference asset, usually the US dollar. They are widely used for trading, payments and holding value between positions without leaving the blockchain.",
        },
        {
          type: "heading",
          text: "Main designs",
        },
        {
          type: "list",
          items: [
            "Fiat-backed: reserves held by an issuer, with redemption subject to that issuer's terms.",
            "Crypto-backed: over-collateralised with other crypto assets and liquidated automatically.",
            "Algorithmic: supply managed by code and incentives, with a history of failures when confidence breaks.",
          ],
        },
        {
          type: "paragraph",
          text: "'Stable' is a design goal, not a guarantee. A stablecoin can trade below its peg if redemption is restricted, reserves are questioned or markets seize up. Counterparty and regulatory risk sit with the issuer.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Check reserves and terms",
          text: "Read the issuer's reserve disclosures and redemption terms. Yield offered on a stablecoin adds another layer of risk.",
        },
      ],
      quiz: [
        {
          question: "What does fiat-backed mean for a stablecoin?",
          options: [
            "Its value comes from mining",
            "An issuer holds reserves and handles redemption under its terms",
            "It cannot lose its peg",
          ],
          answer: 1,
          explanation:
            "The peg depends on the issuer's reserves and the ability to redeem, so it is not automatic.",
        },
      ],
    },
  ],
};

