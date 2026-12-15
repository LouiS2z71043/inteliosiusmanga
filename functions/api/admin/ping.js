// ตรวจว่าเบราว์เซอร์นี้ล็อกอินแอดมินอยู่ไหม (ผ่าน _middleware.js: ไม่ได้ล็อกอิน = 401 ก่อนถึงตรงนี้)
import { json } from "../../_shared.js";
export async function onRequestGet() {
  return json({ ok: true }, 200, { "cache-control": "no-store" });
}
