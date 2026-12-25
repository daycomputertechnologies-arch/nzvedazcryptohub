# NZV Bubbles Visual Mechanics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the NZVEDAZ `/bubbles` page with Banter-style sizing, radius, area-cap and label mechanics, responsive layout, and no news content.

**Architecture:** Pure helpers in `src/lib/bubbles.ts` compute size values, radii, and a non-overlapping fixed-radius pack layout. `BubbleChart.tsx` measures its container, renders those radii and adaptive labels in a responsive SVG, and passes only asset data to `AssetPanel`. The server page fetches only the market snapshot; existing news pages stay untouched.

**Tech Stack:** Next.js 16.5.3, React 19.3.1, TypeScript, `d3-hierarchy`, Tailwind CSS 4, Vitest, Testing Library. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-25-nzv-bubbles-visual-mechanics-design.md`

## Global Constraints

- Work only inside `D:\NZVEDAZ CRYPTO HUB WEBPAGE\website`.
- Before editing app code, read the relevant Next.js 16 guide in `node_modules/next/dist/docs/` and heed deprecation notices.
- No new dependencies.
- No stocks, WebSockets, 1Y timeframe, animated physics, spotlight/ads, or bubble content modes.
- Do not copy Banter code, assets, branding or RGB colours.
- Keep `bubbleFill` RGB values and watchlist key `nzv:bubbles:watchlist:v1`.
- Keep existing search, sector filters, watchlist, assistant prompt, selection, empty-state and no-data behaviour.
- No news fetch, `newsItems` prop, `Related news` link or related-news section on the bubbles page; leave standalone news pages, aggregator and RSS code unchanged.
- No git repository exists in this directory: skip commit steps; each task ends with its test command passing.

## Review Focus

- **Zero or unknown performance change:** an asset with a null timeframe change must not break the radius scale or disappear; fallback to the mean of known absolute changes and use `1` when none are known.
- **Zero median or equal sizes:** stablecoins at 0% move or equal market caps must not divide by zero or produce NaN; equal sizes map to the radius midpoint.
- **Extreme density on mobile:** 100 bubbles in a 350px-wide chart must stay inside bounds, never overlap, and hide labels cleanly when radii shrink.
- **Empty, single or invalid input:** zero bubbles, one bubble, and zero/negative/non-finite size values must return safe positions and radii without NaN.
- **No ResizeObserver or collapsed width:** the chart must use the 800px fallback, render without crashing, and regenerate layout when measured width changes.

---

### Task 1: Size Values, Radius Rules and Colour Floor

**Files:**
- Modify: `src/lib/bubbles.ts`
- Modify: `src/lib/bubbles.test.ts`

**Interfaces:**
- Consumes: existing `assetChange(asset, timeframe)` and `assetSizeValue(asset, metric)`.
- Produces:
  - `export type BubbleSizeMetric = "marketCap" | "volume24h" | "performance";`
  - `bubbleSizeMetrics` gains `{ value: "performance", label: "Price change" }`.
  - `export function assetSizeValue(asset: MarketAsset, metric: "marketCap" | "volume24h"): number` (unchanged behaviour).
  - `export function bubbleSizeValues(assets: MarketAsset[], metric: BubbleSizeMetric, timeframe: BubbleTimeframe): number[]`
  - `export function computeBubbleRadii(sizes: number[], width: number, height: number): number[]`
  - `bubbleFill(change)` keeps its signature; minimum alpha becomes `0.62`.

- [ ] **Step 1: Write failing tests**

In `src/lib/bubbles.test.ts`, add `bubbleSizeValues` and `computeBubbleRadii` to the imports from `@/lib/bubbles`, then add:

```ts
describe("bubbleSizeValues", () => {
  it("uses absolute performance with mean fallback for unknown changes", () => {
    const assets = [
      mk("a", "A", "A", { change1h: 2 }),
      mk("b", "B", "B", { change1h: -6 }),
      mk("c", "C", "C", { change1h: null }),
    ];
    expect(bubbleSizeValues(assets, "performance", "1h")).toEqual([2, 6, 4]);
    expect(bubbleSizeValues(assets, "marketCap", "1h")).toEqual([1000, 1000, 1000]);
    expect(bubbleSizeValues(assets, "volume24h", "1h")).toEqual([100, 100, 100]);
  });

  it("uses 1 when no change is known", () => {
    const assets = [
      mk("a", "A", "A", { change1h: null }),
      mk("b", "B", "B", { change1h: null }),
    ];
    expect(bubbleSizeValues(assets, "performance", "1h")).toEqual([1, 1]);
  });
});

