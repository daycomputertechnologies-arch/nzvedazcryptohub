import type { Course } from "../types";

export const cryptoWalletsAndSecurity: Course = {
  slug: "crypto-wallets-and-security",
  title: "Crypto Wallets & Security",
  description:
    "Choose a wallet, protect your recovery phrase, use hardware signing and recognise common scams.",
  level: "Beginner",
  lessons: [
    {
      slug: "wallet-types",
      title: "Wallet Types",
      summary: "Custodial, self-custody, hot, cold, hardware and multisig.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "A crypto wallet manages keys and signs transactions. The two big questions are who holds the keys and how well the signing device is protected.",
        },
        {
          type: "heading",
          text: "Common categories",
        },
        {
          type: "list",
          items: [
            "Custodial: an exchange or app holds keys for you. You trust that company.",
            "Self-custody: you hold the keys as a recovery phrase or hardware device.",
            "Hot wallet: connected to the internet, convenient for small amounts.",
            "Cold wallet: keys kept offline, better for larger long-term holdings.",
            "Hardware wallet: a dedicated device that signs without exposing the key.",
            "Multisig: multiple keys must approve a spend, reducing single-key risk.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Match the tool to the amount",
          text: "A phone wallet is fine for small day-to-day amounts. Larger balances deserve offline keys and a tested backup.",
        },
      ],
      quiz: [
        {
          question: "What makes a wallet 'cold'?",
          options: [
            "It has no password",
            "Its keys are kept offline",
            "It only holds stablecoins",
          ],
          answer: 1,
          explanation:
            "Cold storage keeps signing keys away from internet-connected devices.",
        },
      ],
    },
    {
      slug: "seed-phrases-and-backups",
      title: "Seed Phrases and Backups",
      summary: "Why the recovery phrase is the real asset and how to store it safely.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "Most wallets generate a recovery phrase, often 12 or 24 words, from which all keys are derived. Anyone with the phrase can restore the wallet and spend its funds. It is effectively the master key.",
        },
        {
          type: "heading",
          text: "Safe backup habits",
        },
        {
          type: "list",
          items: [
            "Write it by hand and verify every word, in order.",
            "Store it offline in more than one secure location.",
            "Never type it into a website, chat, email or cloud note.",
            "Never photograph it or send it to a printer you do not control.",
            "Test a restore with a small amount before relying on the backup.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "No support will ever ask for it",
          text: "A request for your seed phrase is always a scam, whatever name or logo it uses.",
        },
      ],
      quiz: [
        {
          question: "Who should see your recovery phrase?",
          options: ["Only you, offline", "Wallet support staff", "Anyone who asks politely"],
          answer: 0,
          explanation:
            "The phrase is the master key. Support never needs it.",
        },
      ],
    },
    {
      slug: "hardware-wallets",
      title: "Hardware Wallets",
      summary: "How signing devices help and where the remaining risks are.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "A hardware wallet stores keys in a secure element or protected chip and signs transactions internally. The key never leaves the device; the connected computer only sends the transaction to be approved.",
        },
        {
          type: "paragraph",
          text: "This protects against malware on your computer stealing the key. It does not protect against approving a malicious transaction, so read what you sign. Verify the destination address and amount on the device screen itself.",
        },
        {
          type: "heading",
          text: "Buy and use carefully",
        },
        {
          type: "list",
          items: [
            "Buy directly from the manufacturer or an authorised reseller.",
            "Generate the phrase on the device, never accept a pre-filled one.",
            "Install official software and verify its source.",
            "Keep the firmware updated.",
            "Consider a passphrase for extra protection, and back it up separately.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Supply-chain scams",
          text: "A tampered device or a fake setup guide can steal funds. If the packaging or the setup flow feels wrong, stop and check with the manufacturer.",
        },
      ],
      quiz: [
        {
          question: "What does a hardware wallet protect against that a hot wallet may not?",
          options: [
            "Malware on your computer reading the private key",
            "Market price drops",
            "You approving a malicious transaction",
          ],
          answer: 0,
          explanation:
            "Keys stay on the device. You can still sign a bad transaction, so verification matters.",
        },
      ],
    },
    {
      slug: "spotting-scams",
      title: "Spotting Scams",
      summary: "Patterns used in phishing, fake support, rug pulls and impersonation.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "Scams target people, not just software. The common thread is pressure to act before you can verify anything.",
        },
        {
          type: "heading",
          text: "Red flags",
        },
        {
          type: "list",
          items: [
            "Guaranteed or unusually high returns.",
            "Urgency: your account will be closed, your wallet drained, this offer expires.",
            "Unsolicited messages with links, even from apparent friends.",
            "Fake support asking you to share a screen or seed phrase.",
            "Tokens sent to your wallet with a link to 'claim' them.",
            "Look-alike websites with small spelling differences.",
          ],
        },
        {
          type: "paragraph",
          text: "Slow down. Open the official site yourself from a bookmark, verify addresses from several sources, and never connect a wallet you do not intend to use. If someone is rushing you, that is the signal.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Free money is bait",
          text: "Unexpected airdrops and 'recovery' services often exist to get you to sign an approval or reveal a key.",
        },
      ],
      quiz: [
        {
          question: "Which is the clearest scam signal?",
          options: [
            "A project publishes an audit",
            "Someone pressures you to act immediately and share a recovery phrase",
            "A token's price falls",
          ],
          answer: 1,
          explanation:
            "Urgency plus a request for the master key is a classic combination.",
        },
      ],
    },
  ],
};

