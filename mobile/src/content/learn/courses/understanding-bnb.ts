import type { Course } from "../types";

export const understandingBnb: Course = {
  slug: "understanding-bnb",
  title: "Understanding BNB",
  description:
    "BNB Chain's proof-of-staked-authority design, the BNB asset, BEP-20 tokens and the wider ecosystem.",
  level: "Beginner",
  lessons: [
    {
      slug: "bnb-overview",
      title: "BNB Overview",
      summary: "What BNB and BNB Chain are, and how they relate to Binance.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "BNB is the native asset of BNB Chain. It began as an exchange token for Binance and grew into the gas and staking asset of a broader smart-contract network. BNB Smart Chain (BSC) is the main EVM-compatible chain where applications run.",
        },
        {
          type: "paragraph",
          text: "The ecosystem also includes opBNB, a Layer 2 rollup for cheaper execution, and BNB Greenfield, aimed at decentralised data storage. As with any ecosystem, the branding covers several products with different jobs.",
        },
        {
          type: "heading",
          text: "Distinctive ideas",
        },
        {
          type: "list",
          items: [
            "Proof of Staked Authority: a limited validator set chosen with stake and authority.",
            "Full EVM compatibility, so Ethereum tools and contracts often work with small changes.",
            "BEP-20 as the common token standard.",
            "A burn mechanism that reduces BNB supply over time, rather than a hard cap.",
            "A close relationship with Binance, which brings liquidity and centralisation questions.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Design trade-offs",
          text: "A smaller validator set can offer fast, cheap blocks. It also means more trust in a narrower group than a highly decentralised network requires.",
        },
      ],
      quiz: [
        {
          question: "What is BNB?",
          options: [
            "The native asset of BNB Chain, used for fees and staking",
            "A stablecoin pegged to the dollar",
            "A wallet application",
          ],
          answer: 0,
          explanation:
            "BNB pays fees and participates in staking. It is not a stablecoin.",
        },
      ],
    },
    {
      slug: "bnb-chain-and-consensus",
      title: "BNB Chain and Consensus",
      summary: "Proof of Staked Authority, validators and what that means for trust.",
      access: "public",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "BNB Smart Chain uses Proof of Staked Authority (PoSA), a hybrid of proof of authority and proof of stake. A set of validators takes turns producing blocks, and staking BNB backs participation. A limited validator set keeps block times short and fees low.",
        },
        {
          type: "paragraph",
          text: "BNB holders can delegate stake to validators and earn a share of rewards, subject to the network's rules and unbonding period. Validators also vote on some governance matters. The validator set and its rules change over time, so check current documentation rather than relying on older figures.",
        },
        {
          type: "heading",
          text: "Centralisation questions",
        },
        {
          type: "list",
          items: [
            "Fewer validators means fewer independent parties must agree.",
            "Links to Binance raise questions about exchange influence.",
            "Fast blocks and low fees are real benefits that come from these choices.",
            "EVM compatibility brings a large developer ecosystem and its bugs.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Judge the trade-off",
          text: "There is no free performance. Understand who validates a chain before you trust it with value.",
        },
      ],
      quiz: [
        {
          question: "What does Proof of Staked Authority combine?",
          options: [
            "Proof of work and proof of storage",
            "Elements of proof of authority and proof of stake",
            "Two different blockchains",
          ],
          answer: 1,
          explanation:
            "Validators are both staked and authorised within a limited set.",
        },
      ],
    },
    {
      slug: "bnb-and-native-assets",
      title: "BNB and Native Assets",
      summary: "Fees, BEP-20 tokens, burns and the supply mechanism.",
      access: "mentee",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "BNB pays gas on BNB Smart Chain. Tokens are usually issued as BEP-20 contracts, the chain's equivalent of Ethereum's ERC-20 standard. Because anyone can deploy a contract with any name, verify a token's contract address from an official source rather than trusting its ticker.",
        },
        {
          type: "paragraph",
          text: "BNB does not have a fixed 21-million-style cap. A burn mechanism removes coins from supply over time, including network-driven burns. The details and target have changed, so treat any figure you see as something to verify in current official documentation.",
        },
        {
          type: "heading",
          text: "Practical notes",
        },
        {
          type: "list",
          items: [
            "Keep a small BNB balance for fees when using the chain.",
            "Check the contract address on BscScan before swapping.",
            "Approvals are just as dangerous as on Ethereum. Use limited approvals.",
            "Withdrawing to BNB Chain from an exchange requires choosing the right network.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Verify the asset",
          text: "Scam tokens copy familiar names and logos. Confirm the contract address from the project's official site.",
        },
      ],
      quiz: [
        {
          question: "How should you verify a BEP-20 token?",
          options: [
            "By its ticker symbol",
            "By its contract address from an official source",
            "By how green its logo is",
          ],
          answer: 1,
          explanation:
            "Anyone can reuse a ticker. The contract address identifies the real token.",
        },
      ],
    },
    {
      slug: "bnb-ecosystem",
      title: "The BNB Ecosystem",
      summary: "opBNB, Greenfield, wallets, explorers and the hype to ignore.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "opBNB is an optimistic rollup Layer 2 that settles to BNB Smart Chain and aims for lower fees and higher throughput. As with any Layer 2, security depends on its bridge, fraud-proof assumptions and who can upgrade the contracts.",
        },
        {
          type: "paragraph",
          text: "BNB Greenfield is a storage network designed for data that pairs with the chain. Wallets include Trust Wallet and MetaMask when configured for BNB Smart Chain. BscScan is the standard explorer for checking transactions and contract verification.",
        },
        {
          type: "heading",
          text: "Tools to know",
        },
        {
          type: "list",
          items: [
            "BscScan for transactions, tokens and verified contracts.",
            "opBNB explorers for Layer 2 activity.",
            "Staking dashboards for validators and rewards.",
            "MetaMask or Trust Wallet for self-custody access.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Judge by usage, not slogans",
          text: "Check active addresses, fees, audit reports and validator concentration rather than marketing claims about speed.",
        },
      ],
      quiz: [
        {
          question: "What is opBNB?",
          options: [
            "An optimistic rollup Layer 2 settling to BNB Smart Chain",
            "BNB's wallet",
            "A stablecoin",
          ],
          answer: 0,
          explanation: "opBNB is a Layer 2 scaling solution, not a wallet or stablecoin.",
        },
      ],
    },
  ],
};

