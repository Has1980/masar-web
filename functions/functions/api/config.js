import { DEFAULT_CONFIG } from "../_shared/defaultConfig.js";
import { verifyToken, getBearerToken } from "../_shared/auth.js";

const CONFIG_KEY = "site-config";

export async function onRequestGet({ env }) {
  let config = null;
  try {
    if (env.CONTENT_KV) {
      const stored = await env.CONTENT_KV.get(CONFIG_KEY);
      if (stored) config = JSON.parse(stored);
    }
  } catch (e) {
    // fall through to default
  }
  return new Response(JSON.stringify(config || DEFAULT_CONFIG), {
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store"
    }
  });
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

  if (!body || typeof body !== "object") {
    return new Response(JSON.stringify({ error: "Config must be an object." }), { status: 400, headers: { "content-type": "application/json" } });
  }

  await env.CONTENT_KV.put(CONFIG_KEY, JSON.stringify(body));
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
}
