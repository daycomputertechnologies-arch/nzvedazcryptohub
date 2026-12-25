import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { EcosystemShowcase } from "@/components/home/EcosystemShowcase";
import { EducationSection } from "@/components/home/EducationSection";
import { FoundationCommunitySection } from "@/components/home/FoundationCommunitySection";
import { NewsPreview } from "@/components/home/NewsPreview";
import { CalendarPreview } from "@/components/home/CalendarPreview";
import { BubblesTeaser } from "@/components/home/BubblesTeaser";
import { Ticker } from "@/components/market/Ticker";
import { MarketOverview } from "@/components/market/MarketOverview";
import { getMarketSnapshot } from "@/lib/market/coingecko";
import { getNewsItems } from "@/lib/news/aggregate";

export const revalidate = 60;
export const metadata: Metadata = {
  title: { absolute: "NZVEDAZ Crypto Hub & Academy" },
  description: "African-rooted cryptocurrency intelligence, blockchain education and ecosystem platform.",
};

export default async function HomePage() {
  const [snapshot, news] = await Promise.all([getMarketSnapshot(), getNewsItems()]);
  return (
    <>
      <Ticker assets={snapshot?.topAssets.slice(0, 10) ?? []} updatedAt={snapshot?.fetchedAt} />
      <Hero />
      <EcosystemShowcase />
      <EducationSection />
      <MarketOverview snapshot={snapshot} />
      <NewsPreview items={news.slice(0, 5)} />
      <CalendarPreview />
      <BubblesTeaser />
      <FoundationCommunitySection />
    </>
  );
}
