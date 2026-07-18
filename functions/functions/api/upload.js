import { verifyToken, getBearerToken } from "../_shared/auth.js";

const MAX_BYTES = 4 * 1024 * 1024; // 4MB per image, generous for a web-optimized photo/logo

function base64ToBytes(base64) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function onRequestPost({ request, env }) {
  if (!env.CONTENT_KV) {
    return new Response(JSON.stringify({ error: "CONTENT_KV binding is not configured on this Pages project." }), {
      status: 500,
      headers: { "content-type": "application/json" }
    });
  }
  if (!env.ADMIN_PASSWORD) {
    return new Response(JSON.stringify({ error: "ADMIN_PASSWORD is not configured on this Pages project." }), {
      status: 500,
      headers: { "content-type": "application/json" }
    });
  }

  const token = getBearerToken(request);
  const valid = await verifyToken(token, env.ADMIN_PASSWORD);
  if (!valid) {
    return new Response(JSON.stringify({ error: "Unauthorized. Please log in again." }), {
      status: 401,
      headers: { "content-type": "application/json" }
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), { status: 400, headers: { "content-type": "application/json" } });
  }

  const { dataBase64, contentType } = body || {};
  if (!dataBase64 || !contentType) {
    return new Response(JSON.stringify({ error: "dataBase64 and contentType are required." }), { status: 400, headers: { "content-type": "application/json" } });
  }
  if (!contentType.startsWith("image/")) {
    return new Response(JSON.stringify({ error: "Only image uploads are allowed." }), { status: 400, headers: { "content-type": "application/json" } });
  }

  let bytes;
  try {
    bytes = base64ToBytes(dataBase64);
  } catch {
    return new Response(JSON.stringify({ error: "Could not decode image data." }), { status: 400, headers: { "content-type": "application/json" } });
  }

  if (bytes.byteLength > MAX_BYTES) {
    return new Response(JSON.stringify({ error: "Image is too large. Please keep uploads under 4MB." }), { status: 400, headers: { "content-type": "application/json" } });
  }

  const key = "img_" + crypto.randomUUID().replace(/-/g, "");
  await env.CONTENT_KV.put("img:" + key, bytes.buffer);
  await env.CONTENT_KV.put("imgmeta:" + key, contentType);

  return new Response(JSON.stringify({ url: `/api/image/${key}` }), { headers: { "content-type": "application/json" } });
}
