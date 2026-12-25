# NZVEDAZ Bubbles Visual Mechanics Upgrade — Design

**Date:** 2026-12-25
**Status:** Draft for owner approval
**Scope:** Small change
**Parent spec:** `../../../../docs/superpowers/specs/2026-12-23-nzv-crypto-bubbles-design.md`

## Intent

Bring the relevant bubble mechanics found in Banter Bubbles into the existing NZVEDAZ `/bubbles` page. Keep the NZVEDAZ page structure, data source, palette, watchlist and assistant handoff. The bubbles page stays focused on bubbles: no news feed or related-news block, because the site already has a standalone news section. Do not copy Banter code, assets, branding, colours or layout constants as-is.

## Goals

- Let visitors size bubbles by market cap, 24h volume, or the absolute price change for the selected timeframe.
- Apply Banter-style radius rules: square-root scale, outlier capping, minimum and maximum radius, and a total bubble area budget based on bubble count.
- Make the computed radii the rendered radii, so bubbles do not overlap or grow from raw market-cap proportions.
- Fit the chart to its real container width so radius rules use real CSS pixels on desktop and mobile.
- Scale labels with bubble size and hide the second line when a bubble is too small.
- Keep green/red/grey tied to the selected timeframe change and make near-flat bubbles slightly more visible.
- Remove the existing news-only UI from the bubbles path: no news fetch, no `newsItems` prop, and no `Related news` link or section in `AssetPanel`.
- Finish the page naming from the parent spec: `NZV Crypto Bubbles`.

## Non-goals

- No animated force layout, drag, rescatter or other interactive physics.
- No stocks, ETFs or Banter API calls.
- No live WebSocket price updates.
- No sponsored, spotlight or advertisement bubbles.
- No bubble content modes beyond the current symbol plus change label.
- No category system beyond the existing sector filters.
- No 1Y timeframe; current `1h`, `24h`, `7d`, `30d` stay.
- No news content, news links or news section on the bubbles page. The standalone news pages, aggregator and RSS code stay unchanged.
- No new dependency. No changes outside the bubbles page, bubble library, chart, asset panel and tests.

## Approaches Considered

1. **Visual mechanics upgrade (chosen).** Static pack layout; add performance sizing, corrected radius and area rules, responsive viewBox, adaptive labels, stronger near-flat colour, and remove news from the bubbles path.
2. **Visual mechanics plus interactive layout.** Add collision-based animated placement and dragging. Closer to Banter feel but larger scope and more accessibility, mobile and test risk.
3. **Full Banter parity.** Add content modes, category groups, price sizing and sponsored bubbles. Conflicts with the parent spec's non-goals and needs more data plumbing.

## Design

### 1. Size metric

- Extend `BubbleSizeMetric` to `"marketCap" | "volume24h" | "performance"`.
- Add `{ value: "performance", label: "Price change" }` to `bubbleSizeMetrics`.
- Add `bubbleSizeValues(assets, metric, timeframe)` in `src/lib/bubbles.ts`:
  - `marketCap` and `volume24h` use the existing `assetSizeValue` values.
  - `performance` uses `Math.abs(assetChange(asset, timeframe))`.
  - Unknown changes use the mean of finite absolute changes for the filtered set. If no usable change exists, use `1` so packing stays valid.
- Keep `assetSizeValue` behaviour unchanged for market-cap and volume callers and tests.
- When `Price change` is active, the summary reads `bubble size = <1H|24H|7D|30D> price change (absolute)` and a note says direction comes from colour, not size. Default market-cap and volume summaries stay unchanged.

### 2. Radius and area rules

Implement a pure `computeBubbleRadii` helper in `src/lib/bubbles.ts`. No `d3-scale` dependency; the square-root mapping is a small function.

- Minimum radius: `28`.
- Maximum radius: `0.2 * Math.min(width, height)`, matching Banter's 20% of the short side.
- Input sizes: finite, non-negative values in asset order.
- If all sizes are equal, every bubble gets the midpoint of the radius range.
- Otherwise:
  - Sort sizes to find median and maximum.
  - `ratio = max / median`; skip outlier capping when `median <= 0`.
  - If `ratio > 5`, cap the domain maximum at `median + (max - median) * (Math.log(ratio) / ratio) * 7`.
  - Map `[min, cappedMax]` to `[minRadius, maxRadius]` through a clamped square-root scale.
