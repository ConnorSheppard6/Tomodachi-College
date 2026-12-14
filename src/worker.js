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
// push reminders (Web Push, RFC 8291 + VAPID RFC 8292):
//   GET  /api/push/key        -> the app's public VAPID key (generated once, kept in KV)
//   PUT  /api/push/:id        {sub, reminders:[{at,title,body,tag}], site}
//   DELETE /api/push/:id
//   a cron trigger (every 15 min) sends reminders that are due.
// A code is 12 characters from an unambiguous alphabet (about 60 bits of randomness),
// generated in the browser. Whoever has the code can read and overwrite that save.

const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/;
const MAX_BYTES = 256 * 1024;

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(sendDueReminders(env));
  },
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
  if (url.pathname.startsWith("/api/push")) return handlePush(request, env, url);
  if (url.pathname === "/api/dorm" || url.pathname.startsWith("/api/dorm/")) return handleDorm(request, env, url);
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
    // Only totals leave the server: never names, ids or per-person numbers.
    const totals = (wk) => {
      let members = 0, balanced = 0, actions = 0;
      for (const v of Object.values(group.members)) {
        const w = memberWeeks(v)[wk];
        if (!w) continue;
        members++; balanced += w.b; actions += w.a;
      }
      return { week: wk, members, balanced, actions };
    };
    const history = [];
    if (WEEK_RE.test(week)) for (let i = 5; i >= 0; i--) history.push(totals(shiftWeek(week, -7 * i)));
    const now = totals(week);
    return json({ name: group.name, goal: group.goal, week, members: now.members, joined: Object.keys(group.members).length,
                  balanced: now.balanced, actions: now.actions, history });
  }

  const id = m[2];
  if (!MEMBER_RE.test(id)) return json({ error: "bad member id" }, 400);
  if (request.method === "PUT") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const week = String(body.week || "");
    if (!WEEK_RE.test(week)) return json({ error: "bad week" }, 400);
    if (!group.members[id] && Object.keys(group.members).length >= MAX_MEMBERS) return json({ error: "class is full" }, 409);
    const weeks = memberWeeks(group.members[id] || {});
    weeks[week] = { b: Math.max(0, Math.min(7, Math.floor(Number(body.balanced) || 0))), a: Math.max(0, Math.min(500, Math.floor(Number(body.actions) || 0))) };
    const keep = Object.keys(weeks).sort().slice(-8);
    group.members[id] = { weeks: Object.fromEntries(keep.map((k) => [k, weeks[k]])), at: Date.now() };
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

function memberWeeks(v) {
  if (v.weeks) return { ...v.weeks };
  if (v.week) return { [v.week]: { b: v.balanced || 0, a: v.actions || 0 } }; // older format
  return {};
}
function shiftWeek(week, days) {
  const d = new Date(week + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });
}


