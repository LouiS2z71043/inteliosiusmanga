import { makeToken, safeEq, json } from "../_shared.js";
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET)
    return json({ error: "ยังไม่ได้ตั้งค่า ADMIN_PASSWORD และ SESSION_SECRET" }, 500);
  let b;
  try { b = await request.json(); } catch { return json({ error: "ข้อมูลไม่ถูกต้อง" }, 400); }
  if (!safeEq(String(b.password || ""), env.ADMIN_PASSWORD)) return json({ error: "รหัสผ่านไม่ถูกต้อง" }, 401);
  const t = await makeToken(env);
  return json({ ok: true }, 200, { "set-cookie": `kc_s=${t}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800` });
}
