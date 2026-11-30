import { json, listSeries, deletePrefix, ID } from "../../_shared.js";
const esc = (t) => String(t || "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));
export async function onRequestGet({ env }) { return json(await listSeries(env, false)); }
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: "ข้อมูลไม่ถูกต้อง" }, 400); }
  const title = esc(b.title).trim().slice(0, 120);
  if (!ID.test(b.id || "")) return json({ error: "id ใช้ได้เฉพาะตัวอักษรอังกฤษพิมพ์เล็กกับตัวเลข ไม่เกิน 30 ตัว" }, 400);
  if (!title) return json({ error: "กรุณาใส่ชื่อเรื่อง" }, 400);
  const hue = Math.max(0, Math.min(360, parseInt(b.hue, 10) || 210));
  await env.DB.prepare(
    "INSERT INTO series(id,title,descr,hue,updated) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,descr=excluded.descr,hue=excluded.hue"
  ).bind(b.id, title, esc(b.desc).slice(0, 600), hue, Date.now()).run();
  return json({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!ID.test(id)) return json({ error: "id ไม่ถูกต้อง" }, 400);
  await deletePrefix(env, `series/${id}/`);
  await env.DB.batch([env.DB.prepare("DELETE FROM chapters WHERE series_id=?").bind(id), env.DB.prepare("DELETE FROM series WHERE id=?").bind(id)]);
  return json({ ok: true });
}
