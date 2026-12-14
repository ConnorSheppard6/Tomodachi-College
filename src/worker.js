// Tomodachi College Worker.
// Serves the static game from ./public and a tiny cloud-save API backed by KV:
//   GET  /api/save/:code  -> the saved game for that code (404 if none)
//   PUT  /api/save/:code  -> store the game for that code
//   DELETE /api/save/:code -> delete that save
// and a class-challenge API that only ever returns group totals:
//   POST /api/group                          {name, goal} -> {code}
//   GET  /api/group/:code?week=YYYY-MM-DD    -> {name, goal, week, members, balanced, actions}
//   PUT  /api/group/:code/member/:id         {week, balanced, actions}
//   DELETE /api/group/:code/member/:id       -> leave the group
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
  if (url.pathname === "/api/group" || url.pathname.startsWith("/api/group/")) return handleGroup(request, env, url);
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

  if (request.method === "DELETE") {
    await env.SAVES.delete(key);
    return json({ ok: true });
  }

  return json({ error: "method not allowed" }, 405, { allow: "GET, PUT, DELETE" });
}

// ---------- Class challenge ----------
const GROUP_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const MEMBER_RE = /^[a-z0-9]{16}$/;
const WEEK_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_MEMBERS = 500;

async function handleGroup(request, env, url) {
  if (!env.SAVES) return json({ error: "class challenges are not configured" }, 503);
  if (url.pathname === "/api/group") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, { allow: "POST" });
    let body;
    try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const name = String(body.name || "").replace(/[<>]/g, "").trim().slice(0, 40) || "Our class";
    const goal = Math.max(1, Math.min(5000, Math.floor(Number(body.goal) || 50)));
    let code = "";
    for (let tries = 0; tries < 5; tries++) {
      const bytes = new Uint8Array(6);
      crypto.getRandomValues(bytes);
      code = Array.from(bytes, (b) => ALPHA[b % 32]).join("");
      if (!(await env.SAVES.get("group:" + code))) break;
    }
    await env.SAVES.put("group:" + code, JSON.stringify({ name, goal, created: Date.now(), members: {} }), { expirationTtl: 365 * 24 * 3600 });
    return json({ code, name, goal });
  }

  const m = url.pathname.match(/^\/api\/group\/([^/]+)(?:\/member\/([^/]+))?$/);
  if (!m) return json({ error: "not found" }, 404);
  const code = m[1].toUpperCase();
  if (!GROUP_RE.test(code)) return json({ error: "bad class code" }, 400);
  const key = "group:" + code;
  const raw = await env.SAVES.get(key);
  if (!raw) return json({ error: "no class with that code" }, 404);
  const group = JSON.parse(raw);

  if (!m[2]) {
    if (request.method !== "GET") return json({ error: "method not allowed" }, 405, { allow: "GET" });
    const week = url.searchParams.get("week") || "";
    let members = 0, balanced = 0, actions = 0;
    for (const v of Object.values(group.members)) {
      if (v.week !== week) continue;
      members++; balanced += v.balanced; actions += v.actions;
    }
    // Only totals leave the server: never names, ids or per-person numbers.
    return json({ name: group.name, goal: group.goal, week, members, joined: Object.keys(group.members).length, balanced, actions });
  }

  const id = m[2];
  if (!MEMBER_RE.test(id)) return json({ error: "bad member id" }, 400);
  if (request.method === "PUT") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const week = String(body.week || "");
    if (!WEEK_RE.test(week)) return json({ error: "bad week" }, 400);
    if (!group.members[id] && Object.keys(group.members).length >= MAX_MEMBERS) return json({ error: "class is full" }, 409);
    group.members[id] = {
      week,
      balanced: Math.max(0, Math.min(7, Math.floor(Number(body.balanced) || 0))),
      actions: Math.max(0, Math.min(500, Math.floor(Number(body.actions) || 0))),
      at: Date.now(),
    };
    await env.SAVES.put(key, JSON.stringify(group), { expirationTtl: 365 * 24 * 3600 });
    return json({ ok: true });
  }
  if (request.method === "DELETE") {
    delete group.members[id];
    await env.SAVES.put(key, JSON.stringify(group), { expirationTtl: 365 * 24 * 3600 });
    return json({ ok: true });
  }
  return json({ error: "method not allowed" }, 405, { allow: "PUT, DELETE" });
}

function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });
}
