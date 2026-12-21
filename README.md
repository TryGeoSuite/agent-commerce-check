# Agent Commerce Check

**Can AI shopping agents find your online shop, read your products and buy from them?**

AI agents now search, compare and buy for people. Before they pick a shop they
read its product data, and before they buy they look for the file that tells
them how to check out. This tool reads a shop the way an agent does and gives
it a score out of 100.

- **Web**: [agent-commerce-check.geosuite.workers.dev](https://agent-commerce-check.geosuite.workers.dev) (English and Italian)
- **Inside the AI Readiness Check**: [tools.trygeosuite.it/check](https://tools.trygeosuite.it/check) runs the same check as its "Online shop" block
- **CLI**: `npx @geosuite/agent-commerce-check yourshop.com`

Free, no sign-up, zero dependencies, MIT.

## What it checks

| Part | Points | What |
|---|---|---|
| Product data | 45 | One product page: schema.org `Product` with `name`, `image` and an `Offer` with `price` and `priceCurrency`, the fields [Google requires](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing) |
| What agents use to choose | 25 | `availability` (7), a `gtin`, `mpn` or `sku` (6), `shippingDetails` (6), `hasMerchantReturnPolicy` (6) |
| Agent protocol | 30 | A valid [Universal Commerce Protocol](https://ucp.dev/specification/overview/) profile at `/.well-known/ucp`, or a valid [Agentic Commerce Protocol](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol) discovery file at `/.well-known/acp.json`. A published but broken one is worth 10 |

Also reported, not scored: `/agents.md`, the instructions Shopify publishes
for agents, and the MCP endpoint a UCP profile declares.

How it finds a product page: the product sitemap of the sitemap index
(Shopify, WooCommerce with Yoast and most platforms have one), then product
looking URLs in a flat sitemap, then links on the home page. Gift cards are
skipped. A `ProductGroup` is read through its first variant with offers; a
return policy on the shop's `Organization` counts.

The UCP profile is checked as an agent checks it: a JSON object with `ucp`,
a date `version` (like `2026-08-25`), at least one service with a version and
a known transport (`rest`, `mcp`, `a2a`, `embedded`, `webmcp`; REST and MCP
need an https endpoint), `payment_handlers` present, and no redirect on the
well-known address. A `Cache-Control` without `public` or with a `max-age`
under 60 seconds is a warning, not an error.

A missing `/.well-known/acp.json` is never an issue: a shop whose payment
platform hosts ACP has the file on the platform's domain, not its own.

## CLI

```bash
npx @geosuite/agent-commerce-check yourshop.com
npx @geosuite/agent-commerce-check yourshop.com --json
```

## Library

```js
import { probeCommerce, productFromHtml, validateUcpProfile } from '@geosuite/agent-commerce-check';

const result = await probeCommerce('https://yourshop.com');
console.log(result.points.total, result.ucp.valid, result.product);
```

Pure functions, no network: `validateUcpProfile(json)`, `ucpCacheWarnings(cacheControl)`,
`validateAcpDiscovery(json)`, `productFromHtml(html)`, `scoreOf(result)`.

## Same verdict everywhere

The same rules run in three places: this package, the
[AI Readiness Check](https://tools.trygeosuite.it/check) and
[GeoSuite](https://trygeosuite.it)'s audit. `test/fixtures/golden.json` holds
the shared cases, and the other two run a byte copy of it, so a shop gets the
same answer wherever it is checked.

## Not affiliated

An independent tool by [GeoSuite](https://trygeosuite.it), not affiliated with
Google, OpenAI, Stripe or Shopify.

## License

MIT, by [Matteo Perino](https://github.com/matte97p).
