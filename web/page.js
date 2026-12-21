// The single-page UI served at `/`, `/en` and `/it`. Bilingual (en/it): the
// worker picks a locale and calls renderPage(lang, initialUrl); the copy lives
// in the S dictionary below. Standard and field names (UCP, ACP, agents.md,
// schema.org, GTIN) stay as they are in both languages.
//
// It wears GeoSuite's design (theme.js, copied from the hub at
// tools.trygeosuite.it), so the tool and the hub read as one site. The same
// check runs inside the hub's AI Readiness Check (/check), as its "Online
// shop" block.
//
// The browser calls /api/check (src/check.js, run by the worker) and renders
// the verdict. A shared ?url= link runs it again on load.

import { FONTS, BASE_CSS, ENGINES, SIGNUP, ctaActions, analytics, withSiteUtm } from './theme.js';
import { WEIGHTS } from '../src/check.js';
import { ISSUE_TEXT, WARNING_TEXT, FIELD_TEXT } from '../src/messages.js';

const BASE = 'https://agent-commerce-check.geosuite.workers.dev';
const HUB = 'https://tools.trygeosuite.it';
const GH = 'https://github.com/TryGeoSuite/agent-commerce-check';
const NPM = 'https://www.npmjs.com/package/@geosuite/agent-commerce-check';
const UCP_SPEC = 'https://ucp.dev/specification/overview/';
const ACP_SPEC = 'https://github.com/agentic-commerce-protocol/agentic-commerce-protocol';
const MERCHANT_DOC = 'https://developers.google.com/search/docs/appearance/structured-data/merchant-listing';
// The tool id in the usage statistics (theme.js analytics).
const TOOL = 'agent_commerce_check';
const CAMPAIGN = 'agent-commerce-check';
const SIGNUP_HREF = SIGNUP + '?utm_source=geosuite-open&utm_medium=tool&utm_campaign=' + CAMPAIGN;
const CMDS = ['npx @geosuite/agent-commerce-check yourshop.com', 'npx @geosuite/agent-commerce-check yourshop.com --json'];

const ICONS = {
  ok: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M6 10.5l2.6 2.6L14 7.7" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  partial: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M6 10h8" fill="none" stroke-width="2" stroke-linecap="round"/></svg>',
  missing: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M7 7l6 6M13 7l-6 6" fill="none" stroke-width="2" stroke-linecap="round"/></svg>',
  info: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M10 9v5M10 6.2v.1" fill="none" stroke-width="2" stroke-linecap="round"/></svg>',
};

// What an agent reads first on a Shopify store, trimmed: the sample next to the form.
const SAMPLE = `GET /.well-known/ucp
{
  "ucp": {
    "version": "2026-08-25",
    "services": {
      "dev.ucp.shopping": [{
        "version": "2026-08-25",
        "transport": "mcp",
        "endpoint": "https://yourshop.com/api/ucp/mcp"
      }]
    },
    "capabilities": { "dev.ucp.shopping.checkout": [ ... ] },
    "payment_handlers": { ... }
  }
}`;

