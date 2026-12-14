// Unit tests for the Worker API. Run: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { encryptPush, vapidKeys, sendDueReminders } from "../src/worker.js";
import { memoryKV } from "./server.mjs";

const mkEnv = () => ({ SAVES: memoryKV(), ASSETS: { fetch: async () => new Response("asset") } });
const call = async (env, method, path, body, headers = {}) => {
  const res = await worker.fetch(new Request("https://t.test" + path, {
    method, headers: { "content-type": "application/json", ...headers }, body: body === undefined ? undefined : JSON.stringify(body),
  }), env);
  let data = null; try { data = await res.json(); } catch {}
  return { status: res.status, data };
};

test("cloud save: put, get, delete", async () => {
  const env = mkEnv(), code = "ABCDEFGHJKLM";
  assert.equal((await call(env, "GET", `/api/save/${code}`)).status, 404);
  assert.equal((await call(env, "PUT", `/api/save/${code}`, { updatedAt: 5, state: { name: "Tomo" } })).status, 200);
  const got = await call(env, "GET", `/api/save/${code}`);
  assert.equal(got.data.state.name, "Tomo");
  assert.equal((await call(env, "DELETE", `/api/save/${code}`)).status, 200);
  assert.equal((await call(env, "GET", `/api/save/${code}`)).status, 404);
});

test("class challenge: only totals, with a 6-week history", async () => {
  const env = mkEnv();
  const { data: g } = await call(env, "POST", "/api/group", { name: "PSYC 101", goal: 20 });
  assert.match(g.code, /^[A-Z2-9]{6}$/);
  await call(env, "PUT", `/api/group/${g.code}/member/aaaaaaaaaaaaaaaa`, { week: "2026-12-07", balanced: 3, actions: 30 });
  await call(env, "PUT", `/api/group/${g.code}/member/aaaaaaaaaaaaaaaa`, { week: "2026-12-14", balanced: 2, actions: 12 });
  await call(env, "PUT", `/api/group/${g.code}/member/bbbbbbbbbbbbbbbb`, { week: "2026-12-14", balanced: 9, actions: 9999 });
  const { data } = await call(env, "GET", `/api/group/${g.code}?week=2026-12-14`);
  assert.equal(data.members, 2);
  assert.equal(data.balanced, 2 + 7, "balanced days are clamped to 7");
  assert.equal(data.actions, 12 + 500, "actions are clamped to 500");
  assert.equal(data.history.length, 6);
  assert.deepEqual(data.history.at(-2), { week: "2026-12-07", members: 1, balanced: 3, actions: 30 });
  assert.ok(!JSON.stringify(data).includes("aaaaaaaa"), "member ids never leave the server");
});

test("friends: dorm snapshot, owner key and one gift per day", async () => {
  const env = mkEnv();
  const { data: d } = await call(env, "POST", "/api/dorm");
  assert.equal((await call(env, "PUT", `/api/dorm/${d.code}`, { snap: { name: "Tomo" } }, { "x-dorm-key": "wrong" })).status, 403);
  assert.equal((await call(env, "PUT", `/api/dorm/${d.code}`, { snap: { name: "<b>Tomo</b>", items: ["cat"], level: 3, home: "castle" } }, { "x-dorm-key": d.key })).status, 200);
  const { data: v } = await call(env, "GET", `/api/dorm/${d.code}`);
  assert.equal(v.snap.name, "bTomo/b");
  assert.equal(v.snap.home, "dorm");
  const gift = { from: "Maya", fromId: "cccccccccccccccc" };
  assert.equal((await call(env, "POST", `/api/dorm/${d.code}/gift`, gift)).status, 200);
  assert.equal((await call(env, "POST", `/api/dorm/${d.code}/gift`, gift)).status, 429);
  assert.equal((await call(env, "GET", `/api/dorm/${d.code}/gifts`)).status, 403);
  const { data: g1 } = await call(env, "GET", `/api/dorm/${d.code}/gifts`, undefined, { "x-dorm-key": d.key });
  assert.deepEqual(g1.gifts.map((x) => x.from), ["Maya"]);
  const { data: g2 } = await call(env, "GET", `/api/dorm/${d.code}/gifts`, undefined, { "x-dorm-key": d.key });
  assert.equal(g2.gifts.length, 0, "gifts are only collected once");
});

// Decrypt like a browser would, to prove the Web Push payload is correct (RFC 8291).
const te = new TextEncoder(), b64 = (b) => Buffer.from(b).toString("base64url");
const hmac = async (k, d) => new Uint8Array(await crypto.subtle.sign("HMAC", await crypto.subtle.importKey("raw", k, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), d));
const cat = (...p) => Uint8Array.from(p.flatMap((x) => [...x]));