// ---------- Push reminders ----------
const te = new TextEncoder();
const b64u = {
  enc: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  dec: (str) => { let s = String(str).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); },
};
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}
export async function vapidKeys(env) {
  let k = await env.SAVES.get("vapid:keys", "json");
  if (!k) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    k = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u.enc(await crypto.subtle.exportKey("raw", kp.publicKey)) };
    await env.SAVES.put("vapid:keys", JSON.stringify(k));
  }
  return k;
}
async function vapidHeader(endpoint, k, subject) {
  const head = b64u.enc(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u.enc(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const { key_ops, ext, ...jwk } = k.priv;
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u.enc(sig)}, k=${k.pub}`;
}
// aes128gcm content encoding for Web Push (RFC 8188 + RFC 8291), single record.
export async function encryptPush(sub, text) {
  const uaPub = b64u.dec(sub.keys.p256dh), auth = b64u.dec(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const prkKey = await hmac(auth, ecdh);
  const ikm = await hmac(prkKey, concat(te.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(te.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(te.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(te.encode(text), new Uint8Array([2]))));
  const header = new Uint8Array(86);
  header.set(salt, 0); new DataView(header.buffer).setUint32(16, 4096); header[20] = 65; header.set(asPub, 21);
  return concat(header, ct);
}
async function sendPush(env, rec, msg) {
  const k = await vapidKeys(env);
  const body = await encryptPush(rec.sub, JSON.stringify(msg));
  return fetch(rec.sub.endpoint, {
    method: "POST",
    headers: { Authorization: await vapidHeader(rec.sub.endpoint, k, rec.site || "https://tomodachi.college"), "Content-Encoding": "aes128gcm",
               "Content-Type": "application/octet-stream", TTL: "43200", Urgency: "normal" },
    body,
  });
}
const PUSH_ID_RE = /^[a-z0-9]{16}$/;
const clip = (v, n) => String(v || "").replace(/[<>]/g, "").slice(0, n);
async function handlePush(request, env, url) {
  if (!env.SAVES) return json({ error: "push is not configured" }, 503);
  if (url.pathname === "/api/push/key") return json({ key: (await vapidKeys(env)).pub });
  const m = url.pathname.match(/^\/api\/push\/([^/]+)$/);
  if (!m || !PUSH_ID_RE.test(m[1])) return json({ error: "bad id" }, 400);
  const key = "push:" + m[1];
  if (request.method === "DELETE") { await env.SAVES.delete(key); return json({ ok: true }); }
  if (request.method !== "PUT") return json({ error: "method not allowed" }, 405, { allow: "PUT, DELETE" });
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const sub = b && b.sub;
  if (!sub || !/^https:\/\//.test(sub.endpoint || "") || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json({ error: "bad subscription" }, 400);
  const now = Date.now();
  const reminders = (Array.isArray(b.reminders) ? b.reminders : []).slice(0, 20)
    .map((r) => ({ at: Number(r.at), title: clip(r.title, 80), body: clip(r.body, 160), tag: clip(r.tag, 24) }))
    .filter((r) => r.at > now - 3600e3 && r.at < now + 8 * 24 * 3600e3 && r.title);
  const site = /^https:\/\//.test(b.site || "") ? String(b.site).slice(0, 200) : "";
  await env.SAVES.put(key, JSON.stringify({ sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, reminders, site }),
    { expirationTtl: 30 * 24 * 3600 });
  return json({ ok: true, scheduled: reminders.length });
}
export async function sendDueReminders(env) {
  if (!env.SAVES) return { sent: 0 };
  const now = Date.now();
  let cursor, sent = 0;
  do {
    const page = await env.SAVES.list({ prefix: "push:", cursor });
    cursor = page.list_complete ? undefined : page.cursor;
    for (const { name } of page.keys) {
      const rec = await env.SAVES.get(name, "json");
      if (!rec || !rec.reminders) continue;
      const due = rec.reminders.filter((r) => r.at <= now);
      if (!due.length) continue;
      const latest = due.sort((a, b) => b.at - a.at)[0];
      rec.reminders = rec.reminders.filter((r) => r.at > now);
      try {
        const res = await sendPush(env, rec, { title: latest.title, body: latest.body, tag: latest.tag || "tomodachi" });
        if (res.status === 404 || res.status === 410) { await env.SAVES.delete(name); continue; }
        if (res.ok) sent++;
      } catch {}
      await env.SAVES.put(name, JSON.stringify(rec), { expirationTtl: 30 * 24 * 3600 });
    }
  } while (cursor);
  return { sent };
}


// ---------- Friends: shareable dorm snapshots and gifts ----------
//   POST /api/dorm                 -> {code, key}   (key stays on the owner's device)
//   PUT  /api/dorm/:code           (x-dorm-key) {snap}
//   GET  /api/dorm/:code           -> {snap}        (anyone with the code can visit)
//   POST /api/dorm/:code/gift      {from, fromId}   (one gift per friend per day)
//   GET  /api/dorm/:code/gifts     (x-dorm-key) -> {gifts} and clears them
//   DELETE /api/dorm/:code         (x-dorm-key)
//   POST /api/dorm/:code/study     (x-dorm-key) {endsAt}  -> start a study-together session
//   POST /api/dorm/:code/join      {from, fromId}         -> join the running session
const DORM_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_STUDY_MS = 3 * 3600e3;
// grace: a session that just ended is still returned for a while, so members can collect their bonus
function activeStudy(rec, grace = 0) {
  const st = rec.study;
  return st && st.endsAt > Date.now() - grace ? { endsAt: st.endsAt, members: st.members.map((m) => m.name) } : null;
}
function cleanSnap(s) {
  if (!s || typeof s !== "object") return null;
  const look = {};
  for (const [k, v] of Object.entries(s.look || {}).slice(0, 12)) look[clip(k, 12)] = clip(v, 24);
  return {
    name: clip(s.name, 24), major: clip(s.major, 32), look,
    items: (Array.isArray(s.items) ? s.items : []).slice(0, 60).map((x) => clip(x, 24)),
    level: Math.max(1, Math.min(999, Math.floor(Number(s.level) || 1))),
    streak: Math.max(0, Math.min(9999, Math.floor(Number(s.streak) || 0))),
    home: ["dorm", "apartment", "house"].includes(s.home) ? s.home : "dorm",
    year: clip(s.year, 20), at: Date.now(),
    // weekly leaderboard and buddy streaks: balanced days only, never moods or journal
    wk: DAY_RE.test(s.wk || "") ? s.wk : "",
    bw: Math.max(0, Math.min(7, Math.floor(Number(s.bw) || 0))),
    bd: (Array.isArray(s.bd) ? s.bd : []).filter((d) => DAY_RE.test(d)).slice(-60),
    wp: /^wp[a-z]{2,12}$/.test(s.wp || "") ? s.wp : "",
    ap: /^[a-z]{2,12}$/.test(s.ap || "") ? s.ap : "",
  };
}
async function handleDorm(request, env, url) {
  if (!env.SAVES) return json({ error: "friends are not configured" }, 503);
  if (url.pathname === "/api/dorm") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, { allow: "POST" });
    let code = "";
    for (let tries = 0; tries < 5; tries++) {
      const bytes = crypto.getRandomValues(new Uint8Array(6));
      code = Array.from(bytes, (b) => ALPHA[b % 32]).join("");
      if (!(await env.SAVES.get("dorm:" + code))) break;
    }
    const key = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
    await env.SAVES.put("dorm:" + code, JSON.stringify({ key, snap: null, gifts: [] }), { expirationTtl: 365 * 24 * 3600 });
    return json({ code, key });
  }
  const m = url.pathname.match(/^\/api\/dorm\/([^/]+)(?:\/(gift|gifts|study|join))?$/);
  if (!m) return json({ error: "not found" }, 404);
  const code = m[1].toUpperCase();
  if (!DORM_RE.test(code)) return json({ error: "bad dorm code" }, 400);
  const dk = "dorm:" + code;
  const rec = await env.SAVES.get(dk, "json");
  if (!rec) return json({ error: "no dorm with that code" }, 404);
  const owner = request.headers.get("x-dorm-key") === rec.key;
  const store = () => env.SAVES.put(dk, JSON.stringify(rec), { expirationTtl: 365 * 24 * 3600 });

  if (!m[2]) {
    if (request.method === "GET") return rec.snap ? json({ snap: rec.snap, study: activeStudy(rec, 30 * 60e3) }) : json({ error: "this dorm isn't set up yet" }, 404);
    if (!owner) return json({ error: "not your dorm" }, 403);
    if (request.method === "PUT") {
      let b; try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
      rec.snap = cleanSnap(b.snap);
      if (!rec.snap) return json({ error: "bad snapshot" }, 400);
      await store(); return json({ ok: true });
    }
    if (request.method === "DELETE") { await env.SAVES.delete(dk); return json({ ok: true }); }
    return json({ error: "method not allowed" }, 405);
  }
  if (m[2] === "gift") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, { allow: "POST" });
    let b; try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const fromId = String(b.fromId || "");
    if (!/^[a-z0-9]{16}$/.test(fromId)) return json({ error: "bad sender" }, 400);
    const day = new Date().toISOString().slice(0, 10);
    rec.gifts = (rec.gifts || []).filter((g) => g.day >= day || g.unclaimed);
    if (rec.gifts.some((g) => g.fromId === fromId && g.day === day)) return json({ error: "you already sent a gift today" }, 429);
    if (rec.gifts.length >= 30) return json({ error: "their gift box is full" }, 429);
    rec.gifts.push({ from: clip(b.from, 24) || "A friend", fromId, day, unclaimed: true });
    await store(); return json({ ok: true });
  }
  if (m[2] === "study") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, { allow: "POST" });
    if (!owner) return json({ error: "not your dorm" }, 403);
    let b; try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const endsAt = Math.floor(Number(b.endsAt) || 0);
    if (endsAt <= Date.now() || endsAt > Date.now() + MAX_STUDY_MS) return json({ error: "bad end time" }, 400);
    rec.study = { endsAt, members: [] };
    await store(); return json({ ok: true, study: activeStudy(rec) });
  }
  if (m[2] === "join") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, { allow: "POST" });
    if (!activeStudy(rec)) return json({ error: "no study session right now" }, 404);
    let b; try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const fromId = String(b.fromId || "");
    if (!/^[a-z0-9]{16}$/.test(fromId)) return json({ error: "bad sender" }, 400);
    if (!rec.study.members.some((x) => x.id === fromId)) {
      if (rec.study.members.length >= 20) return json({ error: "this session is full" }, 429);
      rec.study.members.push({ id: fromId, name: clip(b.from, 24) || "A friend" });
      await store();
    }
    return json({ ok: true, study: activeStudy(rec) });
  }
  // m[2] === "gifts"
  if (!owner) return json({ error: "not your dorm" }, 403);
  const gifts = (rec.gifts || []).filter((g) => g.unclaimed).map((g) => ({ from: g.from, day: g.day }));
  rec.gifts = (rec.gifts || []).map((g) => ({ ...g, unclaimed: false }));
  if (gifts.length) await store();
  return json({ gifts });
}
