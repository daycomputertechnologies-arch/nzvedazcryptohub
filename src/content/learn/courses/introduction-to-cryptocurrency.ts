import type { Course } from "../types";

export const introductionToCryptocurrency: Course = {
  slug: "introduction-to-cryptocurrency",
  title: "Introduction to Cryptocurrency",
  description:
    "What cryptocurrency is, where it came from and the ideas behind digital money you control.",
  level: "Beginner",
  lessons: [
    {
      slug: "what-is-cryptocurrency",
      title: "What Is Cryptocurrency?",
      summary: "A plain definition of cryptocurrency and why it differs from bank money.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "Cryptocurrency is digital money that runs on a network of computers instead of a single bank or payment company. Ownership is recorded on a shared ledger, and transfers are signed with cryptographic keys rather than authorised by a branch or an app support desk.",
        },
        {
          type: "paragraph",
          text: "When you hold cryptocurrency, you hold the ability to sign a transfer with a private key. The network checks that signature against the public address on the ledger. No intermediary needs to approve the move, though exchanges and wallets often act as convenient interfaces.",
        },
        {
          type: "heading",
          text: "How it differs from bank money",
        },
        {
          type: "list",
          items: [
            "Settlement is peer to peer. The ledger records the transfer directly between addresses.",
            "Access is key based. Whoever controls the private key controls the funds.",
            "The rules are software. Supply schedules and validation rules are defined by code that network participants run.",
            "Availability is global. A wallet address works the same way across borders, subject to local law.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Self-custody means self-responsibility",
          text: "No bank can reverse a mistaken transfer or restore a lost key. Back up your wallet recovery phrase offline and never share it with anyone, including anyone claiming to offer support.",
        },
        {
          type: "paragraph",
          text: "Cryptocurrency is a tool, not a guarantee of returns. Prices can be volatile, projects can fail and scams exist. Learning the basics first is the best protection.",
        },
      ],
      quiz: [
        {
          question: "What gives someone control of cryptocurrency in a self-custody wallet?",
          options: [
            "An account password in a bank database",
            "The private key or recovery phrase",
            "The public wallet address alone",
          ],
          answer: 1,
          explanation:
            "The private key signs transfers. The public address only identifies where funds can be sent.",
        },
        {
          question: "Which statement about transfers is true?",
          options: [
            "A support agent can reverse a mistaken transfer",
            "Transfers are recorded on a shared ledger and are generally irreversible",
            "Transfers only work inside one country",
          ],
          answer: 1,
          explanation:
            "Ledger transfers settle between addresses and are generally final. Check the address before sending.",
        },
      ],
    },
    {
      slug: "how-cryptocurrency-works",
      title: "How Cryptocurrency Works",
      summary: "Wallets, addresses, keys, transactions and confirmations in plain language.",
      access: "public",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "A wallet does not store coins the way a purse stores notes. It stores keys and lets you sign transactions. The coins themselves are entries on the ledger. This is why a wallet can be restored on another device from its recovery phrase.",
        },
        {
          type: "heading",
          text: "The parts of a transfer",
        },
        {
          type: "list",
          items: [
            "Address: the public destination, safe to share.",
            "Private key: the secret that authorises spending from your address.",
            "Transaction: a signed instruction to move an amount, with a network fee.",
            "Confirmation: network validation that includes the transaction in the ledger.",
          ],
        },
        {
          type: "paragraph",
          text: "After you sign, the transaction enters a pool of pending transactions. Validators or miners check the signature and your balance, then include it in a block. Once included, it is confirmed. More blocks on top increase finality on many networks.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Network fees",
          text: "Fees pay the people who secure the network. They depend on network demand and transaction size, not usually on the amount sent.",
        },
        {
          type: "paragraph",
          text: "Exchanges add another layer: they hold keys for many customers. That is convenient, but it means you rely on the exchange's custody and security until you withdraw.",
        },
      ],
      quiz: [
        {
          question: "What is actually stored in a self-custody wallet?",
          options: ["The coins themselves", "Keys that sign transactions", "A bank account number"],
          answer: 1,
          explanation:
            "Coins live on the ledger. The wallet holds keys and signs transfers.",
        },
        {
          question: "What does a network fee usually pay for?",
          options: [
            "The people securing and validating the network",
            "A monthly subscription to the wallet app",
            "A tax collected by the network",
          ],
          answer: 0,
          explanation:
            "Fees compensate network participants. They are not a subscription or a tax.",
        },
      ],
    },
    {
      slug: "coins-tokens-and-use-cases",
      title: "Coins, Tokens and Use Cases",
      summary: "Why there are thousands of assets and how to judge what one is for.",
      access: "mentee",
      estimatedMinutes: 8,
      blocks: [
        {
          type: "paragraph",
          text: "A coin usually refers to the native asset of a blockchain, used to pay fees and secure the network. A token is an asset issued on top of an existing blockchain, often through a smart contract. The words are used loosely in practice, so focus on what an asset actually does.",
        },
        {
          type: "heading",
          text: "Common purposes",
        },
        {
          type: "list",
          items: [
            "Money and settlement: paying for goods, services or transfers.",
            "Network security: rewarding validators and stakers.",
            "Access: unlocking a product, community or service.",
            "Governance: voting on decisions for a protocol.",
            "Representation: tracking a real-world or digital asset.",
          ],
        },
        {
          type: "paragraph",
          text: "A use case is not proof of value. Ask who uses the product, what the token is required for, who controls supply, and whether the project publishes verifiable information. Marketing language is not evidence.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Research before you buy",
          text: "Check the official site, the published team, the code repository and the contract address from multiple independent sources. Anyone can create a token with a familiar name.",
        },
        {
          type: "paragraph",
          text: "Never treat a token as a guaranteed investment. Treat it as a product or network share of risk that you must understand first.",
        },
      ],
      quiz: [
        {
          question: "What best distinguishes a token from a coin?",
          options: [
            "A token is always worth more",
            "A token is issued on top of an existing blockchain, while a coin is usually a network's native asset",
            "A token cannot be transferred",
          ],
          answer: 1,
          explanation:
            "Tokens rely on an existing chain. Coins are typically native to the chain that secures them.",
        },
      ],
    },
    {
      slug: "risks-and-responsible-use",
      title: "Risks and Responsible Use",
      summary: "Volatility, scams, custody mistakes and habits that protect you.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "The main risks in crypto are market volatility, project failure, security mistakes and scams. Each one is manageable with habits, but none can be removed entirely.",
        },
        {
          type: "heading",
          text: "A practical checklist",
        },
        {
          type: "list",
          items: [
            "Start with an amount you can afford to lose while learning.",
            "Use a hardware wallet for meaningful long-term holdings.",
            "Verify every address and website from more than one source.",
            "Never enter a recovery phrase into a website or send it to a person.",
            "Beware of guaranteed returns, urgency and unsolicited offers.",
            "Keep records for tax and reporting obligations in your country.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Common scam pattern",
          text: "A message claims your wallet is at risk and asks you to validate it on a link. Legitimate services never ask for your recovery phrase. Close the message and open the official app yourself.",
        },
        {
          type: "paragraph",
          text: "Responsible use also means knowing your local rules. Regulation varies by country and changes over time. This course is educational and is not financial, legal or tax advice.",
        },
      ],
      quiz: [
        {
          question: "Which behaviour is safest?",
          options: [
            "Sharing your recovery phrase with official support",
            "Storing the recovery phrase offline and never sharing it",
            "Saving the phrase in a cloud note titled 'wallet'",
          ],
          answer: 1,
          explanation:
            "The recovery phrase grants full control. Keep it offline, private and backed up securely.",
        },
      ],
    },
  ],
};

