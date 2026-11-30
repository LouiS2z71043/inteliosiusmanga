import { json, deletePrefix, ID } from "../../_shared.js";
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: "ข้อมูลไม่ถูกต้อง" }, 400); }
  const n = parseInt(b.n, 10), pages = parseInt(b.pages, 10);
  if (!ID.test(b.seriesId || "") || !(n >= 1 && n <= 9999) || !(pages >= 1 && pages <= 500)) return json({ error: "ข้อมูลตอนไม่ถูกต้อง" }, 400);
  const s = await env.DB.prepare("SELECT id FROM series WHERE id=?").bind(b.seriesId).first();
  if (!s) return json({ error: "ไม่พบเรื่องนี้" }, 404);
  const now = Date.now();
  const touch = () => env.DB.prepare("UPDATE series SET updated=? WHERE id=?").bind(now, b.seriesId);
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO chapters(series_id,n,pages,text_layer,uploaded) VALUES(?,?,?,?,?) ON CONFLICT(series_id,n) DO UPDATE SET pages=excluded.pages,text_layer=excluded.text_layer,uploaded=excluded.uploaded").bind(b.seriesId, n, pages, b.text ? 1 : 0, now),
      touch(),
    ]);
  } catch {
    /* ฐานข้อมูลยังไม่มีคอลัมน์ uploaded: บันทึกแบบเดิมไปก่อน */
    await env.DB.batch([
      env.DB.prepare("INSERT INTO chapters(series_id,n,pages,text_layer) VALUES(?,?,?,?) ON CONFLICT(series_id,n) DO UPDATE SET pages=excluded.pages,text_layer=excluded.text_layer").bind(b.seriesId, n, pages, b.text ? 1 : 0),
      touch(),
    ]);
  }
  return json({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  const u = new URL(request.url), id = u.searchParams.get("seriesId") || "", n = parseInt(u.searchParams.get("n"), 10);
  if (!ID.test(id) || !(n >= 1)) return json({ error: "ข้อมูลไม่ถูกต้อง" }, 400);
  await deletePrefix(env, `series/${id}/${n}/`);
  await env.DB.prepare("DELETE FROM chapters WHERE series_id=? AND n=?").bind(id, n).run();
  return json({ ok: true });
}
