import { json, listSeries } from "../_shared.js";
export async function onRequestGet({ env }) {
  return json(await listSeries(env, true), 200, { "cache-control": "public, max-age=60" });
}
