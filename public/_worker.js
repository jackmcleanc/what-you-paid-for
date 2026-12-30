// Serves the page and keeps one number per item: how many people called it the worst value.
// Nothing about the voter is stored.
const KEYS = new Set(["north","swad","banksy","cannon","study","dance","folk","helena","vw","mice","opera","plane","eat","covid","tram","yacht","prison","tunnel","oracle","HS2","door","bats","dot","mound","stone","ajax","rwanda","bed","thames","scampton","hammer","robin","caz","rails","nimrod","space","public","npfit","gbr","garden","fire",
  // Sheffield page
  "newton","xmas","venue","boss","agency","cllr","amey","loo","over","pay","tree"]);

async function totals(env) {
  const { results } = await env.DB.prepare("SELECT k, n FROM votes WHERE n > 0").all();
  return Object.fromEntries(results.map((r) => [r.k, r.n]));
}
const json = (body, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

// Slows down anyone hammering the button. Held in memory for a minute, never written down.
const recent = new Map();
function tooFast(who) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const hits = (recent.get(who) || []).filter((t) => now - t < 60000);
  hits.push(now);
  recent.set(who, hits);
  return hits.length > 40;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/votes") {
      if (req.method === "GET") return json(await totals(env));
      if (req.method !== "POST") return json({ error: "method" }, 405);
      const from = req.headers.get("origin");
      if (from && new URL(from).host !== url.host) return json({ error: "origin" }, 403);
      if (tooFast(req.headers.get("cf-connecting-ip") || "local")) return json({ error: "slow down" }, 429);
      const b = await req.json().catch(() => null);
      if (!b || !KEYS.has(b.k) || (b.d !== 1 && b.d !== -1)) return json({ error: "bad vote" }, 400);
      await env.DB.prepare("INSERT INTO votes (k, n) VALUES (?1, MAX(0, ?2)) ON CONFLICT (k) DO UPDATE SET n = MAX(0, n + ?2)").bind(b.k, b.d).run();
      return json(await totals(env));
    }
    const city = url.pathname.toLowerCase().startsWith("/sheffield");
    if (city && url.pathname !== "/sheffield") return Response.redirect(url.origin + "/sheffield", 302);
    const res = await env.ASSETS.fetch(req);
    if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
    // Link previews need full addresses, so fill in whatever address the site is on.
    const page = url.origin + (city ? "/sheffield" : "/"), pic = url.origin + (city ? "/preview-sheffield.png" : "/preview.png");
    return new HTMLRewriter()
      .on('meta[property="og:image"]', { element(e) { e.setAttribute("content", pic); } })
      .on("head", { element(e) { e.append(`<link rel="canonical" href="${page}"><meta property="og:url" content="${page}"><meta name="twitter:image" content="${pic}">`, { html: true }); } })
      .transform(res);
  },
};
