import type { Course } from "../types";

export const understandingBlockchain: Course = {
  slug: "understanding-blockchain",
  title: "Understanding Blockchain",
  description:
    "How shared ledgers, blocks, hashes and consensus keep records consistent without a central keeper.",
  level: "Beginner",
  lessons: [
    {
      slug: "what-is-a-blockchain",
      title: "What Is a Blockchain?",
      summary: "A shared record that many participants keep in agreement.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "A blockchain is a ledger copied across many computers. Each computer keeps its own copy and follows the same rules for accepting updates. When the network agrees on a new batch of records, every copy is updated. The result is a shared history that no single party can quietly rewrite.",
        },
        {
          type: "paragraph",
          text: "The name comes from how records are grouped. Transactions are collected into a block, and each block is linked to the one before it. Changing an old block would break the links that later blocks depend on, which makes tampering visible to the network.",
        },
        {
          type: "heading",
          text: "Why it matters",
        },
        {
          type: "list",
          items: [
            "No single administrator needs to be trusted for the record to be consistent.",
            "Participants can verify the history themselves from a copy of the chain.",
            "Public blockchains allow anyone to read the ledger and check a transaction.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Not everything needs a blockchain",
          text: "A blockchain is useful when several parties need a shared record without one trusted owner. For many apps, an ordinary database is simpler, faster and cheaper.",
        },
      ],
      quiz: [
        {
          question: "What makes an old transaction hard to change?",
          options: [
            "It is deleted after one week",
            "Later blocks are linked to it, so a change breaks the chain's history",
            "It is stored only on one company's server",
          ],
          answer: 1,
          explanation:
            "Block links chain history together. Rewriting one block would require redoing the later work.",
        },
      ],
    },
    {
      slug: "blocks-hashes-and-chains",
      title: "Blocks, Hashes and Chains",
      summary: "The building blocks of a ledger and why hashes act like fingerprints.",
      access: "public",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "A hash function takes any input and produces a fixed-size output. The same input always gives the same output, but a tiny change produces a completely different result. This makes a hash a useful fingerprint for a block's contents.",
        },
        {
          type: "paragraph",
          text: "Each block contains transactions, a timestamp, a reference to the previous block's hash, and often other fields such as a nonce. Because the previous hash is part of what gets hashed, blocks form a chain: block N's fingerprint depends on every block before it.",
        },
        {
          type: "heading",
          text: "What a hash does not do",
        },
        {
          type: "list",
          items: [
            "It does not hide the contents by itself. A hash is not encryption.",
            "It does not prove a claim is true. It proves the data has not changed.",
            "It is not a password. Short or guessable inputs can be tested against a hash.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Merkle roots",
          text: "Many blockchains combine transaction hashes into a tree. The single root hash lets a wallet prove that one transaction is in a block without downloading every transaction.",
        },
      ],
      quiz: [
        {
          question: "What happens to a block's hash if one transaction in it changes?",
          options: [
            "It stays the same",
            "It changes completely, and later blocks no longer match",
            "It becomes a password",
          ],
          answer: 1,
          explanation:
            "A small change produces a very different hash. Later blocks reference the old value, exposing the inconsistency.",
        },
      ],
    },
    {
      slug: "consensus-and-networks",
      title: "Consensus and Networks",
      summary: "How participants agree on one history: proof of work, proof of stake and nodes.",
      access: "mentee",
      estimatedMinutes: 8,
      blocks: [
        {
          type: "paragraph",
          text: "Consensus is the process by which independent participants agree on the next valid block. Two common families are proof of work and proof of stake. Both aim to make rewriting history expensive and honest participation rewarded.",
        },
        {
          type: "heading",
          text: "Two common models",
        },
        {
          type: "list",
          items: [
            "Proof of work: participants called miners spend computing power to find a valid block hash. Rewriting history requires repeating that work.",
            "Proof of stake: validators lock an asset as collateral and are chosen to propose and attest blocks. Misbehaviour can lead to losing part of the stake.",
          ],
        },
        {
          type: "paragraph",
          text: "Nodes are computers that check blocks against the rules and keep a copy of the chain. Full nodes validate independently. Light clients rely on proofs and a smaller amount of data. A network's health depends on a broad set of independent validators and nodes.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Trade-offs",
          text: "Every design balances different goals: security, throughput, fees, energy use and how open participation is. Claims of being best on every axis deserve scepticism.",
        },
      ],
      quiz: [
        {
          question: "What is the main job of a full node?",
          options: [
            "To hold the private keys of every user",
            "To validate blocks against the rules and keep a copy of the chain",
            "To set the price of the asset",
          ],
          answer: 1,
          explanation:
            "Full nodes enforce the rules independently. They do not hold other people's keys or set prices.",
        },
      ],
    },
    {
      slug: "smart-contracts",
      title: "Smart Contracts",
      summary: "Programs on a blockchain and the trust they do, and do not, provide.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "A smart contract is a program deployed to a blockchain. It holds state and exposes functions that users or other contracts can call in transactions. Token transfers, exchanges and lending pools are often built from them.",
        },
        {
          type: "paragraph",
          text: "The code runs as part of block validation, so every node that validates the block reaches the same result. That gives predictable execution, but it does not make the program correct or safe.",
        },
        {
          type: "heading",
          text: "What to check",
        },
        {
          type: "list",
          items: [
            "Was the code audited, and are the audit reports public?",
            "Is there an admin key that can change rules or withdraw funds?",
            "Has the contract been verified on a block explorer?",
            "Does the interface match the contract you are actually approving?",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Bugs are real",
          text: "Smart contracts have lost large sums to bugs and exploits. Only use contracts you understand and limit how much you approve or deposit.",
        },
      ],
      quiz: [
        {
          question: "What does a smart contract guarantee?",
          options: [
            "That the code is bug-free",
            "That every validator executes the same code the same way",
            "That the project will be profitable",
          ],
          answer: 1,
          explanation:
            "Deterministic execution is the guarantee. Correctness and profitability are not.",
        },
      ],
    },
  ],
};

