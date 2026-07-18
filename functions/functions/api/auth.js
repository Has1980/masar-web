import { generateToken } from "../_shared/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) {
    return new Response(JSON.stringify({ error: "ADMIN_PASSWORD is not configured on this Pages project." }), {
      status: 500,
      headers: { "content-type": "application/json" }
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request." }), { status: 400, headers: { "content-type": "application/json" } });
  }

  if (!body.password || body.password !== env.ADMIN_PASSWORD) {
    return new Response(JSON.stringify({ error: "Incorrect password." }), { status: 401, headers: { "content-type": "application/json" } });
  }

  const token = await generateToken(env.ADMIN_PASSWORD);
  return new Response(JSON.stringify({ token }), { headers: { "content-type": "application/json" } });
}
