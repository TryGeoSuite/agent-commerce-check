// Input parsing shared by bin/cli.js and the web worker: the site a visitor
// types. Not part of the public API.

/**
 * The host to probe, from what a person typed: "https://www.acme.com/x" -> "www.acme.com",
 * "acme.com" -> "acme.com". Null for anything that is not a public name
 * (IP addresses, ports, .local and the like).
 */
export function targetHost(input) {
  const s = String(input || '').trim();
  if (!s) return null;
  let u;
  try {
    u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
  } catch {
    return null;
  }
  const h = u.hostname.toLowerCase().replace(/\.$/, '');
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)) return null;
  if (/^\d+(\.\d+){3}$/.test(h) || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return null;
  return u.port ? null : h;
}
