// What each result means, in plain words, in English and Italian. The CLI
// prints the English line next to the code; the web page and the AI Readiness
// Check (TryGeoSuite/geo-toolkit, check-page.js) show the visitor's language.
// Keep the three in step.

export const ISSUE_TEXT = {
  en: {
    not_an_object: 'the file is not a JSON object',
    missing_ucp: 'the file has no "ucp" object',
    invalid_version: 'the version is not a UCP date version, like 2026-08-25',
    missing_services: 'it declares no service',
    invalid_service: 'a service has no version or an unknown transport',
    missing_service_endpoint: 'a REST or MCP service has no https endpoint',
    missing_payment_handlers: 'payment_handlers is missing (it is required, even empty)',
    redirected: 'the address redirects: agents read /.well-known/ucp only without redirects',
    missing_protocol: 'protocol.name is not "acp" or the version is missing',
    missing_api_base_url: 'api_base_url is not an https address',
    invalid_transports: 'transports is empty or has a value other than rest and mcp',
    missing_capabilities: 'capabilities.services lists no service',
  },
  it: {
    not_an_object: 'il file non è un oggetto JSON',
    missing_ucp: 'il file non ha l’oggetto "ucp"',
    invalid_version: 'la versione non è una data di UCP, come 2026-08-25',
    missing_services: 'non dichiara nessun servizio',
    invalid_service: 'un servizio non ha la versione o ha un trasporto sconosciuto',
    missing_service_endpoint: 'un servizio REST o MCP non ha un indirizzo https',
    missing_payment_handlers: 'manca payment_handlers (è obbligatorio, anche vuoto)',
    redirected: 'l’indirizzo fa un redirect: gli agenti leggono /.well-known/ucp solo senza redirect',
    missing_protocol: 'protocol.name non è "acp" oppure manca la versione',
    missing_api_base_url: 'api_base_url non è un indirizzo https',
    invalid_transports: 'transports è vuoto o ha un valore diverso da rest e mcp',
    missing_capabilities: 'capabilities.services non elenca nessun servizio',
  },
};

export const WARNING_TEXT = {
  en: {
    cache_not_public: 'Cache-Control does not say "public" (or says private, no-store or no-cache): agents read the profile again every time',
    cache_max_age_low: 'Cache-Control has no max-age of at least 60 seconds',
  },
  it: {
    cache_not_public: 'Cache-Control non dice "public" (o dice private, no-store o no-cache): gli agenti rileggono il profilo ogni volta',
    cache_max_age_low: 'Cache-Control non ha un max-age di almeno 60 secondi',
  },
};

// The product fields, in the order of the page, with what they give an agent.
export const FIELD_TEXT = {
  en: {
    name: ['Product name', 'what the agent calls the product'],
    image: ['Image', 'what the agent shows the buyer'],
    price: ['Price', 'the agent compares prices before it picks a shop'],
    currency: ['Currency', 'a price without a currency cannot be compared'],
    availability: ['Availability', 'agents skip what they cannot tell is in stock'],
    identifier: ['GTIN, MPN or SKU', 'how the agent knows it is the same product elsewhere'],
    brand: ['Brand', 'answers "a pair of X" requests'],
    shipping: ['Shipping', 'cost and delivery time, asked before buying'],
    returns: ['Returns', 'the return policy, asked before buying'],
  },
  it: {
    name: ['Nome del prodotto', 'come l’agente chiama il prodotto'],
    image: ['Immagine', 'quello che l’agente mostra a chi compra'],
    price: ['Prezzo', 'l’agente confronta i prezzi prima di scegliere un negozio'],
    currency: ['Valuta', 'un prezzo senza valuta non si confronta'],
    availability: ['Disponibilità', 'gli agenti scartano quello che non sanno se è disponibile'],
    identifier: ['GTIN, MPN o SKU', 'così l’agente riconosce lo stesso prodotto altrove'],
    brand: ['Marca', 'risponde a chi chiede «un paio di X»'],
    shipping: ['Spedizione', 'costi e tempi, chiesti prima di comprare'],
    returns: ['Resi', 'la politica di reso, chiesta prima di comprare'],
  },
};

export function explainIssue(code, lang = 'en') {
  const table = ISSUE_TEXT[lang] || ISSUE_TEXT.en;
  return table[code] || code;
}
