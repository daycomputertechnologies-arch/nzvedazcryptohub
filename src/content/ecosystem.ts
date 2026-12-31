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

export type EcosystemContract = { label: string; address: string };

export type EcosystemProfile = EcosystemSummary & {
  intro: string;
  paragraphs?: string[];
  highlight?: string;
  links: EcosystemLink[];
  network?: string;
  contractAddress?: string;
  contracts?: EcosystemContract[];
  marketplaces?: EcosystemLink[];
  marketInfo?: string;
  tokenomics?: string;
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
      "The Big Five Token (BFT) is the flagship token of the NZVEDAZ Big Five ecosystem on BNB Smart Chain. It is planned for use in NFT marketplace payments, Play-to-Earn games, metaverse activity and web3 commerce.",
    network: "BNB Smart Chain (BEP-20)",
    contractAddress: "0x4b87F578d6FaBf381f43bd2197fBB2A877da6ef8",
    marketplaces: [
      {
        label: "PancakeSwap",
        href: "https://pancakeswap.finance/swap?outputCurrency=0x4b87F578d6FaBf381f43bd2197fBB2A877da6ef8&chainId=56",
      },
      { label: "CoinStore", href: "https://www.coinstore.com/spot/BFTUSDT" },
    ],
    marketInfo:
      "Tracked on CoinMarketCap as BFT (rank #4693). Spot markets include BFT/WBNB on PancakeSwap v2 and BFT/USDT on CoinStore.",
    tokenomics:
      "Maximum supply: 100,000,000,000 BFT. Total supply: 85.93B BFT; self-reported circulating supply: 62.87B BFT (62.87%). The project states it burns 1% of total supply each month, targeting 8% reduction by the end of year one and 25% by the end of year two.",
    links: [
      {
        label: "CoinMarketCap",
        href: "https://coinmarketcap.com/currencies/the-big-five-token/",
      },
      {
        label: "BscScan",
        href: "https://bscscan.com/token/0x4b87f578d6fabf381f43bd2197fbb2a877da6ef8",
      },
      { label: "Trade on CoinStore", href: "https://www.coinstore.com/spot/BFTUSDT" },
      { label: "X (Twitter)", href: "https://twitter.com/five_token" },
      { label: "Telegram", href: "https://t.me/thebigfivetokenchat" },
      { label: "Website (currently unavailable)", href: "https://nzvedazbigfive.io/" },
      {
        label: "Whitepaper (currently unavailable)",
        href: "https://nzvedazbigfive.io/files/whitepaper.pdf",
      },
    ],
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
      "BabyBFT (BBFT) is a token on BNB Smart Chain that combines AI with blockchain for play-to-earn gaming, generative NFT tools, staking rewards and social features.",
    network: "BNB Smart Chain (BEP-20)",
    contractAddress: "0xfB69e2d3d673A8DB9Fa74ffc036A8Cf641255769",
    marketplaces: [
      {
        label: "PancakeSwap",
        href: "https://pancakeswap.finance/swap?outputCurrency=0xfB69e2d3d673A8DB9Fa74ffc036A8Cf641255769&chainId=56",
      },
      { label: "bigfiveswap.io", href: "https://bigfiveswap.io/" },
      { label: "CoinStore", href: "https://www.coinstore.com/spot/BBFTUSDT" },
    ],
    marketInfo:
      "Tracked on CoinMarketCap as BBFT (rank #4525). Spot markets include BBFT/USDT on CoinStore. Price, market cap, 24h volume and circulating supply are live market figures.",
    tokenomics:
      "Maximum supply: 10,000,000,000 BBFT. Self-reported circulating supply: 3,000,000,000 BBFT (30%). Allocation: 30% circulation, 38% reserve fund, 13.5% business development, 18.5% staking rewards over 5 years.",
    links: [
      { label: "babybft.com", href: "https://www.babybft.com/" },
      { label: "Whitepaper", href: "https://www.babybft.com/babybft_whitepaper.pdf" },
      { label: "X (Twitter)", href: "https://x.com/babybft" },
      { label: "Telegram", href: "https://t.me/babybft" },
      {
        label: "Buy on PancakeSwap",
        href: "https://pancakeswap.finance/swap?outputCurrency=0xfB69e2d3d673A8DB9Fa74ffc036A8Cf641255769&chainId=56",
      },
      { label: "Trade on CoinStore", href: "https://www.coinstore.com/spot/BBFTUSDT" },
      {
        label: "CoinMarketCap",
        href: "https://coinmarketcap.com/currencies/baby-bft/",
      },
      {
        label: "BscScan",
        href: "https://bscscan.com/token/0xfb69e2d3d673a8db9fa74ffc036a8cf641255769",
      },
    ],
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
      "Big Five Swap is the ecosystem's decentralised exchange on BNB Smart Chain for swapping BFT, BBFT and BNB. It also offers liquidity provision, liquidity locking, pools and farms.",
    network: "BNB Smart Chain (BSC mainnet)",
    contracts: [
      {
        label: "Router",
        address: "0xF284893Cff5ADd6745ed00c779D784d53915b441",
      },
      {
        label: "Factory",
        address: "0xf8ED701F7AEd1Dd4B1706110ABccb322110aA0d9",
      },
      {
        label: "Liquidity Locker",
        address: "0x35B1e138da3c3c183b1ECE32b29733Bf8b64802c",
      },
    ],
    marketInfo:
      "Supports swaps and liquidity for BNB, Big Five Token (BFT) and Baby Big Five Token (BBFT). Pools displayed on the site include BFT-BNB, BBFT-BNB and BFT-BBFT.",
    tokenomics:
      "No separate Big Five Swap token is published on the site. Farms distribute BFT rewards to staked LP tokens, and liquidity providers collect trading fees from swaps.",
    links: [
      { label: "bigfiveswap.io", href: "https://bigfiveswap.io/" },
      {
        label: "Router on BscScan",
        href: "https://bscscan.com/address/0xF284893Cff5ADd6745ed00c779D784d53915b441",
      },
      {
        label: "Factory on BscScan",
        href: "https://bscscan.com/address/0xf8ED701F7AEd1Dd4B1706110ABccb322110aA0d9",
      },
      {
        label: "Liquidity Locker on BscScan",
        href: "https://bscscan.com/address/0x35B1e138da3c3c183b1ECE32b29733Bf8b64802c",
      },
    ],
  },
  {
    slug: "foundation",
    name: "NZVEDAZ Foundation",
    tag: "Initiative",
    monogram: "NZF",
    role: "Community-driven charitable support for vulnerable people, families and communities.",
    kind: "initiative",
    logo: "/brand/foundation.png",
    logoOnLight: true,
    intro:
      "NZVEDAZ Foundation is a community-driven charitable initiative supporting vulnerable people, families and underserved communities.",
    paragraphs: [
      "NZVEDAZ Foundation is a community-driven charitable initiative dedicated to improving the lives of vulnerable and disadvantaged individuals and families through compassion, humanitarian support and meaningful community development.",
      "Our mission is to provide assistance to those in need, including orphaned and vulnerable children, homeless individuals, struggling families and underserved communities. Through ongoing outreach programmes, donations and fundraising initiatives, we aim to provide essential necessities such as food, clothing, blankets, school uniforms, shoes, stationery and other basic supplies to help restore dignity, create opportunities and improve living conditions.",
      "We are committed to supporting orphanages, shelters, schools and community organisations while mobilising individuals, businesses and partners to participate in sustainable charitable projects that make a tangible difference.",
      "Beyond material assistance, we seek to inspire a culture of kindness, generosity, volunteerism and social responsibility, recognising that even the smallest contribution can positively change someone's life.",
    ],
    highlight:
      "Through collective action and a commitment to uplifting humanity, NZVEDAZ Foundation strives to build stronger, more caring communities where no one is forgotten and everyone has an opportunity for a better future.",
    links: [],
  },
  {
    slug: "women-in-crypto",
    name: "Women in Crypto",
    tag: "Initiative",
    monogram: "WIC",
    role: "Empowering women through financial education, community and opportunity.",
    kind: "initiative",
    logo: "/brand/women-in-crypto.png",
    logoOnLight: true,
    intro:
      "NZVEDAZ Women in Crypto is a women-empowerment initiative focused on financial education, community support and outreach.",
    paragraphs: [
      "NZVEDAZ Women in Crypto is a women-empowerment initiative dedicated to equipping women with financial knowledge, cryptocurrency education, budgeting, savings, investment strategies and multiple income-generation opportunities that promote financial independence and self-sufficiency.",
      "Through monthly online sessions, free training programmes, motivational and life-skills workshops, financial challenges, portfolio-building initiatives, and opportunities to promote and support small businesses, we aim to create an environment of continuous learning and economic growth.",
      "Beyond financial empowerment, our mission is to foster emotional, social and spiritual development by building a supportive community that encourages sisterhood, self-confidence, mutual respect and collective success. We also challenge division, body shaming and the tendency to pull other women down.",
      "We promote prayer, fasting and mutual support for one another and our projects, alongside community outreach initiatives such as toiletry, children's, winter and Christmas charity drives to uplift the less fortunate. Through local and regional gatherings and collective action, we strive to inspire women to recognise their worth, unlock their potential and empower one another in every aspect of life.",
    ],
    highlight:
      "Our mantra: \"I Am Every Woman\" — supporting one another emotionally, mentally, physically and financially, because together we can achieve more.",
    links: [],
  },
  {
    slug: "nodes",
    name: "Nzvedaz Nodes",
    tag: "Initiative",
    monogram: "NZN",
    role: "Youth empowerment and education in entrepreneurship, cryptocurrency and digital innovation.",
    kind: "initiative",
    intro:
      "NZVEDAZ Nodes is a youth empowerment and educational initiative introducing children and teenagers aged 9–18 to entrepreneurship, cryptocurrency, blockchain and digital innovation.",
    paragraphs: [
      "NZVEDAZ Nodes is a youth empowerment and educational initiative designed to introduce children and teenagers aged 9–18 to the exciting world of entrepreneurship, cryptocurrency, blockchain technology and digital innovation.",
      "Our mission is to equip the next generation with essential knowledge, practical skills and a forward-thinking mindset to prepare them for the opportunities of tomorrow's digital economy. Through age-appropriate educational programmes, interactive workshops, mentorship, creative projects and hands-on learning experiences, we aim to nurture financial literacy, entrepreneurial thinking, problem-solving, creativity and technological confidence.",
      "We encourage young minds to explore how money works, understand emerging technologies, discover business opportunities and develop innovative solutions to real-world challenges. By creating a safe, engaging and supportive learning environment, NZVEDAZ Nodes seeks to inspire curiosity, build confidence and develop responsible young innovators, entrepreneurs and future technology leaders.",
    ],
    highlight:
      "Our vision is to empower the next generation with the knowledge, skills and mindset to become creators, innovators and leaders in an increasingly digital world.",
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
