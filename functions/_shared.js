const enc = new TextEncoder();
async function sign(secret, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function makeToken(env) {
  const exp = String(Date.now() + 7 * 864e5);
  return exp + "." + (await sign(env.SESSION_SECRET, exp));
}
export async function checkToken(env, cookie) {
  if (!env.SESSION_SECRET) return false;
  const m = /(?:^|; )kc_s=([^;]+)/.exec(cookie || "");
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || +exp < Date.now()) return false;
  return safeEq(sig, await sign(env.SESSION_SECRET, exp));
}
export const json = (d, s = 200, h = {}) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", ...h } });
export async function listSeries(env, onlyWithChapters) {
  const s = (await env.DB.prepare("SELECT id,title,descr,hue,has_cover FROM series ORDER BY updated DESC").all()).results;
  let c;
  try { c = (await env.DB.prepare("SELECT series_id,n,pages,text_layer,uploaded FROM chapters ORDER BY n").all()).results; }
  catch { c = (await env.DB.prepare("SELECT series_id,n,pages,text_layer FROM chapters ORDER BY n").all()).results; }
  const out = s.map((x) => ({
    id: x.id, title: x.title, desc: x.descr, hue: x.hue, cover: !!x.has_cover,
    chapters: c.filter((k) => k.series_id === x.id).map((k) => ({ n: k.n, pages: k.pages, text: !!k.text_layer, at: k.uploaded || 0 })),
  }));
  return onlyWithChapters ? out.filter((x) => x.chapters.length) : out;
}
export async function deletePrefix(env, prefix) {
  let cursor;
  do {
    const l = await env.FILES.list({ prefix, cursor });
    await Promise.all(l.keys.map((k) => env.FILES.delete(k.name)));
    cursor = l.list_complete ? undefined : l.cursor;
  } while (cursor);
}
export const ID = /^[a-z0-9]{1,30}$/;
