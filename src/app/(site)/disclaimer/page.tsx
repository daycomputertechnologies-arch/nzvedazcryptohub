import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Important limits on the market, news and educational information on this site.",
};

export default function DisclaimerPage() {
  return (
    <PolicyPage
      title="Disclaimer"
      description="Important limits on the market, news and educational information on this site."
    >
      <h2>Not financial advice</h2>
      <p>
        Nothing on NZVEDAZ Crypto Hub &amp; Academy is financial, investment, legal or tax advice.
        Courses, market pages and news summaries are educational. Consult a qualified adviser
        before making decisions.
      </p>

      <h2>Crypto asset risk</h2>
      <p>
        Crypto assets are volatile and can lose value quickly. Projects can fail, and scams exist.
        Only use what you can afford to lose, and understand the risks before you act.
      </p>

      <h2>Market data</h2>
      <p>
        Prices, market capitalisation, volume and changes come from CoinGecko and may be delayed,
        incomplete or aggregated across venues. They are informational only and not an offer to
        trade at that price.
      </p>

      <h2>News and external links</h2>
      <p>
        Headlines are aggregated from external publishers and link to their original reporting.
        NZVEDAZ does not endorse or guarantee third-party content. Opening an external link is at
        your own discretion.
      </p>

      <h2>Economic calendar</h2>
      <p>
        The economic calendar is provided by TradingView. Event times and data may change or be
        delayed.
      </p>

      <h2>No guarantee</h2>
      <p>
        The site is provided as is. We work to keep information accurate, but we do not warrant
        that it is complete or error-free.
      </p>
    </PolicyPage>
  );
}