describe("computeBubbleRadii", () => {
  it("caps outliers and clamps to 28..112 on an 800x560 chart", () => {
    const radii = computeBubbleRadii([1, 10, 1000], 800, 560);
    const cappedMax = 10 + (1000 - 10) * (Math.log(100) / 100) * 7;
    const expectedMedian =
      28 + ((Math.sqrt(10) - 1) / (Math.sqrt(cappedMax) - 1)) * (112 - 28);
    expect(radii[0]).toBeCloseTo(28, 5);
    expect(radii[1]).toBeCloseTo(expectedMedian, 5);
    expect(radii[2]).toBeCloseTo(112, 5);
  });

  it("maps equal sizes to the radius midpoint", () => {
    expect(computeBubbleRadii([5, 5, 5], 800, 560)).toEqual([70, 70, 70]);
  });

  it("applies the 65% circle area budget for 100 bubbles", () => {
    const radii = computeBubbleRadii(Array.from({ length: 100 }, () => 5), 800, 560);
    const budget = 0.65 * Math.PI * (560 / 2) ** 2;
    const expected = Math.sqrt(budget / (100 * Math.PI));
    expect(radii.every((r) => Math.abs(r - expected) < 1e-6)).toBe(true);
    expect(radii.every((r) => r < 28)).toBe(true);
  });

  it("sanitizes zero, negative and non-finite sizes", () => {
    const radii = computeBubbleRadii([100, 0, -5, Number.NaN], 800, 560);
    expect(radii).toHaveLength(4);
    expect(radii.every((r) => Number.isFinite(r) && r >= 28 && r <= 112)).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/lib/bubbles.test.ts`

Expected: FAIL because `bubbleSizeValues` and `computeBubbleRadii` are not exported.

- [ ] **Step 3: Implement helpers in `src/lib/bubbles.ts`**

- Extend `BubbleSizeMetric` with `"performance"`; add `{ value: "performance", label: "Price change" }` to `bubbleSizeMetrics`.
- Narrow `assetSizeValue`'s metric parameter to `"marketCap" | "volume24h"`; leave its body unchanged.
- Implement `bubbleSizeValues`:
  - Non-performance metrics map `assetSizeValue(asset, metric)`.
  - Performance maps each `assetChange` to its absolute value. For `null`/non-finite changes, use the mean of finite absolute changes in the same array; if none exist, use `1`.
- Implement `computeBubbleRadii` per spec section 2:
  - Sanitise each size to finite `> 0`, else `0`; return `[]` for empty input.
  - Find min and max. If `max === min`, return the midpoint of `[28, 0.2 * Math.min(width, height)]` for every entry.
  - Sort ascending; `median = sorted[Math.floor(n / 2)]`; `cap = max`.
  - If `median > 0 && max / median > 5`, set `cap = median + (max - median) * (Math.log(max / median) / (max / median)) * 7`.
  - Map with a clamped square-root scale from `[min, cap]` to `[28, 0.2 * Math.min(width, height)]`.
  - Apply count-based area budget to the circle area `π * (Math.min(width, height) / 2) ** 2`: `0.65` for `> 60` bubbles, `0.60` for `> 20`, `0.55` otherwise. If total `πr²` exceeds the budget, multiply all radii by `sqrt(budget / totalArea)`. Do not clamp back up.
- Change `bubbleFill` alpha to `0.62 + intensity * 0.38`; keep RGB constants and the `10`-point cap.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/lib/bubbles.test.ts`

Expected: PASS, including existing `bubbleFill` tests.

---

### Task 2: Non-overlapping Fixed-Radius Pack Layout

**Files:**
- Modify: `src/lib/bubbles.ts`
- Modify: `src/lib/bubbles.test.ts`

**Interfaces:**
- Consumes: `computeBubbleRadii` from Task 1.
- Produces:
  - `export interface PackedBubble { id: string; x: number; y: number; r: number; }`
  - `export function packBubblePositions(bubbles: Array<{ id: string; r: number }>, width: number, height: number): PackedBubble[]`

- [ ] **Step 1: Write failing tests**

In `src/lib/bubbles.test.ts`, add `packBubblePositions` to the imports, then add a helper and tests:

```ts
function expectValidPacking(
  points: Array<{ x: number; y: number; r: number }>,
  width: number,
  height: number,
) {
  for (const point of points) {
    expect(point.x - point.r).toBeGreaterThanOrEqual(-0.01);
    expect(point.x + point.r).toBeLessThanOrEqual(width + 0.01);
    expect(point.y - point.r).toBeGreaterThanOrEqual(-0.01);
    expect(point.y + point.r).toBeLessThanOrEqual(height + 0.01);
  }
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const gap =
        Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) -
        points[i].r -
        points[j].r;
      expect(gap).toBeGreaterThanOrEqual(-0.01);
    }
  }
}

describe("packBubblePositions", () => {
  it("returns an empty list for no bubbles", () => {
    expect(packBubblePositions([], 800, 560)).toEqual([]);
  });

  it("centres a single bubble", () => {
    const [bubble] = packBubblePositions([{ id: "one", r: 70 }], 800, 560);
    expect(bubble.id).toBe("one");
    expect(bubble.r).toBe(70);
    expect(bubble.x).toBeCloseTo(400, 1);
    expect(bubble.y).toBeCloseTo(280, 1);
  });

  it("keeps 100 bubbles inside and non-overlapping on desktop and mobile", () => {
    for (const [width, height] of [
      [800, 560],
      [350, 368],
    ]) {
      const sizes = Array.from({ length: 100 }, (_, i) => 10000 / (i + 1));
      const radii = computeBubbleRadii(sizes, width, height);
      const input = radii.map((r, i) => ({ id: `asset-${i}`, r }));
      const packed = packBubblePositions(input, width, height);
      expect(packed.map((p) => p.id)).toEqual(input.map((p) => p.id));
      expectValidPacking(packed, width, height);
      expect(packed.every((p, i) => p.r <= radii[i] + 1e-9)).toBe(true);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/lib/bubbles.test.ts`

Expected: FAIL because `packBubblePositions` is not exported.

- [ ] **Step 3: Implement `packBubblePositions` in `src/lib/bubbles.ts`**

- Import `{ hierarchy, pack } from "d3-hierarchy"`.
- Return `[]` for empty input.
- Build a hierarchy root whose children are `{ id, r }`, with `.sum((node) => (node.id === undefined ? 0 : node.r * node.r))` and the existing descending `.sort((a, b) => (b.value ?? 0) - (a.value ?? 0))`.
- Run `pack<PackNode>().size([width, height]).padding(3)(root)`.
- Let `centerX = packed.x`, `centerY = packed.y`; let `leaves = packed.leaves()`.
- `factor = leaves[0].r / leaves[0].data.r`; `keep = Math.min(1, factor)`; `divide = factor / keep`.
- For each leaf: `x = centerX + (leaf.x - centerX) / divide`, `y = centerY + (leaf.y - centerY) / divide`, `r = leaf.data.r * keep`.
- Return results in the same order as input IDs.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/lib/bubbles.test.ts`

Expected: PASS.

---

### Task 3: Responsive Chart, Performance Sizing, Adaptive Labels

**Files:**
- Modify: `src/components/bubbles/BubbleChart.tsx`
- Modify: `src/components/bubbles/BubbleChart.test.tsx`

**Interfaces:**
- Consumes:
  - `bubbleSizeValues(assets, metric, timeframe): number[]`
  - `computeBubbleRadii(sizes, width, height): number[]`
  - `packBubblePositions(bubbles, width, height): PackedBubble[]`
  - `bubbleSizeMetrics`, `timeframeLabels`, `assetChange`, `bubbleFill`
- Produces: updated `BubbleChart`; props stay `{ assets: MarketAsset[]; newsItems: NewsItem[] }` in this task and lose `newsItems` in Task 4.

- [ ] **Step 1: Write failing component tests**

In `src/components/bubbles/BubbleChart.test.tsx`, add `act` to the Testing Library import and add tests to the existing `describe("BubbleChart")` block:

```tsx
it("sizes by absolute price change for the selected timeframe", async () => {
  const user = userEvent.setup();
  render(<BubbleChart assets={assets} newsItems={newsItems} />);

  await user.click(screen.getByRole("button", { name: "Price change" }));
  expect(screen.getByRole("button", { name: "Price change" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByText(/bubble size = 24H price change \(absolute\)/i)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "1H" }));
  expect(screen.getByText(/bubble size = 1H price change \(absolute\)/i)).toBeInTheDocument();
});

it("fits the SVG to the measured container width", () => {
  let observerCallback: ResizeObserverCallback | null = null;
  class MockResizeObserver implements ResizeObserver {
    constructor(callback: ResizeObserverCallback) {
      observerCallback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", MockResizeObserver);

  render(<BubbleChart assets={assets} newsItems={newsItems} />);
  const svg = screen.getByRole("group", { name: /bubbles coloured by/i });
  expect(svg).toHaveAttribute("viewBox", "0 0 800 560");

  act(() => {
    observerCallback?.(
      [{ contentRect: { width: 350 } } as ResizeObserverEntry],
      {} as ResizeObserver,
    );
  });
  expect(svg).toHaveAttribute("viewBox", "0 0 350 368");
});

it("hides bubble labels when dense mobile layout shrinks radii", () => {
  let observerCallback: ResizeObserverCallback | null = null;
  class MockResizeObserver implements ResizeObserver {
    constructor(callback: ResizeObserverCallback) {
      observerCallback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", MockResizeObserver);
  const many = Array.from({ length: 100 }, (_, index) => ({
    ...assets[0],
    id: `asset-${index}`,
    name: `Asset ${index}`,
    symbol: `A${index}`,
  }));

  const { container } = render(<BubbleChart assets={many} newsItems={[]} />);
  act(() => {
    observerCallback?.(
      [{ contentRect: { width: 350 } } as ResizeObserverEntry],
      {} as ResizeObserver,
    );
  });
  expect(container.querySelectorAll("svg text")).toHaveLength(0);
});
```

Add `vi.unstubAllGlobals();` to the existing `afterEach` block.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/components/bubbles/BubbleChart.test.tsx`

Expected: FAIL because `Price change` button and measured viewBox do not exist.

- [ ] **Step 3: Implement chart changes in `src/components/bubbles/BubbleChart.tsx`**

- Remove the `d3-hierarchy` imports, `WIDTH`, `HEIGHT`, `BubbleRoot`, `getCompressedRadius`, and `computeCompressedRadii`.
- Add `useRef` to the React import; import `bubbleSizeValues`, `computeBubbleRadii`, `packBubblePositions` from `@/lib/bubbles`; remove `assetSizeValue` import.
- Add constants and height helper:
  - `DEFAULT_CHART_WIDTH = 800`, `MIN_CHART_WIDTH = 280`, `MAX_CHART_WIDTH = 1248`, `DESKTOP_CHART_HEIGHT = 560`, `MIN_MOBILE_HEIGHT = 360`.
  - `chartHeightForWidth(width)`: `560` when `width >= 640`; otherwise `Math.min(560, Math.max(360, Math.round(width * 1.05)))`.
- In the component:
  - `const containerRef = useRef<HTMLDivElement | null>(null);`
  - `const [chartWidth, setChartWidth] = useState(DEFAULT_CHART_WIDTH);`
  - `useEffect` with dependency `[assets.length]` (so it measures again after an empty initial render): read `containerRef.current.getBoundingClientRect().width`; if finite and `> 0`, set width clamped to `[280, 1248]` and rounded. If `typeof ResizeObserver !== "undefined"`, observe the container and update from `entry.contentRect.width`; disconnect on cleanup. Do nothing when `ResizeObserver` is undefined.
  - `const chartHeight = chartHeightForWidth(chartWidth);`
- Replace radius/layout block:
  - `sizeValues = useMemo(() => bubbleSizeValues(filtered, sizeMetric, timeframe), [filtered, sizeMetric, timeframe])`.
  - `radii = useMemo(() => computeBubbleRadii(sizeValues, chartWidth, chartHeight), [sizeValues, chartWidth, chartHeight])`.
  - `nodes = useMemo(...)`: pack `filtered.map((asset, i) => ({ id: asset.id, r: radii[i] ?? 0 }))`; map packed positions back by ID; nodes remain `{ asset, x, y, r, change }` where `change = assetChange(asset, timeframe)`.
- Summary and ARIA:
  - `sizeSummary = sizeMetric === "performance" ? `${timeframeLabels[timeframe]} price change (absolute)` : sizeLabel`.
  - Summary paragraph uses `bubble size = {sizeSummary}`.
  - When `sizeMetric === "performance"`, add a muted line: `Bubble size uses the absolute ${timeframeLabels[timeframe]} move; colour shows gain or loss.`
  - SVG `aria-label`: `${sizeSummary} bubbles coloured by ${timeframeLabels[timeframe]} price change`.
- Responsive SVG and labels:
  - Inside the chart card, add an always-rendered `<div ref={containerRef} className="w-full">` wrapping the empty state or SVG.
  - SVG attributes: `viewBox={`0 0 ${chartWidth} ${chartHeight}`}`, `width={chartWidth}`, `height={chartHeight}`, `className="block h-auto w-full"`.
  - On each bubble `<g>`, add `aria-pressed={active}`.
  - Compute per node: `symbolFontSize = Math.min(16, Math.max(9, node.r * 0.28))`; `changeFontSize = Math.min(12, Math.max(8, node.r * 0.2))`; `showSymbol = node.r >= 16`; `showChange = node.r >= 28`.
  - Render symbol when `showSymbol`, with `aria-hidden="true"`, `y={showChange ? -1 : 4}`, and `style={{ fontSize: symbolFontSize }}`; render change when `showChange`, with `aria-hidden="true"`, `y={13}`, and `style={{ fontSize: changeFontSize }}`. Remove fixed text size classes.
- Keep circle fill `bubbleFill(node.change)` and existing selection stroke; keep `<g role="button" tabIndex={0}>` keyboard handling and aria-label.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- src/components/bubbles/BubbleChart.test.tsx src/lib/bubbles.test.ts`

Expected: PASS, including all existing selection, watchlist, filter, news and corrupt-storage tests.

---

### Task 4: Remove News from the Bubbles Path

**Files:**
- Modify: `src/components/bubbles/AssetPanel.tsx`
- Modify: `src/components/bubbles/AssetPanel.test.tsx`
- Modify: `src/components/bubbles/BubbleChart.tsx`
- Modify: `src/components/bubbles/BubbleChart.test.tsx`
- Modify: `src/lib/bubbles.ts`
- Modify: `src/lib/bubbles.test.ts`
- Modify: `src/app/(site)/bubbles/page.tsx` (remove `newsItems={[]}` prop only)

**Interfaces:**
- Consumes: current chart/panel props from Task 3.
- Produces:
  - `BubbleChart({ assets }: { assets: MarketAsset[] })`
  - `AssetPanelProps` without `newsItems`
  - `matchAssetNews` and `escapeRegExp` removed from `src/lib/bubbles.ts`.

- [ ] **Step 1: Write failing tests**

Update existing tests to expect no news:

- In `src/components/bubbles/AssetPanel.test.tsx`:
  - Remove the `NewsItem` import and the `news` helper.
  - Remove `newsItems={...}` from every `<AssetPanel>` render.
  - Rename `"renders asset details, links, related news and watchlist control"` to `"renders asset details, links and watchlist control"`.
  - Remove the related-news link and fallback assertions; add:
    ```tsx
    expect(screen.queryByRole("link", { name: "Related news" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Related news" })).not.toBeInTheDocument();
    expect(screen.queryByText("No matching headlines right now.")).not.toBeInTheDocument();
    ```
  - Delete the `"shows the related-news fallback search link when nothing matches"` test.
- In `src/components/bubbles/BubbleChart.test.tsx`:
  - Remove the `NewsItem` import and the `newsItems` fixture.
  - Remove `newsItems={...}` from every `<BubbleChart>` render, including the dense-mobile label test.
  - Replace the selection/news test with:
    ```tsx
    it("selects a bubble and shows its asset panel without related news", async () => {
      const user = userEvent.setup();
      render(<BubbleChart assets={assets} />);
      await user.click(screen.getByRole("button", { name: /Bitcoin:/ }));
      const panel = screen.getByRole("complementary", { name: "Selected asset" });
      expect(within(panel).getByRole("heading", { name: "Bitcoin" })).toBeInTheDocument();
      expect(
        within(panel).queryByRole("heading", { name: "Related news" }),
      ).not.toBeInTheDocument();
      expect(
        within(panel).queryByRole("link", { name: "Related news" }),
      ).not.toBeInTheDocument();
    });
    ```
- In `src/lib/bubbles.test.ts`:
  - Remove the `matchAssetNews` and `NewsItem` imports.
  - Delete the entire `describe("matchAssetNews", ...)` block.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- src/components/bubbles/AssetPanel.test.tsx src/components/bubbles/BubbleChart.test.tsx src/lib/bubbles.test.ts`

Expected: FAIL because `AssetPanel` still renders the `Related news` link and section.

- [ ] **Step 3: Implement news removal**

- `AssetPanel.tsx`: remove `matchAssetNews`, `formatRelativeTime`, and `NewsItem` imports; remove `newsItems` from props and destructuring; remove `const related`; remove the `/news?q=` link; delete the whole `<section aria-label="Related news">` block. Keep `Open market page`, watchlist and assistant.
- `BubbleChart.tsx`: remove the `NewsItem` import and `newsItems` prop/destructure; stop passing `newsItems` to `AssetPanel`.
- `src/lib/bubbles.ts`: remove the `NewsItem` import, `escapeRegExp`, and `matchAssetNews`.
- `src/app/(site)/bubbles/page.tsx`: change the chart call to `<BubbleChart assets={snapshot?.topAssets ?? []} />`.

- [ ] **Step 4: Run tests and typecheck**

Run:

```powershell
npm run test -- src/components/bubbles/AssetPanel.test.tsx src/components/bubbles/BubbleChart.test.tsx src/lib/bubbles.test.ts
npm run typecheck
```

Expected: PASS. The standalone news aggregator, news routes and RSS sources are unchanged.

---

### Task 5: Rename the Bubbles Page

**Files:**
- Modify: `src/app/(site)/bubbles/page.tsx`
- Create: `src/app/(site)/bubbles/page.test.tsx`

**Interfaces:**
- Consumes: existing `getMarketSnapshot()`; current `BubbleChart({ assets })` props from Task 4.
- Produces: heading/metadata title `NZV Crypto Bubbles`; no news import or fetch.

- [ ] **Step 1: Write failing page tests**

Create `src/app/(site)/bubbles/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BubblesPage, { metadata } from "./page";

const mocks = vi.hoisted(() => ({ getMarketSnapshot: vi.fn() }));

vi.mock("@/lib/market/coingecko", () => ({ getMarketSnapshot: mocks.getMarketSnapshot }));
vi.mock("@/components/bubbles/BubbleChart", () => ({
  BubbleChart: ({ assets }: { assets: unknown[] }) => (
    <div data-testid="chart" data-assets={assets.length} />
  ),
}));

const snapshot = {
  topAssets: [{ id: "bitcoin" }],
  fetchedAt: "2026-12-25T00:00:00.000Z",
};

describe("BubblesPage", () => {
  beforeEach(() => {
    mocks.getMarketSnapshot.mockReset();
  });

  it("uses the NZV title and passes snapshot assets to the chart", async () => {
    mocks.getMarketSnapshot.mockResolvedValue(snapshot);

    render(await BubblesPage());

    expect(screen.getByRole("heading", { name: "NZV Crypto Bubbles" })).toBeInTheDocument();
    expect(metadata.title).toBe("NZV Crypto Bubbles");
    expect(screen.getByTestId("chart")).toHaveAttribute("data-assets", "1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- "src/app/(site)/bubbles/page.test.tsx"`

Expected: FAIL because heading and metadata title are still `Crypto Bubbles`.

- [ ] **Step 3: Implement page changes**

- Do not add any news import or call.
- Set metadata:
  - `title: "NZV Crypto Bubbles"`.
  - Description: `An interactive NZVEDAZ visualisation of the top cryptocurrencies: bubble size by market cap, 24h volume or price change, colour by price change.`
- Set `SectionHeading` title to `NZV Crypto Bubbles` and description to: `Each bubble is an asset: size shows market capitalisation, 24h volume, or the absolute price move for the selected timeframe; colour shows price change. Select a bubble for details.`
- Keep the chart call as `<BubbleChart assets={snapshot?.topAssets ?? []} />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- "src/app/(site)/bubbles/page.test.tsx"`

Expected: PASS.

---

### Task 6: Full Verification and Visual Smoke

**Files:**
- No source changes expected unless verification finds a defect.

**Interfaces:**
- Consumes: all changes from Tasks 1–5.
- Produces: verified working page and a short completion report.

- [ ] **Step 1: Run full automated checks**

Run each from `D:\NZVEDAZ CRYPTO HUB WEBPAGE\website`:

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
```

Expected: all four exit with code 0. Fix any failure in the owning task and re-run the affected checks.

- [ ] **Step 2: Smoke-test desktop and mobile**

Run `npm run dev`, then open `http://localhost:3000/bubbles` (or the port Next reports) at `1440x900` and `390x844`.

Verify:
- No horizontal page overflow.
- Bubbles are inside the chart card, readable, and not overlapping.
- `Market cap`, `24h volume` and `Price change` buttons all switch the active metric; price-change summary includes the selected timeframe and `(absolute)`.
- Switching timeframe updates colour and, when `Price change` is active, the summary.
- Selecting a bubble still opens the selected-asset panel with `Open market page`, watchlist and assistant controls, and no `Related news` link or section.
- Mobile view uses a measured, smaller viewBox without clipped bubbles.
- Open `/news` once to confirm the standalone news page still renders.
- Stop the dev server after the check.

- [ ] **Step 3: Report completion**

Summarise changed files, commands run with results, and any caveat found during smoke testing. Do not commit: the directory is not a git repository.
