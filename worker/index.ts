export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const cache = caches.default;
    let cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    async function corsHeaders() {
      return {
        "Access-Control-Allow-Origin": (env.STORE && (await env.STORE.get("ALLOWED_ORIGINS"))) || "*",
        "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
        "Access-Control-Max-Age": "86400",
      };
    }

    async function handleRequest(request: Request) {
      const url = new URL(request.url);
      const org = url.pathname.split("/")[1];

      const targetUrl = `https://${org}.api.nutrislice.com/${url.pathname.split("/").slice(2).join("/")}${url.search}`;

      const req = new Request(targetUrl, request);
      req.headers.set("Origin", `https://${org}.nutrislice.com`);
      req.headers.set("Referer", `https://${org}.nutrislice.com`);
      req.headers.set("Accept", "application/json");

      const response = await fetch(req);
      const res = new Response(response.body, response);
      res.headers.set("Access-Control-Allow-Origin", (await corsHeaders())["Access-Control-Allow-Origin"]);
      return res;
    }

    async function handleOptions(request: Request) {
      return new Response(null, {
        headers: {
          ...corsHeaders,
          "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers") || "",
        },
      });
    }

    if (new URL(request.url).pathname.split("/").length < 3) {
      return new Response(JSON.stringify({ message: "OK" }), {
        status: 200,
      });
    }

    async function createResponse() {
      if (request.method === "OPTIONS") {
        return await handleOptions(request);
      } else if (request.method === "GET") {
        return await handleRequest(request);
      } else {
        return new Response(null, {
          status: 405,
          statusText: "Method Not Allowed",
        });
      }
    }

    const response = await createResponse();
    ctx.waitUntil(cache.put(request, response.clone()));
    return response;
  },
};
