export type Product = {
  slug: string;
  name: string;
  priceUsd: number;
  description: string;
};

export const products: Product[] = [
  { slug: "lifetime-membership", name: "The Lifetime Membership", priceUsd: 350, description: "Lifetime access membership." },
  { slug: "introduction-to-technical-analysis", name: "Introduction to Technical Analysis", priceUsd: 100, description: "Learn technical analysis fundamentals." },
  { slug: "portfolio-review", name: "Portfolio Review", priceUsd: 50, description: "Personal portfolio review session." },
  { slug: "advanced-spot-trading-basics", name: "Advanced Spot trading basics", priceUsd: 50, description: "Advanced spot trading basics." },
  { slug: "spot-trading-basics", name: "Spot trading basics", priceUsd: 50, description: "Spot trading basics." },
  { slug: "nzvedaz-nodes", name: "Nzvedaz Nodes", priceUsd: 20, description: "Nzvedaz Nodes access." },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
