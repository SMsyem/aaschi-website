// Cloudflare Pages advanced mode. Only the write-only aggregate endpoint runs here.
const ORIGIN = 'https://www.aaschi.com';
const PATH = '/_counts';
const routes = new Set(__ROUTE_CODES__);
const maxBytes = Math.max(...Array.from(routes, code => code.length));
const schema = 'CREATE TABLE IF NOT EXISTS daily_views (' +
  'day TEXT NOT NULL, route_id TEXT NOT NULL, views INTEGER NOT NULL, ' +
  'PRIMARY KEY(day, route_id)) WITHOUT ROWID';
const increment = 'INSERT INTO daily_views (day, route_id, views) VALUES (?, ?, 1) ' +
  'ON CONFLICT(day, route_id) DO UPDATE SET views = views + 1';

function reply(status) {
  const headers = {'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
  if (status === 405) headers.Allow = 'POST';
  return new Response(null, {status, headers});
}

// Raw ASCII only. Also cap streamed bodies that arrive without Content-Length.
async function readCode(body) {
  if (!body) return null;
  const reader = body.getReader();
  let code = '';
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) return code;
      if (code.length + value.length > maxBytes) {
        await reader.cancel();
        return null;
      }
      code += String.fromCharCode(...value);
    }
  } finally {
    reader.releaseLock();
  }
}

async function count(db, code) {
  // Dhaka midnight is 18:00 UTC. Reuse the same day if initial setup is needed.
  const day = new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10);
  const write = () => db.prepare(increment).bind(day, code).run();
  try {
    return (await write()).success;
  } catch (error) {
    // Never retry other errors. An acknowledged or uncertain write must not be doubled.
    if (!/no such table:\s*(?:main\.)?daily_views\b/i.test(error?.message)) return false;
    if (!(await db.prepare(schema).run()).success) return false;
    return (await write()).success;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== PATH) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(405);
    const h = request.headers;
    const origin = h.get('Origin'), site = h.get('Sec-Fetch-Site');
    // A no-referrer browser can suppress Origin. Require its same-origin metadata
    // and the site's non-simple request header. Cross-origin preflights stay denied.
    const privateOrigin = (origin === null || origin === 'null') &&
      site === 'same-origin' && h.get('X-Aaschi-Count') === '1';
    if (url.origin !== ORIGIN || (origin !== ORIGIN && !privateOrigin) ||
        (site !== null && site !== 'same-origin') ||
        ['DNT','Sec-GPC'].some(k => h.get(k)?.split(',').some(v => v.trim() === '1'))) {
      return reply(403);
    }
    if (url.href !== ORIGIN + PATH || h.has('Referer') || h.has('Cookie') ||
        h.has('Authorization') || h.has('Proxy-Authorization')) return reply(400);
    if (h.has('Content-Encoding') ||
        !/^text\/plain(?:\s*;\s*charset=utf-8)?$/i.test(h.get('Content-Type') || '')) return reply(415);
    const length = h.get('Content-Length');
    if (length !== null && Number(length) > maxBytes) return reply(413);
    let code;
    try { code = await readCode(request.body); }
    catch { return reply(400); }
    if (!routes.has(code) || (length !== null && length !== String(code.length))) return reply(400);
    if (!env.AASCHI_COUNTS) return reply(503);
    try { return reply(await count(env.AASCHI_COUNTS, code) ? 204 : 503); }
    catch { return reply(503); }
  },
};
