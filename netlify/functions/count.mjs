import { getStore } from "@netlify/blobs";

// GET  /api/count          -> {"pack-id": 12, ...}
// POST /api/count?id=pack  -> {"id": "pack", "n": 13}
export default async (req) => {
  const store = getStore("downloads");
  const url = new URL(req.url);
  const headers = { "content-type": "application/json", "cache-control": "no-store" };

  if (req.method === "POST") {
    const id = (url.searchParams.get("id") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 80);
    if (!id) return new Response('{"error":"missing id"}', { status: 400, headers });
    const n = (parseInt(await store.get(id), 10) || 0) + 1;
    await store.set(id, String(n));
    return new Response(JSON.stringify({ id, n }), { headers });
  }

  const { blobs } = await store.list();
  const out = {};
  await Promise.all(blobs.map(async (b) => { out[b.key] = parseInt(await store.get(b.key), 10) || 0; }));
  return new Response(JSON.stringify(out), { headers });
};

export const config = { path: "/api/count" };