const S = {
  en: {
    title: 'Agent Commerce Check: can AI shopping agents buy from your shop?',
    desc: 'Free check of an online shop for AI shopping agents: product data (price, availability, GTIN, shipping, returns), the Universal Commerce Protocol profile (/.well-known/ucp) and the Agentic Commerce Protocol file (/.well-known/acp.json). Score out of 100, no sign-up.',
    tools: 'Free tools',
    eyebrow: 'A free GeoSuite tool',
    h1: 'Is your online shop ready for AI shopping agents?',
    lead: 'AI agents now search, compare and buy for people. They read your product data and look for the files that tell them how to check out. Enter your shop: we read it the way an agent does and give you a score out of 100.',
    label: 'Your online shop',
    placeholder: 'yourshop.com',
    run: 'Check',
    facts: ['Free', 'No sign-up', 'Open source (MIT)'],
    note: `We follow <a href="${MERCHANT_DOC}" target="_blank" rel="noopener">Google’s product data</a>, the <a href="${UCP_SPEC}" target="_blank" rel="noopener">Universal Commerce Protocol</a> and the <a href="${ACP_SPEC}" target="_blank" rel="noopener">Agentic Commerce Protocol</a>. An independent GeoSuite tool, not affiliated with Google, OpenAI, Stripe or Shopify.`,
    sampleLabel: 'What an agent reads first',
    sampleMeta: 'a Shopify store',
    howTitle: 'How the score works',
    howRows: [
      [`${WEIGHTS.product.name + WEIGHTS.product.image + WEIGHTS.product.price + WEIGHTS.product.currency} points`, 'Product data Google requires: name, image, price and currency, on one product page.'],
      [`${Object.values(WEIGHTS.extras).reduce((a, b) => a + b, 0)} points`, 'What agents use to choose: availability, GTIN, MPN or SKU, shipping and returns.'],
      [`${WEIGHTS.protocol} points`, 'A valid UCP profile or ACP file, the way an agent learns to check out. A published but broken one is worth a third.'],
    ],
    cliTitle: 'Run it from your terminal',
    cliText: 'The same check as a zero-dependency CLI on npm, to run after a deploy or in CI.',
    star: 'Star on GitHub',
    copyLabel: 'Copy the command',
    ctaTitle: 'Agents can buy from you. Do AI assistants recommend you?',
    ctaText: 'Before an agent buys, someone asks an AI what to buy. GeoSuite asks ChatGPT, Gemini and Perplexity the questions your customers really ask, product by product, and tells you who they recommend instead of you and what to fix first. In a demo we go through it together, on your shop.',
    ctaButton: 'Book a demo',
    ctaAlt: 'or sign up and run your audit',
    ctaAltNote: 'A new account includes the credits for one full audit.',
    footer: `Open source (MIT) by <a href="https://github.com/matte97p">Matteo Perino</a>, a <a href="https://trygeosuite.it">GeoSuite</a> tool. Code on <a href="${GH}">GitHub</a>, package on <a href="${NPM}">npm</a>. We read only public pages and files of the shop you enter. Anonymous usage statistics with PostHog (EU), without cookies: of what you type, they include only the site’s hostname.`,
    js: {
      running: 'Checking…',
      reading: 'Reading {url}…',
      readyTitle: '{score}/100: agents can find, compare and buy',
      halfTitle: '{score}/100: agents read your products, but cannot buy on their own',
      lowTitle: '{score}/100: agents struggle to read your shop',
      readySub: 'Your product data is complete enough and an agent protocol tells agents how to check out.',
      halfSub: 'Agents can compare your products. What is missing is below, most points first.',
      lowSub: 'An agent cannot tell price, currency or what the product is. Start from the product data below.',
      notShopTitle: '{host} does not look like an online shop',
      notShopSub: 'We found no product page and no agent protocol file. If it is a shop, its product pages may be missing from the sitemap and the home page links.',
      errorTitle: 'We could not reach {host}',
      errorSub: { timeout: 'The site did not answer in time. Check the address and try again.', fetch: 'The site did not answer. Check the address and try again.', unreachable: 'The site did not answer. Check the address and try again.' },
      invalidUrl: 'Enter a public website address, like yourshop.com.',
      networkError: 'Network error, try again.',
      productTitle: 'Product data',
      productPage: 'Product page we read',
      noProductPage: 'We found no product page in the sitemap or on the home page, so there is no product data to read.',
      noProductData: 'The product page has no schema.org Product data: agents see a page, not a product.',
      protocolTitle: 'Agent protocols',
      ucp: 'Universal Commerce Protocol (/.well-known/ucp)',
      acp: 'Agentic Commerce Protocol (/.well-known/acp.json)',
      agentsMd: 'Instructions for agents (/agents.md)',
      valid: 'valid',
      invalid: 'published, but an agent would set it aside:',
      absent: 'not published',
      ucpAbsentNote: 'Shopify publishes it for every store; on other platforms it takes a plugin or your developer.',
      acpAbsentNote: 'Not a gap if your payment platform hosts ACP for you: then the file is on its domain.',
      agentsMdNote: 'Not scored.',
      mcp: 'MCP endpoint for agents: {url}',
      pts: '{n} of {max} points',
      share: 'Copy link',
      linkCopied: 'Link copied',
      copy: 'Copy',
      copied: 'Copied',
    },
  },
  it: {
    title: 'Agent Commerce Check: gli agenti AI possono comprare dal tuo negozio?',
    desc: 'Controllo gratuito di un negozio online per gli agenti AI che comprano: dati dei prodotti (prezzo, disponibilità, GTIN, spedizione, resi), profilo del Universal Commerce Protocol (/.well-known/ucp) e file dell’Agentic Commerce Protocol (/.well-known/acp.json). Voto su 100, senza registrazione.',
    tools: 'Strumenti gratuiti',
    eyebrow: 'Uno strumento gratuito di GeoSuite',
    h1: 'Il tuo negozio online è pronto per gli agenti AI che comprano?',
    lead: 'Gli agenti AI ormai cercano, confrontano e comprano per conto delle persone. Leggono i dati dei tuoi prodotti e cercano i file che spiegano come completare l’acquisto. Inserisci il tuo negozio: lo leggiamo come un agente e ti diamo un voto su 100.',
    label: 'Il tuo negozio online',
    placeholder: 'tuonegozio.it',
    run: 'Controlla',
    facts: ['Gratis', 'Senza registrazione', 'Open source (MIT)'],
    note: `Seguiamo i <a href="${MERCHANT_DOC}" target="_blank" rel="noopener">dati prodotto di Google</a>, il <a href="${UCP_SPEC}" target="_blank" rel="noopener">Universal Commerce Protocol</a> e l’<a href="${ACP_SPEC}" target="_blank" rel="noopener">Agentic Commerce Protocol</a>. Uno strumento indipendente di GeoSuite, non affiliato a Google, OpenAI, Stripe o Shopify.`,
    sampleLabel: 'Quello che un agente legge per primo',
    sampleMeta: 'un negozio Shopify',
    howTitle: 'Come si calcola il voto',
    howRows: [
      [`${WEIGHTS.product.name + WEIGHTS.product.image + WEIGHTS.product.price + WEIGHTS.product.currency} punti`, 'I dati prodotto che Google chiede: nome, immagine, prezzo e valuta, su una scheda prodotto.'],
      [`${Object.values(WEIGHTS.extras).reduce((a, b) => a + b, 0)} punti`, 'Quello che gli agenti usano per scegliere: disponibilità, GTIN, MPN o SKU, spedizione e resi.'],
      [`${WEIGHTS.protocol} punti`, 'Un profilo UCP o un file ACP validi, da cui l’agente impara come comprare. Uno pubblicato ma rotto vale un terzo.'],
    ],
    cliTitle: 'Usalo dal terminale',
    cliText: 'Lo stesso controllo come CLI senza dipendenze su npm, da lanciare dopo un rilascio o nella CI.',
    star: 'Stella su GitHub',
    copyLabel: 'Copia il comando',
    ctaTitle: 'Gli agenti possono comprare da te. Le AI ti consigliano?',
    ctaText: 'Prima che un agente compri, qualcuno chiede a un’AI cosa comprare. GeoSuite fa a ChatGPT, Gemini e Perplexity le domande che i tuoi clienti fanno davvero, prodotto per prodotto, e ti dice chi consigliano al posto tuo e cosa correggere per primo. In una demo lo guardiamo insieme, sul tuo negozio.',
    ctaButton: 'Prenota una demo',
    ctaAlt: 'oppure registrati e lancia il tuo audit',
    ctaAltNote: 'Un account nuovo ha i crediti per un audit completo.',
    footer: `Open source (MIT) di <a href="https://github.com/matte97p">Matteo Perino</a>, uno strumento di <a href="https://trygeosuite.it">GeoSuite</a>. Codice su <a href="${GH}">GitHub</a>, pacchetto su <a href="${NPM}">npm</a>. Leggiamo solo pagine e file pubblici del negozio che inserisci. Statistiche d’uso anonime con PostHog (UE), senza cookie: di quello che scrivi includono solo il nome del sito.`,
    js: {
      running: 'Controllo…',
      reading: 'Leggo {url}…',
      readyTitle: '{score}/100: gli agenti trovano, confrontano e comprano',
      halfTitle: '{score}/100: gli agenti leggono i tuoi prodotti, ma non comprano da soli',
      lowTitle: '{score}/100: gli agenti fanno fatica a leggere il tuo negozio',
      readySub: 'I dati dei prodotti sono abbastanza completi e un protocollo per agenti spiega come comprare.',
      halfSub: 'Gli agenti possono confrontare i tuoi prodotti. Quello che manca è qui sotto, prima quello che vale di più.',
      lowSub: 'Un agente non capisce prezzo, valuta o che prodotto è. Parti dai dati prodotto qui sotto.',
      notShopTitle: '{host} non sembra un negozio online',
      notShopSub: 'Non abbiamo trovato schede prodotto né file di protocolli per agenti. Se è un negozio, forse le schede prodotto mancano dalla sitemap e dai link della home.',
      errorTitle: 'Non riusciamo a raggiungere {host}',
      errorSub: { timeout: 'Il sito non ha risposto in tempo. Controlla l’indirizzo e riprova.', fetch: 'Il sito non risponde. Controlla l’indirizzo e riprova.', unreachable: 'Il sito non risponde. Controlla l’indirizzo e riprova.' },
      invalidUrl: 'Inserisci l’indirizzo di un sito pubblico, come tuonegozio.it.',
      networkError: 'Errore di rete, riprova.',
      productTitle: 'Dati del prodotto',
      productPage: 'Scheda prodotto letta',
      noProductPage: 'Non abbiamo trovato schede prodotto nella sitemap né nella home, quindi non ci sono dati prodotto da leggere.',
      noProductData: 'La scheda prodotto non ha dati schema.org Product: gli agenti vedono una pagina, non un prodotto.',
      protocolTitle: 'Protocolli per agenti',
      ucp: 'Universal Commerce Protocol (/.well-known/ucp)',
      acp: 'Agentic Commerce Protocol (/.well-known/acp.json)',
      agentsMd: 'Istruzioni per gli agenti (/agents.md)',
      valid: 'valido',
      invalid: 'pubblicato, ma un agente lo scarterebbe:',
      absent: 'non pubblicato',
      ucpAbsentNote: 'Shopify lo pubblica per ogni negozio; sulle altre piattaforme serve un plugin o il tuo sviluppatore.',
      acpAbsentNote: 'Non è una mancanza se ACP te lo ospita la piattaforma di pagamento: allora il file sta sul suo dominio.',
      agentsMdNote: 'Fuori dal voto.',
      mcp: 'Indirizzo MCP per gli agenti: {url}',
      pts: '{n} punti su {max}',
      share: 'Copia il link',
      linkCopied: 'Link copiato',
      copy: 'Copia',
      copied: 'Copiato',
    },
  },
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// JSON inside a <script>: no "</script>" can close it early.
const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

function jsonLd(t, lang) {
  return js({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Agent Commerce Check',
    alternateName: '@geosuite/agent-commerce-check',
    url: `${BASE}/${lang}`,
    description: t.desc,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web, Node.js 20+',
    inLanguage: lang,
    isAccessibleForFree: true,
    license: 'https://opensource.org/licenses/MIT',
    codeRepository: GH,
    downloadUrl: NPM,
    softwareVersion: '0.1.0',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    author: { '@type': 'Person', name: 'Matteo Perino', url: 'https://matteoperino.dev' },
    publisher: { '@type': 'Organization', name: 'GeoSuite', url: 'https://trygeosuite.it' },
  });
}

// lang: 'en' | 'it'. initialUrl: the ?url= of a shared link, or ''.
export function renderPage(lang, initialUrl = '') {
  const t = S[lang] || S.en;
  const facts = t.facts.map((x) => `<li>${ICONS.ok}${x}</li>`).join('');
  const how = t.howRows.map(([pts, text]) => `<dt>${pts}</dt><dd>${text}</dd>`).join('');
  const client = {
    lang,
    icons: ICONS,
    t: t.js,
    issues: ISSUE_TEXT[lang] || ISSUE_TEXT.en,
    warnings: WARNING_TEXT[lang] || WARNING_TEXT.en,
    fields: FIELD_TEXT[lang] || FIELD_TEXT.en,
    weights: WEIGHTS,
    run: t.run,
  };

  return withSiteUtm(`<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${BASE}/${lang}">
<link rel="alternate" hreflang="en" href="${BASE}/en">
<link rel="alternate" hreflang="it" href="${BASE}/it">
<link rel="alternate" hreflang="x-default" href="${BASE}/">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GeoSuite Open">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${BASE}/${lang}">
<meta property="og:image" content="${BASE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'it' ? 'it_IT' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.title)}">
<meta name="twitter:description" content="${esc(t.desc)}">
<meta name="twitter:image" content="${BASE}/og.png">
${FONTS}
${analytics(TOOL)}
<script type="application/ld+json">${jsonLd(t, lang)}</script>
<style>
${BASE_CSS}
  code { font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:.875em; }
  .note { color:var(--ink-3); font-size:.875rem; margin:12px 0 0; max-width:60ch; }
  .hero > * { min-width:0; }
  .sample { padding:20px; margin:0; }
  .sample figcaption { display:flex; gap:8px; align-items:baseline; flex-wrap:wrap; margin:0 0 12px; }
  pre.code { margin:0; padding:14px 16px; border-radius:8px; background:var(--sunk); border:1px solid var(--line); color:var(--ink); overflow:auto; max-height:460px; font:.8125rem/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space:pre; }

  #out { margin-top:32px; }
  #out:empty { display:none; }
  .result { padding:24px; display:grid; gap:20px; }
  .verdict { display:flex; gap:12px; align-items:flex-start; padding:16px; border-radius:8px; }
  .verdict svg { flex:none; width:24px; height:24px; margin-top:2px; }
  .verdict svg path { stroke:#fff; }
  .verdict strong { display:block; font-size:1.25rem; line-height:1.3; letter-spacing:-.01em; overflow-wrap:anywhere; }
  .verdict .sub { display:block; color:var(--ink-2); font-size:.9375rem; margin-top:4px; }
  .verdict.ok { background:var(--ok-soft); } .verdict.ok svg circle { fill:var(--ok); }
  .verdict.warn { background:var(--warn-soft); } .verdict.warn svg circle { fill:var(--warn); }
  .verdict.bad { background:var(--bad-soft, var(--warn-soft)); } .verdict.bad svg circle { fill:var(--bad, var(--warn)); }
  .verdict.info { background:var(--sunk); } .verdict.info svg circle { fill:var(--ink-3); }
  .part h2 { font-size:1.0625rem; margin:0 0 4px; letter-spacing:-.01em; display:flex; gap:8px; align-items:baseline; flex-wrap:wrap; }
  .part h2 small { color:var(--ink-3); font-weight:500; font-size:.875rem; }
  .part .meta { color:var(--ink-3); font-size:.875rem; margin:0 0 10px; overflow-wrap:anywhere; }
  ul.rows { list-style:none; margin:0; padding:0; border:1px solid var(--line); border-radius:8px; overflow:hidden; }
  ul.rows li { display:flex; gap:10px; align-items:flex-start; padding:10px 14px; border-top:1px solid var(--line); font-size:.9375rem; }
  ul.rows li:first-child { border-top:0; }
  ul.rows svg { flex:none; width:18px; height:18px; margin-top:2px; }
  ul.rows svg path { stroke:#fff; }
  ul.rows .ok svg circle { fill:var(--ok); } ul.rows .missing svg circle { fill:var(--warn); } ul.rows .info svg circle { fill:var(--ink-3); }
  ul.rows li > div { flex:1; min-width:0; overflow-wrap:anywhere; }
  ul.rows .what { display:block; color:var(--ink-3); font-size:.875rem; }
  ul.rows .pts { margin-left:auto; color:var(--ink-3); font-size:.8125rem; white-space:nowrap; font-variant-numeric:tabular-nums; }
  ul.rows ul { margin:6px 0 0; padding-left:18px; color:var(--ink-2); font-size:.875rem; }
  ul.rows code { color:var(--ink-3); font-size:.8125rem; }
  .result-actions { display:flex; gap:8px; flex-wrap:wrap; }
  .loading { padding:18px 20px; display:flex; align-items:center; gap:12px; color:var(--ink-2); overflow-wrap:anywhere; }
  .spinner { width:18px; height:18px; flex:none; border-radius:50%; border:2px solid var(--line-2); border-top-color:var(--accent); animation:spin .8s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }

  .how, .cli { margin-top:16px; padding:24px 28px; }
  .how h2, .cli h2 { font-size:1.25rem; line-height:1.25; letter-spacing:-.015em; margin:0 0 12px; }
  .how dl { display:grid; grid-template-columns:max-content 1fr; gap:8px 16px; margin:0; }
  .how dt { font-weight:600; font-variant-numeric:tabular-nums; } .how dd { margin:0; color:var(--ink-2); }
  .cli p { color:var(--ink-2); margin:0 0 20px; max-width:66ch; }
  .cmd { display:flex; align-items:center; gap:8px; padding:4px 4px 4px 12px; background:var(--surface-2); border:1px solid var(--line); border-radius:8px; margin:0 0 10px; }
  .cmd code { flex:1; min-width:0; overflow-x:auto; white-space:nowrap; color:var(--ink-2); font-size:.8125rem; padding:6px 0; }
  .cmd button { flex:none; min-height:36px; padding:4px 12px; font-size:.8125rem; }
  .links { display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; }
  .links a { text-decoration:none; display:inline-flex; align-items:center; gap:6px; }
  .links svg { width:16px; height:16px; }
  .cta { margin-top:16px; }
  @media (max-width:899px) { .hero:has(~ #out:not(:empty)) .sample { display:none; } }
  @media (max-width:640px) {
    .result, .sample { padding:16px; }
    .how, .cli { padding:20px; }
    .how dl { grid-template-columns:1fr; }
    ul.rows li { padding:10px 12px; }
  }
  @media (prefers-reduced-motion: reduce) { .spinner { animation:none; } }
</style>
</head>
<body>
<div class="wrap">
  <header class="bar">
    <a class="brand" href="https://trygeosuite.it">GeoSuite</a>
    <nav aria-label="Site">
      <a href="${HUB}/${lang}">${t.tools}</a>
      <a href="/en"${lang === 'en' ? ' aria-current="page"' : ''} hreflang="en">EN</a>
      <a href="/it"${lang === 'it' ? ' aria-current="page"' : ''} hreflang="it">IT</a>
    </nav>
  </header>

  <main>
    <div class="hero">
      <div>
        <p class="eyebrow">${t.eyebrow}</p>
        <h1>${t.h1}</h1>
        <p class="lead">${t.lead}</p>
        <form class="urlform" id="f" novalidate>
          <label for="u">${t.label}</label>
          <input id="u" name="url" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="${t.placeholder}" value="${esc(initialUrl)}">
          <button class="primary" id="go" type="submit">${t.run}</button>
        </form>
        <ul class="facts">${facts}</ul>
        <p class="err" id="err" role="alert"></p>
        <p class="note">${t.note}</p>
      </div>
      <figure class="panel sample">
        <figcaption><span class="label">${t.sampleLabel}</span><span class="ex-meta">${t.sampleMeta}</span></figcaption>
        <pre class="code">${esc(SAMPLE)}</pre>
      </figure>
    </div>

    <div id="out" aria-live="polite"></div>

    <section class="panel how" aria-labelledby="how-head">
      <h2 id="how-head">${t.howTitle}</h2>
      <dl>${how}</dl>
    </section>

    <section class="panel cli" aria-labelledby="cli-head">
      <h2 id="cli-head">${t.cliTitle}</h2>
      <p>${t.cliText}</p>
      ${CMDS.map((c) => `<div class="cmd"><code>${esc(c)}</code></div>`).join('\n      ')}
      <div class="links">
        <a class="ghost" href="${GH}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>${t.star}</a>
        <a class="ghost" href="${NPM}" target="_blank" rel="noopener">npm</a>
      </div>
    </section>

    <section class="panel cta">
      <div>
        <h2>${t.ctaTitle}</h2>
        <p>${t.ctaText}</p>
        ${ENGINES}
      </div>
      ${ctaActions(t, SIGNUP_HREF)}
    </section>
  </main>

  <footer>${t.footer}</footer>
</div>

<script>var CFG = ${js(client)};</script>
<script>
(function () {
  var T = CFG.t, ICONS = CFG.icons, W = CFG.weights;
  var $ = function (id) { return document.getElementById(id); };
  var out = $('out'), input = $('u'), btn = $('go'), run = 0, lastHost = '';

  function track(event, props) { try { if (window.gsTrack) window.gsTrack(event, props); } catch (e) {} }
  function hostOf(url) { return window.gsTrack ? window.gsTrack.host(url) : ''; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(kind) { var s = document.createElement('span'); s.innerHTML = ICONS[kind]; return s.firstChild; }
  function fill(s, vars) { return String(s).replace(/\\{(\\w+)\\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); }
  function flash(b, text, back) { b.textContent = text; setTimeout(function () { b.textContent = back; }, 1500); }
  function link(url) { var a = el('a', null, url); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; }

  function verdict(kind, iconKind, title, sub) {
    var v = el('div', 'verdict ' + kind);
    v.appendChild(icon(iconKind));
    var box = el('div');
    box.appendChild(el('strong', null, title));
    if (sub) box.appendChild(el('span', 'sub', sub));
    v.appendChild(box);
    return v;
  }

  // One row: state icon, label, an optional line under it, optional points.
  function row(state, label, what, pts) {
    var li = el('li', state);
    li.appendChild(icon(state === 'ok' ? 'ok' : state === 'missing' ? 'missing' : 'info'));
    var box = el('div');
    box.appendChild(el('span', null, label));
    if (what) { if (typeof what === 'string') box.appendChild(el('span', 'what', what)); else box.appendChild(what); }
    li.appendChild(box);
    if (pts) li.appendChild(el('span', 'pts', pts));
    return li;
  }

  function productPart(r) {
    var part = el('div', 'part');
    var h = el('h2', null, T.productTitle);
    h.appendChild(el('small', null, fill(T.pts, { n: r.points.product + r.points.extras, max: 70 })));
    part.appendChild(h);
    if (!r.productUrl) { part.appendChild(el('p', 'meta', T.noProductPage)); return part; }
    var meta = el('p', 'meta', T.productPage + ': ');
    meta.appendChild(link(r.productUrl));
    part.appendChild(meta);
    if (!r.product.found) { part.appendChild(el('p', 'meta', T.noProductData)); return part; }
    var ul = el('ul', 'rows');
    var order = Object.keys(W.product).concat(Object.keys(W.extras));
    // Missing fields first, the ones worth more points on top.
    order.sort(function (a, b) {
      var pa = W.product[a] || W.extras[a], pb = W.product[b] || W.extras[b];
      if (!!r.product[a] !== !!r.product[b]) return r.product[a] ? 1 : -1;
      return pb - pa;
    });
    order.forEach(function (k) {
      var p = W.product[k] || W.extras[k];
      var text = CFG.fields[k] || [k, ''];
      ul.appendChild(row(r.product[k] ? 'ok' : 'missing', text[0], text[1], (r.product[k] ? p : 0) + '/' + p));
    });
    part.appendChild(ul);
    return part;
  }

  function protocolRow(label, block, absentNote, extra) {
    if (block.valid) {
      var what = el('div');
      if (extra) what.appendChild(el('span', 'what', extra));
      if (block.warnings && block.warnings.length) {
        var w = el('ul');
        block.warnings.forEach(function (code) { var li = el('li', null, (CFG.warnings[code] || code) + ' '); li.appendChild(el('code', null, code)); w.appendChild(li); });
        what.appendChild(w);
      }
      return row('ok', label + ': ' + T.valid, what);
    }
    if (block.present) {
      var box = el('div');
      box.appendChild(el('span', 'what', T.invalid));
      var ul = el('ul');
      (block.issues || []).forEach(function (code) { var li = el('li', null, (CFG.issues[code] || code) + ' '); li.appendChild(el('code', null, code)); ul.appendChild(li); });
      box.appendChild(ul);
      return row('missing', label, box);
    }
    return row('info', label + ': ' + T.absent, absentNote);
  }

  function protocolPart(r) {
    var part = el('div', 'part');
    var h = el('h2', null, T.protocolTitle);
    h.appendChild(el('small', null, fill(T.pts, { n: r.points.protocol, max: W.protocol })));
    part.appendChild(h);
    var ul = el('ul', 'rows');
    ul.appendChild(protocolRow(T.ucp, r.ucp, T.ucpAbsentNote, r.ucp.mcp ? fill(T.mcp, { url: r.ucp.mcp }) : ''));
    ul.appendChild(protocolRow(T.acp, r.acp, T.acpAbsentNote, ''));
    ul.appendChild(row(r.agentsMd.present ? 'ok' : 'info', T.agentsMd + ': ' + (r.agentsMd.present ? T.valid : T.absent), T.agentsMdNote));
    part.appendChild(ul);
    return part;
  }

  function render(r) {
    var panel = el('div', 'panel result');
    var vars = { host: r.host, score: r.points ? r.points.total : 0 };
    if (r.error) panel.appendChild(verdict('info', 'info', fill(T.errorTitle, vars), T.errorSub[r.error] || T.errorSub.fetch));
    else if (!r.shop) panel.appendChild(verdict('info', 'info', fill(T.notShopTitle, vars), T.notShopSub));
    else if (r.points.total >= 80) panel.appendChild(verdict('ok', 'ok', fill(T.readyTitle, vars), T.readySub));
    else if (r.points.total >= 45) panel.appendChild(verdict('warn', 'partial', fill(T.halfTitle, vars), T.halfSub));
    else panel.appendChild(verdict('bad', 'missing', fill(T.lowTitle, vars), T.lowSub));
    if (!r.error && r.shop) { panel.appendChild(productPart(r)); panel.appendChild(protocolPart(r)); }

    if (navigator.clipboard && !r.error) {
      var actions = el('div', 'result-actions');
      var share = el('button', 'ghost', T.share); share.type = 'button';
      share.addEventListener('click', function () {
        navigator.clipboard.writeText(location.href).then(function () {
          track('tool_result_shared', { mode: 'check', input_host: lastHost, method: 'copy_link' });
          flash(share, T.linkCopied, T.share);
        }).catch(function () {});
      });
      actions.appendChild(share);
      panel.appendChild(actions);
    }
    out.textContent = '';
    out.appendChild(panel);
  }

  function check(value, source) {
    value = value.trim();
    $('err').textContent = '';
    if (!value) { $('err').textContent = T.invalidUrl; return; }
    var me = ++run, t0 = Date.now(), inputHost = hostOf(value);
    lastHost = inputHost;
    track('tool_run_started', { mode: 'check', input_host: inputHost, source: source });
    btn.disabled = true; btn.textContent = T.running;
    out.innerHTML = '<div class="panel loading"><span class="spinner" aria-hidden="true"></span><span></span></div>';
    out.querySelector('.loading span:last-child').textContent = fill(T.reading, { url: value });
    fetch('/api/check?url=' + encodeURIComponent(value))
      .then(function (res) { return res.json(); })
      .then(function (r) {
        if (r.error) track('tool_run_failed', { mode: 'check', input_host: inputHost, error: r.error, duration_ms: Date.now() - t0 });
        else track('tool_run_completed', { mode: 'check', input_host: inputHost, duration_ms: Date.now() - t0, shop: !!r.shop, score: r.points.total, ucp: !!r.ucp.valid, acp: !!r.acp.valid });
        if (me !== run) return;
        if (r.error === 'invalid_url') { out.textContent = ''; $('err').textContent = T.invalidUrl; return; }
        render(r);
      })
      .catch(function () {
        track('tool_run_failed', { mode: 'check', input_host: inputHost, error: 'network', duration_ms: Date.now() - t0 });
        if (me === run) { out.textContent = ''; $('err').textContent = T.networkError; }
      })
      .then(function () { if (me === run) { btn.disabled = false; btn.textContent = CFG.run; } });
  }

  $('f').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (v) history.replaceState(null, '', '?url=' + encodeURIComponent(v));
    check(v, 'form');
  });

  if (navigator.clipboard) {
    document.querySelectorAll('.cmd').forEach(function (box) {
      var cmd = box.querySelector('code').textContent.trim();
      var b = el('button', 'ghost', T.copy); b.type = 'button'; b.setAttribute('aria-label', ${js(t.copyLabel)});
      b.addEventListener('click', function () { navigator.clipboard.writeText(cmd).then(function () { track('tool_result_copied', { content: 'cli_command' }); flash(b, T.copied, T.copy); }).catch(function () {}); });
      box.appendChild(b);
    });
  }

  if (input.value) check(input.value, 'shared_link');
})();
</script>
</body>
</html>`, CAMPAIGN);
}