test("push: payload decrypts and the VAPID signature verifies", async () => {
  const ua = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const uaPub = new Uint8Array(await crypto.subtle.exportKey("raw", ua.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
  const sub = { endpoint: "https://push.example/abc", keys: { p256dh: b64(uaPub), auth: b64(auth) } };
  const body = await encryptPush(sub, '{"title":"hi"}');
  const salt = body.slice(0, 16), asPub = body.slice(21, 21 + body[20]), ct = body.slice(21 + body[20]);
  const asKey = await crypto.subtle.importKey("raw", asPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: asKey }, ua.privateKey, 256));
  const prk = await hmac(salt, await hmac(await hmac(auth, ecdh), cat(te.encode("WebPush: info\0"), uaPub, asPub, [1])));
  const cek = (await hmac(prk, cat(te.encode("Content-Encoding: aes128gcm\0"), [1]))).slice(0, 16);
  const nonce = (await hmac(prk, cat(te.encode("Content-Encoding: nonce\0"), [1]))).slice(0, 12);
  const pt = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["decrypt"]), ct));
  assert.equal(new TextDecoder().decode(pt.slice(0, -1)), '{"title":"hi"}');

  const env = mkEnv();
  const keys = await vapidKeys(env);
  assert.equal((await call(env, "GET", "/api/push/key")).data.key, keys.pub);
  const id = "dddddddddddddddd", now = Date.now();
  await call(env, "PUT", `/api/push/${id}`, { sub, site: "https://t.test", reminders: [{ at: now - 1000, title: "Feed me" }, { at: now + 3600e3, title: "Later" }] });
  const realFetch = globalThis.fetch; let sent;
  globalThis.fetch = async (url, opts) => { sent = { url, opts }; return new Response(null, { status: 201 }); };
  try { assert.deepEqual(await sendDueReminders(env), { sent: 1 }); } finally { globalThis.fetch = realFetch; }
  assert.equal(sent.url, sub.endpoint);
  assert.equal(sent.opts.headers["Content-Encoding"], "aes128gcm");
  const [h, p, s] = sent.opts.headers.Authorization.match(/t=([^,]+)/)[1].split(".");
  const pk = await crypto.subtle.importKey("raw", Buffer.from(keys.pub, "base64url"), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  assert.ok(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pk, Buffer.from(s, "base64url"), te.encode(`${h}.${p}`)));
  assert.equal(JSON.parse(Buffer.from(p, "base64url")).aud, "https://push.example");
  assert.equal(JSON.parse(env.SAVES.store.get("push:" + id)).reminders.length, 1, "sent reminders are removed");
});

test("friends: study-together sessions and leaderboard fields", async () => {
  const env = mkEnv();
  const { data: d } = await call(env, "POST", "/api/dorm");
  await call(env, "PUT", `/api/dorm/${d.code}`, { snap: { name: "Tomo", wk: "2026-12-14", bw: 12, bd: ["2026-12-14", "nope"] } }, { "x-dorm-key": d.key });
  let { data: v } = await call(env, "GET", `/api/dorm/${d.code}`);
  assert.equal(v.snap.bw, 7, "balanced days are clamped to 7");
  assert.deepEqual(v.snap.bd, ["2026-12-14"]);
  assert.equal(v.study, null);
  const joiner = { from: "Maya", fromId: "eeeeeeeeeeeeeeee" };
  assert.equal((await call(env, "POST", `/api/dorm/${d.code}/join`, joiner)).status, 404, "nothing to join yet");
  assert.equal((await call(env, "POST", `/api/dorm/${d.code}/study`, { endsAt: Date.now() + 60e3 })).status, 403, "only the owner starts");
  assert.equal((await call(env, "POST", `/api/dorm/${d.code}/study`, { endsAt: Date.now() + 9 * 3600e3 }, { "x-dorm-key": d.key })).status, 400);
  assert.equal((await call(env, "POST", `/api/dorm/${d.code}/study`, { endsAt: Date.now() + 60e3 }, { "x-dorm-key": d.key })).status, 200);
  await call(env, "POST", `/api/dorm/${d.code}/join`, joiner);
  await call(env, "POST", `/api/dorm/${d.code}/join`, joiner);
  ({ data: v } = await call(env, "GET", `/api/dorm/${d.code}`));
  assert.deepEqual(v.study.members, ["Maya"], "joining twice counts once, and ids stay private");
});
