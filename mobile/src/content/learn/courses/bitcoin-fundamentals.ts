import type { Course } from "../types";

export const bitcoinFundamentals: Course = {
  slug: "bitcoin-fundamentals",
  title: "Bitcoin Fundamentals",
  description:
    "The first cryptocurrency: its purpose, fixed supply, mining, wallets and the Layer 2 work being built on top.",
  level: "Beginner",
  lessons: [
    {
      slug: "what-is-bitcoin",
      title: "What Is Bitcoin?",
      summary: "Digital cash for peer-to-peer settlement, described in a 2008 whitepaper.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "Bitcoin is a peer-to-peer digital currency proposed in a 2008 whitepaper by the pseudonymous Satoshi Nakamoto. The network launched in 2009. Its goal was a payment system that did not depend on a bank or payment processor to settle transfers.",
        },
        {
          type: "paragraph",
          text: "The Bitcoin blockchain is a public ledger. Anyone can run a node, validate the rules and check any transaction. Transfers are signed by the sender's key and confirmed by miners who add blocks under the network's proof-of-work rules.",
        },
        {
          type: "heading",
          text: "Core properties",
        },
        {
          type: "list",
          items: [
            "Fixed supply schedule capped at 21 million BTC.",
            "Open participation: no permission is required to send, receive or validate.",
            "Censorship resistance: a transfer does not need an issuer's approval.",
            "Public verifiability: the history is readable by anyone.",
            "Volatility: the price in other currencies moves sharply, so it is not a stable savings unit.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Not financial advice",
          text: "Bitcoin is an asset with real risk. This lesson explains how it works, not whether you should buy it.",
        },
      ],
      quiz: [
        {
          question: "What is Bitcoin's fixed maximum supply?",
          options: ["21 million BTC", "100 million BTC", "Unlimited"],
          answer: 0,
          explanation:
            "The protocol caps issuance at 21 million BTC, released gradually through mining rewards.",
        },
      ],
    },
    {
      slug: "bitcoin-supply-and-mining",
      title: "Supply and Mining",
      summary: "Halving, proof of work and why miners secure the network.",
      access: "public",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "New bitcoin is created as a block reward paid to miners. Roughly every four years, when 210,000 blocks have been mined, the reward is halved. This is the 'halving'. Over time the reward approaches zero and miners rely more on transaction fees.",
        },
        {
          type: "paragraph",
          text: "Miners compete to find a block hash below a target set by the network. The target adjusts with total mining power roughly every two weeks, aiming for a block about every ten minutes. This adjustment keeps issuance predictable regardless of how much hardware joins.",
        },
        {
          type: "heading",
          text: "What mining does",
        },
        {
          type: "list",
          items: [
            "Orders transactions without a central coordinator.",
            "Makes rewriting history expensive, because it requires redoing accumulated work.",
            "Distributes new coins according to the protocol, not a committee.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Energy use",
          text: "Proof of work consumes a significant amount of electricity. That is a deliberate security trade-off, and it is also a real cost and environmental consideration.",
        },
      ],
      quiz: [
        {
          question: "What happens at a Bitcoin halving?",
          options: [
            "The block reward for miners is cut in half",
            "All coins are destroyed",
            "The block time doubles",
          ],
          answer: 0,
          explanation:
            "The halving reduces new issuance, which is how the 21 million cap is approached.",
        },
      ],
    },
    {
      slug: "bitcoin-wallets-and-addresses",
      title: "Wallets and Addresses",
      summary: "Custody choices, address formats and the safety habits that matter.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "A Bitcoin wallet manages keys. A custodial wallet, such as an exchange account, holds keys for you. A self-custody wallet gives you the keys, and with them full responsibility.",
        },
        {
          type: "paragraph",
          text: "Addresses are derived from public keys and come in several formats. SegWit and Taproot formats are modern and typically cheaper to spend. Wallets handle formatting, but you should still verify the first and last characters when copying an address.",
        },
        {
          type: "heading",
          text: "Custody trade-offs",
        },
        {
          type: "list",
          items: [
            "Exchange custody: convenient, but you depend on the company's solvency and security.",
            "Mobile or desktop wallet: good for everyday use, but the device can be compromised.",
            "Hardware wallet: keys stay offline, with more setup and cost.",
            "Multisignature: several keys must approve a spend, useful for teams and larger holdings.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Test first",
          text: "Send a small amount before a large transfer. Verify the address on the receiving device when possible.",
        },
      ],
      quiz: [
        {
          question: "What is the difference between a custodial and a self-custody wallet?",
          options: [
            "Custodial wallets hold your keys; self-custody wallets give keys to you",
            "Self-custody wallets cannot receive bitcoin",
            "Custodial wallets are always hardware wallets",
          ],
          answer: 0,
          explanation:
            "Custody is about who controls the keys. Self-custody means you do.",
        },
      ],
    },
    {
      slug: "layer-2-and-lightning",
      title: "Layer 2 and Lightning",
      summary: "Why Bitcoin is adding faster payment layers without changing its base rules.",
      access: "mentee",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "Bitcoin's base layer prioritises security and decentralisation over speed and flexibility. A Layer 2 is a system built on top that settles to the base chain while offering different trade-offs.",
        },
        {
          type: "paragraph",
          text: "The Lightning Network opens payment channels between participants. Many payments can happen off-chain inside a channel, and the final balances settle on-chain. Small, fast payments become practical, though channels require liquidity and managing nodes adds complexity.",
        },
        {
          type: "heading",
          text: "Other approaches",
        },
        {
          type: "list",
          items: [
            "Sidechains: separate chains linked to Bitcoin with their own security model.",
            "Rollups and newer designs: under research, with different trust assumptions.",
            "Ordinals and inscriptions: data attached to Bitcoin transactions, which has sparked debate about block space.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Check the trust model",
          text: "A Layer 2 is only as good as its security assumptions. Ask who can freeze funds and what happens if operators disappear.",
        },
      ],
      quiz: [
        {
          question: "How does Lightning aim to make payments faster?",
          options: [
            "By changing Bitcoin's 21 million supply cap",
            "By moving many payments off-chain inside payment channels that settle on-chain",
            "By removing the need for private keys",
          ],
          answer: 1,
          explanation:
            "Channels batch activity off-chain, and the settled balances are recorded on the base chain.",
        },
      ],
    },
  ],
};

