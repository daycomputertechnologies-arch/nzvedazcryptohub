export type EcosystemKind = "product" | "initiative";

export type EcosystemSummary = {
  slug: string;
  name: string;
  tag: string;
  monogram: string;
  role: string;
  kind: EcosystemKind;
  logo?: string;
  logoOnLight?: boolean;
};

export type EcosystemLink = { label: string; href: string };

export type EcosystemProfile = EcosystemSummary & {
  intro: string;
  links: EcosystemLink[];
};

export const ecosystemProfiles: EcosystemProfile[] = [
  {
    slug: "big-five-token",
    name: "Big Five Token",
    tag: "Token",
    monogram: "BFT",
    role: "The flagship Big Five ecosystem token.",
    kind: "product",
    logo: "/brand/bft.png",
    intro:
      "Big Five Token is the flagship token of the Big Five ecosystem. Verified contract addresses, tokenomics and official links are pending confirmation, so this page shows intentional placeholders instead of unverified details.",
    links: [],
  },
  {
    slug: "babybft",
    name: "BabyBFT",
    tag: "Token",
    monogram: "BBFT",
    role: "A separate token in the NZVEDAZ ecosystem.",
    kind: "product",
    logo: "/brand/babybft.jpg",
    logoOnLight: true,
    intro:
      "BabyBFT is a separate token in the NZVEDAZ ecosystem. Verified contract addresses and official documentation are pending confirmation from the project team.",
    links: [{ label: "babybft.com", href: "https://babybft.com/" }],
  },
  {
    slug: "big-five-swap",
    name: "Big Five Swap",
    tag: "DEX",
    monogram: "BFS",
    role: "The ecosystem's decentralised exchange.",
    kind: "product",
    logo: "/brand/big-five-swap.png",
    intro:
      "Big Five Swap is the ecosystem's decentralised exchange. Token listings and market details are best checked directly on the platform.",
    links: [{ label: "bigfiveswap.io", href: "https://bigfiveswap.io/" }],
  },
  {
    slug: "foundation",
    name: "NZVEDAZ Foundation",
    tag: "Initiative",
    monogram: "NZF",
    role: "Community and education initiatives.",
    kind: "initiative",
    logo: "/brand/foundation.png",
    logoOnLight: true,
    intro:
      "The NZVEDAZ Foundation supports community and education initiatives that widen access to blockchain knowledge. Programme details are published only once verified.",
    links: [],
  },
  {
    slug: "women-in-crypto",
    name: "Women in Crypto",
    tag: "Initiative",
    monogram: "WIC",
    role: "Championing women's participation and growth in the digital economy.",
    kind: "initiative",
    logo: "/brand/women-in-crypto.png",
    logoOnLight: true,
    intro:
      "Women in Crypto champions women's participation and growth in the digital economy. Programme details, events and contacts are published only once verified.",
    links: [],
  },
  {
    slug: "nodes",
    name: "Nzvedaz Nodes",
    tag: "Initiative",
    monogram: "NZN",
    role: "A community initiative within the NZVEDAZ ecosystem.",
    kind: "initiative",
    intro:
      "Nzvedaz Nodes is part of the NZVEDAZ community initiatives. An official description, logo and links are pending confirmation, so this profile uses a branded placeholder.",
    links: [],
  },
];

export const ecosystemSummaries: EcosystemSummary[] = ecosystemProfiles.map(
  ({ slug, name, tag, monogram, role, kind, logo, logoOnLight }) => ({
    slug,
    name,
    tag,
    monogram,
    role,
    kind,
    ...(logo ? { logo } : {}),
    ...(logoOnLight ? { logoOnLight } : {}),
  }),
);

export const ecosystemProducts = ecosystemProfiles.filter(
  (profile) => profile.kind === "product",
);

export const communityInitiatives = ecosystemProfiles.filter(
  (profile) => profile.kind === "initiative",
);

export function getEcosystemProfile(slug: string): EcosystemProfile | undefined {
  return ecosystemProfiles.find((profile) => profile.slug === slug);
}
