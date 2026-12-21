// @geosuite/agent-commerce-check: can AI shopping agents find an online shop,
// read its products and buy from it? Product data, the Universal Commerce
// Protocol profile and the Agentic Commerce Protocol discovery file.

export {
  UCP_PATH,
  ACP_PATH,
  AGENTS_MD_PATH,
  WEIGHTS,
  ISSUE_CODES,
  WARNING_CODES,
  validateUcpProfile,
  ucpCacheWarnings,
  validateAcpDiscovery,
  jsonLdNodes,
  productFromHtml,
  scoreOf,
  findProductUrl,
  probeCommerce,
} from './check.js';
export { ISSUE_TEXT, WARNING_TEXT, FIELD_TEXT, explainIssue } from './messages.js';
