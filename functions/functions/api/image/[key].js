export async function onRequestGet({ params, env }) {
  if (!env.CONTENT_KV) {
    return new Response("KV not configured", { status: 500 });
  }
  const key = params.key;
  const bytes = await env.CONTENT_KV.get("img:" + key, "arrayBuffer");
  if (!bytes) {
    return new Response("Not found", { status: 404 });
  }
  const contentType = (await env.CONTENT_KV.get("imgmeta:" + key)) || "application/octet-stream";
  return new Response(bytes, {
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=31536000, immutable"
    }
  });
}
