import { checkToken, json } from "../../_shared.js";
export async function onRequest(ctx) {
  if (!(await checkToken(ctx.env, ctx.request.headers.get("cookie")))) return json({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  return ctx.next();
}
