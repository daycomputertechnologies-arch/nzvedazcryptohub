import type { Course } from "../types";

export const cryptoMarketBasics: Course = {
  slug: "crypto-market-basics",
  title: "Crypto Market Basics",
  description:
    "Read a market page, understand market cap and volume, use charts with care and manage risk.",
  level: "Beginner",
  lessons: [
    {
      slug: "reading-a-market-page",
      title: "Reading a Market Page",
      summary: "What price, 24h change, rank, market cap and volume actually mean.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "A market page shows a price quote in a currency such as USD, the change over a period, and often a rank. Treat the price as the last traded price on whichever venue the data provider uses. It is an estimate, not a promise you can trade at it.",
        },
        {
          type: "heading",
          text: "The common fields",
        },
        {
          type: "list",
          items: [
            "Price: the latest quoted trade price.",
            "24h change: the percentage move over the last day, which can be null if data is missing.",
            "Market cap: price multiplied by circulating supply.",
            "Volume: the value traded over a period, a rough measure of activity.",
            "Rank: an ordering by market cap, not a quality score.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Aggregated data",
          text: "Data shown here comes from CoinGecko and may be delayed or aggregated across exchanges. Check the exchange you actually use before trading.",
        },
      ],
      quiz: [
        {
          question: "What does market cap measure?",
          options: [
            "Price multiplied by circulating supply",
            "The cash the project has raised",
            "The number of wallets",
          ],
          answer: 0,
          explanation:
            "It is a simple valuation estimate, sensitive to both price and how supply is counted.",
        },
      ],
    },
    {
      slug: "market-cap-and-volume",
      title: "Market Cap and Volume",
      summary: "What these numbers reveal and the ways they mislead.",
      access: "public",
      estimatedMinutes: 6,
      blocks: [
        {
          type: "paragraph",
          text: "Market cap is price times supply, usually circulating supply. If a large share is locked or not yet issued, a fully diluted valuation can be far higher. Both numbers are estimates built on assumptions about supply.",
        },
        {
          type: "paragraph",
          text: "Volume shows how much was traded. Low volume can mean a price is easy to move, and high volume can come from wash trading, where trades are faked to look active. Compare across several venues.",
        },
        {
          type: "heading",
          text: "Useful comparisons",
        },
        {
          type: "list",
          items: [
            "Volume relative to market cap, for a rough liquidity sense.",
            "Circulating versus fully diluted supply, for unlock risk.",
            "Price impact on an exchange's order book for your actual trade size.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Rank is not quality",
          text: "A high rank only means a large market cap at this moment. It says nothing about safety, team or tokenomics.",
        },
      ],
      quiz: [
        {
          question: "Why can fully diluted valuation differ from market cap?",
          options: [
            "It counts tokens that are locked or not yet issued",
            "It uses a different currency",
            "It ignores the price",
          ],
          answer: 0,
          explanation:
            "Unlocks increase supply over time, so diluted valuation can be much larger.",
        },
      ],
    },
    {
      slug: "chart-basics",
      title: "Chart Basics",
      summary: "Candlesticks, timeframes and the limits of technical patterns.",
      access: "mentee",
      estimatedMinutes: 8,
      blocks: [
        {
          type: "paragraph",
          text: "A candlestick shows the open, high, low and close for a period. The body spans open to close; the wicks show the extremes. A green candle usually means close above open, a red candle close below open. Timeframes change what one candle represents, from a minute to a month.",
        },
        {
          type: "paragraph",
          text: "Traders look for patterns such as trends, ranges and support or resistance levels. These describe crowd behaviour and can be useful context, but they are not laws. Any pattern can fail, especially when news arrives.",
        },
        {
          type: "heading",
          text: "Using charts honestly",
        },
        {
          type: "list",
          items: [
            "Confirm a pattern on more than one timeframe before acting.",
            "Indicators are derived from price. Several of them often add little independent information.",
            "Backtests overfit easily. Past patterns do not guarantee future results.",
            "Volatility means position size matters more than any indicator.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Education, not advice",
          text: "Technical analysis is a skill to study, not a promise of profit. NZVEDAZ content is educational.",
        },
      ],
      quiz: [
        {
          question: "What does the body of a candlestick show?",
          options: [
            "The open and close for the period",
            "Only the highest price",
            "The market cap",
          ],
          answer: 0,
          explanation: "Wicks show the high and low; the body spans open to close.",
        },
      ],
    },
    {
      slug: "managing-risk",
      title: "Managing Risk",
      summary: "Position sizing, volatility and emotional discipline.",
      access: "mentee",
      estimatedMinutes: 7,
      blocks: [
        {
          type: "paragraph",
          text: "Risk management decides how much you can lose, not just how much you can gain. Crypto is volatile, so sizes that feel small in calm markets can become large losses quickly.",
        },
        {
          type: "heading",
          text: "Habits that help",
        },
        {
          type: "list",
          items: [
            "Decide the maximum loss for a position before entering it.",
            "Size positions in terms of that loss, not in terms of hope.",
            "Keep a reserve and avoid borrowing to invest while learning.",
            "Write down why you entered, so you can review it later.",
            "Take breaks. Fatigue and excitement both cause mistakes.",
          ],
        },
        {
          type: "paragraph",
          text: "A stop-loss order can limit losses, but it is not guaranteed: gaps and thin liquidity can fill you at a worse price. Diversification helps, though crypto assets often fall together in a market-wide selloff.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Not financial advice",
          text: "This course explains concepts only. Make decisions with your own judgement or a licensed adviser, and understand your local rules.",
        },
      ],
      quiz: [
        {
          question: "What is the main purpose of position sizing?",
          options: [
            "To control the maximum loss you take on one position",
            "To guarantee a profit",
            "To predict the next candle",
          ],
          answer: 0,
          explanation: "Sizing turns a risk limit into a concrete amount, though it cannot remove risk.",
        },
      ],
    },
  ],
};

