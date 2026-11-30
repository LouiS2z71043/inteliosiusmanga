const KEY = /^series\/[a-z0-9]{1,30}\/(cover\.webp|\d{1,4}\/\d{1,3}(-th)?\.webp)$/;
export async function onRequestGet({ env, params, request, waitUntil }) {
  const key = Array.isArray(params.path) ? params.path.join("/") : String(params.path || "");
  if (!KEY.test(key)) return new Response("Not found", { status: 404 });
  const cache = caches.default;
  const hit = await cache.match(request);
  if (hit) return hit;
  const body = await env.FILES.get(key, "arrayBuffer");
  if (!body) return new Response("Not found", { status: 404 });
  const res = new Response(body, { headers: { "content-type": "image/webp", "cache-control": "public, max-age=3600" } });
  waitUntil(cache.put(request, res.clone()));
  return res;
}
