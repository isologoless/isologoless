import { getStore } from "@netlify/blobs";

// GET  /api/vote?poll=ID         -> {"0": 12, "1": 4, ...}
// POST /api/vote?poll=ID&opt=N   -> {"opt": N, "n": 13}
export default async (req) => {
  const store = getStore("votes");
  const url = new URL(req.url);
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  const poll = (url.searchParams.get("poll") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
  if (!poll) return new Response('{"error":"missing poll"}', { status: 400, headers });

  if (req.method === "POST") {
    const opt = parseInt(url.searchParams.get("opt"), 10);
    if (!(opt >= 0 && opt < 5)) return new Response('{"error":"bad option"}', { status: 400, headers });
    const key = `${poll}--${opt}`;
    const n = (parseInt(await store.get(key), 10) || 0) + 1;
    await store.set(key, String(n));
    return new Response(JSON.stringify({ opt, n }), { headers });
  }

  const { blobs } = await store.list({ prefix: `${poll}--` });
  const out = {};
  await Promise.all(blobs.map(async (b) => { out[b.key.split("--")[1]] = parseInt(await store.get(b.key), 10) || 0; }));
  return new Response(JSON.stringify(out), { headers });
};

export const config = { path: "/api/vote" };
