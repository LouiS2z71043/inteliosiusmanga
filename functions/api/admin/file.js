import { json } from "../../_shared.js";
const KEY = /^series\/([a-z0-9]{1,30})\/(cover\.webp|\d{1,4}\/\d{1,3}(-th)?\.webp)$/;
export async function onRequestPut({ request, env }) {
  const key = new URL(request.url).searchParams.get("key") || "";
  const m = KEY.exec(key);
  if (!m) return json({ error: "ชื่อไฟล์ไม่ถูกต้อง" }, 400);
  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > 25 * 1024 * 1024) return json({ error: "ไฟล์ว่างหรือใหญ่เกิน 25 MB" }, 400);
  await env.BUCKET.put(key, body, { httpMetadata: { contentType: "image/webp" } });
  if (m[2] === "cover.webp") await env.DB.prepare("UPDATE series SET has_cover=1,updated=? WHERE id=?").bind(Date.now(), m[1]).run();
  return json({ ok: true });
}
