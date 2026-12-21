# Contributing

Thanks for your interest in improving `@geosuite/agent-commerce-check`.

## Ground rules

- Zero runtime dependencies. We rely on Node 20+ built-ins (`fetch`,
  `node:fs/promises`, `node:test`). Please don't add deps without an issue
  discussing the trade-off first.
- Tests run with `npm test` (`node --test test/*.test.js`): no test
  framework, no transpiler.
- Code style is plain modern ES modules. No TypeScript in the runtime path.
- Rules follow Google's merchant listing structured data, the Universal
  Commerce Protocol (https://ucp.dev) and the Agentic Commerce Protocol
  (https://github.com/agentic-commerce-protocol/agentic-commerce-protocol).
- `src/check.js` is copied into TryGeoSuite/geo-toolkit (`commerce.js`, the
  AI Readiness Check) and ported to GeoSuite's audit. A change to a rule, an
  issue code or a weight lands in all three in the same round, so they never
  disagree about the same shop. `test/fixtures/golden.json` is the contract:
  the other two run a byte copy of it, so a rule change comes with a new case
  there and the fixture copied to both.

## Local development

```bash
git clone https://github.com/TryGeoSuite/agent-commerce-check
cd agent-commerce-check
npm test
node bin/cli.js yourshop.com
```

The web page: `cd web && npx wrangler dev`, then open http://localhost:8787.

## Submitting changes

1. Open an issue describing the bug or feature first when the change is
   non-trivial.
2. Add or update a test in `test/` for any behavior change.
3. Keep PRs focused: one logical change per PR.
4. Update `CHANGELOG.md` under an `## Unreleased` section.

## Reporting bugs

When filing a bug, please include:

- Node version (`node --version`)
- The shop's address, or the product page HTML (a minimal anonymized copy is fine)
- The exact CLI invocation
- Expected vs actual output, with the part of the spec that backs it

## License

By contributing you agree that your contributions are licensed under the MIT
License of this repository.
