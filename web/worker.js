// "Agent Commerce Check": hosted free tool (Cloudflare Worker). Can AI shopping
// agents find an online shop, read its products and buy from it?
//
// The check reuses the package's probeCommerce (../src/check.js), fed the
// platform `fetch()`: one product page, /.well-known/ucp, /.well-known/acp.json
// and /agents.md, the way an agent reads them.
//
// Page routes:
//   GET /     -> locale picked from Accept-Language (it -> Italian, else English)
//   GET /en   -> English   |   GET /it -> Italian
//   (?url=<site> on any of them runs the check on load: shareable results)
// Asset routes:
//   GET /og.png
//   GET /favicon.png  /favicon.ico  /apple-touch-icon.png -> GeoSuite's favicon (PNG)
//   GET /logos/{chatgpt,gemini,perplexity}.svg -> engine logos in the closing panel
//   GET /robots.txt (every crawler welcome, AI ones by name)  /llms.txt
// API routes:
//   GET /api/check?url=...  -> { host, origin, shop, productUrl, product, ucp, acp, agentsMd, points }

import { probeCommerce } from '../src/check.js';
import { targetHost } from '../src/input.js';
import { renderPage } from './page.js';
import OG_PNG from './og.png'; // bundled as ArrayBuffer via the wrangler "Data" rule
import FAVICON_PNG from './favicon.png'; // GeoSuite's official favicon, 96px
import TOUCH_ICON_PNG from './apple-touch-icon.png'; // same mark, 180px
import LOGO_CHATGPT from './logos/chatgpt.svg'; // bundled as text via the "Text" rule
import LOGO_GEMINI from './logos/gemini.svg';
import LOGO_PERPLEXITY from './logos/perplexity.svg';

const BASE = 'https://agent-commerce-check.geosuite.workers.dev';
const UA = 'agent-commerce-check-web/0.1 (+https://github.com/TryGeoSuite/agent-commerce-check)';
const ASSET_CACHE = 'public, max-age=86400';

// The engines named in the closing panel (theme.js ENGINES), same files as the hub.
const ENGINE_LOGOS = { chatgpt: LOGO_CHATGPT, gemini: LOGO_GEMINI, perplexity: LOGO_PERPLEXITY };

// Every favicon path answers with the PNG; /favicon.svg stays for cached links.
const ICONS = {
  '/favicon.png': FAVICON_PNG,
  '/favicon.ico': FAVICON_PNG,
  '/apple-touch-icon.png': TOUCH_ICON_PNG,
};

// We practice what we preach: every crawler is welcome, AI ones by name.
const ROBOTS = `# Agent Commerce Check by GeoSuite: every crawler, AI included, is welcome.
User-agent: *
Allow: /

User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: meta-externalagent
User-agent: CCBot
Allow: /
`;

// llmstxt.org format.
const LLMS = `# Agent Commerce Check

> Free check of an online shop for AI shopping agents: can an agent find the shop, read its products and buy from it? It reads one product page (schema.org Product and Offer: name, image, price, currency, availability, GTIN/MPN/SKU, brand, shipping, returns), the Universal Commerce Protocol profile (/.well-known/ucp) and the Agentic Commerce Protocol discovery file (/.well-known/acp.json), and gives a score out of 100. An independent GeoSuite tool, not affiliated with Google, OpenAI, Stripe or Shopify.

## Tool

- [Agent Commerce Check (English)](${BASE}/en): enter a shop, see what an AI shopping agent can read and what is missing.
- [Agent Commerce Check (Italiano)](${BASE}/it): the same page in Italian.
- [Check API](${BASE}/api/check?url=example.com): JSON result for one shop.

## Code

- [agent-commerce-check on GitHub](https://github.com/TryGeoSuite/agent-commerce-check): source, MIT license.
- [@geosuite/agent-commerce-check on npm](https://www.npmjs.com/package/@geosuite/agent-commerce-check): the CLI and the library.
- [Universal Commerce Protocol](https://ucp.dev/specification/overview/)
- [Agentic Commerce Protocol](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol)

## About

- [GeoSuite](https://trygeosuite.it): measures and improves how AI assistants describe and recommend a brand.
- [GeoSuite free tools](https://tools.trygeosuite.it/en): the AI Readiness Check runs this check too, as its online shop block.
`;

// '/it' -> 'it', '/en' -> 'en', '/' -> first Accept-Language tag (it -> 'it', else 'en').
function pickLang(request, path) {
  if (path === '/it') return 'it';
  if (path === '/en') return 'en';
  const first = (request.headers.get('accept-language') || '').split(',')[0].trim().toLowerCase();
  return first.startsWith('it') ? 'it' : 'en';
}

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': '*',
  // Short: someone who just fixed a product page wants to see it at once.
  'cache-control': 'public, max-age=60',
};

function text(body, type) {
  return new Response(body, { headers: { 'content-type': type, 'cache-control': ASSET_CACHE } });
}

// Server-side usage counts via Analytics Engine: the checked host and the
// score, never anything about the visitor. Safe without the binding.
function track(env, host, result) {
  if (!env || !env.AE) return;
  try {
    const state = result.error ? 'error' : result.shop ? 'shop' : 'not_shop';
    const points = result.points || {};
    env.AE.writeDataPoint({
      indexes: [host.slice(0, 32)],
      blobs: [host, state, result.ucp && result.ucp.valid ? 'ucp' : '', result.acp && result.acp.valid ? 'acp' : ''],
      doubles: [points.total || 0, points.product || 0, points.extras || 0, points.protocol || 0],
    });
  } catch {
    // Never let analytics break a check.
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/check') {
      const target = url.searchParams.get('url');
      if (!target) {
        return new Response(JSON.stringify({ error: 'missing_url', message: 'Missing ?url= parameter.' }), { status: 400, headers: JSON_HEADERS });
      }
      const host = targetHost(target);
      if (!host) {
        return new Response(JSON.stringify({ error: 'invalid_url', message: 'Enter a public website address, like example.com.' }), { status: 400, headers: JSON_HEADERS });
      }
      const result = { host, ...(await probeCommerce('https://' + host, fetch, { userAgent: UA })) };
      track(env, host, result);
      return new Response(JSON.stringify(result), { headers: JSON_HEADERS });
    }

    // --- Static assets ---
    if (path === '/og.png') return new Response(OG_PNG, { headers: { 'content-type': 'image/png', 'cache-control': ASSET_CACHE } });
    if (Object.hasOwn(ICONS, path)) return new Response(ICONS[path], { headers: { 'content-type': 'image/png', 'cache-control': ASSET_CACHE } });
    const logo = path.match(/^\/logos\/(chatgpt|gemini|perplexity)\.svg$/);
    if (logo) return text(ENGINE_LOGOS[logo[1]], 'image/svg+xml; charset=utf-8');
    if (path === '/robots.txt') return text(ROBOTS, 'text/plain; charset=utf-8');
    if (path === '/llms.txt') return text(LLMS, 'text/plain; charset=utf-8');

    if (path === '/' || path === '/en' || path === '/it') {
      const lang = pickLang(request, path);
      // '/' is content-negotiated, so it must not be cached language-agnostically.
      const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' };
      if (path === '/') headers.vary = 'Accept-Language';
      return new Response(renderPage(lang, (url.searchParams.get('url') || '').slice(0, 300)), { headers });
    }

    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
