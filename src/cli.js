// The CLI: agent-commerce-check <site> [--json], from a terminal or a CI job.
// Exit code 0 when the check ran, 1 on a bad argument or an unreachable site.
// bin/cli.js runs it; the tests call main() with a fake fetch.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { probeCommerce, WEIGHTS } from './check.js';
import { targetHost } from './input.js';
import { ISSUE_TEXT, WARNING_TEXT, FIELD_TEXT } from './messages.js';

const pkg = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'));
const HELP = `agent-commerce-check ${pkg.version}

Can AI shopping agents find an online shop, read its products and buy from it?

Usage:
  agent-commerce-check <site> [--json]

  <site>   the shop, like yourshop.com
  --json   print the whole result as JSON

Reads one product page (schema.org Product and Offer), /.well-known/ucp,
/.well-known/acp.json and /agents.md. Score out of 100.`;

export async function main(argv, { fetchImpl = fetch, log = console.log, error = console.error } = {}) {
  const args = argv.filter((a) => !a.startsWith('--'));
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  if (flags.has('--help') || argv.includes('-h') || !args.length) {
    log(HELP);
    return args.length || flags.has('--help') || argv.includes('-h') ? 0 : 1;
  }
  if (flags.has('--version') || argv.includes('-v')) {
    log(pkg.version);
    return 0;
  }
  const host = targetHost(args[0]);
  if (!host) {
    error('Enter a public website address, like yourshop.com.');
    return 1;
  }
  const r = await probeCommerce('https://' + host, fetchImpl);
  if (flags.has('--json')) {
    log(JSON.stringify(r, null, 2));
    return r.error ? 1 : 0;
  }
  if (r.error) {
    error(`Could not reach ${host} (${r.error}).`);
    return 1;
  }
  const mark = (ok) => (ok ? 'ok ' : '-- ');
  const lines = [`${r.origin}: ${r.points.total}/100${r.shop ? '' : ' (no product page and no agent protocol found: not a shop?)'}`, ''];
  lines.push(`Product data ${r.points.product + r.points.extras}/70${r.productUrl ? `  ${r.productUrl}` : '  (no product page found)'}`);
  if (r.productUrl && !r.product.found) lines.push('  the page has no schema.org Product data');
  if (r.product.found) {
    for (const [key, points] of Object.entries({ ...WEIGHTS.product, ...WEIGHTS.extras })) {
      lines.push(`  ${mark(r.product[key])}${FIELD_TEXT.en[key][0]} (${r.product[key] ? points : 0}/${points})`);
    }
  }
  lines.push('', `Agent protocols ${r.points.protocol}/${WEIGHTS.protocol}`);
  for (const [name, block] of [['UCP  /.well-known/ucp', r.ucp], ['ACP  /.well-known/acp.json', r.acp]]) {
    lines.push(`  ${mark(block.valid)}${name}: ${block.valid ? 'valid' : block.present ? 'published, but an agent would set it aside' : 'not published'}`);
    for (const code of block.issues || []) lines.push(`       ${code}: ${ISSUE_TEXT.en[code] || code}`);
    for (const code of block.warnings || []) lines.push(`       warning ${code}: ${WARNING_TEXT.en[code] || code}`);
  }
  if (r.ucp.mcp) lines.push(`       MCP endpoint: ${r.ucp.mcp}`);
  lines.push(`  ${mark(r.agentsMd.present)}/agents.md: ${r.agentsMd.present ? 'published' : 'not published'} (not scored)`);
  log(lines.join('\n'));
  return 0;
}

