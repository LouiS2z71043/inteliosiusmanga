const KEY = /^series\/[a-z0-9]{1,30}\/(cover\.webp|\d{1,4}\/\d{1,3}(-th)?\.webp)$/;
export async function onRequestGet({ env, params }) {
  const key = Array.isArray(params.path) ? params.path.join("/") : String(params.path || "");
  if (!KEY.test(key)) return new Response("Not found", { status: 404 });
  const o = await env.BUCKET.get(key);
  if (!o) return new Response("Not found", { status: 404 });
  return new Response(o.body, { headers: { "content-type": "image/webp", "cache-control": "public, max-age=3600", etag: o.httpEtag } });
}