- Area budget:
  - Count `> 60`: `0.65 * circleArea`.
  - Count `> 20`: `0.60 * circleArea`.
  - Count `<= 20`: `0.55 * circleArea`.
  - `circleArea = Math.PI * (Math.min(width, height) / 2) ** 2`: d3 pack lays bubbles out inside this inscribed circle. Using rectangle area would exceed the circle's capacity and force a second, uncontrolled shrink.
  - If total `πr²` exceeds the budget, multiply every radius by `sqrt(budget / totalArea)`. Do not clamp radii back up after this step.

### 3. Layout

- Remove `getCompressedRadius` and the corner-pushing pass.
- Add a pure `packBubblePositions(bubbles, width, height)` helper in `src/lib/bubbles.ts` using `d3-hierarchy`:
  - Input: `Array<{ id: string; r: number }>`; output: `Array<{ id: string; x: number; y: number; r: number }>` in input order.
  - Assign each leaf a weight of `radius²`.
  - Run `pack().size([width, height]).padding(3)`.
  - d3 scales packed leaf radii by one common factor `f = packedLeaf.r / computedR`.
  - If `f >= 1`: keep the computed radius and divide packed positions around the pack centre by `f`.
  - If `f < 1`: use `packedLeaf.r` as the final radius and keep packed positions; this only happens under extreme density and guarantees bounds.
  - Return the final radius with its position.
- `BubbleChart` renders each bubble with the final radius returned by the helper, never the raw packed radius.
- Keep the existing sort order inside the pack for deterministic layout.
- No overlap, no per-bubble clamping and no corner displacement.

### 4. Responsive chart

- Wrap the SVG in a measured container. Use `ResizeObserver` when available; tests and SSR fall back to the default width without crashing.
- Default chart width `800`; measured width clamps to `[280, 1248]`.
- Height is `560` at width `>= 640`; below that use `clamp(360, round(width * 1.05), 560)`.
- SVG uses `viewBox="0 0 width height"`, `width="100%"` and `height={height}` so it never overflows its card.
- Radius and font calculations use the measured width and height in CSS pixels.

### 5. Labels and colour

- Symbol font size: `clamp(radius * 0.28, 9, 16)`.
- Change font size: `clamp(radius * 0.2, 8, 12)`.
- Show the symbol when `radius >= 16`; show the change line when `radius >= 28`.
- Keep each bubble's existing `role="button"`, keyboard handling and full `aria-label`; mark the visible text `aria-hidden="true"` so screen readers do not repeat it.
- Add `aria-pressed` to reflect the selected bubble.
- Keep `bubbleFill` green/red/grey RGB values. Raise the minimum opacity from `0.5` to `0.62`; magnitude still increases opacity and caps at 10% move.

### 6. Page copy and news removal

- In `src/app/(site)/bubbles/page.tsx`, do not import or call `getNewsItems`; fetch only the market snapshot.
- Remove the `newsItems` prop from `BubbleChart` and `AssetPanel`.
- In `AssetPanel`, remove the `NewsItem` and `matchAssetNews` imports, the `Related news` link, and the `Related news` section. Keep `Open market page`, watchlist and assistant controls.
- Remove `matchAssetNews` and the unused `escapeRegExp` helper from `src/lib/bubbles.ts`; remove its unit test and the `NewsItem` import from `src/lib/bubbles.test.ts`.
- Update `AssetPanel.test.tsx` and `BubbleChart.test.tsx` to drop news fixtures and props; assert the selected-asset panel has no `Related news` link or section.
- Rename the heading and metadata title to `NZV Crypto Bubbles`; update the description to mention market cap, 24h volume and price-change sizing.

## Testing and Verification

- Unit tests in `src/lib/bubbles.test.ts`:
  - Performance size uses absolute change and mean fallback for unknown changes.
  - Radii respect min/max, equal-size midpoint and outlier cap.
  - Area budget scales radii for 100-bubble input.
  - Existing `bubbleFill` tests still pass; `matchAssetNews` test is removed.
- Component tests in `src/components/bubbles/BubbleChart.test.tsx`:
  - `Price change` button activates and updates the summary.
  - Changing timeframe updates the absolute price-change summary.
  - Dense mobile layout hides bubble labels.
  - Existing selection, watchlist and filter tests pass; selection test asserts no `Related news` content.
- `AssetPanel.test.tsx`: details, links, watchlist and assistant still work; no `Related news` link or section.
- Page test: title and snapshot assets passed to the chart; absence of news UI is covered by the `AssetPanel` and `BubbleChart` tests.
- Run `npm run test`, `npm run lint`, `npm run typecheck`, `npm run build`.
- Manual smoke at desktop and mobile widths: no horizontal overflow, no overlapping bubbles, no bubbles outside the chart, labels readable, no news UI on `/bubbles`.
- No git repository exists, so no commit step.
