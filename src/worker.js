// Tomodachi College Worker.
// Serves the static game from ./public and a tiny cloud-save API backed by KV:
//   GET  /api/save/:code  -> the saved game for that code (404 if none)
//   PUT  /api/save/:code  -> store the game for that code
// A code is 12 characters from an unambiguous alphabet (about 60 bits of randomness),
// generated in the browser. Whoever has the code can read and overwrite that save.

const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/;
const MAX_BYTES = 256 * 1024;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        return json({ error: "server error" }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleApi(request, env, url) {
  const m = url.pathname.match(/^\/api\/save\/([^/]+)$/);
  if (!m) return json({ error: "not found" }, 404);
  const code = m[1].toUpperCase();
  if (!CODE_RE.test(code)) return json({ error: "bad code" }, 400);
  if (!env.SAVES) return json({ error: "cloud save is not configured" }, 503);
  const key = "save:" + code;

  if (request.method === "GET") {
    const value = await env.SAVES.get(key);
    if (!value) return json({ error: "no save for that code" }, 404);
    return new Response(value, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }

  if (request.method === "PUT") {
    const body = await request.text();
    if (body.length > MAX_BYTES) return json({ error: "save too large" }, 413);
    let data;
    try { data = JSON.parse(body); } catch { return json({ error: "bad json" }, 400); }
    if (!data || typeof data !== "object" || !data.state || typeof data.state !== "object") {
      return json({ error: "bad save" }, 400);
    }
    // Keep saves for a year after their last update.
    await env.SAVES.put(key, body, { expirationTtl: 365 * 24 * 3600 });
    return json({ ok: true });
  }

  return json({ error: "method not allowed" }, 405, { allow: "GET, PUT" });
}

function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });
}
